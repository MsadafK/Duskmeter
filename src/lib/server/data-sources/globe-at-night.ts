import { readFile, writeFile, mkdir } from "fs/promises";
import path from "path";

const CACHE_DIR = path.join(process.cwd(), "data", "gan");
const memoryCache = new Map<string, any[]>();

export interface GroundObservation {
  date: string;
  limiting_magnitude: number | null;
  sqm: number | null;
  cloud_cover: number | null;
  moon_illumination: number | null;
}

export interface GroundFetchResult {
  observations: GroundObservation[];
  errors: string[];
  yearsLoaded: number[];
}

const DOCUMENT_IDS: Record<number, string> = {
  2025: "1189",
  2024: "925",
  2023: "638",
  2022: "432",
};

const YEARS = [2025, 2024, 2023, 2022];

export function cloudToPct(value: string): number | null {
  const v = (value || "").toLowerCase().trim();
  if (!v) return null;
  if (v.includes("mostly clear")) return 15;
  if (v.includes("clear")) return 0;
  if (v.includes("partly")) return 35;
  if (v.includes("mostly cloudy")) return 65;
  if (v.includes("cloudy") || v.includes("overcast")) return 85;
  return 50;
}

function parseNum(value: any): number | null {
  if (value == null) return null;
  const n = parseFloat(String(value));
  return Number.isFinite(n) ? n : null;
}

async function discoverDocumentIds(): Promise<Record<number, string>> {
  const ids = { ...DOCUMENT_IDS };
  try {
    const res = await fetch("https://globeatnight.org/maps-data/", {
      headers: { "Accept": "text/html" },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`maps-data returned ${res.status}`);
    const html = await res.text();
    const re = /\/documents\/(\d+)\/GaN(\d{4})\.json/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(html)) !== null) {
      ids[parseInt(m[2], 10)] = m[1];
    }
  } catch (e: any) {
    // hardcoded ids remain as fallback
  }
  return ids;
}

async function downloadYear(year: number, documentId: string): Promise<number> {
  const cacheKey = `observations-${year}`;
  const cachePath = path.join(CACHE_DIR, cacheKey + ".json");

  try {
    const cached = await readFile(cachePath, "utf8");
    const parsed = JSON.parse(cached);
    if (Array.isArray(parsed) && parsed.length > 0) {
      memoryCache.set(cacheKey, parsed);
      return parsed.length;
    }
  } catch {
    // no valid cache — download
  }

  const url = `https://globeatnight.org/documents/${documentId}/GaN${year}.json`;
  const res = await fetch(url, {
    headers: { "Accept": "application/json" },
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error(`GaN ${year} download returned ${res.status}`);

  const data: any[] = await res.json();
  memoryCache.set(cacheKey, data);

  // Best-effort disk cache: never let a read-only fs fail the download.
  try {
    await mkdir(CACHE_DIR, { recursive: true });
    await writeFile(cachePath, JSON.stringify(data));
  } catch {
    // in-memory cache still holds the data
  }
  return data.length;
}

async function loadObservations(year: number): Promise<Array<any>> {
  const cacheKey = `observations-${year}`;
  const mem = memoryCache.get(cacheKey);
  if (mem) return mem;

  const cachePath = path.join(CACHE_DIR, cacheKey + ".json");
  try {
    const raw = await readFile(cachePath, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      memoryCache.set(cacheKey, parsed);
      return parsed;
    }
    return [];
  } catch {
    return [];
  }
}

function toGroundObservation(item: any): GroundObservation | null {
  const lat = parseNum(item.Latitude);
  const lon = parseNum(item.Longitude);
  if (lat == null || lon == null) return null;

  const date = item.LocalDate || item.UTDate || item.date || "";
  if (!date) return null;

  const limiting_magnitude = parseNum(item.LimitingMag) ?? parseNum(item.magnitude);
  const sqm = parseNum(item.SQMReading) ?? parseNum(item.sqm);
  if (limiting_magnitude == null && sqm == null) return null;

  return {
    date,
    limiting_magnitude,
    sqm,
    cloud_cover: cloudToPct(item.CloudCover),
    moon_illumination: null,
  };
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export async function fetchGroundData(
  lat: number,
  lon: number,
  radiusKm: number = 50
): Promise<GroundObservation[]> {
  const result = await fetchGroundDataDetailed(lat, lon, radiusKm);
  return result.observations;
}

export async function fetchGroundDataDetailed(
  lat: number,
  lon: number,
  radiusKm: number = 50
): Promise<GroundFetchResult> {
  const errors: string[] = [];
  const yearsLoaded: number[] = [];

  try {
    const ids = await discoverDocumentIds();

    for (const year of YEARS) {
      const docId = ids[year];
      if (!docId) continue;
      try {
        const count = await downloadYear(year, docId);
        yearsLoaded.push(year);
      } catch (e: any) {
        errors.push(`${year}: ${e.message}`);
      }
    }
  } catch (e: any) {
    errors.push(`GaN setup failed: ${e.message}`);
  }

  const observations: GroundObservation[] = [];
  for (const year of yearsLoaded) {
    try {
      const items = await loadObservations(year);
      for (const item of items) {
        const obs = toGroundObservation(item);
        if (!obs) continue;
        const oLat = parseNum(item.Latitude);
        const oLon = parseNum(item.Longitude);
        if (oLat == null || oLon == null) continue;
        if (haversineKm(lat, lon, oLat, oLon) <= radiusKm) {
          observations.push(obs);
        }
      }
    } catch (e: any) {
      errors.push(`GaN ${year} parse failed: ${e.message}`);
    }
  }

  observations.sort((a, b) => a.date.localeCompare(b.date));
  return { observations, errors, yearsLoaded };
}
