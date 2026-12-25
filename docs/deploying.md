# Deploying

## Cloudflare Workers

The existing Next.js app builds for Workers using OpenNext. The free setup uses
Workers Static Assets for the share card, video, thumbnails and app bundles.

1. Set `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `NEXT_PUBLIC_TIDYCAL_FIT_CALL` in the build
   environment. Use the URL the site will actually serve.
2. Set the same public values on the Worker at runtime. Add existing values for
   `STRIPE_SECRET_KEY`, `GUMPLI_DOWNLOAD_SECRET` and `GUMPLI_DMG_URL` as Worker
   secrets. Preserve the download secret so existing signed links and licence
   references still work. The Netlify Secrets Controller returns masked values.
   Set the originals from the team's secret store. If the original download
   signer is unavailable, first confirm all completed Gumpli sessions in Stripe
   and preserve their existing support references from the still-working
   original receipt endpoint. Put only a JSON map of one-way
   `gumpliLicenceLookupKey` hashes to references in the encrypted
   `GUMPLI_LEGACY_LICENCES` Worker secret, then rotate the separate download
   signer. Do not store raw session IDs, customer emails or tokens. This
   enables stable future support references independent of key rotation.
   Reconcile new completed sessions immediately before and after cutover while
   the old receipt host is available. Existing 24-hour download tokens need a
   refreshed receipt after a signer rotation. Verify original references on
   the new host without consuming another coupon or payment. Create a separate
   restricted Stripe key for the new Worker and keep the old key active until
   verified cutover and rollback window.
   If checkout is still on the original host, set
   `NEXT_PUBLIC_GUMPLI_STORE_URL=https://iamnsilva.me/gumpli#lifetime` when
   building the workers.dev preview. Clear it in the custom-domain build.
3. Run `npm ci`, `npm run build:cloudflare` and `npm run deploy:cloudflare`.
   Use `npm run preview:cloudflare` to check a built release locally. In a clean
   checkout without local credential files, `npm run check:cloudflare` runs a
   local workerd smoke test with disposable signing inputs. CI runs it without
   secrets or a deployment.
4. Verify a normal page, the Gumpli page and campaign image with a social crawler
   user agent, the legacy share-image redirect, the Stripe handoff, and the
   protected download route. The current portfolio form submits through the
   Supabase server action.

For the custom domain, add `iamnsilva.me` to the Gumpli Cloudflare account on
Free. Stage the current website DNS records and the four `clients.iamnsilva.me`
NS delegation records before changing the Namecheap nameservers. After the
zone activates, attach the Worker to the apex. Keep the existing `www` redirect
to the apex. Build with `NEXT_PUBLIC_SITE_URL=https://iamnsilva.me` and verify
the production share image after the cutover.

[Cloudflare nameserver setup](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/)
and [Workers custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/).

## Netlify deployment notes

Everything runs on **one origin**. No subdomains to create, no extra
certificates to wait on. DNS needs exactly one record: the apex.

If you only read one thing: **run the migrations in order, check the
backfilled slugs before sharing any link, and set `NEXT_PUBLIC_SITE_URL` and
`TIDYCAL_WEBHOOK_SECRET`.**

---

## 1. Environment variables

Netlify → Site settings → Environment variables. `URL` is set by Netlify
itself; don't add it.

### Required

| Variable | Why |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Without it the site still serves its public face, but `/admin` shows "Not configured" and no client can sign in. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser client. Public by design — RLS is the boundary, not this key. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only. Bypasses RLS. Used by the invite flow and the Stripe/TidyCal webhooks. Never expose it to the browser. |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin, e.g. `https://iamnsilva.me`. **The legacy subdomain redirect is a silent no-op without it**, so old `portal.*` links would 404 instead of forwarding. Also used for absolute URLs in emails. |
| `TIDYCAL_WEBHOOK_SECRET` | **Required in production.** `/api/tidycal/webhook` writes with the service role, so it returns 503 to every request when this is unset rather than accepting anonymous booking writes. |

### Required for the features that use them

| Variable | Feature |
|---|---|
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Billing. Webhook endpoint: `https://<host>/api/stripe/webhook`, subscribed to `customer.subscription.*` and `invoice.*`. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Nudge emails. Unset → nudges are in-app only, which is a valid state. |
| `ADMIN_NOTIFY_EMAIL` | Where admin-facing nudges go. |
| `CRON_SECRET` | Bearer token the scheduled function sends to `/api/cron/nudges`. Unset in production → the endpoint returns 503 and no nudges are ever evaluated. Set it. |
| `ERROR_WEBHOOK_URL` | Optional. Any endpoint that accepts a JSON POST — errors are forwarded there as well as logged. |
| `PITCH_VIEW_SECRET` | Optional. Signs the pitch-view visitor cookie and derives the per-network rate-limit tag. Falls back to the service role key. |
| `CSP_STRICT` | Optional, **build-time**. `1` switches to the nonce-based CSP with no `'unsafe-inline'`; costs static prerendering on the marketing pages. |
| `LEGACY_SUBDOMAINS` | Optional. `off` disables the portal.* / admin.* / clients.* / work.* redirects once those DNS records are gone. |
| `CONFIRMATION_FROM` | Sender for the studio contact-form confirmation (`netlify/functions/submission-created.mjs`). Needs a Resend-verified domain. |
| `NEXT_PUBLIC_BOOKING_URL` | Optional. Embeds an external scheduler on the bookings page instead of the native request form. |

---

## 2. Migrations

Run **in numerical order**, one file at a time — Supabase SQL editor,
`supabase db push`, or the MCP `apply_migration` tool. `0008` → `0009` → `0010`
are the new ones and they depend on each other:

- `0008_client_slugs.sql` — adds `clients.slug` (unique, format-checked) and
  `client_pages`. Backfills slugs from company/name with numeric suffixes on
  collision.
- `0009_client_private.sql` — moves `notes`/`tags`/`custom_fields` off
  `clients` into an admin-only table, then **drops those columns**. Also adds
  the trigger that provisions side tables for every new client.
- `0010_activity_integrity_and_pitch_views.sql` — removes the client's direct
  INSERT path on `activity_events`, and adds pitch view counters.

`0008` uses `ALTER TYPE … ADD VALUE`, which Postgres forbids using in the same
transaction that adds it. That's why it's a separate file — don't merge these
into one script.

### Immediately after migrating

```sql
select name, company, slug from public.clients order by created_at;
```

The slug is the URL you hand people and it is **hard to change once shared**.
Fix anything ugly now, in `/admin/clients/{id}` → Record, before the first
link goes out.

### If you have scripts writing activity_events

`0010` drops the `activity_insert_self` policy, so anything inserting into
`activity_events` with a *client's* token will start failing. Nothing in this
repo does — the app writes through `log_activity()` and definer functions —
but check any external tooling.

---

## 3. Netlify

`netlify.toml` is the whole config. Two things depend on being on Netlify
specifically, so moving hosts means replacing both:

- **Contact form** — Netlify Forms + `netlify/functions/submission-created.mjs`.
  The detection stub is `public/__forms.html`; its field names must match
  `components/studio/ContactForm.tsx`.
- **Nudge cron** — `netlify/functions/nudges-cron.mjs`, an hourly scheduled
  function that calls `/api/cron/nudges`. There is no `vercel.json` any more;
  the cron it declared never ran, because the site builds with
  `@netlify/plugin-nextjs`.

Before deploying, open **Forms → Usage and configuration → Form detection**
and make sure automatic form detection is enabled. The static blueprint alone
is not enough when the site-level switch is off. After the deploy, confirm that
`studio-contact` appears under **Forms** and that `nudges-cron` appears under
**Functions → Scheduled**.

---

## 4. DNS

Point the apex at Netlify. That's it.

Keep any existing `portal.` / `admin.` / `clients.` / `work.` records
resolving to the site for now — middleware 308s them onto the path
equivalent, so old bookmarks and links you already emailed keep working. Once
those redirects stop appearing in your logs, delete the records and remove
`LEGACY_SUBDOMAIN_AREAS` from `lib/routes.ts` along with the
`legacyHostRedirect` block in `middleware.ts`.

---

## 5. First admin

Invite-only; there is no self-serve signup. Bootstrap once by hand:

1. Supabase dashboard → Authentication → Add user.
2. Set that user's **app_metadata** to `{"role":"admin"}` — this is the fast
   check middleware makes.
3. Insert the profile row, which is the RLS source of truth:
   ```sql
   insert into public.profiles (id, role, full_name)
   values ('<auth-user-uuid>', 'admin', 'Your Name');
   ```

Every client after that is created from `/admin/clients` → **New client**, and
invited with the button on their record. No more SQL.

---

## 6. Verify the deploy

Public, should all be 200:

- `/` — portfolio
- `/studio` — services and case studies
- `/studio/work/<any-case-study-slug>`

Redirects, should be 308 to the new path:

- `/clients` → `/studio`
- `/clients/work/:study` → `/studio/work/:study`
- `/clients/p/:slug` → `/c/:slug`
- `https://portal.<domain>/billing` → `https://<domain>/portal/billing`

Auth-gated, should 307 to `/login?next=…`:

- `/c/<any-slug>/billing`
- `/portal`

Then, signed in as admin:

1. Create a client. Confirm `/c/<their-slug>` 404s while the pitch page is a
   draft.
2. Publish the pitch page. Open the link in a private window — it should
   render, and **Opens** on the client record should tick to 1.
3. Send the invite, accept it, set a password. `/c/<slug>` should now show the
   dashboard rather than the pitch page.

Finally, confirm `/api/tidycal/webhook` returns **503** if you haven't set
`TIDYCAL_WEBHOOK_SECRET` — that's the fail-closed behaviour working, not a bug.

---

## 6b. Applying a batch of migrations by hand

`supabase/apply-0011-0015.sql` is every migration from 0011 to 0015 in one
file, ready to paste into the Supabase SQL editor and run once.

It is **generated, not written** — `npm run bundle:sql 0011 0015` concatenates
the real migration files, so the SQL you paste into production is byte-for-byte
the SQL CI applies to a throwaway Postgres and asserts against. Never edit the
bundle: edit the migration and regenerate, or the two stop matching.

- It runs in one transaction. A failure applies nothing, so you can fix and
  re-paste.
- It is safe to run twice. Every statement is guarded, and re-running was
  tested against a database already carrying the changes.
- It ends with a verification query. Seven rows, all of which should read
  `ok`.

What it changes that is worth knowing before you run it:

- **Engagement scores will drop for clients who have paid you.** 0014 deletes
  the duplicate `invoice_paid` events the old webhook wrote — several per
  payment — keeping the earliest of each set. Those scores were inflated; this
  is them becoming correct.
- Every existing client gains a `client_preferences` row, opted in to all
  three email categories, which is what they were already receiving.
- Bookings become validated. Any *existing* booking in the past or outside
  your published hours stays exactly as it is; only new requests and
  reschedules are checked.

For a different range: `npm run bundle:sql 0016 0018`.

## 7. Rollback

The merge is one commit. To undo everything:

```bash
git revert -m 1 <merge-commit-sha>
```

The database is the part that doesn't revert cleanly: `0009` drops columns and
`0010` drops a policy. Take a Supabase backup before migrating. If you need to
roll back the app but keep the data, the old code expects `clients.notes` /
`tags` / `custom_fields` to exist — restore them from `client_private` before
deploying the revert.

---

## Local development

```bash
cp .env.example .env.local   # fill in the Supabase keys
npm install
npm run dev
```

Plain `http://localhost:3000` — every area is a path, no `*.localhost`
subdomains needed:

- Studio: `http://localhost:3000/studio`
- A client space: `http://localhost:3000/c/acme`
- Admin: `http://localhost:3000/admin`

Without Supabase credentials the public site still runs, and `/c/acme` renders
from the sample pitch page in `lib/client-content.ts`.

Before pushing:

```bash
npm run verify   # typecheck + lint + dead-module scan + build
```

CI runs the same, plus it applies every migration to a throwaway Postgres and
asserts the security properties: a client cannot read `client_private`, cannot
forge activity events, and pitch views count and throttle correctly.

## Checking a deploy

```bash
npm run doctor
```

Run it against the same environment variables the site uses. It reports which
of the preconditions for a working client space are missing — environment,
schema, an admin, a client, a published page — rather than leaving you to infer
it from a 404. Warnings are things you may not have done yet (nobody invited,
no page published); FAILs are things that cannot work until fixed.
