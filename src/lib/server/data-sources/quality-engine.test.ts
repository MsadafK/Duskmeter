import { describe, it, expect } from "vitest";
import { assessDataQuality, filterReadings } from "./quality-engine";
import type { GroundReading } from "./quality-engine";

const g = (opts: Partial<GroundReading>): GroundReading => ({
  id: 1,
  date: "2025-06-01",
  limiting_magnitude: null,
  sqm: null,
  cloud_cover: null,
  moon_illumination: null,
  ...opts,
});

describe("assessDataQuality", () => {
  it("returns empty report for no readings", () => {
    const r = assessDataQuality([]);
    expect(r.totalCount).toBe(0);
    expect(r.filteredCount).toBe(0);
    expect(r.avgQualityScore).toBe(0);
  });

  it("penalizes high moon illumination", () => {
    const r = assessDataQuality([g({ moon_illumination: 95, sqm: 21 })]);
    expect(r.perReportScores[0].moonPenalty).toBe(0.95);
    expect(r.perReportScores[0].keep).toBe(false);
  });

  it("penalizes heavy cloud cover", () => {
    const r = assessDataQuality([g({ cloud_cover: 90, sqm: 21 })]);
    expect(r.perReportScores[0].cloudPenalty).toBe(0.9);
    expect(r.perReportScores[0].keep).toBe(false);
  });

  it("bonuses dual SQM + limiting-magnitude reports", () => {
    const r = assessDataQuality([g({ sqm: 21, limiting_magnitude: 6 })]);
    expect(r.perReportScores[0].dualReport).toBe(true);
    expect(r.perReportScores[0].qualityScore).toBeGreaterThan(0.6);
  });

  it("flags rejection when everything is filtered", () => {
    const r = assessDataQuality([g({ moon_illumination: 100, cloud_cover: 100 })]);
    expect(r.filteredCount).toBe(0);
    expect(r.rejectionReason).toMatch(/All ground reports rejected/);
  });
});

describe("filterReadings", () => {
  it("keeps only reports that pass quality filtering", () => {
    const readings = [
      g({ id: 1, sqm: 21, cloud_cover: 0 }),
      g({ id: 2, sqm: 21, moon_illumination: 100, cloud_cover: 100 }),
    ];
    const kept = filterReadings(readings);
    expect(kept).toHaveLength(1);
    expect(kept[0].id).toBe(1);
  });
});
