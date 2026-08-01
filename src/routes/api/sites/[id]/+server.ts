import { json } from "@sveltejs/kit";
import db from "$lib/server/db";
import { recalculateSite } from "$lib/server/recalculate";

function safeParse(value: string | null | undefined): any {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export function GET({ params }) {
  try {
    const site = db.prepare("SELECT * FROM sites WHERE id = ?").get(params.id) as any;
    if (!site) return json({ error: "Not found" }, { status: 404 });

    recalculateSite(params.id);

  const viirs = db.prepare(
    "SELECT year, avg_radiance, sample_count FROM viirs_readings WHERE site_id = ? ORDER BY year"
  ).all(params.id);

  const ground = db.prepare(
    "SELECT id, date, limiting_magnitude, sqm, cloud_cover, moon_illumination, source FROM ground_readings WHERE site_id = ? ORDER BY date"
  ).all(params.id);

  const metrics = db.prepare("SELECT * FROM site_metrics WHERE site_id = ?").get(params.id) as any;
  const alerts = db.prepare(
    "SELECT * FROM alerts WHERE site_id = ? AND acknowledged = 0 ORDER BY triggered_at DESC"
  ).all(params.id) as any[];
  const assessment = db.prepare(
    "SELECT * FROM ai_assessments WHERE site_id = ?"
  ).get(params.id) as any;

  return json({
    id: site.id,
    name: site.name,
    lat: site.lat,
    lon: site.lon,
    type: site.type,
    region: site.region,
    viirsReadings: viirs,
    groundReadings: ground,
    metrics: metrics ? {
      viirsTrend: metrics.viirs_trend,
      correctedTrend: metrics.corrected_trend,
      bortle: metrics.bortle,
      crossingYear: metrics.crossing_year,
      confidence: metrics.ground_confidence,
      computedAt: metrics.computed_at,
    } : null,
    status: metrics && metrics.corrected_trend > 5 ? "critical"
      : metrics && metrics.corrected_trend > 2 ? "watch" : "stable",
    assessment: assessment ? {
      assessedAt: assessment.assessed_at,
      posteriorMean: assessment.posterior_mean,
      posteriorStd: assessment.posterior_std,
      posteriorInterval95Lower: assessment.posterior_interval_95_lower,
      posteriorInterval95Upper: assessment.posterior_interval_95_upper,
      agreementScore: assessment.agreement_score,
      dataQualityScore: assessment.data_quality_score,
      groundReportCount: assessment.ground_report_count,
      viirsYearCount: assessment.viirs_year_count,
      anomalyFlags: assessment.anomaly_flags ? safeParse(assessment.anomaly_flags) : [],
      processingTimeMs: assessment.processing_time_ms,
      narrative: assessment.narrative ?? null,
      qualityFilteredCount: assessment.quality_filtered_count ?? null,
      qualityReport: assessment.quality_report ? safeParse(assessment.quality_report) : null,
      changePoints: assessment.change_points ? safeParse(assessment.change_points) : null,
    } : null,
    alerts: alerts.map(a => ({
      id: a.id,
      alertType: a.alert_type,
      severity: a.severity,
      message: a.message,
      details: a.details ? safeParse(a.details) : null,
      triggeredAt: a.triggered_at,
    })),
  });
  } catch (e: any) {
    console.error(`[api/sites/${params.id}] failed: ${e?.message ?? e}`);
    return json({ error: "Internal error" }, { status: 500 });
  }
}
