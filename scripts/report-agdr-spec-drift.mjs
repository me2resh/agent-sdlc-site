#!/usr/bin/env node
// Reports drift between the pinned AgDR spec files and the source
// repository's main branch (GH-12). The pin is immutable, so the offline
// check cannot see new upstream text. This report can. It runs on a
// schedule (.github/workflows/agdr-spec-drift.yml), never on pull requests
// and never in a deploy. It fails (exit 1) when upstream differs, so the
// scheduled run shows red and the maintainer can decide to move the pin.
// Entries with their own ref are release pins, excluded with a note.
import { createHash } from 'node:crypto';
import { AGDR_SPEC_SOURCE, fetchText } from './agdr-spec-source.mjs';

const upstreamRef = process.argv[2] || 'main';

try {
  const drifted = [];
  const tracked = AGDR_SPEC_SOURCE.files.filter(file => !file.ref);
  for (const { dest, ref } of AGDR_SPEC_SOURCE.files.filter(file => file.ref)) {
    console.log(`Skipped ${dest}: pinned to its own ref ${ref}; excluded from the ${upstreamRef} drift report.`);
  }
  for (const { source, dest, sha256 } of tracked) {
    const upstream = createHash('sha256').update(await fetchText(source, upstreamRef)).digest('hex');
    if (upstream !== sha256) drifted.push(dest);
  }
  if (drifted.length > 0) {
    console.error(`AgDR spec drift: these files on ${AGDR_SPEC_SOURCE.repo}@${upstreamRef} differ from the pinned commit ${AGDR_SPEC_SOURCE.ref}:`);
    for (const file of drifted) console.error(`  - ${file}`);
    console.error('To adopt the new text: update `ref` in scripts/agdr-spec-source.mjs, run `npm run sync:agdr-spec`, and update the hashes.');
    process.exit(1);
  }
  console.log(`No drift: ${AGDR_SPEC_SOURCE.repo}@${upstreamRef} matches the pinned commit for all ${tracked.length} tracked files.`);
} catch (error) {
  console.error(`agdr spec drift report failed: ${error.message}`);
  process.exit(1);
}
