# Design decision: one family look with apexyard.ai

Date: 2026-12-05
Ticket: me2resh/agent-sdlc-site#57
Supersedes: `docs/design/2026-09-25-option-a-rfc-register.md` (Option A, "RFC Register")
Status: Accepted — owner approved 5 Dec 2026.

## Decision

The three standards sites (agentsdlc.ai, orbitspec.dev and agdr.dev) use the apexyard.ai look.
They share its fonts, base colours, header, sub-page header, rail, PR card and footer.
Each standard keeps its own accent colour.
The three marks do not change.

This record implements the owner-approved mockup for #57.

## Why

On 5 Dec 2026 the owner decided to align the standards sites with apexyard.ai.
A read-only audit of the three sites on the same day found three different fonts and a separate palette.
A reader who moves from apexyard.ai to a standards site sees no family link.

The 2026-09-25 record rejected the ApexYard "paper" tokens from PR #9.
The maintainer said that look was "Claude-designed".
The current apexyard.ai look is different from those paper tokens.
It uses cool blue-gray neutrals, white cards and no beige, cream or paper colour.
So the reason for the 2026-09-25 decision does not apply to the current apexyard.ai look.

## Source of the look

The source is `me2resh/apexyard-site`, branch `origin/staging`, files `site.css`, `product.css`, `index.html` and `build.html`.
On 5 Dec 2026 the live apexyard.ai site still shows an older look.
The build must copy from the `staging` source, not from the live site.

## Rules this decision keeps

Rules 1 to 3 of the 2026-09-25 record stay in force.
Every proposed value meets them.

1. No beige, cream, paper, parchment or stone background or surface colour.
   All neutrals are cool blue-gray (`#F3F6F9`, `#E8EEF4`, `#FFFFFF` light, `#0C121A`, `#111A24`, `#141E29` dark).
2. No terracotta, rust, ochre, burnt orange, amber-brown or brown accent colour.
   The accents are indigo, teal and violet.
3. No callout with a thick coloured left border on a tinted background.
   A callout is a full 1 px outline in the accent, on the card colour, with no tint.

## Rule this decision replaces

Rule 4 of the 2026-09-25 record named Spectral and banned italic serif display type.
Spectral is no longer used, so the serif part of rule 4 has no effect.
The new rule 4 is: a small label is IBM Plex Mono 500, uppercase, in a neutral ink colour.
A small label is never in the accent colour.

## Values

### Type

| Use | Font | Weight |
|-----|------|--------|
| Headings | Archivo | 800 |
| Body text | Archivo | 400 |
| Navigation, buttons, emphasis | Archivo | 600 |
| Code, identifiers, small labels | IBM Plex Mono | 500 |

The build self-hosts the two fonts as woff2 files, as apexyard.ai does.
Both fonts use the SIL Open Font License 1.1.
No page loads a font from a public font host.

### Base colours (from apexyard.ai)

| Token | Light | Dark |
|-------|-------|------|
| page | `#F3F6F9` | `#0C121A` |
| page-2 | `#E8EEF4` | `#111A24` |
| card | `#FFFFFF` | `#141E29` |
| ink | `#0D1B2A` | `#E8EEF5` |
| ink-2 | `#4A5D70` | `#A3B3C3` |
| ink-3 | `#566879` | `#8394A7` |
| line | `#D9E1E9` | `#24323F` |
| line-2 | `#B9C6D3` | `#3A4D61` |
| rail | `#A7B5C4` | `#33465A` |

### Accents (unchanged from Option A)

| Standard | Light | Dark |
|----------|-------|------|
| Agent SDLC (indigo) | `#3b4fa0` | `#8c9bdd` |
| ORBIT (teal) | `#166a63` | `#4fc7bc` |
| AgDR (violet) | `#6a3e96` | `#b78fde` |

The ApexYard blue (`#2F6DF6`) is not used on the standards sites.

### Marks

The symbols in the `marks` map of `StandardLayout.astro` do not change.
The favicon, touch icon and ICO files do not change.
The build pins the mark colours to today's values with separate tokens (`--mark-bg` and the accents).
So the new base colours do not reach the mark files.

The site name next to the mark uses the site font.
So the name changes from Spectral 700 to Archivo 800.
The text of the name does not change.

The Open Graph images use the tokens.
They change to Archivo and the new page colour.
They are share images, not marks.

## Components

| Component | Source on apexyard.ai | Use on the standards sites |
|-----------|-----------------------|----------------------------|
| Header | `.hdr` | Every page |
| Sub-page header | `.product-head` | Every page except the home page |
| Rail | `.rail`, `.stn`, `.chain`, `.flow` | ORBIT loop, table of contents |
| PR card | `.gate-card` and `.gc-*` | Home pages, with labelled example content |
| Buttons and tags | `.key`, `.tag` | Every page |
| Footer | `.ftr.t-dark` | Every page |

The crew (`.crew-intro` and the hero crew art) is not used.
The crew are ApexYard's own named agents.
The standards are agent-neutral and vendor-neutral.

## Accessibility

Every accent passes WCAG 2.x AA (4.5:1) as text on page, page-2 and card, in both themes.
The lowest ratio is 5.48:1 (ORBIT teal on light page-2).
A white label on each light accent is 6.41:1 or more.
A `#0C121A` label on each dark accent is 7.03:1 or more.
The rail is decorative (1.9:1) and has a text label at each station.

The build PR must also check keyboard order, screen-reader output and 200% zoom.
The mockup does not check them.

## Enforcement

`packages/design-system/tokens.css` stays the only source of colour, font, type scale, spacing and radius.
`scripts/validate-design-tokens.mjs` stays in `npm run validate`.
The check still fails the build when a file under `apps/site` holds a literal colour value.
The `light-dark()` fallback block stays, with the new values.

## Owner decisions

Keep the existing accent hex values, Archivo 800 site names, the family strip and pinned mark colours. Specification rails list only existing sections. Keep the ApexYard footer link and add one plain “Made by ApexScript” link to https://apexscript.com. The approved staging design is the implementation target.

## Evidence

The mockup is at `projects/agent-sdlc-site/mockups/2026-12-05-design-alignment/` in the portfolio repository.
It holds screenshots of the live sites on 5 Dec 2026 and the proposed pages in HTML and CSS at 1280 and 375.
