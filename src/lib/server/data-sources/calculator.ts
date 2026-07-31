export interface FusionInput {
  viirsReadings: Array<{ year: number; avg_radiance: number }>;
  groundReadings: Array<{ date: string; limiting_magnitude: number | null; sqm: number | null }>;
}

export interface FusionResult {
  viirsTrendPct: number;
  correctedTrendPct: number;
  bortle: number;
  crossingYear: number | null;
  confidence: "high" | "medium" | "low";
}

function trendPct(readings: Array<{ year: number; value: number }>): number {
  if (readings.length < 2) return 0;
  const n = readings.length;
  const sumX = readings.reduce((s, r) => s + r.year, 0);
  const sumY = readings.reduce((s, r) => s + r.value, 0);
  const sumXY = readings.reduce((s, r) => s + r.year * r.value, 0);
  const sumX2 = readings.reduce((s, r) => s + r.year * r.year, 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const meanY = sumY / n;
  return meanY > 0 ? (slope / meanY) * 100 : 0;
}

function bortleFromRadiance(radiance: number): number {
  if (radiance <= 0.01) return 1;
  if (radiance <= 0.05) return 2;
  if (radiance <= 0.15) return 3;
  if (radiance <= 0.35) return 4;
  if (radiance <= 0.75) return 5;
  if (radiance <= 1.5) return 6;
  if (radiance <= 3.0) return 7;
  if (radiance <= 6.0) return 8;
  return 9;
}

function sqmToRadiance(sqm: number): number {
  return Math.pow(10, (21.6 - sqm) / 2.5);
}

function limitingMagToRadiance(mag: number): number {
  const sqm = 7.93 - mag * 0.44;
  return sqmToRadiance(sqm);
}

function radianceToBortle(radiance: number): number {
  if (radiance <= 0.005) return 1;
  if (radiance <= 0.02) return 2;
  if (radiance <= 0.08) return 3;
  if (radiance <= 0.20) return 4;
  if (radiance <= 0.50) return 5;
  if (radiance <= 1.00) return 6;
  if (radiance <= 2.50) return 7;
  if (radiance <= 5.00) return 8;
  return 9;
}

export function computeMetrics(input: FusionInput): FusionResult {
  const viirsPoints = input.viirsReadings.map(r => ({ year: r.year, value: r.avg_radiance }));
  const viirsTrend = trendPct(viirsPoints);

  const groundRadiances: Array<{ year: number; value: number }> = [];
  for (const g of input.groundReadings) {
    const year = new Date(g.date).getFullYear();
    if (isNaN(year)) continue;
    if (g.sqm != null) {
      groundRadiances.push({ year, value: sqmToRadiance(g.sqm) });
    } else if (g.limiting_magnitude != null) {
      groundRadiances.push({ year, value: limitingMagToRadiance(g.limiting_magnitude) });
    }
  }

  const latestViirs = input.viirsReadings.length > 0
    ? input.viirsReadings[input.viirsReadings.length - 1].avg_radiance
    : 0.1;

  let groundMultiplier = 1;
  let confidence: "high" | "medium" | "low" = "low";

  if (groundRadiances.length >= 10) {
    confidence = "high";
    const groundTrend = trendPct(groundRadiances);
    if (groundTrend > viirsTrend) {
      groundMultiplier = 1 + (groundTrend - viirsTrend) / viirsTrend;
    }
  } else if (groundRadiances.length >= 3) {
    confidence = "medium";
    const groundTrend = trendPct(groundRadiances);
    if (groundTrend > viirsTrend) {
      groundMultiplier = 1 + 0.5 * (groundTrend - viirsTrend) / Math.max(viirsTrend, 0.1);
    }
  }

  const correctedTrend = Math.max(viirsTrend * groundMultiplier, viirsTrend);
  const bortle = radianceToBortle(latestViirs * (1 + correctedTrend / 100));

  let crossingYear: number | null = null;
  if (correctedTrend > 0 && bortle < 9) {
    const targetBortle = Math.min(bortle + 1, 9);
    const fromRad = latestViirs;
    const targetRad = fromRad * Math.pow(1 + correctedTrend / 100, 1);
    const yearsNeeded = Math.ceil(Math.log(targetRad / fromRad) / Math.log(1 + correctedTrend / 100));
    const currentYear = new Date().getFullYear();
    crossingYear = currentYear + yearsNeeded;
    if (crossingYear > 2100) crossingYear = null;
  }

  return {
    viirsTrendPct: Math.round(viirsTrend * 10) / 10,
    correctedTrendPct: Math.round(correctedTrend * 10) / 10,
    bortle: Math.round(bortle * 10) / 10,
    crossingYear,
    confidence,
  };
}
