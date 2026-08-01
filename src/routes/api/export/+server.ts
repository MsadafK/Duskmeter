import { json } from "@sveltejs/kit";
import db from "$lib/server/db";
import { stringifyCsv } from "$lib/server/export";

export async function GET({ url }) {
  try {
    const format = url.searchParams.get("format") ?? "csv";
    const sites = db.prepare(`
      SELECT s.*, m.viirs_trend, m.corrected_trend, m.bortle, m.crossing_year, m.ground_confidence
      FROM sites s
      LEFT JOIN site_metrics m ON m.site_id = s.id
    `).all() as any[];

    const rows = sites.map(s => ({
      site_id: s.id,
      name: s.name,
      lat: s.lat,
      lon: s.lon,
      type: s.type,
      region: s.region,
      viirs_trend_pct_per_year: s.viirs_trend ?? "",
      corrected_trend_pct_per_year: s.corrected_trend ?? "",
      bortle_class: s.bortle ?? "",
      projected_crossing_year: s.crossing_year ?? "",
      ground_confidence: s.ground_confidence ?? "",
      exported_at: new Date().toISOString(),
    }));

    if (format === "json") {
      return json(rows);
    }

    return new Response(stringifyCsv(rows), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="duskmeter-sites-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (e: any) {
    console.error(`[api/export] failed: ${e?.message ?? e}`);
    return json({ error: "Internal error" }, { status: 500 });
  }
}
