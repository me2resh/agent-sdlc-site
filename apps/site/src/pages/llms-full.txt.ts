import type { APIRoute } from 'astro';
import spec from '../data/agdr/SPEC.md?raw';
import { AGDR_SPEC_SOURCE } from '../../../../scripts/agdr-spec-source.mjs';
import { ORBIT_SPEC_SOURCE } from '../../../../scripts/orbit-spec-source.mjs';
import { withUnreleasedNotice } from '../lib/agdr-unreleased';
import { llmsFullDocument, syncedText } from '../lib/llms';
import { currentSite } from '../lib/site';

// The vendored ORBIT files. The sync manifest (scripts/orbit-spec-source.mjs)
// gives the order and the source path of each file (#96).
const orbitFiles = {
  ...import.meta.glob('../data/orbit/docs/*.md', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../data/orbit/*.schema.json', { query: '?raw', import: 'default', eager: true })
} as Record<string, string>;

/** The ORBIT docs and schemas, as synced from the source repository. */
function orbitText(): string {
  const files = ORBIT_SPEC_SOURCE.files.map(({ source, dest }) => {
    const key = `../${dest.replace(/^apps\/site\/src\//, '')}`;
    const text = orbitFiles[key];
    if (text === undefined) throw new Error(`llms-full.txt: no vendored file at ${dest}`);
    return { source, text };
  });
  return syncedText({ title: 'ORBIT docs and schemas', repo: ORBIT_SPEC_SOURCE.repo, ref: ORBIT_SPEC_SOURCE.ref, files });
}

/** The AgDR specification as agdr.dev serves it, with the unreleased notice. */
function agdrText(): string {
  const source = AGDR_SPEC_SOURCE.files.find(file => file.source === 'SPEC.md');
  if (!source) throw new Error('llms-full.txt: the AgDR sync manifest has no SPEC.md');
  return syncedText({ title: 'AgDR specification', repo: AGDR_SPEC_SOURCE.repo, ref: AGDR_SPEC_SOURCE.ref, files: [{ source: source.source, text: withUnreleasedNotice(spec) }] });
}

export const prerender = true;
export const GET: APIRoute = () => {
  const key = currentSite(import.meta.env.PUBLIC_SITE_KEY);
  // agdr.dev keeps the served specification text, as before. orbitspec.dev
  // adds the synced ORBIT docs and schemas. agentsdlc.ai is the family site,
  // so it adds the synced text of both standards.
  const sources = key === 'agdr' ? [withUnreleasedNotice(spec)] : key === 'orbit' ? [orbitText()] : [orbitText(), agdrText()];
  return new Response(llmsFullDocument(key, sources), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
