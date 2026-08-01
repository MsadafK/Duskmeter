import { json } from "@sveltejs/kit";
import db from "$lib/server/db";
import { fetchViirsData } from "$lib/server/data-sources/viirs";
import { fetchGroundDataDetailed } from "$lib/server/data-sources/globe-at-night";
import { recalculateSite } from "$lib/server/recalculate";

export async function POST({ params }) {
  const site = db.prepare("SELECT * FROM sites WHERE id = ?").get(params.id) as any;
  if (!site) return json({ error: "Not found" }, { status: 404 });

  const errors: string[] = [];
  let viirsSource: string | null = null;
  let groundYears: number[] = [];

  try {
    const viirs = await fetchViirsData(site);
    viirsSource = viirs.source;
    errors.push(...viirs.errors);
    if (viirs.yearly_values.length > 0) {
      const upsert = db.prepare(`
        INSERT OR REPLACE INTO viirs_readings (site_id, year, avg_radiance, sample_count)
        VALUES (?, ?, ?, ?)
      `);
      const tx = db.transaction((rows: any[]) => {
        for (const entry of rows) upsert.run(params.id, entry.year, entry.avg_radiance, entry.sample_count);
      });
      tx(viirs.yearly_values);
    }
  } catch (e: any) {
    const msg = `VIIRS fetch failed: ${e.message}`;
    console.error(`[refresh] ${params.id} VIIRS:`, e);
    errors.push(msg);
  }

  try {
    const ground = await fetchGroundDataDetailed(site.lat, site.lon);
    groundYears = ground.yearsLoaded;
    errors.push(...ground.errors);
    if (ground.observations.length > 0) {
      const insert = db.prepare(`
        INSERT INTO ground_readings (site_id, date, limiting_magnitude, sqm, cloud_cover, moon_illumination, source)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      const tx = db.transaction((rows: any[]) => {
        for (const obs of rows) {
          insert.run(params.id, obs.date, obs.limiting_magnitude, obs.sqm, obs.cloud_cover, obs.moon_illumination, "globe-at-night");
        }
      });
      tx(ground.observations);
    }
  } catch (e: any) {
    const msg = `Ground data fetch failed: ${e.message}`;
    console.error(`[refresh] ${params.id} ground:`, e);
    errors.push(msg);
  }

  let metrics: any = null;
  try {
    metrics = recalculateSite(params.id);
  } catch (e: any) {
    const msg = `Metric recalculation failed: ${e.message}`;
    console.error(`[refresh] ${params.id} metrics:`, e);
    errors.push(msg);
  }

  return json({ siteId: params.id, viirsSource, groundYears, metrics, errors });
}
