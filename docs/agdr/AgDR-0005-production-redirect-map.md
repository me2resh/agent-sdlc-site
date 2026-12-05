---
id: AgDR-0005
timestamp: 2026-12-05T09:40:00Z
agent: claude
model: claude-opus-5-5
trigger: user-prompt
status: executed
---

# Write the production redirect map from the promote workflow

> In the context of the standards sites' production edge, facing an empty production redirect store after the edge redirect change, I decided to write each site's built `_redirects.json` into its production CloudFront KeyValueStore during the production promote, to achieve real 301s for legacy URLs, accepting one more deploy step that needs the store's ARN as a variable.

## Context

- The production edge function (hosting stack, GH-302) reads redirects from a CloudFront KeyValueStore. Nothing wrote to the production store, so legacy non-HTML URLs returned 404 (launch-hardening audit M2).
- Each site build already emits `dist/<site>/_redirects.json`.
- The production deploy role already has the KeyValueStore actions, including `UpdateKeys`.

## Options Considered

| Option | Pros | Cons |
|--------|------|------|
| A. Write the store in `promote-production.yml` after the S3 sync | The map ships with the build that needs it; one source of truth | One more step; needs `PRODUCTION_KVS_ARN`; the KeyValueStore API is only in us-east-1 |
| B. Manage the keys in Terraform in the hosting stack | Changes go through plan and apply | The redirect map lives in the site repo; copying it into the hosting stack splits the source of truth |
| C. Keep redirects in the edge function code | No store | Every redirect change needs an infrastructure deploy |

## Decision

Chosen: **Option A**, because the map is built with the site and should deploy with it, and the deploy role already has the permissions.

## Consequences

- Legacy URLs return 301 in production after the next promote.
- The repository or production environment needs the `PRODUCTION_KVS_ARN` variable before the step can write; the owner sets it.
- The step runs inside the existing production concurrency group (AgDR-0002).

## Artifacts

- Ticket: #80
