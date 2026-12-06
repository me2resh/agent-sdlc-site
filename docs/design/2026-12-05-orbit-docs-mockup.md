# ORBIT docs mockup

Date: 2026-12-05 · Ticket: #85 · Status: owner review, staging only

ORBIT uses one top menu: Docs, GitHub, and an Agent SDLC family disclosure.
The home page keeps the short introduction, evidence loop and PR card. Docs
opens Concepts. The docs sidebar follows Get started, Guides, Reference,
Compare, Project. Compare has only a note; comparison routes are not linked.
The footer keeps attribution without repeating navigation.

`StandardLayout.astro` selects `OrbitLayout.astro` only for `PUBLIC_SITE_KEY=orbit`.
`LegacyLayout.astro` preserves origin/main’s renderer, including its current metadata, for the other two
sites. The shared tokens, fonts, PR card and rail styles remain unchanged.
In the docs column, card and card-grid classes are removed on Concepts,
Reconciliation, Changelog, Contribute, Examples, Execution slices and Conformance;
their headings and copy remain in the reading flow.
ORBIT adds inline layout rules so it does not change shared asset hashes.
The sidebar marks the exact page and its parent section. The existing rail
stations follow the visible heading with an IntersectionObserver and a passive
scroll update, hash/click target handling and a bottom-of-page rule that selects
the last visible heading. Without JavaScript no station is marked. Static headings and anchor links work without JavaScript.

Below 900 px, one Contents button controls the sidebar with aria-expanded and
aria-controls. A native button supplies Enter, Space and touch activation;
Escape closes and returns focus. Without JavaScript the contents remain visible and the button is hidden; the
button displays only with the js class.
The family switcher uses a native details disclosure.

## Source flow and vendoring choice

Use the existing offline vendoring decision, with no build-time fetch:

`orbit-spec at 5695bf27f82ec8316660e9a0445f086185dcfad4`
→ unchanged files in `apps/site/src/data/orbit/docs/`
→ Markdown compilation during the site build
→ `routes/orbit-doc.astro`
→ ORBIT layout, sidebar and section rail.

The existing `scripts/orbit-spec-source.mjs` now records the three documentation
files alongside the four schemas, with the same pinned commit and a SHA-256 per
file. `scripts/check-orbit-spec-sync.mjs` checks all seven files offline. The
check now also runs in validate. The source clone was read and never modified.
Each rendered document has a source line linking to its immutable source file.
Upstream-relative links resolve against that same commit, without editing the
vendored bytes. To update content, deliberately move the pin and update the
vendored bytes and hashes together; rebuilding then renders the changed text.
No new fetching mechanism or dependency is introduced. A future change to the
vendoring policy needs a separate AgDR; this mockup reuses the accepted pattern.

## Validation and review limits

Node 22.23.5. `npm ci --offline --no-audit --no-fund`, `npm run check`,
`npm run build:all` and `npm run validate` pass. The existing validation rules
were not relaxed. Added `validate-orbit-docs.mjs` checks all 28 ORBIT content
pages for the three top controls, sidebar order and current page, source links,
section anchors, no comparison links, and no repeated footer menu. Regression
checks preserve the three quick-start routes, ApexYard skill link and status
prerequisite, and require hash/click handling plus a last-visible-heading bottom
rule in the shipped rail script. Both guards reject c815e3ba independently. It executes
the shipped Contents handler offline to check click, ARIA, Escape and focus.
Native button semantics provide Enter and Space activation.

Before and after builds of agentsdlc and agdr were compared recursively,
including HTML, menus, assets and generated files: no differences.

Rex ran local Chrome checks at 1280 px and 375 px, including overflow, keyboard
and touch emulation. For this correction, the full rail-click probe was attempted, but the execution
sandbox denied localhost server binding and Chrome aborted at launch. Its live
result is therefore still unverified here.
Real touch devices, screen readers and Safari remain outside these checks.
No network, commits, branches, pushes or deployment were performed. Production
workflows are unchanged. This checkout is a local staging review candidate;
it has not shipped to staging or production.

## Route map

All content routes are listed below. Child schema and example pages are linked
from the Schemas and Examples index pages; only those indexes appear in the sidebar. Machine-readable resources remain reachable from their page
or serve browser/crawler/deployment needs and are not sidebar entries.

| Route | Location |
| --- | --- |
| `/integrations` | Guides → Adapter contract |
| `/revising-a-criterion` | Guides → Revising a criterion |
| `/cross-outcome-slices` | Reference → Cross-outcome slices |
| `/` | Front page |
| `/concepts` | Get started → Concepts |
| `/quick-start` | Get started → Quick start |
| `/specification` | Reference → Specification |
| `/schemas` | Reference → Schemas |
| `/schemas/plan` | Reference → Schemas |
| `/schemas/project-snapshot` | Reference → Schemas |
| `/schemas/reconciliation` | Reference → Schemas |
| `/schemas/execution-slice` | Reference → Schemas |
| `/adopter-guide` | Guides → Adopter guide |
| `/reconciliation` | Reference → Reconciliation |
| `/execution-slices` | Reference → Execution slices |
| `/examples` | Guides → Examples |
| `/examples/plan/minimal` | Guides → Examples |
| `/examples/plan/customer-sso` | Guides → Examples |
| `/examples/project-snapshot/minimal` | Guides → Examples |
| `/examples/project-snapshot/customer-platform` | Guides → Examples |
| `/examples/reconciliation/minimal` | Guides → Examples |
| `/examples/reconciliation/partial-verification` | Guides → Examples |
| `/examples/execution-slice/minimal` | Guides → Examples |
| `/examples/execution-slice/customer-sso` | Guides → Examples |
| `/conformance` | Reference → Conformance |
| `/changelog` | Project → Changelog |
| `/contribute` | Project → Contribute |
| `/interoperability` | Project → Interoperability |
| `/examples/plan/minimal.json` | Resource / site file |
| `/examples/plan/customer-sso.json` | Resource / site file |
| `/examples/project-snapshot/minimal.json` | Resource / site file |
| `/examples/project-snapshot/customer-platform.json` | Resource / site file |
| `/examples/reconciliation/minimal.json` | Resource / site file |
| `/examples/reconciliation/partial-verification.json` | Resource / site file |
| `/examples/execution-slice/minimal.json` | Resource / site file |
| `/examples/execution-slice/customer-sso.json` | Resource / site file |
| `/schema/orbit-plan.json` | Resource / site file |
| `/schema/plan.schema.json` | Resource / site file |
| `/schema/project-snapshot.json` | Resource / site file |
| `/schema/project-snapshot.schema.json` | Resource / site file |
| `/schema/reconciliation.json` | Resource / site file |
| `/schema/reconciliation.schema.json` | Resource / site file |
| `/schema/execution-slice.json` | Resource / site file |
| `/schema/execution-slice.schema.json` | Resource / site file |
| `/404.html` | Resource / site file |
| `/fonts/archivo-latin.woff2` | Resource / site file |
| `/fonts/ibm-plex-mono-latin-500-normal.woff2` | Resource / site file |
| `/fonts/OFL-Archivo.txt` | Resource / site file |
| `/fonts/OFL-IBM-Plex.txt` | Resource / site file |
| `/apple-touch-icon.png` | Resource / site file |
| `/favicon.ico` | Resource / site file |
| `/favicon.svg` | Resource / site file |
| `/llms.txt` | Resource / site file |
| `/og-image.png` | Resource / site file |
| `/robots.txt` | Resource / site file |
| `/sitemap.xml` | Resource / site file |
| `/_redirects.json` | Resource / site file |
