---
id: AgDR-0006
timestamp: 2026-12-16T18:20:00Z
agent: claude
model: claude-opus-5-5
trigger: user-prompt
status: executed
---

# Keep hidden files in the site build artifact

> In the context of publishing /.well-known/security.txt on the three standards sites, facing an artifact upload that drops hidden folders, I decided to set `include-hidden-files: true` on the `standards-site-dist` upload in both workflows, to achieve a deploy that ships the `.well-known` folder, accepting that any other hidden file in `apps/site/dist` now ships too.

## Context

- Ticket #98 adds `apps/site/public/.well-known/security.txt` (RFC 9116). The build copies it into `dist/<site>/.well-known/`.
- `actions/upload-artifact` skips hidden files and folders by default. The deploy job downloads that artifact, so without a change the file never reaches S3.
- The same artifact name is built in `ci.yml` (staging) and `promote-production.yml` (production).

## Options Considered

| Option | Pros | Cons |
|--------|------|------|
| A. `include-hidden-files: true` on both uploads | One line each. Uses a documented input. The route registry still lists every file the build makes, so an unknown file fails `validate-routes` | Any hidden file in `dist` ships |
| B. Deploy from the build job, with no artifact | No hidden-file rule | Changes the build/deploy split and the approval flow of the production promote |
| C. Serve security.txt from a CloudFront Function | No site change | Moves site content into infra; the file and its Expires date live far from the site |

## Decision

Chosen: **Option A**, because it is the smallest change that ships the file, and the route registry already stops an unplanned file from reaching `dist`.

## Consequences

- Staging and production deploys upload `.well-known/security.txt`.
- A future hidden file in `apps/site/dist` ships too. `validate-routes` fails the build when the route registry does not assign it.
- Expires in security.txt must be renewed before 1 Dec 2027.

## Artifacts

- Ticket me2resh/agent-sdlc-site#98
