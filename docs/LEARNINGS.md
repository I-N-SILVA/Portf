# Learnings

- 2026-12-23: Removing routes or replacing portfolio content must update browser regression expectations and prune unreachable modules in the same change. Assert server-rendered elements (not serialized strings), current work headings on desktop and mobile, and real 404s for retired private routes without relaxing noindex or security headers. Run `npm run verify` and the full Playwright suite before merging.
