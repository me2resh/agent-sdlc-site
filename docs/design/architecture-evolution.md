# Architecture evolution

Running log of material architecture choices in this repository. Newest first.

## 2026-12-05: Unique page titles, descriptions, and JSON-LD

- **Ticket:** GH-52.
- **Change:** Each HTML page in the route registry carries its own `title` and `description`. `seo.ts` reads that list and writes the document title, the meta description, and one JSON-LD graph (WebSite and Organization) per site. The home page still uses "{site name} — {kicker}", and its description is the site description. `twitter:site` is emitted only when `twitterSite` in `site.ts` names an account. None of the three sites has one, so the tag is omitted. The layout rejects a `title` prop that disagrees with the registry. The route registry stays free of runtime imports so the Node validators can load it.
- **Reasoning:** The three sites shared one meta description per site, and three AgDR pages used the H1 sentence as the document title. Putting the strings on the route registry keeps a single list, which the sitemap module already reads. The Organization is the standard named by the site, because the repository has no separate publisher URL. `sameAs` points at the source repository already named in the site config.

## 2026-12-05: Scheduled uptime checks

- **Ticket:** GH-82.
- **Change:** Add `.github/workflows/uptime.yml`. Every 15 minutes, and on a manual run, it requests each URL in the list at the top of the script, checks the status and any required body text, and reads each host certificate. A failure opens or comments on one issue labelled `uptime`. A run where every check passes closes open `uptime` issues. The decision record is `docs/agdr/AgDR-0004-uptime-check.md`.
- **Reasoning:** The sites need a check that stays in this repository and uses the runner's curl, openssl, and gh. The workflow token is the only credential. A scheduled workflow matches the other report-only schedules and keeps the URL list next to the workflow. See AgDR-0004 for the options set aside (an external monitor, and Route 53 health checks).

## 2026-12-05: ApexYard route on the ORBIT quick start

- **Ticket:** GH-56 / Add the ApexYard `/orbit` route to the ORBIT quick-start.
- **Change:** The ORBIT quick start lists three free routes that run the same `orbit` CLI: the GitHub install, the general ORBIT plugin, and ApexYard's opt-in `/orbit` skill that comes with an ApexYard fork and keeps records under `docs/orbit/` per project.
- **Reasoning:** Adopters can use the general plugin in any repository or opt into ApexYard's own skill with a fork and `/setup`. Both use the separate `orbit` CLI. The ApexYard link goes to `https://apexyard.ai/skills`, which includes an `/orbit` entry.

## 2026-10-31: ORBIT schema pin and drift report

- **Ticket:** GH-45 / ORBIT pages behind orbit-spec.
- **Change:** Vendor the four ORBIT JSON schemas at a pinned `me2resh/orbit-spec` commit (`scripts/orbit-spec-source.mjs`), with an offline hash check and a weekly drift workflow modelled on the AgDR sync (option A in `2026-09-25-agdr-spec-sync.md`). Publish Plan `revisionNote`. Document the real v0.1.0 install path on the ORBIT quick start.
- **Reasoning:** The site was serving Plan without `revisionNote` while upstream main already had it. Builds must stay offline, so the AgDR pin pattern is reused rather than fetching at build time.
- **Out of scope here:** Issue #32 (missing object returns 403). The shared `apps/site/public/404.html` already ships with each site build. Mapping origin 403 and 404 to a 404 response, and the trailing-slash 301, remain an infrastructure change (`docs/design/2026-09-27-edge-redirects.md`).
