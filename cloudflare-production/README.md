# Candy Cloudflare production deployment

## Baseline — 2026-12-31

GitHub remains the source of truth. Production is the free-tier Worker `candys-cavaliers-production`. The Dec 31 release was built from GitHub commit `8545ce5dd0cf9d0401bf6f62faf84d6d583ab9e3`, Worker version `5fb1466b-5d54-46dd-9494-0cf9ad982d6e`; all 90 asset hashes matched at the live domain. The separate partner preview is not production.

Cloudflare dashboard owns two fail-open routes, `candyscavaliers.com/*` and `www.candyscavaliers.com/*`. The existing four GitHub Pages A records and www CNAME are proxied, not deleted. GitHub remains a fallback. Keep DNSSEC and all Zoho MX/TXT records unchanged. Do not add route/route(s) configuration to Wrangler or run trigger updates for a content-only release.

## Review and release

1. Commit changes to a review branch. Build the exact reviewed Git commit: from this directory run `node build.mjs <commit-sha>`. The generated `public` folder is ignored, intentionally contains only tracked public assets, and is never a place for credentials, private data or DNS backups. Move an existing generated `public` folder aside before a new build.
2. Preview locally with Wrangler, or deploy a separate named test Worker with no production routes. Check mobile/desktop, complete asset paths, newsletter/contact integrations, journal dates and affiliate/Printify links. Never publish demo partner entries as endorsements.
3. Obtain publication approval, merge review changes into GitHub main, and rebuild that exact approved main commit. Upload a new Worker version with `wrangler versions upload`; do not apply trigger changes. Confirm the intended Worker and version, then promote that version at 100% via the Cloudflare Deployments dashboard or `wrangler versions deploy`. The published custom-domain routes are dashboard-managed. Keep preview and production distinct.
4. Verify root and representative pages return HTTPS 200 on Cloudflare; `www` and HTTP redirect to the canonical HTTPS apex, `nosniff` and strict-origin referrer policy are present, and no `noindex` header on the live domain. Verify the assets match source and mail DNS is intact. Monitor for errors after release.

## Rollback

Use the Cloudflare Deployments dashboard to roll back to a known-good Worker version for a content regression. If necessary, disable the production routes or restore the five original website records to DNS-only (30-minute TTL). GitHub Pages should continue to serve the last approved main branch. The external DNS backup is kept locally; do not commit it. Leave Zoho mail records, DNSSEC, and nameservers untouched. Verify HTTPS and DNS after rollback.

Official references: https://developers.cloudflare.com/workers/versions-and-deployments/ and https://developers.cloudflare.com/workers/wrangler/configuration/ .
