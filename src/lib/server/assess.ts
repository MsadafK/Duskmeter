import db from "./db";
import { computeBayesianAssessment } from "./data-sources/bayesian";
import { generateNarrative } from "./llm";
import { assessDataQuality, filterReadings } from "./data-sources/quality-engine";
import type { QualityReport } from "./data-sources/quality-engine";
import { detectChangePoints } from "./data-sources/change-point";
import type { ChangePointResult } from "./data-sources/change-point";

export interface AssessmentResult {
  siteId: string;
  posteriorMean: number;
  posteriorStd: number;
  posteriorInterval95Lower: number;
  posteriorInterval95Upper: number;
  agreementScore: number;
  dataQualityScore: number;
  groundReportCount: number;
  viirsYearCount: number;
  anomalyFlags: string[];
  processingTimeMs: number;
  narrative?: string | null;
  qualityReport: QualityReport | null;
  changePoints: ChangePointResult | null;
}

export async function assessSite(siteId: string, runLlm: boolean = false): Promise<AssessmentResult | null> {
  const site = db.prepare("SELECT id, name, type, region, lat, lon FROM sites WHERE id = ?").get(siteId) as any;
  if (!site) return null;

  const viirs = db.prepare(
    "SELECT year, avg_radiance FROM viirs_readings WHERE site_id = ? ORDER BY year"
  ).all(siteId) as Array<{ year: number; avg_radiance: number }>;

  const ground = db.prepare(
    "SELECT id, date, limiting_magnitude, sqm, cloud_cover, moon_illumination FROM ground_readings WHERE site_id = ? ORDER BY date"
  ).all(siteId) as Array<{ id: number; date: string; limiting_magnitude: number | null; sqm: number | null; cloud_cover: number | null; moon_illumination: number | null }>;

  const start = Date.now();

  const qualityReport = assessDataQuality(ground);
  const filteredGround = filterReadings(ground, qualityReport);

  const result = computeBayesianAssessment({ viirsReadings: viirs, groundReadings: filteredGround });

  const changePoints = detectChangePoints(viirs);

  const metrics = db.prepare("SELECT * FROM site_metrics WHERE site_id = ?").get(siteId) as any;
  const correctedTrend = metrics?.corrected_trend ?? result.posteriorMean;
  const bortle = metrics?.bortle ?? 1;
  const crossingYear = metrics?.crossing_year ?? null;

  let processingTimeMs = Date.now() - start;

  let narrative: string | null = null;
  if (runLlm) {
    const llmStart = Date.now();
    narrative = await generateNarrative(
      { name: site.name, type: site.type, region: site.region, lat: site.lat, lon: site.lon },
      {
        posteriorMean: result.posteriorMean,
        posteriorStd: result.posteriorStd,
        posteriorInterval95Lower: result.posteriorInterval95Lower,
        posteriorInterval95Upper: result.posteriorInterval95Upper,
        agreementScore: result.agreementScore,
        dataQualityScore: result.dataQualityScore,
        groundReportCount: result.groundReportCount,
        viirsYearCount: result.viirsYearCount,
        anomalyFlags: result.anomalyFlags,
      },
      correctedTrend,
      bortle,
      crossingYear,
      viirs,
      filteredGround,
    ).catch((e: any) => {
      console.error(`[assess] LLM narrative failed for ${siteId}:`, e?.message ?? e);
      return null;
    });
    processingTimeMs += Date.now() - llmStart;
  }

  db.prepare(`
    INSERT OR REPLACE INTO ai_assessments
      (site_id, assessed_at, posterior_mean, posterior_std,
       posterior_interval_95_lower, posterior_interval_95_upper,
       agreement_score, data_quality_score,
       ground_report_count, viirs_year_count,
       anomaly_flags, processing_time_ms, narrative,
       change_points, quality_filtered_count, quality_report)
    VALUES (?, datetime('now'), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    siteId,
    result.posteriorMean,
    result.posteriorStd,
    result.posteriorInterval95Lower,
    result.posteriorInterval95Upper,
    result.agreementScore,
    result.dataQualityScore,
    result.groundReportCount,
    result.viirsYearCount,
    JSON.stringify(result.anomalyFlags),
    processingTimeMs,
    narrative,
    JSON.stringify(changePoints),
    qualityReport.filteredCount,
    JSON.stringify(qualityReport)
  );

  return { siteId, ...result, processingTimeMs, narrative, qualityReport, changePoints };
}

export async function assessAllSites(runLlm: boolean = false): Promise<AssessmentResult[]> {
  const sites = db.prepare("SELECT id FROM sites").all() as Array<{ id: string }>;
  const results = await Promise.all(sites.map(s => assessSite(s.id, runLlm)));
  return results.filter((r): r is AssessmentResult => r !== null);
}
