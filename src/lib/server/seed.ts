import db from "./db";
import { computeMetrics } from "./data-sources/calculator";

export interface SeedSite {
  id: string; name: string; lat: number; lon: number;
  type: string; region: string;
}

const defaultSites: SeedSite[] = [
  { id: "mauna-kea", name: "Mauna Kea", lat: 19.82, lon: -155.47, type: "observatory", region: "North America" },
  { id: "cerro-paranal", name: "Cerro Paranal", lat: -24.63, lon: -70.40, type: "observatory", region: "South America" },
  { id: "cherry-springs", name: "Cherry Springs State Park", lat: 41.66, lon: -77.82, type: "dark_sky_park", region: "North America" },
  { id: "kitt-peak", name: "Kitt Peak National Observatory", lat: 31.96, lon: -111.60, type: "observatory", region: "North America" },
  { id: "death-valley", name: "Death Valley", lat: 36.24, lon: -116.83, type: "dark_sky_park", region: "North America" },
  { id: "la-palma", name: "La Palma", lat: 28.68, lon: -17.86, type: "observatory", region: "Europe" },
  { id: "namibrand", name: "NamibRand Nature Reserve", lat: -24.92, lon: 16.05, type: "dark_sky_park", region: "Africa" },
  { id: "pic-du-midi", name: "Pic du Midi", lat: 42.94, lon: 0.14, type: "observatory", region: "Europe" },
  { id: "aoraki", name: "Aoraki Mackenzie", lat: -43.73, lon: 170.10, type: "dark_sky_park", region: "Oceania" },
  { id: "siding-spring", name: "Siding Spring Observatory", lat: -31.27, lon: 149.06, type: "observatory", region: "Oceania" },
  { id: "alta", name: "Alta Observatory", lat: 69.78, lon: 21.97, type: "observatory", region: "Europe" },
  { id: "headlands", name: "Headlands International Dark Sky Park", lat: 45.37, lon: -84.60, type: "dark_sky_park", region: "North America" },
];

export function getDefaultSites(): SeedSite[] {
  return defaultSites;
}

export function seedDatabase(): boolean {
  try {
    const existing = db.prepare("SELECT COUNT(*) as count FROM sites").get() as { count: number };
    if (existing.count > 0) return true;

  const insert = db.prepare(`
    INSERT OR IGNORE INTO sites (id, name, lat, lon, type, region)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertViirs = db.prepare(`
    INSERT OR REPLACE INTO viirs_readings (site_id, year, avg_radiance, sample_count)
    VALUES (?, ?, ?, ?)
  `);

  const insertGround = db.prepare(`
    INSERT INTO ground_readings (site_id, date, limiting_magnitude, sqm, cloud_cover, moon_illumination, source)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMetrics = db.prepare(`
    INSERT OR REPLACE INTO site_metrics (site_id, viirs_trend, corrected_trend, bortle, crossing_year, ground_confidence)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const transaction = db.transaction(() => {
    for (const site of defaultSites) {
      insert.run(site.id, site.name, site.lat, site.lon, site.type, site.region);

      const baseRadiance = site.type === "observatory"
        ? 0.05 + Math.random() * 0.3
        : site.type === "dark_sky_park"
          ? 0.02 + Math.random() * 0.15
          : 0.1 + Math.random() * 2.0;

      const viirsReadings: Array<{ year: number; avg_radiance: number }> = [];
      for (let year = 2012; year <= 2024; year++) {
        const drift = 1 + (year - 2012) * (0.005 + Math.random() * 0.015);
        const noise = 1 + (Math.random() - 0.5) * 0.08;
        const radiance = baseRadiance * drift * noise;
        viirsReadings.push({ year, avg_radiance: Math.round(radiance * 10000) / 10000 });
        insertViirs.run(site.id, year, Math.round(radiance * 10000) / 10000, Math.floor(10 + Math.random() * 20));
      }

      const groundReadings: Array<{ date: string; limiting_magnitude: number | null; sqm: number | null }> = [];
      const readingCount = 3 + Math.floor(Math.random() * 8);
      for (let i = 0; i < readingCount; i++) {
        const year = 2015 + Math.floor(Math.random() * 10);
        const month = 1 + Math.floor(Math.random() * 12);
        const day = 1 + Math.floor(Math.random() * 28);
        const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const limitMag = 4 + Math.random() * 3;
        const sqm = 19 + Math.random() * 3;

        groundReadings.push({
          date: dateStr,
          limiting_magnitude: Math.round(limitMag * 10) / 10,
          sqm: Math.round(sqm * 10) / 10,
        });

        insertGround.run(
          site.id, dateStr,
          Math.round(limitMag * 10) / 10,
          Math.round(sqm * 10) / 10,
          Math.round(Math.random() * 30),
          Math.round(Math.random() * 100),
          "seed"
        );
      }

      const metrics = computeMetrics({ viirsReadings, groundReadings });
      insertMetrics.run(
        site.id,
        metrics.viirsTrendPct,
        metrics.correctedTrendPct,
        metrics.bortle,
        metrics.crossingYear,
        metrics.confidence
      );
    }
  });

  transaction();
  console.log(`Seeded ${defaultSites.length} sites`);
  return true;
  } catch (e: any) {
    console.error(`[seed] failed: ${e?.message ?? e}`);
    return false;
  }
}
