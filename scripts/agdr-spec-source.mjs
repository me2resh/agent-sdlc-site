// Single source of truth for the AgDR spec files that agdr.dev vendors
// from me2resh/agent-decision-record (GH-12). Decision record:
// docs/design/2026-09-25-agdr-spec-sync.md.
//
// - `ref` is the pinned source commit.
// - `sha256` is the hash of each vendored file at that commit.
//
// scripts/check-agdr-spec-sync.mjs compares the local files with these
// hashes. It is offline: `npm run check` and production deploys never
// fetch from the network. scripts/sync-agdr-spec.mjs is the only step that
// fetches. To move the pin: change `ref`, run `npm run sync:agdr-spec`,
// then copy the hashes it prints into this file.
//
// Current specification files track main; the released schema has its own
// immutable v1.2.0 tag commit override below.
export const AGDR_SPEC_SOURCE = {
  repo: 'me2resh/agent-decision-record',
  ref: 'aac0f06b48eb20e9e9e54fe46764d1885e5c97ac',
  files: [
    {
      source: 'schema/agdr.schema.json',
      dest: 'apps/site/src/data/agdr/released-1.2.0.schema.json',
      ref: 'e4e1a4e1702951a1a28bae918381daa61a792b70', // v1.2.0
      sha256: 'f5619b1bf70169f75898d4826ed3ce9896259545be37a895bfab9eea0490a937'
    },
    {
      source: 'SPEC.md',
      dest: 'apps/site/src/data/agdr/SPEC.md',
      sha256: '58127f3934b22622ab54f195cb6b463481a6a8253354c2f160c86d00be12f770'
    },
    {
      source: 'CHANGELOG.md',
      dest: 'apps/site/src/data/agdr/CHANGELOG.md',
      sha256: '544be73ab3feb7d4ae50d8f70007973fdcbe7ce8f6ff18bfcbf942425d5ac922'
    },
    {
      source: 'schema/agdr.schema.json',
      dest: 'apps/site/src/data/agdr/agdr.schema.json',
      sha256: '174b0dc2fd004b382bbfcc410c6f9b45481ec1ae30c80c6de96674fc10e91a30'
    },
    {
      source: 'schema/agdr-json.schema.json',
      dest: 'apps/site/src/data/agdr/agdr-json.schema.json',
      sha256: 'f975fc54300ca14319d61352e7e0ba3666943423520edbaa3b20f6dcd9daeee0'
    }
  ]
};

// Base URL for raw file fetches. The environment override exists only so a
// test can point the fetch at an invalid host and prove the offline check
// does not use the network.
const RAW_BASE = process.env.AGDR_SPEC_RAW_BASE || 'https://raw.githubusercontent.com';
const TIMEOUT_MS = 15_000;
const ATTEMPTS = 2; // one try plus one retry

export function rawUrl(path, ref = AGDR_SPEC_SOURCE.ref) {
  return `${RAW_BASE}/${AGDR_SPEC_SOURCE.repo}/${ref}/${path}`;
}

/**
 * Fetches one file with a timeout and one retry. Throws an Error with a
 * short, readable message (no stack trace is needed by callers).
 */
export async function fetchText(path, ref = AGDR_SPEC_SOURCE.ref) {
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
