# Architecture evolution

Running log of material architecture choices in this repository. Newest first.

## 2026-12-05: Unique page titles, descriptions, and JSON-LD

- **Ticket:** GH-52.
- **Change:** Each HTML page in the route registry carries its own `title` and `description`. `seo.ts` reads that list and writes the document title, the meta description, and one JSON-LD graph (WebSite and Organization) per site. The home page still uses "{site name} — {kicker}", and its description is the site description. `twitter:site` is emitted only when `twitterSite` in `site.ts` names an account. None of the three sites has one, so the tag is omitted. The layout rejects a `title` prop that disagrees with the registry. The route registry stays free of runtime imports so the Node validators can load it.
- **Reasoning:** The three sites shared one meta description per site, and three AgDR pages used the H1 sentence as the document title. Putting the strings on the route registry keeps a single list, which the sitemap module already reads. The Organization is the standard named by the site, because the repository has no separate publisher URL. `sameAs` points at the source repository already named in the site config.

## 2026-10-31: ORBIT schema pin and drift report

- **Ticket:** GH-45 / ORBIT pages behind orbit-spec.
- **Change:** Vendor the four ORBIT JSON schemas at a pinned `me2resh/orbit-spec` commit (`scripts/orbit-spec-source.mjs`), with an offline hash check and a weekly drift workflow modelled on the AgDR sync (option A in `2026-09-25-agdr-spec-sync.md`). Publish Plan `revisionNote`. Document the real v0.1.0 install path on the ORBIT quick start.
- **Reasoning:** The site was serving Plan without `revisionNote` while upstream main already had it. Builds must stay offline, so the AgDR pin pattern is reused rather than fetching at build time.
- **Out of scope here:** Issue #32 (missing object returns 403). The shared `apps/site/public/404.html` already ships with each site build. Mapping origin 403 and 404 to a 404 response, and the trailing-slash 301, remain an infrastructure change (`docs/design/2026-09-27-edge-redirects.md`).
