import type { APIRoute } from 'astro';
import { aiCrawlers } from '../lib/robots-policy';
import { currentSite } from '../lib/site';
import { canonicalUrl } from '../lib/seo';

export const prerender = true;
export const GET: APIRoute = () => {
  const key = currentSite(import.meta.env.PUBLIC_SITE_KEY);
  const groups = ['User-agent: *\nAllow: /', ...aiCrawlers.map(name => `User-agent: ${name}\nAllow: /`)];
  return new Response(`${groups.join('\n\n')}\n\nSitemap: ${canonicalUrl(key, '/sitemap.xml')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
