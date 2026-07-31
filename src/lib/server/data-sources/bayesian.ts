export interface BayesianInput {
  viirsReadings: Array<{ year: number; avg_radiance: number }>;
  groundReadings: Array<{ date: string; limiting_magnitude: number | null; sqm: number | null; cloud_cover: number | null; moon_illumination: number | null }>;
}

export interface BayesianResult {
  posteriorMean: number;
  posteriorStd: number;
  posteriorInterval95Lower: number;
  posteriorInterval95Upper: number;
  agreementScore: number;
  dataQualityScore: number;
  groundReportCount: number;
  viirsYearCount: number;
  anomalyFlags: string[];
}

function tQuantile(p: number, df: number): number {
  if (df <= 0) return 1.96;
  if (df > 120) return 1.96;
  const z = p > 0.975 ? 2.326 : p > 0.95 ? 1.645 : p > 0.9 ? 1.282 : 1.96;
  const a = 1 / (df - 0.5);
  const b = 48 / (df * df * a);
  const x = z * Math.sqrt(a * (1 + b)) + (a * z * z * z + 3 * z) / (6 * df);
  if (p === 0.975) return x;
  if (p === 0.95) return x * 1.1;
  if (p === 0.9) return x * 1.3;
  return x;
}

function bayesianRegression(
  xs: number[],
  ys: number[],
  priorMean0: number = 0,
  priorMean1: number = 0,
  priorVar0: number = 100,
  priorVar1: number = 1,
  priorA: number = 2,
  priorB: number = 2
): { slope: number; slopeStd: number; ci95Lower: number; ci95Upper: number } | null {
  const n = xs.length;
  if (n < 3) return null;

  const xMean = xs.reduce((s, v) => s + v, 0) / n;
  const centered = xs.map(x => x - xMean);

  const sumX = centered.reduce((s, v) => s + v, 0);
  const sumY = ys.reduce((s, v) => s + v, 0);
  const sumX2 = centered.reduce((s, v) => s + v * v, 0);
  const sumY2 = ys.reduce((s, v) => s + v * v, 0);
  const sumXY = centered.reduce((s, v, i) => s + v * ys[i], 0);

  const V0Inv = [[1 / priorVar0, 0], [0, 1 / priorVar1]];
  const XtX = [[n, sumX], [sumX, sumX2]];
  const VnInv = [
    [V0Inv[0][0] + XtX[0][0], V0Inv[0][1] + XtX[0][1]],
    [V0Inv[1][0] + XtX[1][0], V0Inv[1][1] + XtX[1][1]]
  ];
  const det = VnInv[0][0] * VnInv[1][1] - VnInv[0][1] * VnInv[1][0];
  if (Math.abs(det) < 1e-15) return null;
  const Vn = [
    [VnInv[1][1] / det, -VnInv[0][1] / det],
    [-VnInv[1][0] / det, VnInv[0][0] / det]
  ];

  const b0 = [priorMean0, priorMean1];
  const V0Inv_b0 = [V0Inv[0][0] * b0[0] + V0Inv[0][1] * b0[1], V0Inv[1][0] * b0[0] + V0Inv[1][1] * b0[1]];
  const Xty = [sumY, sumXY];
  const bn = [
    Vn[0][0] * (V0Inv_b0[0] + Xty[0]) + Vn[0][1] * (V0Inv_b0[1] + Xty[1]),
    Vn[1][0] * (V0Inv_b0[0] + Xty[0]) + Vn[1][1] * (V0Inv_b0[1] + Xty[1])
  ];

  const an = priorA + n;
  const term1 = b0[0] * V0Inv_b0[0] + b0[1] * V0Inv_b0[1];
  const VnInv_bn = [VnInv[0][0] * bn[0] + VnInv[0][1] * bn[1], VnInv[1][0] * bn[0] + VnInv[1][1] * bn[1]];
  const term2 = bn[0] * VnInv_bn[0] + bn[1] * VnInv_bn[1];
  const bnVal = priorB + sumY2 + term1 - term2;

  const slope = bn[1];
  const slopeVar = (bnVal / an) * Vn[1][1];
  const slopeStd = Math.sqrt(slopeVar);
  const tVal = tQuantile(0.975, an);

  return {
    slope,
    slopeStd,
    ci95Lower: slope - tVal * slopeStd,
    ci95Upper: slope + tVal * slopeStd
  };
}

function sqmToRadiance(sqm: number): number {
  return Math.pow(10, (21.6 - sqm) / 2.5);
}

function limitingMagToRadiance(mag: number): number {
  const sqm = 7.93 - mag * 0.44;
  return sqmToRadiance(sqm);
}

export function computeBayesianAssessment(input: BayesianInput): BayesianResult {
  const start = Date.now();

  const viirsPoints = input.viirsReadings
    .filter(r => r.avg_radiance > 0)
    .map(r => ({ year: r.year, radiance: r.avg_radiance }));

  const groundPoints: Array<{ year: number; radiance: number; quality: number }> = [];
  for (const g of input.groundReadings) {
    const year = new Date(g.date).getFullYear();
    if (isNaN(year)) continue;
    let radiance: number | null = null;
    if (g.sqm != null) radiance = sqmToRadiance(g.sqm);
    else if (g.limiting_magnitude != null) radiance = limitingMagToRadiance(g.limiting_magnitude);
    if (radiance == null || radiance <= 0) continue;
    const cq = g.cloud_cover != null ? 1 - g.cloud_cover / 100 : 0.7;
    const mq = g.moon_illumination != null ? 1 - g.moon_illumination / 100 : 0.7;
    groundPoints.push({ year, radiance, quality: (cq + mq) / 2 });
  }

  const viirsYears = viirsPoints.map(p => p.year);
  const viirsLog = viirsPoints.map(p => Math.log(p.radiance));
  const viirsResult = bayesianRegression(viirsYears, viirsLog);

  const groundYears = groundPoints.map(p => p.year);
  const groundLog = groundPoints.map(p => Math.log(p.radiance));
  const groundResult = bayesianRegression(groundYears, groundLog);

  let posteriorMean = 0;
  let posteriorStd = 0;
  let posteriorInterval95Lower = 0;
  let posteriorInterval95Upper = 0;
  let agreementScore = 0;
  let anomalyFlags: string[] = [];

  const logTrendToPct = (logSlope: number) => (Math.exp(logSlope) - 1) * 100;

  if (viirsResult && groundResult) {
    const viirsPct = logTrendToPct(viirsResult.slope);
    const groundPct = logTrendToPct(groundResult.slope);

    const vLow = logTrendToPct(viirsResult.ci95Lower);
    const vHigh = logTrendToPct(viirsResult.ci95Upper);
    const gLow = logTrendToPct(groundResult.ci95Lower);
    const gHigh = logTrendToPct(groundResult.ci95Upper);

    const overlapLow = Math.max(vLow, gLow);
    const overlapHigh = Math.min(vHigh, gHigh);
    const overlap = Math.max(0, overlapHigh - overlapLow);
    const totalSpan = (vHigh - vLow) + (gHigh - gLow) - overlap;
    agreementScore = totalSpan > 0 ? overlap / totalSpan : 0;

    const groundWeight = Math.min(groundPoints.length / 10, 1);
    const viirsWeight = 1 - groundWeight * 0.5;
    const weightSum = viirsWeight + groundWeight;
    posteriorMean = (viirsPct * viirsWeight + groundPct * groundWeight) / weightSum;

    const combinedVar = (viirsResult.slopeStd * viirsWeight + groundResult.slopeStd * groundWeight) / weightSum;
    posteriorStd = Math.abs(logTrendToPct(combinedVar) - posteriorMean) * 0.5;
    if (isNaN(posteriorStd)) posteriorStd = Math.abs(posteriorMean) * 0.3;

    const ciFactor = 1.96;
    posteriorInterval95Lower = posteriorMean - ciFactor * posteriorStd;
    posteriorInterval95Upper = posteriorMean + ciFactor * posteriorStd;

    if (agreementScore < 0.3) {
      anomalyFlags.push("satellite_ground_disagreement");
    }
    if (viirsPct < 0 && groundPct > 0) {
      anomalyFlags.push("diverging_trends");
    }
    if (viirsPct > 10 || groundPct > 15) {
      anomalyFlags.push("extreme_trend");
    }
  } else if (viirsResult) {
    posteriorMean = logTrendToPct(viirsResult.slope);
    posteriorStd = Math.abs(logTrendToPct(viirsResult.slope + viirsResult.slopeStd) - posteriorMean);
    posteriorInterval95Lower = logTrendToPct(viirsResult.ci95Lower);
    posteriorInterval95Upper = logTrendToPct(viirsResult.ci95Upper);
    agreementScore = 0.5;
    if (groundPoints.length === 0) {
      anomalyFlags.push("no_ground_data");
    }
  } else if (groundResult) {
    posteriorMean = logTrendToPct(groundResult.slope);
    posteriorStd = Math.abs(logTrendToPct(groundResult.slope + groundResult.slopeStd) - posteriorMean);
    posteriorInterval95Lower = logTrendToPct(groundResult.ci95Lower);
    posteriorInterval95Upper = logTrendToPct(groundResult.ci95Upper);
    agreementScore = 0;
    anomalyFlags.push("no_viirs_data");
  } else {
    anomalyFlags.push("insufficient_data");
  }

  const groundReportCount = groundPoints.length;
  const viirsYearCount = viirsPoints.length;

  const coverageScore = groundReportCount > 10 ? 1 : groundReportCount > 5 ? 0.7 : groundReportCount > 2 ? 0.4 : 0.1;
  const temporalSpread = groundReportCount > 1
    ? Math.min((groundPoints[groundReportCount - 1].year - groundPoints[0].year) / 7, 1)
    : 0;
  const avgReportQuality = groundReportCount > 0
    ? groundPoints.reduce((s, p) => s + p.quality, 0) / groundReportCount
    : 0.5;
  const viirsYearsScore = viirsYearCount > 10 ? 1 : viirsYearCount > 5 ? 0.7 : 0.3;

  const dataQualityScore = Math.round(
    (coverageScore * 0.3 + temporalSpread * 0.25 + avgReportQuality * 0.25 + viirsYearsScore * 0.2) * 100
  ) / 100;

  posteriorMean = Math.round(posteriorMean * 10) / 10;
  posteriorStd = Math.round(posteriorStd * 10) / 10;
  posteriorInterval95Lower = Math.round(posteriorInterval95Lower * 10) / 10;
  posteriorInterval95Upper = Math.round(posteriorInterval95Upper * 10) / 10;
  agreementScore = Math.round(agreementScore * 100) / 100;

  return {
    posteriorMean,
    posteriorStd,
    posteriorInterval95Lower,
    posteriorInterval95Upper,
    agreementScore,
    dataQualityScore,
    groundReportCount,
    viirsYearCount,
    anomalyFlags
  };
}
