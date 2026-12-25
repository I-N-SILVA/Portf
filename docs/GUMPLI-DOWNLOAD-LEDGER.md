# Gumpli download tracker (Cloudflare, private)

The Stripe checkout report is the source of truth for gifts, purchases and claimant email. The new server-side ledger records **authorized installer redirect starts** only, never downloaded bytes, successful installations, or app usage. A session can request multiple downloads; count distinct checkout keys separately from request count and distinct Stripe emails. Past downloads cannot be reconstructed. Test Stripe sessions and HEAD/prefetch requests do not count.

## Data and access

Only the existing SHA-256 domain-separated lookup key (`gumpliLicenceLookupKey`), app version, first/last UTC timestamps and count are kept. The key is stable across signing-secret rotations. To identify a claimant, privately match the key against the corresponding Stripe session ID hashed with the same helper; do not export raw Stripe IDs, emails or signed download tokens to the ledger. Do not copy clipboard/device/IP information. Newly issued signed download links also omit the buyer email; earlier links remain valid until expiry and their embedded email is ignored. The signed link remains a bearer credential and must not be logged or shared. The D1 database is private to the Worker binding/account. There is deliberately **no public read API**. The private daily tracker can use the existing authorised Stripe account and D1 reports. If a valid request cannot be written (e.g. quota), a generic diagnostic warning is logged and the download still works; totals may undercount.

Before enabling production collection, review the updated website privacy notice (Mac app remains telemetry-free), decide a reasonable retention period and owner-only record deletion process, and confirm the D1 dashboard and account are restricted. Keep the Cloudflare migration plan/Stripe compatibility checks separate. Enable only on the canonical production Worker; preview and local environments should use an independent disposable database, never production.

## Provision after owner approves binding/deployment — do not run as part of local tests

1. Create a dedicated D1 database in the existing Cloudflare Free account (`wrangler d1 create gumpli-downloads`), verify costs and account. Use the actual database ID returned by Cloudflare; never invent or commit credentials.
2. Add the following to the existing `wrangler.jsonc` (optional until provisioned, currently unchanged):

```json
"d1_databases": [{
  "binding": "GUMPLI_DOWNLOAD_LEDGER",
  "database_name": "gumpli-downloads",
  "database_id": "<actual database id>",
  "migrations_dir": "d1/gumpli-downloads"
}]
```

3. Apply only `0001_download_starts.sql` to the bound database with `wrangler d1 execute gumpli-downloads --remote --file d1/gumpli-downloads/0001_download_starts.sql`. Confirm actual target. No new Stripe credentials or permissions required by this ledger.
4. Check Cloudflare Free quota, confirm the normal checkout/receipt/legacy licence migration and deployment health, and approve canonical cutover. Verify a deliberate staging request with a disposable signing key and non-production database before collecting real events. Do not perform a real purchase or gift claim in test.
5. Run private read-only report: `wrangler d1 execute gumpli-downloads --remote --file d1/gumpli-download-report.sql --json`. A row-level join for an authorized owner may retrieve `checkout_key`, version, timestamps and counts, calculate the same `sha256('gumpli-licence-v2:' + session.id)` for existing Stripe completed sessions in memory and display only requested customer details privately. Never publish this report or store emails in MIND.

Reference: https://developers.cloudflare.com/d1/worker-api/d1-database/ and https://opennext.js.org/cloudflare/bindings.
