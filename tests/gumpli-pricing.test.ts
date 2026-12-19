import { describe, expect, it } from "vitest";
import { formatPence, getGumpliPrice } from "@/lib/gumpli/pricing";

describe("Gumpli pricing", () => {
  it("charges the launch price before the deadline", () => {
    const p = getGumpliPrice(new Date("2027-01-31T23:59:59Z"));
    expect(p).toMatchObject({ pence: 888, display: "£8.88", isLaunch: true, regularDisplay: "£29" });
  });

  it("switches to the regular price at the deadline", () => {
    const p = getGumpliPrice(new Date("2027-02-01T00:00:00Z"));
    expect(p).toMatchObject({ pence: 2900, display: "£29", isLaunch: false });
  });

  it("formats whole and fractional pounds", () => {
    expect(formatPence(2900)).toBe("£29");
    expect(formatPence(888)).toBe("£8.88");
  });
});
