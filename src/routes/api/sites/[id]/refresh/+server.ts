import { json } from "@sveltejs/kit";
import db from "$lib/server/db";
import { fetchViirsData } from "$lib/server/data-sources/viirs";
import { fetchGroundData } from "$lib/server/data-sources/globe-at-night";
import { recalculateSite } from "$lib/server/recalculate";

export async function POST({ params }) {
  const site = db.prepare("SELECT * FROM sites WHERE id = ?").get(params.id) as any;
  if (!site) return json({ error: "Not found" }, { status: 404 });

  const errors: string[] = [];

  try {
    const viirs = await fetchViirsData(site.lat, site.lon);
    const upsert = db.prepare(`
      INSERT OR REPLACE INTO viirs_readings (site_id, year, avg_radiance, sample_count)
      VALUES (?, ?, ?, ?)
    `);
    for (const entry of viirs.yearly_values) {
      upsert.run(params.id, entry.year, entry.avg_radiance, entry.sample_count);
    }
  } catch (e: any) {
    errors.push(`VIIRS fetch failed: ${e.message}`);
  }

  try {
    const ground = await fetchGroundData(site.lat, site.lon);
    const insert = db.prepare(`
      INSERT INTO ground_readings (site_id, date, limiting_magnitude, sqm, cloud_cover, moon_illumination, source)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const obs of ground) {
      insert.run(params.id, obs.date, obs.limiting_magnitude, obs.sqm, obs.cloud_cover, obs.moon_illumination, "globe-at-night");
    }
  } catch (e: any) {
    errors.push(`Ground data fetch failed: ${e.message}`);
  }

  const metrics = recalculateSite(params.id);

  return json({ siteId: params.id, metrics, errors });
}
