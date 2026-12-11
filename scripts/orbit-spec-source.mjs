// Single source of truth for the ORBIT schema and documentation files that orbitspec.dev
// vendors from me2resh/orbit-spec. Modelled on scripts/agdr-spec-source.mjs
// (GH-12 / AgDR sync decision).
//
// - `ref` is the pinned source commit.
// - `sha256` is the hash of each vendored file at that commit.
//
// scripts/check-orbit-spec-sync.mjs compares the local files with these
// hashes. It is offline: `npm run check` and production deploys never
// fetch from the network. scripts/sync-orbit-spec.mjs is the only step that
// fetches. To move the pin: change `ref`, run `npm run sync:orbit-spec`,
// then copy the hashes it prints into this file.
//
// The pin includes the v0.2 draft schemas and cross-outcome slices.
// The site publishes these files while the draft remains in progress.
export const ORBIT_SPEC_SOURCE = {
  repo: 'me2resh/orbit-spec',
  ref: '973d801e79e63acf3d830c60bec4d2f1c12a7871',
  files: [
    {
      "source": "docs/adapter-contract.md",
      "dest": "apps/site/src/data/orbit/docs/adapter-contract.md",
      "sha256": "7afa4771a2c193317d2acc948f0c51ad1cc986920b1d393e3659732bd21da23e"
    },
    {
      "source": "docs/revising-a-criterion.md",
      "dest": "apps/site/src/data/orbit/docs/revising-a-criterion.md",
      "sha256": "65f92f5b28980e2cd89bee752d73a20d68194854bbace3e8dd9af33bb35dac8b"
    },
    {
      "source": "docs/cross-outcome-slices.md",
      "dest": "apps/site/src/data/orbit/docs/cross-outcome-slices.md",
      "sha256": "131d1e2904853446b6c15764867fba47d8ef5a0195475fc39328845692f4e0e1"
    },
    {
      source: 'schema/plan.schema.json',
      dest: 'apps/site/src/data/orbit/plan.schema.json',
      sha256: 'f0bd38277413193d313a878f94b8a608fec59b7aded2386723d948f9ff25a74c'
    },
    {
      source: 'schema/project-snapshot.schema.json',
      dest: 'apps/site/src/data/orbit/project-snapshot.schema.json',
      sha256: '3c4817aa4011f1ae23ab7acd52e6a0d1ba15c72bc6db7c00db4b571c08b4578e'
    },
    {
      source: 'schema/reconciliation.schema.json',
      dest: 'apps/site/src/data/orbit/reconciliation.schema.json',
      sha256: 'b38370ae6e419e09f51fa554caf347c264108452ff04ac41051c6643834dbc3f'
    },
    {
      source: 'schema/execution-slice.schema.json',
      dest: 'apps/site/src/data/orbit/execution-slice.schema.json',
      sha256: '5dc4c5791e96d39d3a6af1493c8f15e671358e994ab15ed2f18edeeefa401dbc'
    }
  ]
};

const RAW_BASE = process.env.ORBIT_SPEC_RAW_BASE || 'https://raw.githubusercontent.com';
const TIMEOUT_MS = 15_000;
const ATTEMPTS = 2; // one try plus one retry

export function rawUrl(path, ref = ORBIT_SPEC_SOURCE.ref) {
  return `${RAW_BASE}/${ORBIT_SPEC_SOURCE.repo}/${ref}/${path}`;
}

/**
 * Fetches one file with a timeout and one retry. Throws an Error with a
 * short, readable message (no stack trace is needed by callers).
 */
export async function fetchText(path, ref = ORBIT_SPEC_SOURCE.ref) {
  const url = rawUrl(path, ref);
  let lastReason = 'unknown error';
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (res.ok) return await res.text();
      lastReason = `HTTP ${res.status}`;
      if (res.status >= 400 && res.status < 500) break; // a 404 does not heal on retry
    } catch (error) {
      lastReason = error?.name === 'TimeoutError' ? `timed out after ${TIMEOUT_MS / 1000}s` : (error?.cause?.code || error?.message || String(error));
    }
  }
  throw new Error(`Cannot fetch ${url} (${lastReason}).`);
}
