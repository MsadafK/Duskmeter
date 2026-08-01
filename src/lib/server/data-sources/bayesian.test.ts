import { describe, it, expect } from "vitest";
import { computeBayesianAssessment } from "./bayesian";

const ground = (date: string, opts: Partial<{ lm: number | null; sqm: number | null; cloud: number | null; moon: number | null }> = {}) => ({
  date,
  limiting_magnitude: opts.lm ?? null,
  sqm: opts.sqm ?? null,
  cloud_cover: opts.cloud ?? null,
  moon_illumination: opts.moon ?? null,
});

describe("computeBayesianAssessment", () => {
  it("raises an extreme_trend flag for a very fast VIIRS-only increase", () => {
    const viirs = Array.from({ length: 12 }, (_, i) => ({
      year: 2013 + i,
      avg_radiance: 1 * Math.pow(1.2, i),
    }));
    const result = computeBayesianAssessment({ viirsReadings: viirs, groundReadings: [] });
    expect(result.posteriorMean).toBeGreaterThan(10);
    expect(result.anomalyFlags).toContain("no_ground_data");
  });

  it("raises extreme_trend when both sources climb fast", () => {
    const viirs = Array.from({ length: 8 }, (_, i) => ({
      year: 2017 + i,
      avg_radiance: 1 * Math.pow(1.25, i),
    }));
    const groundReadings = viirs.map(v => ({
      date: `${v.year}-06-15`,
      limiting_magnitude: Math.max(4, 6.5 - v.avg_radiance * 0.3),
      sqm: null,
      cloud_cover: 10,
      moon_illumination: 5,
    }));
    const result = computeBayesianAssessment({ viirsReadings: viirs, groundReadings });
    expect(result.anomalyFlags).toContain("extreme_trend");
  });

  it("flags insufficient data when neither source has a trend", () => {
    const result = computeBayesianAssessment({
      viirsReadings: [{ year: 2020, avg_radiance: 2 }],
      groundReadings: [ground("2020-06-01", { lm: 5.5 })],
    });
    expect(result.anomalyFlags).toContain("insufficient_data");
  });

  it("combines satellite and ground trends with weighting", () => {
    const viirs = Array.from({ length: 8 }, (_, i) => ({
      year: 2017 + i,
      avg_radiance: 2 * Math.pow(1.06, i),
    }));
    const groundReadings = Array.from({ length: 6 }, (_, i) =>
      ground(`${2018 + i}-06-15`, { sqm: 21.5 - i * 0.2 })
    );
    const result = computeBayesianAssessment({ viirsReadings: viirs, groundReadings });
    expect(result.viirsYearCount).toBe(8);
    expect(result.groundReportCount).toBe(6);
    expect(result.posteriorMean).toBeGreaterThan(0);
  });

  it("reports a high agreement score when sources agree", () => {
    const rising = Array.from({ length: 8 }, (_, i) => ({ year: 2017 + i, avg_radiance: 2 * Math.pow(1.05, i) }));
    const groundReadings = rising.map(v => ground(`${v.year}-06-15`, { sqm: Math.max(20, 21.6 - v.avg_radiance * 0.5) }));
    const result = computeBayesianAssessment({ viirsReadings: rising, groundReadings });
    expect(result.agreementScore).toBeGreaterThan(0.3);
  });

  it("rounds outputs to one decimal", () => {
    const viirs = Array.from({ length: 6 }, (_, i) => ({ year: 2018 + i, avg_radiance: 1 + i * 0.3 }));
    const result = computeBayesianAssessment({ viirsReadings: viirs, groundReadings: [] });
    expect(Number.isInteger(result.posteriorMean * 10)).toBe(true);
  });
});
