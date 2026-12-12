# AGENTS.md

<!-- harness-map:begin -->
<!-- Written by /harness-map. Run /harness-map refresh to update the text between the markers. People own the text outside the markers. -->

## What this repo is

This repository builds three static standards sites: Agent SDLC, ORBIT, and AgDR. One Astro application uses site configuration, shared design tokens, and local specification files to produce three separate builds.

## Rules before you build

1. Search the code for an existing helper, config reader or test fixture before you add one.
2. Reuse existing code before you add new code. The concern index in `docs/harness-map/architecture.md` shows where each concern lives.
Use grep to search the rule files by rule id, area or keyword: `docs/harness-map/architecture.md` and `docs/harness-map/decision-rules.md`.
Do not read the rule files whole. Apply the rules that match the change.

## Layout

- `apps/site/`: Astro application, strict TypeScript configuration, and build integration.
- `apps/site/src/pages/`: File routes and dynamic page entry points.
- `apps/site/src/routes/`: Page sources that the route registry assigns to specific sites.
- `apps/site/src/components/` and `layouts/`: Shared page frames, ORBIT documentation, and content rendering.
- `apps/site/src/lib/`: Routes, metadata, discovery text, versions, schemas, and brand helpers.
- `apps/site/src/data/`: AgDR specifications and schemas; ORBIT schemas, documents, and examples.
- `apps/site/src/assets/brand/`: Generated images and source hashes.
- `apps/site/src/styles/` and `public/`: Styles, local fonts, font licences, and the shared 404 page.
- `packages/design-system/`: Shared CSS tokens.
- `config/`: Standards registry, redirects, public repository list, and URL inventories.
- `scripts/`: Build validators, self-tests, source sync tools, drift reports, and asset generation.
- `docs/`: Decision records, design records, screenshots, and the stack register.
- `.github/workflows/`: Checks, deployment, drift reports, and uptime checks.

## Conventions

- Run the checks that CI runs
  - Typecheck and source hashes: `npm run check`. Folder: repository root. Workflows: `.github/workflows/ci.yml` and `.github/workflows/promote-production.yml` (build job).
  - Build: `npm run build:all`. Folder: repository root. Workflows: `.github/workflows/ci.yml` and `.github/workflows/promote-production.yml` (build job).
  - Tests and validation: `npm run build:all`. Folder: repository root. Same two workflows. This command builds all sites, then runs `validate` from `package.json`.
  - Lint: unknown. The workflows specify no separate lint command.
  - Security scan: unknown. The workflows specify no separate security scan command. The build includes an offline public repository link check.
- Scheduled source checks run from the repository root. `.github/workflows/agdr-spec-drift.yml` runs `node scripts/report-agdr-spec-drift.mjs main`. `.github/workflows/orbit-spec-drift.yml` runs `node scripts/report-orbit-spec-drift.mjs main`. These commands use the network. They are separate from PR checks.
- `.github/workflows/uptime.yml` embeds a Bash monitor. It has no standalone local check command.
- Use npm workspaces and ES modules. The root manifest requires Node `>=22.18`. CI selects Node 22.
- Use Astro, TypeScript, CSS, Markdown, and JSON. Script files use `.mjs`.
- `apps/site/tsconfig.json` extends `astro/tsconfigs/strict`. It enables `allowJs` and `checkJs`.
- Existing modules use named exports, TypeScript interfaces, and JSDoc types in JavaScript. No formatter configuration was found.
- Keep site content and domain configuration separate from shared presentation.
- Node scripts validate source files and built output. Self-tests use assertions, planted text cases, temporary files, and mocked APIs.
- Run output validators after all three site builds. There is no `test` script in the root manifest.

## Known traps

- Do not edit vendored specification files by hand. Offline checks compare their SHA-256 hashes with source manifests. Change the pin, bytes, and hashes together through the documented sync process.
- Builds do not fetch specification content. Sync tools and scheduled drift reports can use the network.
- AgDR 1.2.0 is the published version. Section 9, `approver_type`, and `rules_version` remain unreleased. Keep the shared notice above section 2 in served Markdown.
- Keep the released AgDR schema separate from the draft schema. Published schema files must preserve vendored bytes.
- Register each page and file in `apps/site/src/lib/routes.ts`. A file in `src/routes/` does not create a route by itself. Static files in `src/pages/` build for every site.
- Give each page a unique title and description. Keep the home description equal to the site description. Layouts reject a title that disagrees with the registry.
- Use no trailing slash except `/`. Preserve inventory URLs with a built file or redirect. Reject redirect chains and loops.
- Keep `pendingTargets` current. The validator rejects unused entries and entries whose targets now exist.
- Use `edgeFileExtensions` to classify files. A version such as `/spec/1.2.0` is a page. The edge implementation lives outside this repository.
- Regenerate brand assets with `node scripts/generate-brand-assets.mjs` after a token, mark, site name, or kicker change. The build rejects stale source hashes. The generator comment requires Node 23.6 or later and `sharp`; CI does not run it.
- The design-system README describes the superseded font design. Use the accepted December alignment record and current tokens. All three sites use the ORBIT docs layout. Each site's docs menu is in `apps/site/src/lib/docs-nav.ts`.
- Some design records describe future version pages and stores. Check current code and workflows before using those descriptions as implementation facts.
- Production writes redirects once after all three site deploys. Parallel store writes conflict on ETags. The store API uses `us-east-1`.
- Keep production concurrency at workflow scope with cancellation disabled. A manual rerun of an old run can still publish old code.
- Live rail behavior, real touch devices, screen readers, and Safari are not fully verified by the ORBIT mockup checks.

## Keep this map current

- Change this section and `docs/harness-map/` in the same PR as the code that they describe.
- Run `/harness-map refresh` when a map file is past its `stale_after` date.
- Last verified: 2026-12-10 at 132fef8.

<!-- harness-map:reference Commands	omit -->
<!-- harness-map:end -->
