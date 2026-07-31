import { json } from "@sveltejs/kit";
import db from "$lib/server/db";
import { seedDatabase } from "$lib/server/seed";
import { fetchViirsData } from "$lib/server/data-sources/viirs";
import { recalculateSite } from "$lib/server/recalculate";

export async function POST() {
  seedDatabase();
  const sites = db.prepare("SELECT id, lat, lon FROM sites").all() as Array<{ id: string; lat: number; lon: number }>;

  const results: Array<{ id: string; status: string; error?: string }> = [];

  for (const site of sites) {
    try {
      const viirs = await fetchViirsData(site.lat, site.lon);
      const upsert = db.prepare(`
        INSERT OR REPLACE INTO viirs_readings (site_id, year, avg_radiance, sample_count)
        VALUES (?, ?, ?, ?)
      `);
      for (const entry of viirs.yearly_values) {
        upsert.run(site.id, entry.year, entry.avg_radiance, entry.sample_count);
      }
      recalculateSite(site.id);
      results.push({ id: site.id, status: "ok" });
    } catch (e: any) {
      results.push({ id: site.id, status: "error", error: e.message });
    }
  }

  return json({ synced: results.length, results });
}
