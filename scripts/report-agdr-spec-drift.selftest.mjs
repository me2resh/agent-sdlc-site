// Offline regression tests for the drift CLI. Runs in `npm run validate`.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { AGDR_SPEC_SOURCE } from './agdr-spec-source.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const fixture = mkdtempSync(join(tmpdir(), 'agdr-drift-test-'));
try {
  // Main contains the draft schema, not the released schema with the same source path.
  for (const { source, dest, ref } of AGDR_SPEC_SOURCE.files) {
    if (ref) continue;
    const target = join(fixture, AGDR_SPEC_SOURCE.repo, 'main', source);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, readFileSync(join(root, dest)));
  }
  // Replace fetch in the child process with file reads: no sockets or network fallback.
  const preload = join(fixture, 'fetch-fixture.mjs');
  writeFileSync(preload, `
import { readFile } from 'node:fs/promises';
globalThis.fetch = async url => {
  if (!url.startsWith(process.env.AGDR_SPEC_RAW_BASE + '/')) throw new Error('Unexpected URL: ' + url);
  try { return new Response(await readFile(new URL(url))); }
  catch (error) { if (error.code === 'ENOENT') return new Response('', { status: 404 }); throw error; }
};
`);
  const run = (ref) => spawnSync(process.execPath, [
    '--import', pathToFileURL(preload).href,
    join(root, 'scripts/report-agdr-spec-drift.mjs'), ...(ref ? [ref] : [])
  ], { encoding: 'utf8', env: { ...process.env, AGDR_SPEC_RAW_BASE: pathToFileURL(fixture).href } });
  const clean = run();
  assert.equal(clean.status, 0, clean.stderr);
  const released = AGDR_SPEC_SOURCE.files.find(file => file.ref);
  assert.match(clean.stdout, /Skipped/);
  assert.ok(clean.stdout.includes(released.dest));

  const draft = AGDR_SPEC_SOURCE.files.find(file => !file.ref && file.source === released.source);
  writeFileSync(join(fixture, AGDR_SPEC_SOURCE.repo, 'main', draft.source), 'upstream changed\n');
  const drift = run();
  assert.equal(drift.status, 1, drift.stdout);
  assert.ok(drift.stderr.includes(`  - ${draft.dest}`), drift.stderr);
  assert.ok(!drift.stderr.includes(`  - ${released.dest}`), drift.stderr);
  assert.match(drift.stderr, /To adopt the new text/);

  // Explicit branch arguments and fetch failures retain their existing behaviour.
  const missing = run('missing-branch');
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /agdr spec drift report failed:.*missing-branch.*HTTP 404/);
  console.log('AgDR drift report self-test passed: released pin skipped, main drift names destination, explicit ref and fetch failure preserved (offline).');
} finally {
  rmSync(fixture, { recursive: true, force: true });
}
