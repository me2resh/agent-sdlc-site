---
id: AgDR-0002
timestamp: 2026-12-05T07:10:00Z
agent: claude
model: claude-opus-5-5
trigger: user-prompt
status: executed
---

# One production promote at a time

> In the context of the production promote workflow, facing older approved runs that deployed after a newer one, I decided to add one `concurrency` group with `cancel-in-progress: false`, to achieve deploys in commit order so production always ends on the newest commit, accepting that later promotes wait until a run waiting for approval is approved or rejected.

## Context

- Every push to `main` starts "Promote standards sites to production", which waits for approval on the `production` environment.
- On 5 Dec 2026 three runs waited at once. All three were approved; the two older runs finished last, so production served older code than `main` until a fresh promote ran.
- The owner chose to add a guard (ticket #64).

## Options Considered

| Option | Pros | Cons |
|--------|------|------|
| A. Workflow-level `concurrency` group, `cancel-in-progress: false` | Built into GitHub. Runs deploy in commit order; a newer queued run replaces an older queued one. A run that holds the group is never cut short | Later runs wait behind a run that waits for approval; a replaced queued run shows only "cancelled" |
| B. `concurrency` group, `cancel-in-progress: true` | Always runs the newest commit | Can cancel a deploy mid-way and leave the three sites mixed |
| C. Job-level group on the deploy job | Narrower | The deploy job is a 3-site matrix: a fixed group would make the sibling site jobs queue behind and cancel each other |
| D. A step that compares the commit with the live build and refuses an older one | Also covers manual re-runs | Needs a build stamp on the live sites and more code; more ways to fail |

## Decision

Chosen: **Option A**, because it removes the observed failure (older code deployed last) with one built-in setting and never interrupts a deploy that is in progress.

## Consequences

- One run holds the group. That includes a run waiting for production approval, because its build job has already started. GitHub does not cancel it.
- One run queues behind it; a newer queued run replaces an older queued one. Production therefore always ends on the newest commit.
- Later promotes wait until the waiting run is approved or rejected. GitHub fails an unapproved job after 30 days.
- A manual dispatch shares the group. A dispatch from another branch skips its jobs but can still replace a queued promote; only people with write access can start one.
- A manual re-run of an old run can still deploy old code; option D would cover that if it becomes a problem.

## Artifacts

- Ticket: #64
