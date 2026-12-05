---
id: AgDR-0002
timestamp: 2026-12-05T07:10:00Z
agent: claude
model: claude-opus-5-5
trigger: user-prompt
status: executed
---

# One production promote at a time

> In the context of the production promote workflow, facing older approved runs that deployed after a newer one, I decided to add one `concurrency` group with `cancel-in-progress: false`, to achieve that only the newest queued commit can deploy, accepting that an older pending run is cancelled without notice.

## Context

- Every push to `main` starts "Promote standards sites to production", which waits for approval on the `production` environment.
- On 5 Dec 2026 three runs waited at once. All three were approved; the two older runs finished last, so production served older code than `main` until a fresh promote ran.
- The owner chose to add a guard (ticket #64).

## Options Considered

| Option | Pros | Cons |
|--------|------|------|
| A. `concurrency` group, `cancel-in-progress: false` | Built into GitHub. A newer run replaces an older pending run. A running deploy is never cut short | A cancelled pending run gives no notice beyond its "cancelled" state |
| B. `concurrency` group, `cancel-in-progress: true` | Always runs the newest commit | Can cancel a deploy mid-way and leave the three sites mixed |
| C. A step that compares the commit with the live build and refuses an older one | Also covers manual re-runs | Needs a build stamp on the live sites and more code; more ways to fail |

## Decision

Chosen: **Option A**, because it removes the observed failure with one built-in setting and never interrupts a deploy that is in progress.

## Consequences

- At most one promote runs and one waits. A newer run replaces an older pending one.
- A manual re-run of an old run can still deploy old code; option C would cover that if it becomes a problem.

## Artifacts

- Ticket: #64
