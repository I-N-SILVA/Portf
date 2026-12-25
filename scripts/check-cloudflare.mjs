// Exercise the actual OpenNext Worker on local workerd with disposable inputs.
// Never load real Stripe/Supabase secrets or fetch a real DMG here.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createHmac, createHash, randomBytes, randomUUID } from "node:crypto";
import { createServer } from "node:net";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const localSecretFiles = (await readdir(".")).filter(
  (name) => /^\.dev\.vars(?:\.|$)/.test(name) || /^\.env(?:\.|$)/.test(name) && name !== ".env.example",
);
assert.deepEqual(localSecretFiles, [], "Use a clean checkout without local credential files for this smoke test.");

const server = createServer();
await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", resolve);
});
const port = server.address().port;
await new Promise((resolve) => server.close(resolve));
const base = `http://127.0.0.1:${port}`;
const canonical = "https://iamnsilva.me";
const secret = randomBytes(32).toString("hex");
const testDmg = "https://download.invalid/gumpli-test.dmg";

// Disposable local D1, independent of production configuration and real credentials.
const localDir = await mkdtemp(join(tmpdir(), "gumpli-download-ledger-"));
const configPath = join(localDir, "wrangler.json");
const persistPath = join(localDir, "state");
const dbName = "gumpli-downloads-local";
const config = JSON.parse(await readFile("wrangler.jsonc", "utf8"));
config.main = resolve(config.main);
config.assets.directory = resolve(config.assets.directory);
config.d1_databases = [{ binding: "GUMPLI_DOWNLOAD_LEDGER", database_name: dbName, database_id: randomUUID(), remote: false }];
await writeFile(configPath, JSON.stringify(config));
const localEnv = {
  PATH: process.env.PATH,
  HOME: process.env.HOME,
  TMPDIR: process.env.TMPDIR,
  CI: "1",
  WRANGLER_SEND_METRICS: "false",
  CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: "false",
};
function executeLocalD1(args) {
  const result = spawnSync("./node_modules/.bin/wrangler", [
    "d1", "execute", dbName, "--config", configPath, "--local", "--persist-to", persistPath, "--json", ...args,
  ], { env: localEnv, encoding: "utf8", timeout: 30000 });
  if (result.error || result.status !== 0) throw new Error("Disposable D1 command failed: " + (result.stderr || result.error?.message || result.status));
  return JSON.parse(result.stdout);
}
try {
  executeLocalD1(["--file", resolve("d1/gumpli-downloads/0001_download_starts.sql")]);
} catch (error) {
  await rm(localDir, { recursive: true, force: true });
  throw error;
}
// Only a local Worker; the test download path is never followed.
const worker = spawn("./node_modules/.bin/wrangler", [
  "dev", "--config", configPath, "--local", "--persist-to", persistPath, "--ip", "127.0.0.1", "--port", String(port),
  "--show-interactive-dev-session=false",
  "--var", `GUMPLI_DOWNLOAD_SECRET:${secret}`,
  "--var", `GUMPLI_DMG_URL:${testDmg}`,
  "--var", `NEXT_PUBLIC_SITE_URL:${canonical}`,
], { env: localEnv, stdio: ["ignore", "pipe", "pipe"] });
let logs = "";
const appendLog = (data) => { logs = (logs + String(data)).slice(-10000).replaceAll(secret, "[local test value]"); };
worker.stdout.on("data", appendLog);
worker.stderr.on("data", appendLog);
let spawnError;
worker.on("error", (error) => { spawnError = error; });
const get = (path, options = {}) => fetch(base + path, {
  redirect: "manual",
  signal: AbortSignal.timeout(15000),
  ...options,
});
function sign(exp, sid = "cs_test_smoke") {
  const payload = Buffer.from(JSON.stringify({ sid, email: null, exp })).toString("base64url");
  return `${payload}.${createHmac("sha256", secret).update(payload).digest("base64url")}`;
}

try {
  let ready;
  for (let attempt = 0; attempt < 60; attempt++) {
    if (spawnError) throw spawnError;
    if (worker.exitCode !== null) throw new Error("Local Worker exited before serving requests.");
    try {
      ready = await get("/");
      if (ready.status === 200) break;
    } catch {}
    await delay(1000);
  }
  assert.equal(ready?.status, 200, "Worker homepage");
  assert.match(await ready.text(), /id="main"/);
  assert.ok(ready.headers.get("content-security-policy")?.includes("frame-ancestors"), "Homepage CSP");

  const gumpli = await get("/gumpli", { headers: { "User-Agent": "LinkedInBot/1.0" } });
  assert.equal(gumpli.status, 200);
  const html = await gumpli.text();
  assert.ok(html.includes(`rel="canonical" href="${canonical}/gumpli"`), "Canonical URL");
  assert.ok(html.includes(`property="og:image" content="${canonical}/gumpli/social-card-v2.png"`), "Crawler image");
  assert.ok(html.includes('href="https://openlaunch.co"') && html.includes("/gumpli/openlaunch-badge.webp"), "OpenLaunch footer badge");

  const card = await get("/gumpli/social-card-v2.png");
  assert.equal(card.status, 200);
  assert.match(card.headers.get("content-type"), /^image\/png/);
  const png = Buffer.from(await card.arrayBuffer());
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  const badge = await get("/gumpli/openlaunch-badge.webp");
  assert.equal(badge.status, 200);
  assert.match(badge.headers.get("content-type"), /^image\/webp/);
  const video = await get("/gumpli/demo.mp4");
  assert.equal(video.status, 200);
  assert.match(video.headers.get("content-type"), /^video\/mp4/);
  await video.body?.cancel();

  const oldImage = await get("/gumpli/opengraph-image?cached");
  assert.equal(oldImage.status, 307);
  assert.equal(new URL(oldImage.headers.get("location"), base).pathname, "/gumpli/social-card-v2.png");
  for (const path of ["/portal", "/admin", "/c/acme", "/studio/work/stocksnap-field-inventory"]) {
    const result = await get(path);
    assert.equal(result.status, 404, path);
    if (!path.startsWith("/studio")) {
      assert.match(result.headers.get("x-robots-tag") ?? "", /noindex/, path);
    }
  }

  const noCheckout = await get("/api/gumpli/checkout", {
    method: "POST", headers: { "content-type": "application/json" }, body: "{}",
  });
  assert.equal(noCheckout.status, 503, "Checkout must fail safely without credentials");
  const now = Math.floor(Date.now() / 1000);
  const valid = sign(now + 60);
  const download = await get(`/api/gumpli/download?token=${valid}`);
  assert.equal(download.status, 302, "Valid test token");
  assert.equal(download.headers.get("location"), testDmg);
  assert.match(download.headers.get("cache-control"), /no-store/);
  for (const token of ["", "bad-token", sign(now - 10), valid.slice(0, -1) + (valid.endsWith("a") ? "b" : "a")]) {
    assert.equal((await get(`/api/gumpli/download?token=${token}`)).status, 403, "Invalid download token must fail closed");
  }
  // Synthetic live-shaped ID signed with a disposable key. No Stripe request,
  // no actual checkout, no external asset. Two GETs, one distinct session.
  const fakeLive = "cs_live_local_smoke_only";
  const liveToken = sign(now + 600, fakeLive);
  for (let i = 0; i < 2; i++) {
    assert.equal((await get(`/api/gumpli/download?token=${liveToken}`)).status, 302);
  }
  assert.equal((await get(`/api/gumpli/download?token=${liveToken}`, { method: "HEAD" })).status, 302);
  assert.equal((await get(`/api/gumpli/download?token=${liveToken}`, { headers: { "sec-purpose": "prefetch" } })).status, 302);
  assert.equal((await get(`/api/gumpli/download?token=${sign(now - 10, fakeLive)}`)).status, 403);
  // Close the local worker before querying the same disposable sqlite persistence.
  // waitUntil tasks settle before shutdown under normal request lifecycle.
  await delay(500);
  worker.kill("SIGTERM");
  if (worker.exitCode === null && worker.signalCode === null) await new Promise((resolve) => worker.once("exit", resolve));
  const result = executeLocalD1(["--command", "SELECT checkout_key, version, start_count FROM gumpli_download_starts"]);
  assert.equal(result[0].results.length, 1, "One distinct live-shaped checkout only");
  assert.equal(result[0].results[0].checkout_key, createHash("sha256").update(`gumpli-licence-v2:${fakeLive}`).digest("hex"));
  assert.equal(result[0].results[0].start_count, 2, "Two authorized GET starts; HEAD, prefetch, invalid and test requests excluded");
  console.log("Cloudflare local runtime smoke passed: homepage, OG, badge, media, redirects, private routes, offline checkout/download guards and real local D1 ledger.");
} catch (error) {
  console.error(logs);
  throw error;
} finally {
  if (worker.exitCode === null && worker.signalCode === null) {
    worker.kill("SIGTERM");
    if (worker.exitCode === null && worker.signalCode === null) await new Promise((resolve) => worker.once("exit", resolve));
  }
  await rm(localDir, { recursive: true, force: true });
}
