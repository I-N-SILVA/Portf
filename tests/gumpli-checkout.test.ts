import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  GUMPLI_CURRENCY,
  deriveGumpliLicenceCode,
  gumpliLicenceLookupKey,
  signGumpliDownloadToken,
  verifyGumpliDownloadToken,
} from "@/lib/gumpli/checkout";

describe("gumpli checkout helpers", () => {
  const originalSecret = process.env.GUMPLI_DOWNLOAD_SECRET;
  const originalLegacy = process.env.GUMPLI_LEGACY_LICENCES;

  beforeEach(() => {
    process.env.GUMPLI_DOWNLOAD_SECRET = "test-gumpli-signing-secret";
    delete process.env.GUMPLI_LEGACY_LICENCES;
  });

  afterEach(() => {
    if (originalLegacy === undefined) delete process.env.GUMPLI_LEGACY_LICENCES;
    else process.env.GUMPLI_LEGACY_LICENCES = originalLegacy;
    if (originalSecret === undefined) {
      delete process.env.GUMPLI_DOWNLOAD_SECRET;
    } else {
      process.env.GUMPLI_DOWNLOAD_SECRET = originalSecret;
    }
  });

  it("prices in GBP", () => {
    expect(GUMPLI_CURRENCY).toBe("gbp");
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
  it("preserves old references when changing the download signer", () => {
    const session = "cs_test_existing";
    const legacy = deriveGumpliLicenceCode(session);
    process.env.GUMPLI_LEGACY_LICENCES = JSON.stringify({ [gumpliLicenceLookupKey(session)]: legacy });
    const future = deriveGumpliLicenceCode("cs_test_new");
    process.env.GUMPLI_DOWNLOAD_SECRET = "replacement-secret";
    expect(deriveGumpliLicenceCode(session)).toBe(legacy);
    expect(deriveGumpliLicenceCode("cs_test_new")).toBe(future);
    expect(future).toMatch(/^GUMP-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
  });

  it("fails closed on invalid legacy maps and stored references", () => {
    process.env.GUMPLI_LEGACY_LICENCES = "[]";
    expect(() => deriveGumpliLicenceCode("cs_test_existing")).toThrow();
    process.env.GUMPLI_LEGACY_LICENCES = JSON.stringify({ [gumpliLicenceLookupKey("cs_test_existing")]: "bad" });
    expect(() => deriveGumpliLicenceCode("cs_test_existing")).toThrow();
  });
});
