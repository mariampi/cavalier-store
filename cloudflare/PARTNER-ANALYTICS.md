# Candy partner pilot — review only
No clinic or vendor has authorized publication yet. Categories are veterinary care, grooming/dog wash, and boarding/daycare. Confirm business name, logo rights, destination HTTPS URL, exact approved wording, contact and trial dates; use personal-experience vs paid disclosure correctly. Never represent demo cards as real businesses. No automatic renewal or charge. Proposal: 90-day free pilot; no appointment or sales promises.

## Deploy to separate test Worker
`node cloudflare/build-preview.mjs` then `node --test cloudflare/worker.test.mjs` then from cloudflare folder `npx wrangler deploy --config wrangler.jsonc` (only after confirming authenticated correct account, free plan, test name, workers.dev hostname, no routes or custom domain). Preview dataset candy_events_preview. Do not change candyscavaliers.com DNS/production or existing test Worker. Mark staging noindex. Test logs only, not actual partner metrics. No client secrets or API tokens in repo or browser code.

Cloudflare Web Analytics setup separately in dashboard: add the production hostname with manual beacon if needed; insert exact provided beacon only on production after approval. Native analytics does not track custom events or UTM query strings. Use the Worker for bounded event labels and approved source categories. Keep site form/checkout links direct; no third-party pixels in this pilot. No unique visitors at the individual partner level.

## Weekly aggregate query (private dashboard/SQL API)
```sql
SELECT blob2 AS partner_id, blob3 AS placement,
  SUM(IF(blob1='partner_impression', _sample_interval, 0)) AS impressions,
  SUM(IF(blob1='partner_click', _sample_interval, 0)) AS clicks
FROM candy_events_preview
WHERE timestamp >= NOW() - INTERVAL '7' DAY AND blob6='preview'
GROUP BY partner_id, placement
ORDER BY impressions DESC
```
For production use distinct dataset candy_events_production with blob6='production'. Exclude example IDs, test traffic; report weekly page visits and page views from Web Analytics separately. CTR = outbound clicks / viewable-card impressions; clicks are not appointments. Aggregate weekly snapshots privately, retention three months; document timing and imperfect measurement due to blockers, bots and consent. Add rate-limit protection as needed; review policy/privacy and no PII before production. Do not publicly expose SQL/report credentials. Review report examples and verify actual paid-plan status before releasing.
