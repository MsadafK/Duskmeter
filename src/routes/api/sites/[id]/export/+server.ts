import db from "$lib/server/db";
import { stringifyCsv } from "$lib/server/export";

export async function GET({ params, url }) {
  try {
    const site = db.prepare("SELECT * FROM sites WHERE id = ?").get(params.id) as any;
    if (!site) {
      return new Response("Not found", { status: 404 });
    }

    const format = url.searchParams.get("format") ?? "csv";

    const viirs = db.prepare(
      "SELECT year, avg_radiance, sample_count FROM viirs_readings WHERE site_id = ? ORDER BY year"
    ).all(params.id) as any[];

    const ground = db.prepare(`
      SELECT date, limiting_magnitude, sqm, cloud_cover, moon_illumination, source
      FROM ground_readings WHERE site_id = ? ORDER BY date
    `).all(params.id) as any[];

    const assessment = db.prepare("SELECT * FROM ai_assessments WHERE site_id = ?").get(params.id) as any;
    const metrics = db.prepare("SELECT * FROM site_metrics WHERE site_id = ?").get(params.id) as any;

    if (format === "json") {
      return new Response(JSON.stringify({ site, metrics, viirs, ground, assessment }, null, 2), {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": `attachment; filename="duskmeter-${params.id}.json"`,
        },
      });
    }

    const rows = [
      ...viirs.map(v => ({
        kind: "viirs",
        site_id: params.id,
        year: v.year,
        avg_radiance_nW_cm2_sr: v.avg_radiance,
        sample_pixel_count: v.sample_count,
        date: "",
        limiting_magnitude: "",
        sqm: "",
        cloud_cover_pct: "",
      })),
      ...ground.map(g => ({
        kind: "ground",
        site_id: params.id,
        year: g.date ? g.date.slice(0, 4) : "",
        avg_radiance_nW_cm2_sr: "",
        sample_pixel_count: "",
        date: g.date,
        limiting_magnitude: g.limiting_magnitude ?? "",
        sqm: g.sqm ?? "",
        cloud_cover_pct: g.cloud_cover ?? "",
      })),
    ];

    return new Response(stringifyCsv(rows), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="duskmeter-${params.id}.csv"`,
      },
    });
  } catch (e: any) {
    console.error(`[api/sites/${params.id}/export] failed: ${e?.message ?? e}`);
    return new Response("Internal error", { status: 500 });
  }
}
