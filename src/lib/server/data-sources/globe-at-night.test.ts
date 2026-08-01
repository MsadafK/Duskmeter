import { describe, expect, it } from "vitest";
import { cloudToPct } from "./globe-at-night";

describe("cloudToPct", () => {
  it.each([
    ["clear", 0],
    ["mostly clear", 15],
    ["partly cloudy", 35],
    ["mostly cloudy", 65],
    ["cloudy", 85],
    ["overcast", 85],
    ["unknown", 50],
  ])("maps %s to %s%% cloud cover", (value, expected) => {
    expect(cloudToPct(value)).toBe(expected);
  });
});
