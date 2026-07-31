export interface GroundReading {
  id?: number;
  date: string;
  limiting_magnitude: number | null;
  sqm: number | null;
  cloud_cover: number | null;
  moon_illumination: number | null;
}

export interface PerReportQuality {
  readingId: number;
  qualityScore: number;
  moonPenalty: number;
  cloudPenalty: number;
  dualReport: boolean;
  keep: boolean;
}

export interface QualityReport {
  totalCount: number;
  filteredCount: number;
  perReportScores: PerReportQuality[];
  avgQualityScore: number;
  rejectionReason: string | null;
}

function limitingMagToRadiance(mag: number): number {
  const sqm = 7.93 - mag * 0.44;
  return Math.pow(10, (21.6 - sqm) / 2.5);
}

function sqmToRadiance(sqm: number): number {
  return Math.pow(10, (21.6 - sqm) / 2.5);
}

export function assessDataQuality(readings: GroundReading[]): QualityReport {
  if (readings.length === 0) {
    return { totalCount: 0, filteredCount: 0, perReportScores: [], avgQualityScore: 0, rejectionReason: null };
  }

  const perReportScores: PerReportQuality[] = [];
  let totalScore = 0;

  for (const r of readings) {
    const moonPenalty = r.moon_illumination != null
      ? Math.min(r.moon_illumination / 100, 1)
      : 0.3;

    const cloudPenalty = r.cloud_cover != null
      ? Math.min(r.cloud_cover / 100, 1)
      : 0.2;

    let consistencyBonus = 0;
    if (r.sqm != null && r.limiting_magnitude != null) {
      consistencyBonus = 0.1;
    }

    const qualityScore = (1 - moonPenalty) * (1 - cloudPenalty) + consistencyBonus;
    const finalScore = Math.max(0, Math.min(1, qualityScore));
    const keep = finalScore >= 0.3;

    perReportScores.push({
      readingId: r.id ?? 0,
      qualityScore: Math.round(finalScore * 100) / 100,
      moonPenalty: Math.round(moonPenalty * 100) / 100,
      cloudPenalty: Math.round(cloudPenalty * 100) / 100,
      dualReport: r.sqm != null && r.limiting_magnitude != null,
      keep,
    });
    totalScore += finalScore;
  }

  const filteredCount = perReportScores.filter(s => s.keep).length;
  const avgQualityScore = totalScore / readings.length;

  let rejectionReason: string | null = null;
  if (filteredCount === 0 && readings.length > 0) {
    rejectionReason = "All ground reports rejected by quality filters (high moon/cloud or inconsistent)";
  } else if (filteredCount < 3 && readings.length >= 3) {
    rejectionReason = `Only ${filteredCount}/${readings.length} ground reports passed quality filtering`;
  }

  return {
    totalCount: readings.length,
    filteredCount,
    perReportScores,
    avgQualityScore: Math.round(avgQualityScore * 100) / 100,
    rejectionReason,
  };
}

export function filterReadings(readings: GroundReading[], qualityReport?: QualityReport): GroundReading[] {
  const report = qualityReport ?? assessDataQuality(readings);
  return readings.filter((_, i) => report.perReportScores[i]?.keep ?? true);
}
