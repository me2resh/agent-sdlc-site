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
  ref: '5695bf27f82ec8316660e9a0445f086185dcfad4',
  files: [
    {
      "source": "docs/adapter-contract.md",
      "dest": "apps/site/src/data/orbit/docs/adapter-contract.md",
      "sha256": "dc8b280c77060e25105fd664a65824566beac61f07a8780903697133246165d9"
    },
    {
      "source": "docs/revising-a-criterion.md",
      "dest": "apps/site/src/data/orbit/docs/revising-a-criterion.md",
      "sha256": "49547ef13f356258394d87e73243905f0c3b0dcb6a7a81d820cc828d25f60a6e"
    },
    {
      "source": "docs/cross-outcome-slices.md",
      "dest": "apps/site/src/data/orbit/docs/cross-outcome-slices.md",
      "sha256": "19633e1d70d8d534bc5795413fcb78686f6096990534691de843a40a9540cc15"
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
      sha256: 'e7587edb453fad91ddf1ba7d258fcb1a0b0190053dcae8101c3df47808e1b5bf'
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
