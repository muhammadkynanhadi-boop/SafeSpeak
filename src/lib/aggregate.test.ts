import { describe, expect, it } from "vitest";
import { rankZones } from "./aggregate";

const slots = ["morning", "afternoon", "evening", "late_night"] as const;

describe("rankZones", () => {
  it("orders areas by reports and picks the busiest visible time", () => {
    const ranked = rankZones(
      [
        { zoneId: "z-parking", count: 9 },
        { zoneId: "z-dorm-path", count: 23 },
      ],
      [
        { zoneId: "z-dorm-path", slot: "evening", count: 6 },
        { zoneId: "z-dorm-path", slot: "late_night", count: 14 },
        { zoneId: "z-parking", slot: "evening", count: 5 },
      ],
      5,
      slots,
    );
    expect(ranked).toEqual([
      { zoneId: "z-dorm-path", count: 23, peakSlot: "late_night" },
      { zoneId: "z-parking", count: 9, peakSlot: "evening" },
    ]);
  });

  it("never shows an area or a time below the minimum", () => {
    const ranked = rankZones(
      [
        { zoneId: "z-library", count: 4 },
        { zoneId: "z-canteen", count: 7 },
      ],
      [{ zoneId: "z-canteen", slot: "morning", count: 3 }],
      5,
      slots,
    );
    expect(ranked).toEqual([{ zoneId: "z-canteen", count: 7, peakSlot: null }]);
  });
});
