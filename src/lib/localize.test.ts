import { describe, expect, it } from "vitest";
import { schoolTimeZone } from "@/content/schools";
import { formatDateTime } from "./localize";

// 07:30:12 UTC, like a report stored by the server.
const sent = "2026-12-24T07:30:12Z";

describe("formatDateTime", () => {
  it("shows Labschool reports in Jakarta time, to the second", () => {
    expect(formatDateTime(sent, "id", schoolTimeZone("labschool-jakarta"))).toBe("24 Desember 2026 pukul 14.30.12 WIB");
  });

  it("shows Feng-Hsin reports in Taiwan time", () => {
    expect(formatDateTime(sent, "zh-TW", schoolTimeZone("fenghsin"))).toContain("15:30:12");
    expect(formatDateTime(sent, "en", schoolTimeZone("fenghsin"))).toBe("December 24, 2026 at 15:30:12 GMT+8");
  });
});
