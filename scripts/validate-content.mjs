import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readCurrentAgdrVersion } from './lib/agdr-current-version.mjs';
import { checkAgdrVersionLiterals } from './check-agdr-version-literals.mjs';
import { publishedSchemas } from '../apps/site/src/lib/published-schemas.mjs';
import { aiCrawlers } from '../apps/site/src/lib/robots-policy.ts';
import { orbitDraftVersion, orbitVersionBanner } from '../apps/site/src/lib/orbit-version.ts';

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

// Each listed AgDR page names only the current version from
// apps/site/src/lib/agdr-changelog.ts. readCurrentAgdrVersion() re-derives
// that version from CHANGELOG.md; check-agdr-changelog-version.mjs proves
// that the module renders the same value. See GH-22.
const agdrVersion = readCurrentAgdrVersion(root);
const agdrPages = {
  'index.html': `AgDR ${agdrVersion} · OPEN STANDARD`,
  'specification/index.html': `Current specification source · AgDR ${agdrVersion} + unreleased additions`,
  // #94: the version line shows on the home and specification pages only.
  // These pages show no version line, but any AgDR version they name must be current.
  'quick-start/index.html': null,
  'conformance/index.html': null,
  'changelog/index.html': `current published version is ${agdrVersion}.`,
  'schema/index.html': null,
  'llms.txt': `Version ${agdrVersion} is published.`
};
for (const [page, expected] of Object.entries(agdrPages)) {
  const file = join(root, 'apps/site/dist/agdr', page);
  if (!existsSync(file)) throw new Error(`Missing AgDR build output: ${file}`);
  const html = readFileSync(file, 'utf8');
  if (expected !== null && !html.includes(expected)) throw new Error(`AgDR page ${page} does not show the current version (expected "${expected}")`);
  // The changelog page lists every release, so older versions are correct there.
  if (page === 'changelog/index.html') continue;
  for (const match of html.matchAll(/\bAgDR[\s-]*v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?)/g)) {
    if (match[1] !== agdrVersion) throw new Error(`AgDR page ${page} shows "${match[0]}", but the current version is ${agdrVersion}`);
  }
}

const agdrBuild = readFileSync(join(root, 'apps/site/dist/agdr/specification/index.html'), 'utf8');
if (agdrBuild.includes('Keep execution aligned with durable outcomes.')) throw new Error('AgDR build contains ORBIT specification copy');
if (!agdrBuild.includes('JSON serialization') || !agdrBuild.includes('#9-json-serialization')) throw new Error('AgDR specification page is missing the JSON serialization section or its link to the SPEC anchor 9-json-serialization');

if (!agdrBuild.includes('Status: unreleased.') || !agdrBuild.includes(`are not part of AgDR ${agdrVersion}`)) throw new Error('AgDR specification page is missing the unreleased notice for section 9');

const agdrSpecMdBuild = readFileSync(join(root, 'apps/site/dist/agdr/agdr-spec.md'), 'utf8');
const section2 = agdrSpecMdBuild.indexOf('## 2. Frontmatter fields');
const section9 = agdrSpecMdBuild.indexOf('## 9. JSON serialization');
if (section9 === -1) throw new Error('/agdr-spec.md build output is missing section 9 (JSON serialization)');
const notice = agdrSpecMdBuild.indexOf('> **Note from agdr.dev:** Unreleased.');
if (notice === -1 || section2 === -1 || notice > section2) throw new Error('/agdr-spec.md build output is missing the unreleased notice above section 2');
if (/section 9[^\n]*published/i.test(agdrSpecMdBuild + agdrBuild)) throw new Error('AgDR output calls section 9 published');

// Independent release contract: do not derive these expectations from the
// publication mapping, which could accidentally point the release at main.
const releasedAgdr = readFileSync(join(root, 'apps/site/dist/agdr/schema/agdr/v1.2.json'));
const pinnedAgdr = readFileSync(join(root, 'apps/site/src/data/agdr/released-1.2.0.schema.json'));
if (!releasedAgdr.equals(pinnedAgdr)) throw new Error('AgDR /schema/agdr/v1.2.json differs from the pinned v1.2.0 tag schema');
for (const field of ['approver_type', 'rules_version']) {
  if (releasedAgdr.includes(field)) throw new Error(`AgDR released schema contains unreleased field ${field}`);
}
const draftAgdr = readFileSync(join(root, 'apps/site/dist/agdr/schema/agdr/draft.json'));
if (!draftAgdr.equals(readFileSync(join(root, 'apps/site/src/data/agdr/agdr.schema.json')))) {
  throw new Error('AgDR /schema/agdr/draft.json differs from the current vendored schema');
}

// Published schema URLs are a byte copy of the vendored file (GH-80).
for (const schema of publishedSchemas) {
  const source = join(root, 'apps/site/src/data', schema.dataFile);
  const built = join(root, 'apps/site/dist', schema.site, schema.path.slice(1));
  if (!existsSync(built)) throw new Error(`Published schema is missing from the ${schema.site} build: ${schema.path}`);
  const sourceBytes = readFileSync(source);
  const builtBytes = readFileSync(built);
  if (!sourceBytes.equals(builtBytes)) throw new Error(`Published schema ${schema.site}${schema.path} differs from ${schema.dataFile}`);
}

const credit = '## Credit\n\n- Created by Ahmed Mohamed: https://me2resh.com\n- Built with ApexYard: https://apexyard.ai\n- Supported by ApexScript: https://apexscript.com\n';
for (const site of ['agentsdlc', 'orbit', 'agdr']) {
  for (const name of ['llms.txt', 'llms-full.txt']) {
    const file = join(root, 'apps/site/dist', site, name);
    if (!existsSync(file)) throw new Error(`Missing ${site}/${name}`);
    const text = readFileSync(file, 'utf8');
    if (!text.endsWith(credit)) throw new Error(`${site}/${name} does not end with the Credit block`);
  }
  const robots = readFileSync(join(root, 'apps/site/dist', site, 'robots.txt'), 'utf8');
  if (!robots.startsWith('User-agent: *\nAllow: /\n')) throw new Error(`${site}/robots.txt does not keep the allow-all group`);
  for (const name of aiCrawlers) {
    if (!robots.includes(`User-agent: ${name}\nAllow: /\n`)) throw new Error(`${site}/robots.txt does not allow ${name}`);
  }
}
const orbitLlms = readFileSync(join(root, 'apps/site/dist/orbit/llms.txt'), 'utf8');
if (!orbitLlms.includes(orbitDraftVersion)) throw new Error('orbit/llms.txt does not use the shared ORBIT draft label');
if (orbitLlms.includes('Version 0.1')) throw new Error('orbit/llms.txt still hard-codes Version 0.1');
const orbitHome = readFileSync(join(root, 'apps/site/dist/orbit/index.html'), 'utf8');
if (!orbitHome.includes(orbitVersionBanner)) throw new Error('ORBIT layout banner does not use orbitVersionBanner');
const agdrFull = readFileSync(join(root, 'apps/site/dist/agdr/llms-full.txt'), 'utf8');
if (!agdrFull.includes('## 9. JSON serialization')) throw new Error('agdr/llms-full.txt is missing the specification text');
if (!agdrFull.includes('> **Note from agdr.dev:** Unreleased.')) throw new Error('agdr/llms-full.txt is missing the unreleased notice');
// orbitspec.dev and agentsdlc.ai get the synced full text (#96). ORBIT has
// only its own docs and schemas. agentsdlc.ai has the text of both standards.
for (const site of ['agentsdlc', 'orbit']) {
  const full = readFileSync(join(root, 'apps/site/dist', site, 'llms-full.txt'), 'utf8');
  const summary = readFileSync(join(root, 'apps/site/dist', site, 'llms.txt'), 'utf8');
  if (full.length <= summary.length) throw new Error(`${site}/llms-full.txt is not larger than llms.txt`);
  for (const fact of ['# ORBIT adapter contract', '# Cross-outcome Execution Slices', '# Revising a criterion', '## File: schema/plan.schema.json', '## File: schema/execution-slice.schema.json']) {
    if (!full.includes(fact)) throw new Error(`${site}/llms-full.txt is missing the synced ORBIT text: ${fact}`);
  }
  const hasAgdr = full.includes('## 9. JSON serialization') && full.includes('> **Note from agdr.dev:** Unreleased.');
  if (site === 'orbit' && full.includes('## 9. JSON serialization')) throw new Error('orbit/llms-full.txt includes the AgDR specification');
  if (site === 'agentsdlc' && !hasAgdr) throw new Error('agentsdlc/llms-full.txt is missing the AgDR specification or its unreleased notice');
}

for (const output of [agdrBuild, agdrSpecMdBuild, readFileSync(join(root, 'apps/site/dist/agdr/schema/index.html'), 'utf8')]) {
  for (const field of ['approver_type', 'rules_version', '/schema/agdr/draft.json', '/schema/agdr-json/draft.json']) {
    if (!output.includes(field)) throw new Error(`AgDR unreleased notice is missing ${field}`);
  }
}

// The integration steps name the real plugin command and Codex skill location.
const agdrIntegrations = readFileSync(join(root, 'apps/site/dist/agdr/integrations/index.html'), 'utf8');
for (const fact of ['/agent-decision-record:decide', '$CODEX_HOME/skills/agdr-decide', '$agdr-decide']) {
  if (!agdrIntegrations.includes(fact)) throw new Error(`AgDR integrations page is missing ${fact}`);
}

console.log(`content validation passed: schemas parse, no page source hard-codes an AgDR version, listed AgDR pages name only AgDR ${agdrVersion}, and section 9 is present and marked unreleased`);
