import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  GUMPLI_CURRENCY,
  GUMPLI_PRICE_PENCE,
  GUMPLI_REGULAR_PRICE_GBP,
  deriveGumpliLicenceCode,
  signGumpliDownloadToken,
  verifyGumpliDownloadToken,
} from "@/lib/gumpli/checkout";

describe("gumpli checkout helpers", () => {
  const originalSecret = process.env.GUMPLI_DOWNLOAD_SECRET;

  beforeEach(() => {
    process.env.GUMPLI_DOWNLOAD_SECRET = "test-gumpli-signing-secret";
  });

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.GUMPLI_DOWNLOAD_SECRET;
    } else {
      process.env.GUMPLI_DOWNLOAD_SECRET = originalSecret;
    }
  });

  it("uses £8.88 launch pricing and £29 regular pricing in GBP", () => {
    expect(GUMPLI_CURRENCY).toBe("gbp");
    expect(GUMPLI_PRICE_PENCE).toBe(888);
    expect(GUMPLI_REGULAR_PRICE_GBP).toBe(29);
  });

  it("signs and verifies a valid download token", () => {
    const token = signGumpliDownloadToken("cs_test_123", "buyer@example.com", 3600);
    const payload = verifyGumpliDownloadToken(token);
    expect(payload).not.toBeNull();
    expect(payload?.sid).toBe("cs_test_123");
    expect(payload?.email).toBe("buyer@example.com");
  });

  it("rejects tampered or expired download tokens", () => {
    const token = signGumpliDownloadToken("cs_test_123", null, 3600);
    const tampered = `${token.slice(0, -1)}${token.endsWith("a") ? "b" : "a"}`;
    expect(verifyGumpliDownloadToken(tampered)).toBeNull();
    expect(verifyGumpliDownloadToken("malformed")).toBeNull();
    expect(verifyGumpliDownloadToken(null)).toBeNull();

    const expired = signGumpliDownloadToken("cs_test_123", null, -10);
    expect(verifyGumpliDownloadToken(expired)).toBeNull();
  });

  it("derives deterministic GUMP licence codes from session IDs", () => {
    const a = deriveGumpliLicenceCode("cs_live_abc");
    const b = deriveGumpliLicenceCode("cs_live_abc");
    const c = deriveGumpliLicenceCode("cs_live_xyz");
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(a).toMatch(/^GUMP-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
  });
});
