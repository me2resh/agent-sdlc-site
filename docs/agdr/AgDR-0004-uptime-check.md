---
id: AgDR-0004
timestamp: 2026-12-05T08:49:00Z
agent: cursor
model: grok-4.7
trigger: user-prompt
status: executed
---

# Scheduled uptime check

> In the context of the public sites having no scheduled check, facing a silent outage or an expiring certificate, I decided to run one GitHub Actions workflow every 15 minutes on ubuntu-latest to achieve an uptime issue while a check fails and a close when every check passes, accepting runner time on that schedule and a single network vantage point.

## Context

- The public sites have no scheduled check in this repository.
- A check has to cover status, a body string on a 200 response, a 301, a 404 probe, a launch host that accepts 401 or 200, and a certificate with fewer than 21 days left.
- The Ubuntu runner already provides curl, openssl, and gh. The workflow token can open and close issues.

## Options Considered

| Option | Pros | Cons |
|--------|------|------|
| A. Scheduled Actions workflow, bash and the preinstalled gh CLI (chosen) | The URL list stays in the workflow. curl, openssl, and gh are already on the Ubuntu runner. The workflow token opens and closes the issue. No third-party action. | A run every 15 minutes. A runner or path fault looks like a site fault. Checks start from one network. |
| B. An external monitor | The check runs outside this repository, so an Actions outage is separate from a site outage. | The URL list and the alert live in another system. A GitHub issue needs a separate token or webhook. |
| C. Route 53 health checks | The check sits with DNS for hosts that use that service, and it can alarm on a status and a string match. | The list leaves this repository. A 301 that must stay a 301, a 401-or-200 launch exception, a 404 probe, and a 21-day certificate window are separate checks. The alarm is not a GitHub issue unless more wiring is added. |

## Decision

Chosen: **Option A**, because the URL list stays in the workflow file, the Ubuntu runner already provides curl, openssl, and gh, and `GITHUB_TOKEN` opens and closes the issue. The workflow adds no credential and no third-party action.

## Consequences

- Operators change the URL list at the top of the script in `.github/workflows/uptime.yml`. The schedule uses the file on the default branch.
- `https://apexscript.com/` accepts 401 or 200 until launch. The comment on that entry says to tighten it to 200 and the text ApexScript.
- The job runs on `ubuntu-latest`. The certificate end date is parsed with GNU date.
- One run holds the `uptime` concurrency group. A second run waits.
- A fault in Actions or on the path from the runner looks the same as a site fault.
- The schedule is every 15 minutes. GitHub may start a scheduled run later when runners are busy.
- The workflow reads no secret except `GITHUB_TOKEN`. It has no `pull_request` trigger, so a fork cannot start it.

## Artifacts

- Ticket: #82
- `.github/workflows/uptime.yml`
- README section "Uptime"
