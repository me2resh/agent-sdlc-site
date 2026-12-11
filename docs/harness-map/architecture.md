---
owner: "me2resh"
verified_by: "me2resh"
verified_on: 2026-12-10
stale_after: 2027-01-09
sources:
  - ".github/workflows/agdr-spec-drift.yml"
  - ".github/workflows/ci.yml"
  - ".github/workflows/deploy.yml"
  - ".github/workflows/orbit-spec-drift.yml"
  - ".github/workflows/promote-production.yml"
  - ".github/workflows/uptime.yml"
  - "README.md"
  - "apps/site/astro.config.mjs"
  - "apps/site/package.json"
  - "apps/site/public/404.html"
  - "apps/site/src/components/PageContent.astro"
  - "apps/site/src/data/agdr/CHANGELOG.md"
  - "apps/site/src/data/agdr/SPEC.md"
  - "apps/site/src/data/orbit/resources.ts"
  - "apps/site/src/layouts/StandardLayout.astro"
  - "apps/site/src/lib/agdr-changelog.ts"
  - "apps/site/src/lib/agdr-unreleased.ts"
  - "apps/site/src/lib/brand-files.ts"
  - "apps/site/src/lib/brand.mjs"
  - "apps/site/src/lib/llms.ts"
  - "apps/site/src/lib/docs-nav.ts"
  - "apps/site/src/lib/orbit-docs.ts"
  - "apps/site/src/lib/published-schemas.mjs"
  - "apps/site/src/lib/robots-policy.ts"
  - "apps/site/src/lib/routes.ts"
  - "apps/site/src/lib/seo.ts"
  - "apps/site/src/lib/site.ts"
  - "apps/site/tsconfig.json"
  - "config/public-repos.ts"
  - "config/redirects.ts"
  - "config/standards.ts"
  - "docs/agdr/AgDR-0001-orbit-spec-drift-check.md"
  - "docs/agdr/AgDR-0002-promote-production-concurrency.md"
  - "docs/agdr/AgDR-0003-parse5-for-page-rails.md"
  - "docs/agdr/AgDR-0004-uptime-check.md"
  - "docs/agdr/AgDR-0005-production-redirect-map.md"
  - "docs/design/2026-09-25-agdr-spec-sync.md"
  - "docs/design/2026-09-25-option-a-rfc-register.md"
  - "docs/design/2026-09-25-standards-site-structure-technical-design.md"
  - "docs/design/2026-09-27-edge-redirects.md"
  - "docs/design/2026-12-05-apexyard-alignment.md"
  - "docs/design/2026-12-05-orbit-docs-mockup.md"
  - "docs/design/architecture-evolution.md"
  - "docs/stack-register.md"
  - "package.json"
  - "packages/design-system/README.md"
  - "packages/design-system/package.json"
  - "packages/design-system/tokens.css"
  - "scripts/agdr-spec-source.mjs"
  - "scripts/check-agdr-changelog-version.mjs"
  - "scripts/check-agdr-spec-sync.mjs"
  - "scripts/check-agdr-version-literals.mjs"
  - "scripts/check-orbit-spec-sync.mjs"
  - "scripts/generate-brand-assets.mjs"
  - "scripts/orbit-spec-source.mjs"
  - "scripts/report-agdr-spec-drift.selftest.mjs"
  - "scripts/test-staging-comment-script.mjs"
  - "scripts/validate-content.mjs"
  - "scripts/validate-design-tokens.mjs"
  - "scripts/validate-design-tokens.selftest.mjs"
  - "scripts/validate-external-links.mjs"
  - "scripts/validate-external-links.selftest.mjs"
  - "scripts/validate-interoperability.mjs"
  - "scripts/validate-orbit-docs.mjs"
  - "scripts/validate-orbit-examples.mjs"
  - "scripts/validate-redirects.mjs"
  - "scripts/validate-routes.mjs"
  - "scripts/validate-site.mjs"
  - "scripts/validate-sitemaps.mjs"
  - "scripts/validate-source-links.mjs"
version: 1
status: active
---

<!-- Written by /harness-map. Run /harness-map refresh to update this file. -->

# Architecture map

## Features and tests

Validation scripts are the feature checks. These mappings describe inspected checks, not a test run.

| Feature | Check file |
| --- | --- |
| Three static site builds and canonical registry | `scripts/validate-site.mjs` |
| Site route ownership, unique metadata, and internal links | `scripts/validate-routes.mjs` |
| Canonical URLs, sitemaps, structured data, social metadata, and brand files | `scripts/validate-sitemaps.mjs` |
| Source repository links | `scripts/validate-source-links.mjs` |
| Public repository link policy | `scripts/validate-external-links.mjs`; `scripts/validate-external-links.selftest.mjs` |
| Redirect maps, HTML stubs, cache rules, and URL preservation | `scripts/validate-redirects.mjs` |
| Shared colour tokens and older-browser fallback parity | `scripts/validate-design-tokens.mjs`; `scripts/validate-design-tokens.selftest.mjs` |
| ORBIT schema examples and cross-record provenance | `scripts/validate-orbit-examples.mjs` |
| ORBIT menu, sidebar, section anchors, source attribution, and quick-start routes | `scripts/validate-orbit-docs.mjs` |
| ORBIT Contents disclosure, ARIA state, Escape, and focus return | `scripts/validate-orbit-docs.mjs` |
| ORBIT rail script structure | `scripts/validate-orbit-docs.mjs`; complete live behavior coverage is unknown |
| AgDR specification, draft notices, published schema bytes, and integrations | `scripts/validate-content.mjs` |
| AgDR current version and changelog agreement | `scripts/check-agdr-changelog-version.mjs`; `scripts/validate-content.mjs` |
| No hard-coded AgDR page version | `scripts/check-agdr-version-literals.mjs`, called by `scripts/validate-content.mjs` |
| Machine discovery files and crawler permissions | `scripts/validate-content.mjs` |
| Interoperability examples and relationship identifiers | `scripts/validate-interoperability.mjs` |
| AgDR vendored source integrity | `scripts/check-agdr-spec-sync.mjs` |
| ORBIT vendored schema and document integrity | `scripts/check-orbit-spec-sync.mjs` |
| AgDR drift reporting, released-pin exclusion, and fetch failure | `scripts/report-agdr-spec-drift.selftest.mjs` |
| Staging deployment comment ownership and fork isolation | `scripts/test-staging-comment-script.mjs` |
| ORBIT drift report regression suite | unknown; `.github/workflows/orbit-spec-drift.yml` runs the report itself |
| Uptime, expected responses, certificate expiry, and issue recovery | `.github/workflows/uptime.yml` runs live checks; a separate regression test is unknown |
| Production promote concurrency and redirect store publication | Separate regression test: unknown. The production workflow validates its redirect artifact before writing it. |

## Building blocks

- Build selector: `PUBLIC_SITE_KEY` selects `agentsdlc`, `orbit`, or `agdr`. Unknown keys fall back to `agentsdlc`.
- Astro build integration: `apps/site/astro.config.mjs` injects registered routes, copies published schemas, writes `_redirects.json`, and creates HTML redirect stubs. Output goes to `apps/site/dist/<site>/`.
- Route and metadata modules: `routes.ts`, `site.ts`, and `seo.ts` define ownership, menu links, titles, descriptions, canonical URLs, sitemaps, and structured data.
- Layout: `StandardLayout.astro` uses `OrbitLayout.astro` for all three sites (#94). `src/lib/docs-nav.ts` holds each site's Docs link and sidebar groups. ORBIT pages render through `OrbitPageContent.astro`; the other two sites render through `PageContent.astro`.
- Content frames: `PageContent.astro` parses slot HTML with `parse5` at build time. ORBIT components provide contents, resource, example, schema, conformance, and page frames.
- Content modules: AgDR changelog and unreleased helpers derive release labels and notices. ORBIT resources and documentation modules supply navigation and resource data.
- Publication module: `published-schemas.mjs` maps local schema files to public paths. ORBIT paths come from schema IDs. AgDR paths have explicit released and draft mappings.
- Brand pipeline: `brand.mjs` derives SVGs from tokens. The generator creates binary assets. `brand-files.ts` checks their source hashes.
- Check pipeline: `scripts/` compares source hashes, checks built contracts, and runs self-tests.
- CI jobs: site checks build and upload PR artifacts. Staging consumes eligible artifacts. Production builds on `main`, deploys all sites, then writes one redirect map store.
- Scheduled jobs: two weekly source drift reports and one uptime monitor. Uptime failures open or update an issue; recovery closes open uptime issues.
- Data stores: local Markdown and JSON files supply build data. Production uses a redirect KeyValueStore. An application database or runtime service is not shown.

## Rules that apply everywhere

- `AGENTS.md` holds this map, and `CLAUDE.md` imports it with `@AGENTS.md`. No CONTRIBUTING guide or agent rules folder exists. Other agent policy: unknown.
- Keep builds static. Keep canonical identity separate from deployment hosts.
- Keep shared visual values in `packages/design-system/tokens.css`. Do not add literal colours elsewhere in application or package source. Define each referenced custom property. Keep plain-colour fallbacks equal to `light-dark()` pairs.
- Keep cool neutrals and the three standard accents. Do not use warm neutral backgrounds or brown and orange accents. Do not use thick left-border callouts on tinted backgrounds.
- Use the current local fonts. Keep small labels neutral. Check keyboard order, screen-reader output, and 200% zoom for the alignment design.
- Link only to public repositories listed in `config/public-repos.ts`. Confirm public status before adding an entry. Keep private identifiers out of published content.
- Keep PR checks unprivileged. Staging must consume the checked artifact without checking out or executing PR code. Keep the same-repository guard based on `head_repository`.
- Keep deployment credentials in environment secrets. Keep the production redirect store ARN in `PRODUCTION_KVS_ARN` as a variable. Do not hard-code its value.
- Follow existing decision records when making related changes. The vendored AgDR specification defines record names, fields, options, and decision evidence.

## Concern index

- Configuration: root and workspace `package.json` files; `apps/site/astro.config.mjs`; `apps/site/tsconfig.json`; `config/standards.ts`; `PUBLIC_SITE_KEY`.
- Route ownership and metadata: `apps/site/src/lib/routes.ts`, `site.ts`, and `seo.ts`.
- Logging: scripts use `console.log`, `console.error`, thrown errors, and process exit codes. Workflows use shell output and Actions annotations. A shared logging service is unknown.
- Authentication: deployment jobs use OIDC and protected environments. Staging host protection belongs to infrastructure. Application user authentication is unknown.
- Errors: validators fail builds on invalid content or missing files. `apps/site/public/404.html` supplies the static error page. CDN error mapping belongs to infrastructure outside this checkout.
- HTTP: static Astro endpoint files under `apps/site/src/pages/` and `src/routes/`; redirect configuration in `config/redirects.ts`; scheduled HTTP and certificate checks in `.github/workflows/uptime.yml`.
- Discovery: `apps/site/src/lib/llms.ts`, `robots-policy.ts`, and `seo.ts`; page endpoints emit discovery text, robots policy, and the sitemap.
- Data access: local JSON imports, raw Markdown imports, and build-time filesystem reads. Source sync and drift scripts access upstream files. A runtime database access layer is unknown.
- Fixtures: `apps/site/src/data/orbit/examples/` holds JSON examples. Scanner self-tests embed text cases. Drift self-tests create temporary filesystem fixtures and replace fetch. Staging comment tests mock APIs around the actual workflow script.
- Shared styling: `packages/design-system/tokens.css`; application CSS under `apps/site/src/styles/`; local fonts under `apps/site/public/fonts/`.
- Deployment secrets and permissions: `.github/workflows/deploy.yml` and `promote-production.yml`. Deployment identifiers are configured outside source code.

## Last verified

Last verified: 2026-12-10 at 132fef8.
