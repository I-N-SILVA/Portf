#!/usr/bin/env node
// Read-only deployment smoke check. It never submits forms or starts checkout.
const base = new URL(process.argv[2] || 'http://127.0.0.1:4368');
if (!['http:', 'https:'].includes(base.protocol)) throw new Error('Use an HTTP(S) site URL.');
const origin = base.origin;
const results = [];
async function check(name, path, options = {}) {
  try {
    const response = await fetch(new URL(path, origin), {
      method: options.body ? 'GET' : 'HEAD',
      redirect: 'follow',
      signal: AbortSignal.timeout(15000),
    });
    const type = response.headers.get('content-type') || '';
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    if (options.type && !options.type.test(type)) throw new Error(`Unexpected content type: ${type}`);
    if (options.body) {
      const text = await response.text();
      for (const [description, pattern] of options.forbidden || []) {
        if (pattern.test(text)) throw new Error(`Unexpected ${description}`);
      }
      for (const [description, pattern] of options.body) {
        if (!pattern.test(text)) throw new Error(`Missing ${description}`);
      }
    } else await response.body?.cancel();
    results.push({ check: name, passed: true, status: response.status });
  } catch (error) {
    results.push({ check: name, passed: false, error: error.message });
  }
}
await Promise.all([
  check('Portfolio home', '/', { type: /text\/html/ }),
  check('Gumpli page and navigation', '/gumpli', {
    type: /text\/html/,
    forbidden: [['hosting markup inserted into React HTML', /<!-- This site is hosted on Netlify/]],
    body: [
      ['Gumpli title', /<title>Gumpli\s*[|·]/],
      ['walkthrough section', /id="how-it-sticks"/],
      ['Pack preview', /id="your-gumpli"/],
      ['lifetime section', /id="lifetime"/],
      ['early-access section', /id="early-access"/],
      ['real email action', /href="mailto:/],
      ['private-alpha search setting', /name="robots" content="noindex, follow"/],
    ],
  }),
  ...['icon', 'search', 'pack', 'personalize', 'demo-poster'].map(name =>
    check(`${name} image`, `/gumpli/${name}.png`, { type: /image\/png/ })),
  check('Demo video', '/gumpli/demo.mp4', { type: /video\/mp4/ }),
  check('Demo captions', '/gumpli/demo.vtt', { type: /text\/vtt/, body: [['WebVTT header', /^WEBVTT/]] }),
  check('Demo transcript', '/gumpli/demo-transcript.txt', { type: /text\/plain/ }),
  check('Starter resource', '/gumpli/everyday-replies.txt', { type: /text\/plain/ }),
  check('Outfit font', '/gumpli/outfit-regular.ttf', { type: /font|octet-stream/ }),
  check('Clip gallery illustration', '/gumpli/clip-reply.svg', { type: /image\/svg\+xml/ }),
]);
results.sort((a, b) => a.check.localeCompare(b.check));
console.log(JSON.stringify({ origin, passed: results.every(r => r.passed), results }, null, 2));
if (results.some(result => !result.passed)) process.exitCode = 1;
