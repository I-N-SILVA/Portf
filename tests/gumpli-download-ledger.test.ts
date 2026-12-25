import { readFileSync } from "node:fs";
import { createHmac } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { D1Database } from "@cloudflare/workers-types";

vi.mock("server-only", () => ({}));
const mockCloudflare = vi.hoisted(() => ({ context: vi.fn() }));
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: mockCloudflare.context }));

import { GET } from "@/app/api/gumpli/download/route";
import { gumpliLicenceLookupKey, signGumpliDownloadToken } from "@/lib/gumpli/checkout";
import { isDownloadStart, recordDownloadStart } from "@/lib/gumpli/download-ledger";

const sql = readFileSync(new URL("../d1/gumpli-downloads/0001_download_starts.sql", import.meta.url), "utf8");
const originalSecret = process.env.GUMPLI_DOWNLOAD_SECRET;
const originalDmg = process.env.GUMPLI_DMG_URL;

/** A test-only adapter exercises the production SQL against real SQLite. */
function sqliteD1(sqlite: DatabaseSync): D1Database {
  return {
    prepare(query: string) {
      return { bind(...values: string[]) {
        return { async run() { sqlite.prepare(query).run({ "1": values[0], "2": values[1], "3": values[2] }); } };
      } };
    },
  } as unknown as D1Database;
}

describe("Gumpli download ledger", () => {
  let sqlite: DatabaseSync;
  let pending: Promise<unknown>[];
  const live = "cs_live_unit_test_only";
  const row = () => sqlite.prepare("SELECT * FROM gumpli_download_starts").all();
  const request = (token: string, method = "GET", headers: HeadersInit = {}) =>
    new NextRequest(`https://example.invalid/api/gumpli/download?token=${encodeURIComponent(token)}`, { method, headers });

  beforeEach(() => {
    process.env.GUMPLI_DOWNLOAD_SECRET = "local-disposable-test-key";
    process.env.GUMPLI_DMG_URL = "https://download.invalid/gumpli.dmg";
    sqlite = new DatabaseSync(":memory:");
    sqlite.exec(sql);
    pending = [];
    mockCloudflare.context.mockReturnValue({ env: { GUMPLI_DOWNLOAD_LEDGER: sqliteD1(sqlite) }, ctx: { waitUntil: (promise: Promise<unknown>) => pending.push(promise) } });
  });

  afterEach(async () => {
    await Promise.all(pending);
    sqlite.close();
    mockCloudflare.context.mockReset();
    if (originalSecret === undefined) delete process.env.GUMPLI_DOWNLOAD_SECRET;
    else process.env.GUMPLI_DOWNLOAD_SECRET = originalSecret;
    if (originalDmg === undefined) delete process.env.GUMPLI_DMG_URL;
    else process.env.GUMPLI_DMG_URL = originalDmg;
  });

  it("uses atomic upsert, deduplicates per checkout and version, preserves first/last extrema", async () => {
    const db = sqliteD1(sqlite);
    await Promise.all([
      recordDownloadStart(db, live, "0.1.7", new Date("2026-12-25T10:00:02Z")),
      recordDownloadStart(db, live, "0.1.7", new Date("2026-12-25T10:00:01Z")),
      recordDownloadStart(db, live, "0.1.7", new Date("2026-12-25T10:00:03Z")),
      recordDownloadStart(db, live, "0.1.8", new Date("2026-12-25T10:00:04Z")),
    ]);
    expect(row()).toEqual([
      { checkout_key: gumpliLicenceLookupKey(live), version: "0.1.7", first_started_at: "2026-12-25T10:00:01.000Z", last_started_at: "2026-12-25T10:00:03.000Z", start_count: 3 },
      { checkout_key: gumpliLicenceLookupKey(live), version: "0.1.8", first_started_at: "2026-12-25T10:00:04.000Z", last_started_at: "2026-12-25T10:00:04.000Z", start_count: 1 },
    ]);
    expect(JSON.stringify(row())).not.toContain(live);
  });

  it("tracks only successful valid live download requests and keeps no customer email", async () => {
    const legacy = Buffer.from(JSON.stringify({ sid: live, email: "test@example.invalid", exp: Math.floor(Date.now() / 1000) + 60 })).toString("base64url");
    const token = `${legacy}.${createHmac("sha256", process.env.GUMPLI_DOWNLOAD_SECRET!).update(legacy).digest("base64url")}`;
    const res = await GET(request(token));
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe(process.env.GUMPLI_DMG_URL);
    expect(res.headers.get("cache-control")).toBe("no-store");
    await Promise.all(pending);
    expect(row()).toHaveLength(1);
    expect(JSON.stringify(row())).not.toMatch(/test@example|cs_live_unit_test_only|token=/);
    expect(row()[0].start_count).toBe(1);
  });

  it("excludes invalid, expired, test, HEAD, and declared prefetch requests", async () => {
    const valid = signGumpliDownloadToken(live);
    expect((await GET(request("bad-token"))).status).toBe(403);
    expect((await GET(request(signGumpliDownloadToken(live, -1)))).status).toBe(403);
    expect((await GET(request(signGumpliDownloadToken("cs_test_demo")))).status).toBe(302);
    expect((await GET(request(valid, "HEAD"))).status).toBe(302);
    expect((await GET(request(valid, "GET", { "sec-purpose": "prefetch" }))).status).toBe(302);
    expect(isDownloadStart(live, "GET", new Headers({ purpose: "prefetch" }))).toBe(false);
    await Promise.all(pending);
    expect(row()).toEqual([]);
  });

  it("does not write when asset is unconfigured", async () => {
    delete process.env.GUMPLI_DMG_URL;
    expect((await GET(request(signGumpliDownloadToken(live)))).status).toBe(503);
    expect(row()).toEqual([]);
  });

  it("fails open on missing Worker context or missing binding", async () => {
    const token = signGumpliDownloadToken(live);
    mockCloudflare.context.mockImplementationOnce(() => { throw new Error("local"); });
    expect((await GET(request(token))).status).toBe(302);
    mockCloudflare.context.mockReturnValueOnce({ env: {}, ctx: {} });
    expect((await GET(request(token))).status).toBe(302);
    expect(row()).toEqual([]);
  });

  it("fails open on a rejected database write and logs no sensitive input", async () => {
    sqlite.exec("DROP TABLE gumpli_download_starts");
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      expect((await GET(request(signGumpliDownloadToken(live)))).status).toBe(302);
      await Promise.all(pending);
      expect(warning).toHaveBeenCalledWith("gumpli_download_ledger_write_failed");
    } finally { warning.mockRestore(); }
  });
});
