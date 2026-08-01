import { describe, it, expect } from "vitest";
import { computeMetrics } from "./calculator";

describe("computeMetrics", () => {
  it("computes a positive VIIRS trend for rising radiance", () => {
    const viirs = Array.from({ length: 8 }, (_, i) => ({ year: 2017 + i, avg_radiance: 2 * (1 + 0.06 * i) }));
    const r = computeMetrics({ viirsReadings: viirs, groundReadings: [] });
    expect(r.viirsTrendPct).toBeGreaterThan(0);
    expect(r.confidence).toBe("low");
  });

  it("reports low confidence without ground data and high with many reports", () => {
    const viirs = Array.from({ length: 6 }, (_, i) => ({ year: 2018 + i, avg_radiance: 3 }));
    const none = computeMetrics({ viirsReadings: viirs, groundReadings: [] });
    expect(none.confidence).toBe("low");

    const ground = Array.from({ length: 12 }, (_, i) => ({
      date: `${2019 + i}-06-15`,
      limiting_magnitude: 5 + (i % 3) * 0.3,
      sqm: null,
    }));
    const many = computeMetrics({ viirsReadings: viirs, groundReadings: ground });
    expect(many.confidence).toBe("high");
  });

  it("maps radiance to a Bortle class", () => {
    const r = computeMetrics({
      viirsReadings: [{ year: 2024, avg_radiance: 0.01 }],
      groundReadings: [],
    });
    expect(r.bortle).toBeGreaterThanOrEqual(1);
    expect(r.bortle).toBeLessThanOrEqual(3);
  });

  it("projects a crossing year for rising trends", () => {
    const viirs = Array.from({ length: 8 }, (_, i) => ({ year: 2017 + i, avg_radiance: 0.02 * Math.pow(1.1, i) }));
    const r = computeMetrics({ viirsReadings: viirs, groundReadings: [] });
    expect(r.crossingYear).toBeGreaterThan(new Date().getFullYear());
  });
});
