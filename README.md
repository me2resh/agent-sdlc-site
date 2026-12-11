# Agent SDLC standards sites

This repository publishes the Agent SDLC site and the independent ORBIT and AgDR reference sites.

The site uses a static-first Astro application. Shared design tokens are in `packages/design-system`. Content and domain configuration stay separate from shared presentation code.

## Development

```sh
npm install
npm run dev
npm run check
npm run build
```

Canonical domains are configured through the standards registry. Provisional ApexYard subdomains are deployment configuration. The content does not depend on them.

## Deployment

Two workflows build the sites. "Site checks" (`ci.yml`) builds and checks
every pull request, including a fork pull request, under the `pull_request`
event. This event gives the job a read-only token, no repository secrets,
and a build cache scoped to that one pull request. It uploads the built
site as an artifact.

"Deploy standards sites to staging" (`deploy.yml`) runs after "Site checks"
completes. It downloads that artifact and publishes it to protected
staging. It publishes only when GitHub's own record of the completed run
shows that the pull request's head repository is this repository. It does not
check out or run the pull request's code itself, so a fork pull request
never gets access to the staging AWS role. To redeploy staging for the same
pull request, go to the Actions page. Then re-run the pull request's "Site
checks" workflow run or the "Deploy standards sites to staging" run.

A merge to `main` builds and publishes production automatically
("Promote standards sites to production", `promote-production.yml`). A
manual production dispatch remains available for an explicit retry. It
always builds and deploys the commit already on `main`. AWS access uses
GitHub OIDC in every case.

Do not configure these values as repository variables or repository
secrets. Before you enable deployment, configure them as environment secrets:

- On the `staging` environment: `STAGING_ROLE_ARN`, `STAGING_BUCKET`, `STAGING_DISTRIBUTION`
- On the `production` environment: `PRODUCTION_ROLE_ARN`, `PRODUCTION_BUCKET`, `PRODUCTION_DISTRIBUTION`

Set `PRODUCTION_KVS_ARN` as a repository variable or a variable on the
`production` environment. The production workflow reads
`vars.PRODUCTION_KVS_ARN` and writes each site's redirect map into that
CloudFront KeyValueStore. Do not hard-code the ARN. This value is a
variable, unlike the role, bucket, and distribution values above.

An environment secret is available only to a job that names that
environment. Thus, a workflow run outside the deploy jobs above cannot read
these values. GitHub does not mask a variable's value in workflow logs.
GitHub masks a secret's value.

The three site builds share one CloudFront distribution and S3 origin. Each
site is uploaded under its own prefix (`agentsdlc/`, `orbit/`, `agdr/`) and the
edge rewrite selects the prefix from the requested host.

The AWS role must trust this repository's GitHub OIDC subject. Keep staging
domains protected and noindexed in the infrastructure layer. Canonical domains
remain in `config/standards.ts`. Thus, the deployment hostnames can change and
the published identity of a standard stays the same.

## Uptime

`.github/workflows/uptime.yml` checks the public sites every 15 minutes
and when someone starts it from the Actions page. The schedule uses the
workflow on the default branch. A manual run uses the branch selected on
the Actions page.

The URL list is the array at the top of the script in that workflow.
Each entry is one check, with these parts:

- The URL.
- The status that passes. A comma joins statuses that all pass.
- For a 200 response, the text that the body must contain.

Change an entry to change the check. The workflow reads each
host certificate once. A certificate with fewer than 21 days left fails
the run. The job runs on `ubuntu-latest`.

A failing run opens an issue labelled `uptime`, or comments on the open
one, and creates the `uptime` label when it is missing. A run where
every check passes closes each open `uptime` issue and leaves a recovery
comment. The workflow uses `GITHUB_TOKEN` only.

The schedule starts about 2,880 runs a month. That is about 2,880
minutes a month, free for a public repository. A run that retries takes
longer.
