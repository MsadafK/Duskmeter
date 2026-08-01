import db from "./db";
import { computeMetrics } from "./data-sources/calculator";

export function recalculateSite(siteId: string) {
  try {
    const viirs = db.prepare(
      "SELECT year, avg_radiance FROM viirs_readings WHERE site_id = ? ORDER BY year"
    ).all(siteId) as Array<{ year: number; avg_radiance: number }>;

    const ground = db.prepare(
      "SELECT date, limiting_magnitude, sqm FROM ground_readings WHERE site_id = ? ORDER BY date"
    ).all(siteId) as Array<{ date: string; limiting_magnitude: number | null; sqm: number | null }>;

    const metrics = computeMetrics({ viirsReadings: viirs, groundReadings: ground });

    db.prepare(`
      INSERT OR REPLACE INTO site_metrics (site_id, viirs_trend, corrected_trend, bortle, crossing_year, ground_confidence, computed_at)
      VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
    `).run(
      siteId,
      metrics.viirsTrendPct,
      metrics.correctedTrendPct,
      metrics.bortle,
      metrics.crossingYear,
      metrics.confidence
    );

    return metrics;
  } catch (e: any) {
    console.error(`[recalculate] ${siteId} failed: ${e?.message ?? e}`);
    return null;
  }
}
