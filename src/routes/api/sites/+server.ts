import { json } from "@sveltejs/kit";
import db from "$lib/server/db";
import { seedDatabase } from "$lib/server/seed";

export function GET({ url }) {
  try {
    seedDatabase();

    const typeFilter = url.searchParams.get("type") || "all";
    const regionFilter = url.searchParams.get("region") || "all";
    const q = url.searchParams.get("q")?.toLowerCase() || "";

    const rows = db.prepare(`
      SELECT s.*, m.viirs_trend, m.corrected_trend, m.bortle, m.crossing_year, m.ground_confidence
      FROM sites s
      LEFT JOIN site_metrics m ON m.site_id = s.id
      WHERE 1=1
    `).all() as Array<any>;

    let filtered = rows;
    if (typeFilter !== "all") {
      filtered = filtered.filter(r => r.type === typeFilter);
    }
    if (regionFilter !== "all") {
      filtered = filtered.filter(r => r.region === regionFilter);
    }
    if (q) {
      filtered = filtered.filter(r => r.name.toLowerCase().includes(q));
    }

    return json(filtered.map(r => ({
      id: r.id,
      name: r.name,
      lat: r.lat,
      lon: r.lon,
      type: r.type,
      region: r.region,
      viirsTrend: r.viirs_trend,
      correctedTrend: r.corrected_trend,
      bortle: r.bortle,
      crossingYear: r.crossing_year,
      confidence: r.ground_confidence,
      status: r.corrected_trend > 5 ? "critical" : r.corrected_trend > 2 ? "watch" : "stable",
    })));
  } catch (e: any) {
    console.error(`[api/sites] failed: ${e?.message ?? e}`);
    return json({ error: "Internal error" }, { status: 500 });
  }
}
