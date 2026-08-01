import { json } from "@sveltejs/kit";
import db from "$lib/server/db";
import { seedDatabase } from "$lib/server/seed";

export function GET() {
  try {
    seedDatabase();

    const rows = db.prepare(`
      SELECT s.*, m.corrected_trend, m.bortle, m.crossing_year, m.ground_confidence
      FROM sites s
      LEFT JOIN site_metrics m ON m.site_id = s.id
    `).all() as Array<any>;

    const stable = rows.filter(r => r.corrected_trend <= 2).length;
    const watch = rows.filter(r => r.corrected_trend > 2 && r.corrected_trend <= 5).length;
    const critical = rows.filter(r => r.corrected_trend > 5).length;
    const avgTrend = rows.reduce((s, r) => s + (r.corrected_trend || 0), 0) / Math.max(rows.length, 1);
    const avgBortle = rows.reduce((s, r) => s + (r.bortle || 0), 0) / Math.max(rows.length, 1);

    const crossingYears = rows.filter(r => r.crossing_year != null).map(r => r.crossing_year);
    const avgCrossing = crossingYears.length > 0
      ? Math.round(crossingYears.reduce((s, y) => s + y, 0) / crossingYears.length)
      : null;

    return json({
      totalSites: rows.length,
      stable,
      watch,
      critical,
      avgCorrectedTrend: Math.round(avgTrend * 10) / 10,
      avgBortle: Math.round(avgBortle * 10) / 10,
      avgCrossingYear: avgCrossing,
    });
  } catch (e: any) {
    console.error(`[api/stats] failed: ${e?.message ?? e}`);
    return json({ error: "Internal error" }, { status: 500 });
  }
}
