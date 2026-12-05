---
id: AgDR-0003
timestamp: 2026-12-05T08:10:00Z
agent: claude
model: claude-opus-5-5
trigger: user-prompt
status: executed
---

# Parse page HTML with parse5 to build section bands and rails

> In the context of the #57 layout, facing pages whose existing content is HTML and must be split into sections with a table-of-contents rail, I decided to parse the rendered slot HTML at build time with parse5, to achieve correct sectioning without rewriting every page, accepting one small build-time dependency.

## Context

- #57 adopts the apexyard.ai look: sub-page bands and a section rail (table of contents) on spec pages.
- The pages keep their current content (owner decision). That content is rendered HTML from each page's slot.
- `PageContent.astro` must find the `h2` sections, keep every node and ID, and wrap them. Matching nested markup with regular expressions breaks on nested tags.

## Options Considered

| Option | Pros | Cons |
|--------|------|------|
| A. parse5 at build time | Standards-compliant HTML parser; keeps nodes and IDs exactly; build-time only, nothing ships to the browser | One new dependency (pinned 7.3.0) |
| B. Regular expressions on the rendered HTML | No dependency | Fragile with nested markup; easy to drop or duplicate nodes |
| C. Rewrite every page into section components | No parsing | Large content change, which the owner ruled out for #57 |

## Decision

Chosen: **Option A**, because it keeps the existing content intact with a correct parser, runs only at build time and adds no JavaScript to the sites.

## Consequences

- `apps/site/package.json` adds `parse5` 7.3.0 (exact pin). It is already a transitive dependency of the build toolchain.
- Sectioning runs during `astro build`; the output is static HTML.

## Artifacts

- Ticket: #57
