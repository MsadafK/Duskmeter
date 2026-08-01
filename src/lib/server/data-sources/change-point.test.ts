import { describe, it, expect } from "vitest";
import { detectChangePoints } from "./change-point";

describe("detectChangePoints", () => {
  it("returns no change points for too few years", () => {
    const readings = Array.from({ length: 6 }, (_, i) => ({ year: 2019 + i, avg_radiance: 2 }));
    const result = detectChangePoints(readings);
    expect(result.changePoints).toHaveLength(0);
    expect(result.hasSignificantShift).toBe(false);
    expect(result.segments.length).toBeGreaterThanOrEqual(1);
  });

  it("detects a shift when a steep increase begins mid-series", () => {
    const readings = [];
    for (let y = 2012; y <= 2024; y++) {
      const radiance = y < 2020 ? 2 : 2 * Math.pow(1.5, y - 2020);
      readings.push({ year: y, avg_radiance: radiance });
    }
    const result = detectChangePoints(readings);
    expect(result.hasSignificantShift).toBe(true);
    expect(result.changePoints.length).toBeGreaterThan(0);
  });

  it("reports a stable single segment for steady data", () => {
    const readings = Array.from({ length: 13 }, (_, i) => ({
      year: 2012 + i,
      avg_radiance: 2 * Math.pow(1.03, i),
    }));
    const result = detectChangePoints(readings);
    expect(result.hasSignificantShift).toBe(false);
  });

  it("computes a non-zero overall slope", () => {
    const readings = Array.from({ length: 13 }, (_, i) => ({
      year: 2012 + i,
      avg_radiance: 2 * Math.pow(1.05, i),
    }));
    const result = detectChangePoints(readings);
    expect(result.overallSlope).toBeGreaterThan(0);
  });
});
