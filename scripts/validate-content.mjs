import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readCurrentAgdrVersion } from './lib/agdr-current-version.mjs';
import { checkAgdrVersionLiterals } from './check-agdr-version-literals.mjs';

const root = new URL('..', import.meta.url).pathname;
const read = file => readFileSync(join(root, file), 'utf8');
for (const file of [
  'apps/site/src/data/agdr/agdr.schema.json',
  'apps/site/src/data/agdr/agdr-json.schema.json',
  'apps/site/src/data/orbit/plan.schema.json',
  'apps/site/src/data/orbit/project-snapshot.schema.json',
  'apps/site/src/data/orbit/reconciliation.schema.json',
  'apps/site/src/data/orbit/execution-slice.schema.json'
]) JSON.parse(read(file));

// No page source may hard-code an AgDR version. See GH-22.
checkAgdrVersionLiterals(root);

for (const site of ['agentsdlc', 'orbit', 'agdr']) {
  const index = join(root, 'apps/site/dist', site, 'index.html');
  if (!existsSync(index)) throw new Error(`Missing build output for ${site}`);
  for (const entry of readdirSync(join(root, 'apps/site/dist', site), { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
    const file = join(entry.parentPath, entry.name);
    const html = readFileSync(file, 'utf8');
    for (const tag of html.matchAll(/<[a-z][^>]*>/gi)) {
      const classes = tag[0].match(/\sclass\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      if (classes && (classes[1] ?? classes[2] ?? classes[3]).split(/\s+/).includes('code-actions')) {
        throw new Error(`Dead code-actions element in ${file}`);
      }
    }
  }
}

// Every built AgDR page shows the current version from
// apps/site/src/lib/agdr-changelog.ts. readCurrentAgdrVersion() re-derives
// that version from CHANGELOG.md; check-agdr-changelog-version.mjs proves
// that the module renders the same value. See GH-22.
const agdrVersion = readCurrentAgdrVersion(root);
const agdrPages = {
  'index.html': `AgDR ${agdrVersion} · OPEN STANDARD`,
  'specification/index.html': `Current specification source · AgDR ${agdrVersion} + unreleased additions`,
  'quick-start/index.html': `AgDR ${agdrVersion} · Published`,
  'conformance/index.html': `AgDR ${agdrVersion} · Published`,
  'changelog/index.html': `current published version is ${agdrVersion}.`,
  'schema/index.html': `Current specification source · AgDR ${agdrVersion} + unreleased additions`,
  'llms.txt': `Version ${agdrVersion} is published.`
};
for (const [page, expected] of Object.entries(agdrPages)) {
  const file = join(root, 'apps/site/dist/agdr', page);
  if (!existsSync(file)) throw new Error(`Missing AgDR build output: ${file}`);
  const html = readFileSync(file, 'utf8');
  if (!html.includes(expected)) throw new Error(`AgDR page ${page} does not show the current version (expected "${expected}")`);
  // The changelog page lists every release, so older versions are correct there.
  if (page === 'changelog/index.html') continue;
  for (const match of html.matchAll(/\bAgDR[\s-]*v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?)/g)) {
    if (match[1] !== agdrVersion) throw new Error(`AgDR page ${page} shows "${match[0]}", but the current version is ${agdrVersion}`);
  }
}

const agdrBuild = readFileSync(join(root, 'apps/site/dist/agdr/specification/index.html'), 'utf8');
if (agdrBuild.includes('Keep execution aligned with durable outcomes.')) throw new Error('AgDR build contains ORBIT specification copy');
if (!agdrBuild.includes('JSON serialisation')) throw new Error('AgDR specification page is missing the JSON serialisation section');

if (!agdrBuild.includes('Status: unreleased.') || !agdrBuild.includes(`are not part of AgDR ${agdrVersion}`)) throw new Error('AgDR specification page is missing the unreleased notice for section 9');

const agdrSpecMdBuild = readFileSync(join(root, 'apps/site/dist/agdr/agdr-spec.md'), 'utf8');
const section2 = agdrSpecMdBuild.indexOf('## 2. Frontmatter fields');
const section9 = agdrSpecMdBuild.indexOf('## 9. JSON serialisation');
if (section9 === -1) throw new Error('/agdr-spec.md build output is missing section 9 (JSON serialisation)');
const notice = agdrSpecMdBuild.indexOf('> **Note from agdr.dev:** Unreleased.');
if (notice === -1 || section2 === -1 || notice > section2) throw new Error('/agdr-spec.md build output is missing the unreleased notice above section 2');
if (/section 9[^\n]*published/i.test(agdrSpecMdBuild + agdrBuild)) throw new Error('AgDR output calls section 9 published');

for (const output of [agdrBuild, agdrSpecMdBuild, readFileSync(join(root, 'apps/site/dist/agdr/schema/index.html'), 'utf8')]) {
  for (const field of ['approver_type', 'rules_version', '/schema/agdr.schema.json']) {
    if (!output.includes(field)) throw new Error(`AgDR unreleased notice is missing ${field}`);
  }
}

// The integration steps name the real plugin command and Codex skill location.
const agdrIntegrations = readFileSync(join(root, 'apps/site/dist/agdr/integrations/index.html'), 'utf8');
for (const fact of ['/agent-decision-record:decide', '$CODEX_HOME/skills/agdr-decide', '$agdr-decide']) {
  if (!agdrIntegrations.includes(fact)) throw new Error(`AgDR integrations page is missing ${fact}`);
}

console.log(`content validation passed: schemas parse, no page source hard-codes an AgDR version, every AgDR page shows AgDR ${agdrVersion}, and section 9 is present and marked unreleased`);
