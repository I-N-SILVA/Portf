import { describe, expect, it } from "vitest";
import { formatPence, getGumpliPrice } from "@/lib/gumpli/pricing";

describe("Gumpli pricing", () => {
  it("charges the Christmas price until New Year", () => {
    const p = getGumpliPrice(new Date("2026-12-31T23:59:59Z"));
    expect(p).toMatchObject({ pence: 499, display: "£4.99", phaseName: "Christmas price", launchEndsLabel: "New Year", nextDisplay: "£8.88" });
  });

  it("charges the launch price through January", () => {
    const p = getGumpliPrice(new Date("2027-01-01T00:00:00Z"));
    expect(p).toMatchObject({ pence: 888, display: "£8.88", isLaunch: true, launchEndsLabel: "31 Jan", nextDisplay: "£29" });
  });

  it("switches to the regular price on 1 Feb", () => {
    const p = getGumpliPrice(new Date("2027-02-01T00:00:00Z"));
    expect(p).toMatchObject({ pence: 2900, display: "£29", isLaunch: false, nextDisplay: null });
  });

  it("formats whole and fractional pounds", () => {
    expect(formatPence(2900)).toBe("£29");
    expect(formatPence(499)).toBe("£4.99");
  });
});
