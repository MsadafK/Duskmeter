export interface ChangePoint {
  year: number;
  beforeSlope: number;
  afterSlope: number;
  confidence: number;
}

export interface TrendSegment {
  startYear: number;
  endYear: number;
  slope: number;
  slopeStd: number;
  years: number;
}

export interface ChangePointResult {
  changePoints: ChangePoint[];
  segments: TrendSegment[];
  overallSlope: number;
  hasSignificantShift: boolean;
}

function simpleRegression(
  years: number[],
  values: number[]
): { slope: number; slopeStd: number; intercept: number } | null {
  const n = years.length;
  if (n < 3) return null;

  const xMean = years.reduce((s, v) => s + v, 0) / n;
  const yMean = values.reduce((s, v) => s + v, 0) / n;

  let xx = 0, xy = 0;
  for (let i = 0; i < n; i++) {
    const dx = years[i] - xMean;
    const dy = values[i] - yMean;
    xx += dx * dx;
    xy += dx * dy;
  }

  if (Math.abs(xx) < 1e-15) return null;

  const slope = xy / xx;
  const intercept = yMean - slope * xMean;

  let ssr = 0;
  for (let i = 0; i < n; i++) {
    const res = values[i] - (intercept + slope * years[i]);
    ssr += res * res;
  }

  const sigma2 = ssr / (n - 2);
  const slopeStd = Math.sqrt(sigma2 / xx);

  return { slope, slopeStd, intercept };
}

export function detectChangePoints(
  viirsReadings: Array<{ year: number; avg_radiance: number }>,
  minWindowSize: number = 5,
  threshold: number = 2
): ChangePointResult {
  const points = viirsReadings
    .filter(r => r.avg_radiance > 0)
    .map(r => ({ year: r.year, logRadiance: Math.log(r.avg_radiance) }))
    .sort((a, b) => a.year - b.year);

  const n = points.length;
  const changePoints: ChangePoint[] = [];

  if (n < minWindowSize * 2) {
    const overall = simpleRegression(
      points.map(p => p.year),
      points.map(p => p.logRadiance)
    );
    return {
      changePoints: [],
      segments: overall
        ? [{ startYear: points[0].year, endYear: points[n - 1].year, slope: overall.slope, slopeStd: overall.slopeStd, years: n }]
        : [],
      overallSlope: overall?.slope ?? 0,
      hasSignificantShift: false,
    };
  }

  for (let i = minWindowSize; i <= n - minWindowSize; i++) {
    const left = points.slice(i - minWindowSize, i);
    const right = points.slice(i, i + minWindowSize);

    if (left.length < 3 || right.length < 3) continue;

    const leftReg = simpleRegression(
      left.map(p => p.year),
      left.map(p => p.logRadiance)
    );
    const rightReg = simpleRegression(
      right.map(p => p.year),
      right.map(p => p.logRadiance)
    );

    if (!leftReg || !rightReg) continue;

    const pooledStd = Math.sqrt(leftReg.slopeStd * leftReg.slopeStd + rightReg.slopeStd * rightReg.slopeStd);
    if (pooledStd < 1e-15) continue;

    const z = Math.abs(leftReg.slope - rightReg.slope) / pooledStd;

    if (z > threshold) {
      changePoints.push({
        year: points[i].year,
        beforeSlope: leftReg.slope,
        afterSlope: rightReg.slope,
        confidence: Math.min(1, (z - threshold) / 3),
      });
    }
  }

  changePoints.sort((a, b) => b.confidence - a.confidence);
  const merged: ChangePoint[] = [];
  for (const cp of changePoints) {
    if (merged.some(m => Math.abs(m.year - cp.year) <= 2)) continue;
    merged.push(cp);
    if (merged.length >= 3) break;
  }
  merged.sort((a, b) => a.year - b.year);

  const segments: TrendSegment[] = [];
  let segStart = 0;
  const allYears = points.map(p => p.year);
  const allLogs = points.map(p => p.logRadiance);

  for (const cp of merged) {
    const cpIdx = points.findIndex(p => p.year === cp.year);
    if (cpIdx === -1 || cpIdx <= segStart) continue;
    const segPoints = points.slice(segStart, cpIdx);
    if (segPoints.length >= 3) {
      const reg = simpleRegression(
        segPoints.map(p => p.year),
        segPoints.map(p => p.logRadiance)
      );
      if (reg) {
        segments.push({
          startYear: segPoints[0].year,
          endYear: segPoints[segPoints.length - 1].year,
          slope: reg.slope,
          slopeStd: reg.slopeStd,
          years: segPoints.length,
        });
      }
    }
    segStart = cpIdx;
  }

  if (segStart < n) {
    const segPoints = points.slice(segStart);
    if (segPoints.length >= 3) {
      const reg = simpleRegression(
        segPoints.map(p => p.year),
        segPoints.map(p => p.logRadiance)
      );
      if (reg) {
        segments.push({
          startYear: segPoints[0].year,
          endYear: segPoints[segPoints.length - 1].year,
          slope: reg.slope,
          slopeStd: reg.slopeStd,
          years: segPoints.length,
        });
      }
    }
  }

  const overall = simpleRegression(allYears, allLogs);

  return {
    changePoints: merged,
    segments,
    overallSlope: overall?.slope ?? 0,
    hasSignificantShift: merged.length > 0,
  };
}
