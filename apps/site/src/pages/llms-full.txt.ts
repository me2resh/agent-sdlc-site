import type { APIRoute } from 'astro';
import spec from '../data/agdr/SPEC.md?raw';
import { withUnreleasedNotice } from '../lib/agdr-unreleased';
import { llmsFullDocument } from '../lib/llms';
import { currentSite } from '../lib/site';

export const prerender = true;
export const GET: APIRoute = () => {
  const key = currentSite(import.meta.env.PUBLIC_SITE_KEY);
  // AgDR vendors a specification. ORBIT and Agent SDLC do not, so their
  // file is the discovery summary plus the Credit block.
  const specification = key === 'agdr' ? withUnreleasedNotice(spec) : null;
  return new Response(llmsFullDocument(key, specification), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
