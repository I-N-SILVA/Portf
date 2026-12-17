# Gumpli page

## Placement and local preview

The page lives at `/gumpli` in the portfolio, intended for **https://iamnsilva.me/gumpli**.
A path shares the existing host, certificate, navigation and deployment. It requires
no new DNS records. Keep a separate product subdomain for a later point when Gumpli
needs its own deployment, documentation or customer account area.

This implementation does not modify DNS, renew the domain, publish a deployment,
create checkout, collect payments or send messages. Domain ownership, renewal and
production hosting still need verification. The page is `noindex` until release
readiness has been confirmed. Remove that flag deliberately when launching.

```sh
npm ci
npm run dev -- --hostname 127.0.0.1 --port 4368
# Open http://127.0.0.1:4368/gumpli

npm run typecheck
npx eslint app/gumpli/page.tsx components/gumpli components/ui/orbit-cards-hero.tsx components/ui/edge-blur-marquee-hero.tsx components/ui/parallax-strip-slider.tsx
npm run build
npm start -- --hostname 127.0.0.1 --port 4368
```

Stop the development server before building, as both use `.next`.

## What is implemented

- Gumpli identity, local Outfit and Newsreader fonts, warm cream/plum/pink palette.
- Curved orbit cards around the real Gumpli icon, with offscreen animation suspension.
- Edge-blur WebGL marquee, local illustrative clip cards, drag and keyboard controls,
  and a flat image fallback when WebGL is unavailable.
- Directional strip reveal using GSAP, actual app screenshots, explicit controls,
  roving keyboard tabs, image decode before transition and a recoverable load error.
- Native modal dialog for the real silent 25-second demo, Escape support, focus
  restoration, playback controls, captions and a downloadable text walkthrough.
- Interactive Pack styles, readable FAQs and a real downloadable starter resource.
- Manual motion pause remembered locally; system Reduce Motion always takes priority.
- Page-specific metadata and icon. No changes to the portfolio's home or other routes.

The client page never reads or writes the visitor's clipboard. Only the motion
preference is stored by this page. Existing portfolio infrastructure, including any
site-wide analytics configuration, still applies; no new analytics SDK was added.

## Components and setup

The existing project already supports Next.js, TypeScript, Tailwind and the `@/*`
alias. `components.json` now declares shadcn-compatible paths, including
`@/components/ui` and the existing `@/lib/utils` helper. No global theme was replaced.
Reusable presentation components are in `components/ui`; Gumpli-specific layout and
scoped styles are in `components/gumpli`.

The three user-supplied components were adapted rather than pasted unchanged:

| Component | Retained | Adaptations |
| --- | --- | --- |
| Orbit Cards Hero | Cylindrical strip geometry and layered orbit | Original Gumpli imagery, semantic responsive layout, local fonts, controlled samples, offscreen/pause handling; removed stock imagery and fabricated social proof |
| Edge Blur Marquee Hero | Cycloto's WebGL renderer, atlas and flat fallback | Local SVG cards, restrained distortion, reduced motion/manual pause, stopped paused frame loop, failure handling and immediate keyboard stepping |
| Parallax Strip Slider | Hyperiux's directional strip reveal and zoom | Smaller GSAP lifecycle, local captures, pre-decoding, keyboard tabs, real buttons, no custom cursor, no remote fonts and no autoplay |

Original source credits are preserved in the component headers. The supplied snippets
arrived without separate licence files. Verify their redistribution terms before
publishing the portfolio source or packaging them in a commercial template. Outfit's
OFL is included with the local font assets; Newsreader is already bundled by the
portfolio's fontsource dependency. The rest of the Gumpli content comes from the
existing project, not remote stock sites.

## Product and commercial truth

The current CTA opens an email draft to `CLIENT_SITE.EMAIL`, the portfolio's existing
public contact address. It does not submit a form or simulate signup. The text file
is downloadable without providing an email address.

- Current status: private Mac alpha, Apple Silicon, macOS 14+.
- Mobile and personal sync are explicitly described as in development.
- $39 launch / $59 expected regular is a **planned** one-time offer.
- No checkout, licence issuing, trial enforcement or refund flow is implemented here.
- Before accepting payment: confirm final price, currency, device limits, licence
  wording, refund policy, support contact and a signed/notarized release installer.
- Screenshots and video use sample content; their product claims must remain aligned
  with the actual released build. Cropping hides the native preview toolbar, not a
  failed operation. The alpha/sample label remains visible on the web page.

## Validation checklist

- Build and typecheck, focused ESLint, then test the production server.
- Desktop, 390px phone and 320px narrow viewport: no horizontal overflow.
- Slider: click, arrows, Home/End, Previous/Next, rapid repeat, failure keeps the
  existing capture, paused transitions are immediate.
- Demo: opens with focus on Close; Tab stays inside; Escape closes and returns focus;
  playback stops on close; video and captions load.
- Pack preview: all three styles, pressed state and polite heading updates.
- Motion: user pause/resume, persists over reload; system Reduce Motion takes priority;
  background/offscreen work suspends; scrolling remains available while dragging.
- FAQ and resource download use native browser controls.
- Confirm early-access destination without sending a test email.
- Check browser console and broken local assets.

Automated and browser checks cannot replace physical-device accessibility review,
moderated usability testing or product functionality acceptance for the native app.

## Recorded verification, 18 December 2026

- Production Next.js build passed; `/gumpli` prerendered, 152 kB first-load JS.
- Focused ESLint and TypeScript passed. Existing suite: 19 files, 133 tests passed.
- Fresh-context read-only QA found no remaining blocker after the rapid-arrow guard
  and explicit native-webview modal focus wrap were reviewed.
- Browser review: 1440px desktop, default 767px viewport, 390px phone and 320px
  narrow screen. Both phone widths report no document horizontal overflow.
- Verified tab selection, arrow navigation, Pack choice, FAQ disclosure, motion
  pause, Escape and focus restoration. Video reports duration 25, readyState 4 and
  no media error. No broken local images were reported.
- Existing portfolio warnings: stale Browserslist data, Next ESLint-plugin detection,
  Supabase Edge-runtime compatibility, and missing backend variables in this local
  checkout. These do not block the static Gumpli page; unrelated backend routes
  were not configured or changed.
- OS-level Reduce Motion changes, physical-device VoiceOver, forced GPU fallback,
  network-failure simulation and real user usability sessions remain unverified.
