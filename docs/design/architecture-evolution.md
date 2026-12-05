# Architecture evolution

Running log of material architecture choices in this repository. Newest first.

## 2026-12-05: ApexYard route on the ORBIT quick start

- **Ticket:** GH-56 / Add the ApexYard `/orbit` route to the ORBIT quick-start.
- **Change:** The ORBIT quick start lists two free routes that run the same `orbit` CLI: the GitHub install, and ApexYard's `/orbit` skill with a link to `https://apexyard.ai`.
- **Reasoning:** Adopters had one documented install path. ApexYard's free `/orbit` skill is a working implementation, so the quick start names it as a route. The link goes to apexyard.ai, the public site the ticket names. The skills page on that site does not document `/orbit`, so the link is the site root.

## 2026-10-31: ORBIT schema pin and drift report

- **Ticket:** GH-45 / ORBIT pages behind orbit-spec.
- **Change:** Vendor the four ORBIT JSON schemas at a pinned `me2resh/orbit-spec` commit (`scripts/orbit-spec-source.mjs`), with an offline hash check and a weekly drift workflow modelled on the AgDR sync (option A in `2026-09-25-agdr-spec-sync.md`). Publish Plan `revisionNote`. Document the real v0.1.0 install path on the ORBIT quick start.
- **Reasoning:** The site was serving Plan without `revisionNote` while upstream main already had it. Builds must stay offline, so the AgDR pin pattern is reused rather than fetching at build time.
- **Out of scope here:** Issue #32 (missing object returns 403). The shared `apps/site/public/404.html` already ships with each site build. Mapping origin 403 and 404 to a 404 response, and the trailing-slash 301, remain an infrastructure change (`docs/design/2026-09-27-edge-redirects.md`).
