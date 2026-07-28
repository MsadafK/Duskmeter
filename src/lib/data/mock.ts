import type { SiteWithData, ViirsReading, GroundTruthReading } from "./types";

function viirs(site_id: string, base: number, change: number): ViirsReading[] {
  const r: ViirsReading[] = [];
  for (let y = 2012; y <= 2024; y++) {
    const d = (Math.random() - 0.5) * base * 0.12;
    const v = Math.max(0.05, base * (1 + change * (y - 2012) / 100) + d);
    r.push({ site_id, year: y, avg_radiance: Math.round(v * 100) / 100, sample_pixel_count: 200 + Math.floor(Math.random() * 800) });
  }
  return r;
}

function ground(site_id: string, mag: number): GroundTruthReading[] {
  const years = [2015, 2017, 2019, 2021, 2023, 2024];
  return years.map((y, i) => {
    const t = mag - (y - 2015) * 0.04 + (Math.random() - 0.5) * 0.6;
    return {
      site_id, date: y + "-0" + (3 + i) + "-15",
      limiting_magnitude: Math.round(Math.max(1.5, Math.min(7.5, t)) * 10) / 10,
      cloud_cover_pct: Math.floor(Math.random() * 40),
      moon_illumination_pct: Math.floor(Math.random() * 100)
    };
  });
}

function bortle(r: number): number {
  if (r < 0.2) return 1; if (r < 0.5) return 2; if (r < 1.0) return 3;
  if (r < 2.5) return 4; if (r < 5.0) return 5; if (r < 10) return 6;
  if (r < 25) return 7; if (r < 50) return 8; return 9;
}

const defs = [
  { id: "mauna-kea", name: "Mauna Kea Observatory", lat: 19.8207, lon: -155.468, type: "observatory" as const, region: "Hawaii, US", rad: 0.25, trend: 1.8, mag: 7.0 },
  { id: "cerro-paranal", name: "Cerro Paranal (ESO)", lat: -24.6274, lon: -70.4044, type: "observatory" as const, region: "Chile", rad: 0.08, trend: 0.4, mag: 7.3 },
  { id: "cherry-springs", name: "Cherry Springs State Park", lat: 41.6631, lon: -77.8219, type: "dark_sky_park" as const, region: "Pennsylvania, US", rad: 0.9, trend: 4.1, mag: 6.5 },
  { id: "seoul", name: "Seoul", lat: 37.5665, lon: 126.978, type: "city" as const, region: "South Korea", rad: 55, trend: 2.1, mag: 2.0 },
  { id: "kitt-peak", name: "Kitt Peak National Observatory", lat: 31.9583, lon: -111.5968, type: "observatory" as const, region: "US-Southwest", rad: 0.4, trend: 2.5, mag: 6.8 },
  { id: "death-valley", name: "Death Valley NP (Gold Tier)", lat: 36.5054, lon: -117.0795, type: "dark_sky_park" as const, region: "California, US", rad: 0.15, trend: 1.2, mag: 7.1 },
  { id: "headlands", name: "Headlands International Dark Sky Park", lat: 45.7745, lon: -84.7869, type: "dark_sky_park" as const, region: "Michigan, US", rad: 0.55, trend: 3.2, mag: 6.7 },
  { id: "la-palma", name: "Roque de los Muchachos", lat: 28.7577, lon: -17.885, type: "observatory" as const, region: "Canary Islands, Spain", rad: 0.3, trend: 1.5, mag: 6.9 },
  { id: "tokyo", name: "Tokyo", lat: 35.6762, lon: 139.6503, type: "city" as const, region: "Japan", rad: 72, trend: 1.8, mag: 1.8 },
  { id: "london", name: "London", lat: 51.5074, lon: -0.1278, type: "city" as const, region: "UK", rad: 45, trend: 0.9, mag: 2.5 },
  { id: "namibrand", name: "NamibRand Nature Reserve", lat: -24.9015, lon: 16.0405, type: "dark_sky_park" as const, region: "Namibia", rad: 0.06, trend: 0.3, mag: 7.4 },
  { id: "pic-du-midi", name: "Pic du Midi Observatory", lat: 42.9367, lon: 0.1422, type: "observatory" as const, region: "France", rad: 0.35, trend: 2.0, mag: 6.8 },
  { id: "aoraki", name: "Aoraki Mackenzie (Gold Tier)", lat: -43.7786, lon: 170.0925, type: "dark_sky_park" as const, region: "New Zealand", rad: 0.12, trend: 0.8, mag: 7.2 },
  { id: "hong-kong", name: "Hong Kong", lat: 22.3193, lon: 114.1694, type: "city" as const, region: "China", rad: 82, trend: 1.5, mag: 1.5 },
  { id: "siding-spring", name: "Siding Spring Observatory", lat: -31.2724, lon: 149.0614, type: "observatory" as const, region: "Australia", rad: 0.2, trend: 1.1, mag: 7.0 },
  { id: "alta", name: "Alta, Utah", lat: 40.5888, lon: -111.636, type: "user_submitted" as const, region: "Utah, US", rad: 0.8, trend: 2.8, mag: 6.4 },
];

function status(t: number, b: number): "stable" | "watch" | "critical" {
  if (b >= 7) return "critical"; if (t > 3) return "critical";
  if (t > 1.5 || b <= 2) return "watch"; return "stable";
}

function crossing(b: number, t: number): number | null {
  if (t <= 0 || b >= 9) return null;
  const n = [1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5].find(x => x > b);
  if (!n) return null;
  return 2024 + Math.max(1, Math.round((n - b) / (t / 10)));
}

export function buildSites(): SiteWithData[] {
  return defs.map(d => {
    const v = viirs(d.id, d.rad, d.trend);
    const g = ground(d.id, d.mag);
    const lr = v[v.length - 1].avg_radiance;
    const b = bortle(lr);
    const mm = Math.max(1.5, 7.5 - Math.log2(lr + 0.1) * 1.2);
    const cf = 1 + (7.0 - mm) / 10;
    const ct = Math.round(d.trend * cf * 10) / 10;
    return {
      ...d, viirs_readings: v, ground_readings: g, avg_radiance_2024: lr, status: status(ct, b),
      metrics: {
        site_id: d.id, corrected_brightness_trend_pct_per_year: ct,
        viirs_only_trend_pct_per_year: Math.round(d.trend * 10) / 10,
        bortle_class_estimate: b, projected_threshold_crossing_year: crossing(b, ct),
        confidence: d.trend > 2 ? "medium" : d.mag > 6.5 ? "high" : "low" as any
      }
    };
  });
}

export const sites = buildSites();
export function getRegions() { return [...new Set(sites.map(s => s.region))].sort(); }
export function getSiteTypes() { return [...new Set(sites.map(s => s.type))]; }
export function getGlobalStats() {
  const total = sites.length;
  const stable = sites.filter(s => s.status === "stable").length;
  const watch = sites.filter(s => s.status === "watch").length;
  const critical = sites.filter(s => s.status === "critical").length;
  const avgT = Math.round(sites.reduce((a, s) => a + s.metrics.corrected_brightness_trend_pct_per_year, 0) / total * 10) / 10;
  const avgB = Math.round(sites.reduce((a, s) => a + s.metrics.bortle_class_estimate, 0) / total * 10) / 10;
  const swc = sites.filter(s => s.metrics.projected_threshold_crossing_year);
  const avgC = swc.length ? Math.round(swc.reduce((a, s) => a + s.metrics.projected_threshold_crossing_year!, 0) / swc.length) : null;
  return { total, stable, watch, critical, avgTrend: avgT, avgBortle: avgB, avgCrossing: avgC, sitesWithCrossing: swc.length };
}