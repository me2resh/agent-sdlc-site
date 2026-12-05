# Architecture evolution

Running log of material architecture choices in this repository. Newest first.

## 2026-12-05: Schema URLs, discovery files, and the production redirect store

- **Ticket:** GH-80.
- **Change:** The ORBIT build copies each vendored schema to the path of its `$id` (`/schema/<record>/v0.1.json`). The AgDR build copies the unchanged v1.2.0-tag schema (commit `e4e1a4e1702951a1a28bae918381daa61a792b70`) to `/schema/agdr/v1.2.json`, the current schema with unreleased fields to `/schema/agdr/draft.json`, and the JSON serialisation schema to `/schema/agdr-json/draft.json`. Vendored bytes stay the source, and the spec-sync checks still hash those files. Legacy schema filenames stay in the build. `llms.txt` reads the ORBIT draft label from `orbitDraftVersion` (`v0.2 draft`), the same constant the layout banner uses. Each site serves `llms-full.txt`; the AgDR file includes the published specification text, and the Credit block stays at the end. `robots.txt` keeps the wildcard allow and adds an allow group for each named crawler. After the three production S3 syncs, one job writes every site's `dist/<site>/_redirects.json` into the production CloudFront KeyValueStore with `aws cloudfront-keyvaluestore update-keys`. The store ARN is `vars.PRODUCTION_KVS_ARN`. The #64 concurrency group stays `promote-production`.
- **Reasoning:** A schema `$id` has to resolve on the site that publishes the standard. AgDR's vendored `$id` values still name the source repository; the agdr.dev publication paths are an explicit exception, not paths derived from those IDs. The released URL and legacy 301 target must serve exactly the v1.2.0 tag bytes; separate draft URLs expose unreleased additions without changing that versioned contract. Discovery files were hard-coding an older ORBIT draft than the layout. The redirect map already ships as `_redirects.json`; production has to load that map into the store the viewer-request function reads.
- **Decisions:**
  - One production KeyValueStore holds every site. Keys are already `<site>|<path>`. One job writes the store after all three syncs, because parallel `UpdateKeys` calls conflict on the store ETag. Staging has no KeyValueStore step, so there is nothing there to mirror.
  - Each stored value is compact JSON with `code`, `to`, and `cacheControl`. The viewer-request function lives outside this repository and reads those three fields. The workflow deletes store keys with a site prefix that the new map does not contain.
  - KeyValueStore API calls use `--region us-east-1`. That API accepts only that region. The rest of the workflow stays on `eu-west-1`.
  - Cache invalidation stays in the per-site sync job. The store write follows the syncs and does not gate invalidation, so a store failure still publishes the static files. HTML stubs and the legacy schema files remain the fallback.
  - ORBIT has no vendored specification document. Its `llms-full.txt` is the discovery summary plus the Credit block. AgDR appends the served specification, including the unreleased notice for section 9.
  - Removing the legacy schema filenames waits until the edge redirects are verified. `pendingTargets` drops the schema URLs this change builds and keeps `/spec/1.2.0/spec.md`.

## 2026-12-05: ApexYard route on the ORBIT quick start

- **Ticket:** GH-56 / Add the ApexYard `/orbit` route to the ORBIT quick-start.
- **Change:** The ORBIT quick start lists three free routes that run the same `orbit` CLI: the GitHub install, the general ORBIT plugin, and ApexYard's opt-in `/orbit` skill that comes with an ApexYard fork and keeps records under `docs/orbit/` per project.
- **Reasoning:** Adopters can use the general plugin in any repository or opt into ApexYard's own skill with a fork and `/setup`. Both use the separate `orbit` CLI. The ApexYard link goes to `https://apexyard.ai/skills`, which includes an `/orbit` entry.

## 2026-10-31: ORBIT schema pin and drift report

- **Ticket:** GH-45 / ORBIT pages behind orbit-spec.
- **Change:** Vendor the four ORBIT JSON schemas at a pinned `me2resh/orbit-spec` commit (`scripts/orbit-spec-source.mjs`), with an offline hash check and a weekly drift workflow modelled on the AgDR sync (option A in `2026-09-25-agdr-spec-sync.md`). Publish Plan `revisionNote`. Document the real v0.1.0 install path on the ORBIT quick start.
- **Reasoning:** The site was serving Plan without `revisionNote` while upstream main already had it. Builds must stay offline, so the AgDR pin pattern is reused rather than fetching at build time.
- **Out of scope here:** Issue #32 (missing object returns 403). The shared `apps/site/public/404.html` already ships with each site build. Mapping origin 403 and 404 to a 404 response, and the trailing-slash 301, remain an infrastructure change (`docs/design/2026-09-27-edge-redirects.md`).
