import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const GUMPLI_CURRENCY = "gbp";
export const GUMPLI_PRODUCT_NAME = "Gumpli — Lifetime Personal Licence (Mac)";
export const GUMPLI_VERSION = "0.1.7";
export const GUMPLI_DMG_FILENAME = "Gumpli-0.1.7.dmg";
export const GUMPLI_DMG_SHA256 =
  "a644624e42c685d88923772855729c0779e4b0bd60b112adeca3d019087f5c4d";

export interface GumpliDownloadPayload {
  sid: string;
  email: string | null;
  exp: number;
}

function getSigningSecret(): string {
  const secret =
    process.env.GUMPLI_DOWNLOAD_SECRET || process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    throw new Error(
      "Missing GUMPLI_DOWNLOAD_SECRET or STRIPE_SECRET_KEY for Gumpli download tokens.",
    );
  }
  return secret;
}

function signPayload(encodedPayload: string, secret: string): string {
  return createHmac("sha256", secret).update(encodedPayload).digest("base64url");
}

/**
 * Mints a short-lived HMAC-signed token authorizing a paid buyer to fetch the
 * Gumpli DMG without exposing the underlying storage URL.
 */
export function signGumpliDownloadToken(
  sessionId: string,
  email: string | null,
  ttlSeconds = 86400,
): string {
  const payload: GumpliDownloadPayload = {
    sid: sessionId,
    email,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const sig = signPayload(encoded, getSigningSecret());
  return `${encoded}.${sig}`;
}

/**
 * Verifies an HMAC-signed Gumpli download token and checks expiry.
 * Returns null if the token is malformed, tampered with, or expired.
 */
export function verifyGumpliDownloadToken(
  token: string | null | undefined,
): GumpliDownloadPayload | null {
  if (!token) return null;
  const dot = token.indexOf(".");
  if (dot <= 0 || dot === token.length - 1) return null;

  const encoded = token.slice(0, dot);
  const providedSig = token.slice(dot + 1);

  let expectedSig: string;
  try {
    expectedSig = signPayload(encoded, getSigningSecret());
  } catch {
    return null;
  }

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as Partial<GumpliDownloadPayload>;
    if (
      typeof parsed.sid !== "string" ||
      !parsed.sid ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }
    if (parsed.exp <= Math.floor(Date.now() / 1000)) return null;
    return {
      sid: parsed.sid,
      email: typeof parsed.email === "string" ? parsed.email : null,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

const LICENCE_FORMAT = /^GUMP-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/;

/** A one-way lookup key; checkout session identifiers are never stored in the map. */
export function gumpliLicenceLookupKey(sessionId: string): string {
  return createHash("sha256").update(`gumpli-licence-v2:${sessionId}`).digest("hex");
}

/**
 * Support references do not authorize downloads or app activation. During a
 * signer rotation, preserve already issued references in a server-only map
 * indexed by hashed Stripe session IDs. Future refs are independent of the
 * rotatable download signing credential. Legacy deployments without the map
 * retain the original algorithm. Never log the map or raw checkout IDs.
 */
export function deriveGumpliLicenceCode(sessionId: string): string {
  const saved = process.env.GUMPLI_LEGACY_LICENCES;
  let digest: string;
  if (saved !== undefined) {
    const entries: unknown = JSON.parse(saved);
    if (!entries || typeof entries !== "object" || Array.isArray(entries)) {
      throw new Error("Invalid legacy Gumpli licence map.");
    }
    const key = gumpliLicenceLookupKey(sessionId);
    const old = (entries as Record<string, unknown>)[key];
    if (old !== undefined) {
      if (typeof old !== "string" || !LICENCE_FORMAT.test(old)) {
        throw new Error("Invalid legacy Gumpli licence reference.");
      }
      return old;
    }
    digest = key.toUpperCase();
  } else {
    digest = createHmac("sha256", getSigningSecret())
      .update(`gumpli-licence:${sessionId}`)
      .digest("hex")
      .toUpperCase();
  }
  return `GUMP-${digest.slice(0, 4)}-${digest.slice(4, 8)}-${digest.slice(8, 12)}`;
}
