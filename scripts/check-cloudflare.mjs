// Exercise the actual OpenNext Worker on local workerd with disposable inputs.
// Never load real Stripe/Supabase secrets or fetch a real DMG here.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHmac, randomBytes } from "node:crypto";
import { createServer } from "node:net";
import { readdir } from "node:fs/promises";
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

// Only a local Worker; the test download path is never followed.
const worker = spawn("./node_modules/.bin/wrangler", [
  "dev", "--local", "--ip", "127.0.0.1", "--port", String(port),
  "--show-interactive-dev-session=false",
  "--var", `GUMPLI_DOWNLOAD_SECRET:${secret}`,
  "--var", `GUMPLI_DMG_URL:${testDmg}`,
  "--var", `NEXT_PUBLIC_SITE_URL:${canonical}`,
], {
  env: {
    PATH: process.env.PATH,
    HOME: process.env.HOME,
    TMPDIR: process.env.TMPDIR,
    CI: "1",
    WRANGLER_SEND_METRICS: "false",
    CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: "false",
  },
  stdio: ["ignore", "pipe", "pipe"],
});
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
function sign(exp) {
  const payload = Buffer.from(JSON.stringify({ sid: "cs_test_smoke", email: null, exp })).toString("base64url");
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
  console.log("Cloudflare local runtime smoke passed: homepage, OG, badge, media, redirects, private routes, and offline checkout/download guards.");
} catch (error) {
  console.error(logs);
  throw error;
} finally {
  worker.kill("SIGTERM");
}
