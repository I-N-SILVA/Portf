# Gumpli deployment and remaining launch steps

Updated 18 December 2026.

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

## Remaining domain step: Namecheap sign-in and nameservers

The public delegation still points to parking nameservers. The Namecheap browser
session is not signed in. A recent renewal-related order email exists, but the
account's current renewal/expiration status must be confirmed in the dashboard.

In Namecheap: Domain List → `iamnsilva.me` → Manage → Nameservers → Custom DNS.
Use the four nameservers assigned to the prepared Netlify zone:

```text
dns1.p01.nsone.net
dns2.p01.nsone.net
dns3.p01.nsone.net
dns4.p01.nsone.net
```

Do not purchase another hosting package or SSL certificate for this setup.
Confirm existing DNS/email requirements before saving; no new mail service was
provisioned. The current early-access CTA uses the portfolio's existing Proton
contact address and opens the visitor's mail app.

After saving, verify public nameserver propagation, the apex and `www` HTTPS
responses, the canonical URL, and every asset. Netlify notes that DNS changes can
take up to 48 hours: [domain configuration](https://docs.netlify.com/manage/domains/configure-domains/bring-a-domain-to-netlify/).

```sh
dig +noall +answer iamnsilva.me NS
npm run check:gumpli -- https://iamnsilva.me
```

## Hosting-specific rendering fix

Netlify's static HTML response inserted a comment and newline in the React head,
causing a recoverable hydration error. The exact hosted document reproduced the
error locally; removing that insertion eliminated it. `/gumpli` now uses
`force-dynamic` so Netlify serves its original server-rendered markup through a
function. Other routes retain their existing rendering settings. This adds a
function invocation per page request and may add cold-start latency.

[Next.js 15 route configuration](https://nextjs.org/docs/15/app/api-reference/file-conventions/route-segment-config#dynamic)
and [Netlify snippet processing limitations](https://docs.netlify.com/build/post-processing/snippet-injection/)
describe this behavior. The smoke check rejects the observed inserted marker so
that this regression is visible before handoff.

## Verification

- Existing page build, typecheck and focused lint passed; existing 133 tests passed.
- Read-only deployment checker reviewed independently; 13 checks cover page markup,
  navigation targets, images, video, captions, transcript, fonts and downloads.
- First hosted deployment passed all 13 delivery checks. The rendering fix also
  requires clean browser console and interaction verification after deployment.
- DNS records answer correctly when queried directly on the prepared nameservers.
- Custom-domain verification remains pending the registrar change.

## What remains before paid launch

1. **Trusted installer:** Developer ID signing, notarization and a public release
   download. The current 0.1.5 alpha is ad hoc signed and Apple Silicon only; no
   valid code-signing identity is installed on this Mac.
2. **Real one-time purchase flow:** choose the seller/payment provider, complete
   account verification, connect checkout and test purchase/refund receipts. The
   $39/$59 offer is still marked as planned; no checkout is simulated.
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
