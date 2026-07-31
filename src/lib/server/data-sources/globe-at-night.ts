export interface GroundObservation {
  date: string;
  limiting_magnitude: number | null;
  sqm: number | null;
  cloud_cover: number | null;
  moon_illumination: number | null;
}

export async function fetchGroundData(
  lat: number, lon: number,
  radiusKm = 50
): Promise<GroundObservation[]> {
  const url = `https://www.globeatnight.org/api/v1/observations?lat=${lat}&lng=${lon}&radius=${radiusKm}&limit=500`;
  const res = await fetch(url, { headers: { "Accept": "application/json" } });

  if (!res.ok) {
    throw new Error(`Globe at Night API returned ${res.status}`);
  }

  const data = await res.json();
  const observations: GroundObservation[] = [];

  const items = Array.isArray(data) ? data : data.observations ?? [];
  for (const item of items) {
    observations.push({
      date: item.date ?? item.observed_on ?? "",
      limiting_magnitude: item.limiting_magnitude ?? item.magnitude ?? null,
      sqm: item.sqm ?? null,
      cloud_cover: item.cloud_cover ?? null,
      moon_illumination: item.moon_illumination ?? null,
    });
  }

  return observations;
}
