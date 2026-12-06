import type { APIRoute } from 'astro';
import { llmsDocument } from '../lib/llms';
import { currentSite } from '../lib/site';

export const GET: APIRoute = () => {
  const key = currentSite(import.meta.env.PUBLIC_SITE_KEY);
  return new Response(llmsDocument(key), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
