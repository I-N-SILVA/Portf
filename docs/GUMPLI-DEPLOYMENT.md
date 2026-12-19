# Gumpli deployment and remaining launch steps

Updated 19 December 2026.

## Hosting setup completed

- Production project: **portfolioiam**, on the existing Netlify account.
- Live page: **https://portfolioiam.netlify.app/gumpli**.
- Target address: **https://iamnsilva.me/gumpli**.
- Continuous deployment: `I-N-SILVA/Portf`, production branch `main`.
- Existing production environment settings were preserved.
- Primary custom domain `iamnsilva.me`; alias `www.iamnsilva.me`; HTTPS enforced.
- Netlify DNS zone created with managed web records for apex and `www`.
- Existing `clients.iamnsilva.me` DNS delegation preserved.
- Existing HTTPS certificate covers apex and `www`, expires 12 February 2027.
- No native application source, licence or repository visibility was changed.

## Domain connection verified, 18 December 2026

Namecheap confirms the domain is active through 9 December 2027. The four Netlify
nameservers were saved under Custom DNS. The authoritative `.me` delegation now
returns `dns1.p01.nsone.net` through `dns4.p01.nsone.net`.

`https://iamnsilva.me/gumpli` responds with HTTP 200 over HTTPS. All 13 delivery
checks pass against the custom domain. Some recursive DNS caches may retain the
previous delegation until their TTL expires. No additional hosting or SSL purchase
was needed. Domain/privacy renewal preferences and contact details were unchanged.

The current early-access action opens the portfolio's existing public email address;
no new email service or checkout has been provisioned.

```sh
npm run check:gumpli -- https://iamnsilva.me
```

## Hosting-specific rendering fix

The hosting response inserts a comment and newline in the React head, causing a
recoverable hydration error. The exact hosted document reproduced the error
locally; removing that insertion eliminated it. A dynamic-page experiment showed
that this host metadata is also inserted into function responses, so changing the
rendering mode alone was insufficient and has been removed.

A small root-layout `beforeInteractive` script removes only that known hosting
comment and its preceding whitespace-only text node before hydration. It preserves
React's own comments, other head content, existing nonces and page rendering modes.
The script was tested against the original production HTML and its real client
bundles: the original reproduced the error; the guarded document loaded cleanly,
opened the demo and stayed clean after a cached reload.

[Next.js 15 script loading](https://nextjs.org/docs/15/app/api-reference/components/script#beforeinteractive)
documents the startup ordering. The HTTP smoke check verifies that the startup
guard is present; the browser check verifies its actual effect.

## Verification

- Existing page build, typecheck and focused lint passed; existing 133 tests passed.
- Read-only deployment checker reviewed independently; 13 checks cover page markup,
  navigation targets, images, video, captions, transcript, fonts and downloads.
- First hosted deployment passed all 13 delivery checks. The rendering fix additionally requires clean browser console and interaction
  verification after deployment.
- DNS records answer correctly when queried directly on the prepared nameservers.
- Custom-domain HTTPS and all 13 delivery checks passed after the registrar change.

## What remains before paid launch

1. **Trusted installer (build & notarization complete; public hosting pending):**
   Universal `Gumpli-0.1.7.dmg` is signed with Developer ID, notarized by Apple
   (submission `160b1f07-3862-4538-a82b-da84565cabb8`), stapled, Gatekeeper-accepted
   (`Notarized Developer ID`), and passes all 62 packaged Mac checks
   (SHA-256 `a644624e42c685d88923772855729c0779e4b0bd60b112adeca3d019087f5c4d`).
   The iPhone/iPad build also passed. Remaining: host the DMG for public/paid
   download.
2. **Real one-time purchase flow (code wired; live keys & DMG URL pending):**
   `/api/gumpli/checkout` creates a £8.88 GBP one-time Stripe Checkout session
   (later regular price £29 GBP). `/gumpli/success` verifies payment and mints
   a 24-hour HMAC-signed token for `/api/gumpli/download`. Remaining: set
   `GUMPLI_DMG_URL` (and live `STRIPE_SECRET_KEY`) in Netlify, upload
   `Gumpli-0.1.7.dmg`, and test a live purchase/refund receipt.
3. **Perpetual entitlement:** activation, restore/reinstall and offline behavior,
   plus agreed device limits. Keep access to existing libraries predictable.
4. **Customer information:** publish final licence, refund, privacy and support
   details matching the real app, hosting, existing site analytics and commerce
   providers. Confirm the support email and response routine.
5. **Release acceptance:** clean-machine install; real capture/search/copy/paste;
   Pack expiration protection; archive recovery; permissions, keyboard and
   accessibility checks; a small external beta.
6. **Source policy:** settle the future private app repository and provenance audit,
   retaining required upstream notices. The existing public fork is unchanged.
7. **Launch discovery:** once the domain and offer are ready, remove Gumpli's
   deliberate `noindex`, add its sitemap/homepage entry and finish launch listings.

Mobile and personal sync remain in development. They are not advertised as
available in this Mac alpha and need their own signed-device acceptance before
being sold as part of an all-platform release.
