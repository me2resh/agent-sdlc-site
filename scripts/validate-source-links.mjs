// Every built link labelled "Source" or "GitHub" must go to the site's own
// source repository (agent-sdlc-site comparison pages, Rex regression check).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const siteTs = readFileSync(join(root, 'apps/site/src/lib/site.ts'), 'utf8');
const repos = {};
for (const match of siteTs.matchAll(/^\s*(\w+):\s*\{[^\n]*?sourceRepo:\s*'([^']+)'/gm)) {
  repos[match[1]] = match[2];
}
for (const key of ['agentsdlc', 'orbit', 'agdr']) {
  if (!repos[key]) throw new Error(`No sourceRepo found for site ${key} in apps/site/src/lib/site.ts`);
}

function htmlFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...htmlFiles(path));
    else if (name.endsWith('.html')) out.push(path);
  }
  return out;
}

const failures = [];
let checked = 0;
for (const [key, repo] of Object.entries(repos)) {
  const dist = join(root, 'apps/site/dist', key);
  if (!existsSync(dist)) throw new Error(`Missing build output: ${dist}`);
  for (const file of htmlFiles(dist)) {
    const html = readFileSync(file, 'utf8');
    for (const match of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
      const label = match[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      if (!/^(Source|GitHub)( ↗)?$/.test(label)) continue;
      const href = (match[1].match(/\bhref="([^"]*)"/) || [])[1] || '';
      checked += 1;
      if (href !== repo && !href.startsWith(`${repo}/`)) {
        failures.push(`${file.slice(root.length)}: "${label}" links to "${href}", expected ${repo}`);
      }
    }
  }
}
if (checked === 0) throw new Error('No "Source" or "GitHub" links found in the build output');
if (failures.length) throw new Error(`Source links point away from the source repository:\n${failures.join('\n')}`);
console.log(`source link validation passed: ${checked} links go to their site's source repository`);
