import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { D1Database } from "@cloudflare/workers-types";
import { gumpliLicenceLookupKey, GUMPLI_VERSION } from "./checkout";

declare global {
  interface CloudflareEnv {
    // Optional until the dedicated database is provisioned and bound at cutover.
    GUMPLI_DOWNLOAD_LEDGER?: D1Database;
  }
}

/** Counts authorized installer redirects, NOT completed transfers or installs. */
export const DOWNLOAD_START_UPSERT = `
INSERT INTO gumpli_download_starts
  (checkout_key, version, first_started_at, last_started_at, start_count)
VALUES (?1, ?2, ?3, ?3, 1)
ON CONFLICT(checkout_key, version) DO UPDATE SET
  first_started_at = MIN(gumpli_download_starts.first_started_at, excluded.first_started_at),
  last_started_at = MAX(gumpli_download_starts.last_started_at, excluded.last_started_at),
  start_count = gumpli_download_starts.start_count + 1
`;

/** Do not count test sessions, HEAD probes or declared prefetches. */
export function isDownloadStart(sessionId: string, method: string, headers: Headers): boolean {
  if (!sessionId.startsWith("cs_live_") || method !== "GET") return false;
  return ![headers.get("purpose"), headers.get("sec-purpose")].some(
    (value) => value?.toLowerCase().includes("prefetch"),
  );
}

/** Called only after token verification and redirect construction. No PII is stored. */
export async function recordDownloadStart(
  db: D1Database,
  sessionId: string,
  version = GUMPLI_VERSION,
  at = new Date(),
): Promise<void> {
  await db.prepare(DOWNLOAD_START_UPSERT)
    .bind(gumpliLicenceLookupKey(sessionId), version, at.toISOString())
    .run();
}

/** Persist asynchronously via Worker lifetime; analytics must never block a valid download. */
export function scheduleDownloadStart(sessionId: string, method: string, headers: Headers): void {
  if (!isDownloadStart(sessionId, method, headers)) return;
  try {
    const { env, ctx } = getCloudflareContext();
    const db = env.GUMPLI_DOWNLOAD_LEDGER;
    if (!db) return; // Local Next/Netlify and unconfigured preview keep old behavior.
    ctx.waitUntil(recordDownloadStart(db, sessionId).catch(() => {
      // Do not log errors containing SQL bind parameters, tokens or customer data.
      console.warn("gumpli_download_ledger_write_failed");
    }));
  } catch {
    // No Cloudflare request context (Next dev/Netlify), or a lifecycle failure.
    // Keep the authorized download working even if this optional ledger is absent.
  }
}
