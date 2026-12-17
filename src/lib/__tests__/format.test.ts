import { describe, it, expect, afterEach } from "vitest";
import { toRoman, formatCounter } from "@/lib/format";
import { prefersReducedMotion } from "@/lib/motion";

const originalMatchMedia = window.matchMedia;

afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

describe("format helpers", () => {
  it("converts small numbers to roman numerals including extended counts", () => {
    expect([1, 2, 3, 4, 5, 9, 12].map(toRoman)).toEqual([
      "I",
      "II",
      "III",
      "IV",
      "V",
      "IX",
      "XII",
    ]);
  });

  it("formats the derived project counter range", () => {
    expect(formatCounter(8)).toBe("01 — 08");
    expect(formatCounter(0)).toBe("01 — 00");
    expect(formatCounter(12)).toBe("01 — 12");
  });

  it("reports reduced motion from matchMedia", () => {
    window.matchMedia = ((q: string) => ({
      matches: q.includes("reduce"),
    })) as never;
    expect(prefersReducedMotion()).toBe(true);
  });
});
