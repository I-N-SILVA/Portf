import { test, expect } from "@playwright/test";
import { portfolioProjects } from "@/lib/placeholder-content";

/**
 * The pages a stranger can reach must render their own content in the initial
 * HTML — not a loading state, and not a boot animation. The landing page used
 * to serve exactly that: `stage` started at "boot" and the portfolio was
 * gated behind it, so the first response contained an intro and nothing else.
 */
test("the landing page ships real content without running JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");

  const html = await page.content();
  expect(html).toContain('id="main"');
  // Something from each major section, so this fails if the page regresses to
  // rendering only its chrome.
  expect(html).toMatch(/StockSnap|Promptuous|Content Engine/);
  expect(html.length).toBeGreaterThan(20_000);

  await context.close();
});

test("the cinematic intro can be skipped and is remembered", async ({ page }) => {
  // The intro is opt-in: visitors land on the hero unless they ask for it.
  await page.goto("/?intro=1");

  await page.getByRole("button", { name: /skip intro/i }).click();
  await expect(page.locator("#main")).not.toHaveAttribute("inert", /.*/);
  await expect(page.getByRole("button", { name: /skip intro/i })).toBeHidden();
  expect(await page.evaluate(() => sessionStorage.getItem("shaft-booted"))).toBe("1");
});

test("sound is opt-in for a first-time visitor", async ({ page }) => {
  await page.goto("/");
  const sound = page.getByRole("button", { name: /unmute interface sound/i });
  await expect(sound).toBeAttached();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await expect(sound).toContainText(/sound off/i);
});

test("the native pointer remains visible on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  const cursors = await page.evaluate(() => ({
    body: getComputedStyle(document.body).cursor,
    link: getComputedStyle(document.querySelector("a")!).cursor,
  }));
  expect(cursors.body).not.toBe("none");
  expect(cursors.link).toBe("pointer");
});

test("portfolio puts proof before supporting detail", async ({ page }) => {
  await page.goto("/");
  const portfolioOrder = await page
    .locator("#shaft-archive, #shaft-offers, #shaft-call")
    .evaluateAll((sections) => sections.map((section) => section.id));
  expect(portfolioOrder).toEqual([
    "shaft-archive",
    "shaft-offers",
    "shaft-call",
  ]);
  for (const project of portfolioProjects) {
    await expect(page.getByRole("heading", { name: project.title, exact: true })).toBeAttached();
  }

});

test("case-study records serve, and the retired studio landing does not", async ({
  request,
}) => {
  // The records are still reachable — a client's pitch page links to them.
  const record = await request.get("/studio/work/stocksnap-field-inventory");
  expect(record.status()).toBe(200);

  // The landing they used to sit under is gone, and nothing redirects
  // anywhere on its behalf.
  const landing = await request.get("/studio", { maxRedirects: 0 });
  expect(landing.status()).toBe(404);
});

test("every translated landing page is server-rendered in its language", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  await page.goto("/ja");
  expect(await page.content()).toMatch(/[぀-ヿ一-鿿]{3,}/);

  await page.goto("/es");
  expect(await page.content()).toMatch(/CAPACIDADES|SERVICIOS/);

  await context.close();
});

test("hreflang is complete and reciprocal", async ({ page }) => {
  for (const path of ["/", "/es", "/ja", "/pt", "/zh"]) {
    await page.goto(path);
    const langs = await page
      .locator('link[rel="alternate"][hreflang]')
      .evaluateAll((els) => els.map((e) => e.getAttribute("hreflang")));
    // Search engines discard an alternates set that isn't complete on every
    // version, this one included.
    expect(new Set(langs), `on ${path}`).toEqual(
      new Set(["en", "pt", "es", "ja", "zh", "x-default"]),
    );
  }
});

test("private areas are noindex at the header level", async ({ request }) => {
  for (const path of ["/c/acme", "/admin"]) {
    const res = await request.get(path);
    expect(res.headers()["x-robots-tag"], path).toContain("noindex");
  }
});

test("portal entry preserves its destination through sign-in", async ({ request }) => {
  const response = await request.get("/portal", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers().location).toBe("/login?next=%2Fportal");
});

test("security headers are present on every response", async ({ request }) => {
  const res = await request.get("/");
  const h = res.headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["strict-transport-security"]).toContain("max-age=");
  expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
});

test("an unknown path renders the styled 404, not Next's default", async ({ page }) => {
  const res = await page.goto("/definitely-not-a-page");
  expect(res?.status()).toBe(404);
  await expect(page.getByText(/nothing filed here/i)).toBeVisible();
});

test("Gumpli serves the campaign card to social crawlers", async ({ request }) => {
  const canonical = "https://iamnsilva.me/gumpli";
  const imagePath = "/gumpli/social-card-v2.png";
  const page = await request.get("/gumpli", {
    headers: { "User-Agent": "Twitterbot/1.0" },
  });
  expect(page.ok()).toBe(true);

  const head = (await page.text()).split("</head>", 1)[0];
  expect(head).toContain(`rel="canonical" href="${canonical}"`);
  expect(head.match(/property="og:image" content="[^"]+"/g)).toEqual([
    `property="og:image" content="https://iamnsilva.me${imagePath}"`,
  ]);
  expect(head).toContain(`name="twitter:image" content="https://iamnsilva.me${imagePath}"`);
  expect(head).toContain('name="twitter:card" content="summary_large_image"');

  const image = await request.get(imagePath);
  expect(image.ok()).toBe(true);
  expect(image.headers()["content-type"]).toBe("image/png");
  const png = await image.body();
  expect(png.subarray(12, 16).toString()).toBe("IHDR");
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);

  const previous = await request.get("/gumpli/opengraph-image?cached", { maxRedirects: 0 });
  expect(previous.status()).toBe(307);
  expect(new URL(previous.headers().location, canonical).pathname).toBe(imagePath);
});


test("Gumpli has a visible local OpenLaunch badge in the footer", async ({ page, request }) => {
  const response = await request.get("/gumpli");
  expect(response.ok()).toBeTruthy();
  const html = await response.text();
  expect(html).toContain('href="https://openlaunch.co"');
  expect(html).toContain('/gumpli/openlaunch-badge.webp');
  const badgeImage = await request.get("/gumpli/openlaunch-badge.webp");
  expect(badgeImage.ok()).toBeTruthy();
  expect(badgeImage.headers()['content-type']).toContain('image/webp');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/gumpli");
  const badge = page.locator('footer').getByRole('link', { name: 'Featured on OpenLaunch' });
  await badge.scrollIntoViewIfNeeded();
  await expect(badge).toBeVisible();
  await expect(badge).toHaveAttribute('href', 'https://openlaunch.co');
  await expect(badge).toHaveAttribute('rel', 'noopener');
  const box = await badge.boundingBox();
  expect(box?.width).toBeLessThan(160);
  expect(box?.x).toBeGreaterThanOrEqual(0);
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(390);
});
