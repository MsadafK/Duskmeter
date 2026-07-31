interface RawRadianceData {
  lat: number;
  lon: number;
  yearly_values: Array<{ year: number; avg_radiance: number; sample_count: number }>;
}

export async function fetchViirsData(lat: number, lon: number): Promise<RawRadianceData> {
  const url = `https://lighttrends.lightpollutionmap.info/query?lat=${lat}&lon=${lon}&format=json`;
  const res = await fetch(url, { headers: { "Accept": "application/json" } });

  if (!res.ok) {
    throw new Error(`LightTrends API returned ${res.status}`);
  }

  const data = await res.json();
  const yearly_values: RawRadianceData["yearly_values"] = [];

  if (Array.isArray(data)) {
    for (const entry of data) {
      if (entry.year && entry.avg_radiance != null) {
        yearly_values.push({
          year: entry.year,
          avg_radiance: entry.avg_radiance,
          sample_count: entry.sample_count ?? 1,
        });
      }
    }
  } else if (data.years && Array.isArray(data.years)) {
    for (const entry of data.years) {
      yearly_values.push({
        year: entry.year,
        avg_radiance: entry.avg_radiance,
        sample_count: entry.sample_count ?? 1,
      });
    }
  }

  return { lat, lon, yearly_values };
}
