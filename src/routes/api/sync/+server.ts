import { json } from "@sveltejs/kit";
import db, { getSyncState, setSyncState } from "$lib/server/db";
import { seedDatabase } from "$lib/server/seed";
import { fetchViirsData } from "$lib/server/data-sources/viirs";
import { fetchGroundDataDetailed } from "$lib/server/data-sources/globe-at-night";
import { recalculateSite } from "$lib/server/recalculate";

const STALE_MS = 60 * 60 * 1000;

interface SiteResult {
  id: string;
  name: string;
  viirsSource: string;
  viirsYears: number[];
  groundReports: number;
  groundYears: number[];
  errors: string[];
  ok: boolean;
}

export async function POST({ url }) {
  const force = url.searchParams.get("force") === "true";
  const lastSync = getSyncState("last_sync_at");
  if (!force && lastSync) {
    const elapsed = Date.now() - Date.parse(lastSync);
    if (elapsed < STALE_MS) {
      return json({ synced: 0, total: 0, stale: true, lastSync }, { status: 200 });
    }
  }

  seedDatabase();
  const sites = db.prepare("SELECT id, name, lat, lon, type FROM sites").all() as Array<{
    id: string; name: string; lat: number; lon: number; type: string;
  }>;

  const results: SiteResult[] = [];

  for (const site of sites) {
    const siteResult: SiteResult = {
      id: site.id,
      name: site.name,
      viirsSource: "unknown",
      viirsYears: [],
      groundReports: 0,
      groundYears: [],
      errors: [],
      ok: true,
    };

    try {
      const viirs = await fetchViirsData(site);
      siteResult.viirsSource = viirs.source;
      siteResult.viirsYears = viirs.availableYears;
      siteResult.errors.push(...viirs.errors);

      if (viirs.yearly_values.length > 0) {
        const upsert = db.prepare(`
          INSERT OR REPLACE INTO viirs_readings (site_id, year, avg_radiance, sample_count)
          VALUES (?, ?, ?, ?)
        `);
        const tx = db.transaction((rows: any[]) => {
          for (const entry of rows) upsert.run(site.id, entry.year, entry.avg_radiance, entry.sample_count);
        });
        tx(viirs.yearly_values);
      }
    } catch (e: any) {
      const msg = `VIIRS fetch failed: ${e.message}`;
      console.error(`[sync] ${site.id} VIIRS:`, e);
      siteResult.errors.push(msg);
      siteResult.ok = false;
    }

    try {
      const ground = await fetchGroundDataDetailed(site.lat, site.lon);
      siteResult.groundYears = ground.yearsLoaded;
      siteResult.errors.push(...ground.errors);

      if (ground.observations.length > 0) {
        const insert = db.prepare(`
          INSERT INTO ground_readings (site_id, date, limiting_magnitude, sqm, cloud_cover, moon_illumination, source)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `);
        const tx = db.transaction((rows: any[]) => {
          for (const obs of rows) {
            insert.run(site.id, obs.date, obs.limiting_magnitude, obs.sqm, obs.cloud_cover, obs.moon_illumination, "globe-at-night");
          }
        });
        tx(ground.observations);
      }
      siteResult.groundReports = ground.observations.length;
    } catch (e: any) {
      const msg = `Ground data fetch failed: ${e.message}`;
      console.error(`[sync] ${site.id} ground:`, e);
      siteResult.errors.push(msg);
      siteResult.ok = false;
    }

    try {
      recalculateSite(site.id);
    } catch (e: any) {
      const msg = `Metric recalculation failed: ${e.message}`;
      console.error(`[sync] ${site.id} metrics:`, e);
      siteResult.errors.push(msg);
      siteResult.ok = false;
    }

    results.push(siteResult);
  }

  const okCount = results.filter(r => r.ok).length;
  setSyncState("last_sync_at", new Date().toISOString());
  return json({
    synced: okCount,
    total: results.length,
    startedAt: new Date().toISOString(),
    results,
  });
}
