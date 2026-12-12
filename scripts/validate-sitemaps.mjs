// Checks the built output of all three sites (agent-sdlc-site#15). It fails
// when:
//
//   - a built page is not in its site's sitemap.xml (and its canonical URL
//     does not point to a page on another site),
//   - a sitemap URL has no built page, or that page has a different
//     canonical URL,
//   - a canonical URL, og:url, or sitemap URL is not in the one URL form
//     (no trailing slash, except the site root),
//   - a canonical URL is not on a canonical domain from config/standards.ts
//     (for example a staging host),
//   - og:url differs from the canonical URL,
//   - a page has no favicon links, no og:image, or no Twitter Card tags, or
//     a file they name is missing from the build,
//   - a page title or meta description differs from the route registry, or
//     two built pages share one (GH-52),
//   - JSON-LD is missing or does not parse, a page has no WebSite or no
//     ApexScript Ltd publisher node, another Organization node exists, a
//     publisher is not the ApexScript Ltd @id, or an @id reference has no
//     node on the page (#96),
//   - twitter:site is present for a site with no account, or absent for a
//     site that has one,
//   - robots.txt names a different sitemap,
//   - a redirect stub is in a sitemap.
//
// A redirect stub (design #18 section 4.3) is a page with both
// <meta name="robots" content="noindex"> and a meta refresh. The page checks
// skip stubs, and scripts/validate-redirects.mjs checks them. A page with
// only one of the two markers is a normal page, so it is still checked.
//
// Run by scripts/validate-site.mjs after `npm run build:all`.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { routes } from '../apps/site/src/lib/routes.ts';
import { documentTitle, publisherNode, sites, twitterSite } from '../apps/site/src/lib/site.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'apps/site/dist');
const SITES = ['agentsdlc', 'orbit', 'agdr'];

// Canonical origins from the standards registry.
const registry = readFileSync(join(root, 'config/standards.ts'), 'utf8');
/** @type {Record<string, string>} */
const origins = {};
for (const key of SITES) {
  const m = registry.match(new RegExp(`\\b${key}\\s*:\\s*\\{[^}]*canonicalUrl\\s*:\\s*'([^']+)'`));
  if (!m) throw new Error(`config/standards.ts has no canonicalUrl for ${key}`);
  origins[key] = new URL(m[1]).origin;
}
const siteByOrigin = Object.fromEntries(Object.entries(origins).map(([key, origin]) => [origin, key]));

/** @type {string[]} */
const problems = [];

/** @param {string} url */
function isOneForm(url) {
  const { pathname } = new URL(url);
  return pathname === '/' || !pathname.endsWith('/');
}

/** Built page path ("/", "/concepts") -> file in dist/<site>. */
function pageFile(key, path) {
  return path === '/' ? join(dist, key, 'index.html') : join(dist, key, path.slice(1), 'index.html');
}

/** @param {string} dir @returns {string[]} */
function htmlFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      if (entry !== '_astro') out.push(...htmlFiles(full));
    } else if (entry === 'index.html') out.push(full);
  }
  return out;
}

/** @param {string} html @param {RegExp} re */
function all(html, re) {
  return [...html.matchAll(re)].map(m => m[1]);
}
/** @param {string} html @param {string} attr @param {string} name */
function meta(html, attr, name) {
  return all(html, new RegExp(`<meta ${attr}="${name.replace(/[:.]/g, '\\$&')}" content="([^"]*)"`, 'g'));
}

/** @param {string} value */
function decode(value) {
  return value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}

/** @type {Record<string, Set<string>>} */
const sitemaps = {};
for (const key of SITES) {
  const file = join(dist, key, 'sitemap.xml');
  if (!existsSync(file)) {
    problems.push(`${key}: sitemap.xml is missing`);
    sitemaps[key] = new Set();
    continue;
  }
  const locs = all(readFileSync(file, 'utf8'), /<loc>([^<]*)<\/loc>/g);
  sitemaps[key] = new Set(locs);
  if (locs.length !== sitemaps[key].size) problems.push(`${key}: sitemap.xml lists a URL twice`);
}

let pageCount = 0;
let stubCount = 0;
/** @type {Map<string, string>} */
const seenTitles = new Map();
/** @type {Map<string, string>} */
const seenDescriptions = new Map();
for (const key of SITES) {
  const origin = origins[key];
  const siteDir = join(dist, key);
  if (!existsSync(siteDir)) {
    problems.push(`${key}: no build output at ${relative(root, siteDir)}`);
    continue;
  }

  // 1. Every sitemap URL is on this site, in the one form, and has a page
  //    whose canonical URL is the same URL.
  for (const loc of sitemaps[key]) {
    const url = new URL(loc);
    if (url.origin !== origin) problems.push(`${key}: sitemap URL ${loc} is not on ${origin}`);
    if (!isOneForm(loc)) problems.push(`${key}: sitemap URL ${loc} has a trailing slash`);
    const file = pageFile(key, url.pathname);
    if (!existsSync(file)) {
      problems.push(`${key}: sitemap URL ${loc} has no built page`);
      continue;
    }
    const canonical = all(readFileSync(file, 'utf8'), /<link rel="canonical" href="([^"]*)"/g)[0];
    if (canonical !== loc) problems.push(`${key}: sitemap URL ${loc} has canonical ${canonical ?? '(none)'}`);
  }

  // 2. Every built page has correct head metadata, and is in a sitemap.
  for (const file of htmlFiles(siteDir)) {
    const rel = relative(siteDir, file).split(sep).join('/');
    const path = rel === 'index.html' ? '/' : `/${rel.replace(/\/index\.html$/, '')}`;
    const where = `${key}${path}`;
    const html = readFileSync(file, 'utf8');

    if (/<meta name="robots" content="noindex">/.test(html) && /<meta http-equiv="refresh"/.test(html)) {
      stubCount++;
      if (sitemaps[key].has(`${origin}${path}`)) problems.push(`${where}: redirect stub is in ${key}/sitemap.xml`);
      continue;
    }
    pageCount++;

    const canonicals = all(html, /<link rel="canonical" href="([^"]*)"/g);
    if (canonicals.length !== 1) {
      problems.push(`${where}: has ${canonicals.length} canonical links, expected at least 1`);
      continue;
    }
    const canonical = canonicals[0];
    const curl = new URL(canonical);
    const owner = siteByOrigin[curl.origin];
    if (!owner) problems.push(`${where}: canonical ${canonical} is not on a canonical domain from config/standards.ts`);
    if (!isOneForm(canonical)) problems.push(`${where}: canonical ${canonical} has a trailing slash`);
    if (curl.pathname !== path) problems.push(`${where}: canonical ${canonical} names a different path`);
    const ogUrl = meta(html, 'property', 'og:url');
    if (ogUrl.length !== 1 || ogUrl[0] !== canonical) problems.push(`${where}: og:url ${ogUrl.join(', ') || '(none)'} differs from canonical ${canonical}`);

    if (owner === key) {
      if (!sitemaps[key].has(canonical)) problems.push(`${where}: built page is missing from ${key}/sitemap.xml`);
    } else if (owner) {
      // A copy of a page from another site: the owner lists it.
      if (!sitemaps[owner].has(canonical)) problems.push(`${where}: canonical ${canonical} is not in ${owner}/sitemap.xml`);
      if (!existsSync(pageFile(owner, curl.pathname))) problems.push(`${where}: canonical ${canonical} has no built page on ${owner}`);
    }

    // Favicons, Open Graph image, and Twitter Card.
    for (const [rel, href] of [['icon', '/favicon.ico'], ['icon', '/favicon.svg'], ['apple-touch-icon', '/apple-touch-icon.png']]) {
      if (!new RegExp(`<link rel="${rel}" href="${href.replace(/\./g, '\\.')}"`).test(html)) problems.push(`${where}: no <link rel="${rel}" href="${href}">`);
    }
    const ogImage = meta(html, 'property', 'og:image');
    if (ogImage.length !== 1 || ogImage[0] !== `${origin}/og-image.png`) problems.push(`${where}: og:image is ${ogImage.join(', ') || '(none)'}, expected ${origin}/og-image.png`);
    if (meta(html, 'name', 'twitter:card')[0] !== 'summary_large_image') problems.push(`${where}: no twitter:card summary_large_image`);
    const twitterImage = meta(html, 'name', 'twitter:image');
    if (twitterImage[0] !== ogImage[0]) problems.push(`${where}: twitter:image differs from og:image`);

    // Title, description, and JSON-LD (GH-52).
    const route = routes[key].find(item => item.kind === 'page' && item.path === path);
    const expectedTitle = documentTitle(key, route?.title);
    const title = decode(all(html, /<title>([^<]*)<\/title>/g)[0] ?? '');
    if (title !== expectedTitle) problems.push(`${where}: title "${title}" differs from "${expectedTitle}"`);
    const description = decode(meta(html, 'name', 'description')[0] ?? '');
    if (!route?.description || description !== route.description) problems.push(`${where}: meta description differs from the route registry`);
    if (meta(html, 'property', 'og:description')[0] !== meta(html, 'name', 'description')[0]) problems.push(`${where}: og:description differs from the meta description`);
    if (meta(html, 'name', 'twitter:description')[0] !== meta(html, 'name', 'description')[0]) problems.push(`${where}: twitter:description differs from the meta description`);
    const priorTitle = seenTitles.get(title);
    if (title && priorTitle) problems.push(`${where}: title "${title}" is also used by ${priorTitle}`);
    else if (title) seenTitles.set(title, where);
    const priorDescription = seenDescriptions.get(description);
    if (description && priorDescription) problems.push(`${where}: description is also used by ${priorDescription}`);
    else if (description) seenDescriptions.set(description, where);

    const handle = twitterSite[key];
    const twitterSiteTags = meta(html, 'name', 'twitter:site');
    if (handle) {
      if (twitterSiteTags.length !== 1 || twitterSiteTags[0] !== handle) problems.push(`${where}: twitter:site is ${twitterSiteTags.join(', ') || '(none)'}, expected ${handle}`);
    } else if (twitterSiteTags.length !== 0) {
      problems.push(`${where}: twitter:site is set, but ${key} has no account`);
    }

    const jsonLd = all(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g);
    if (jsonLd.length === 0) {
      problems.push(`${where}: has ${jsonLd.length} JSON-LD scripts, expected at least 1`);
    } else {
      let data;
      try {
        const documents = jsonLd.map(script => JSON.parse(script));
        if (documents.some(document => document['@context'] !== 'https://schema.org')) throw new Error('expected https://schema.org context');
        data = { '@context': 'https://schema.org', '@graph': documents.flatMap(document => document['@graph'] ?? [document]) };
      } catch (err) {
        problems.push(`${where}: JSON-LD does not parse (${err instanceof Error ? err.message : err})`);
        data = null;
      }
      const graph = data && Array.isArray(data['@graph']) ? data['@graph'] : [];
      const types = graph.map(node => node && node['@type']);
      const siteUrl = `${origins[key]}/`;
      const websites = graph.filter(node => node && node['@type'] === 'WebSite');
      const organizations = graph.filter(node => node && node['@type'] === 'Organization');
      const website = websites[0];
      if (data?.['@context'] !== 'https://schema.org') problems.push(`${where}: JSON-LD @context is not https://schema.org`);
      if (websites.length !== 1) problems.push(`${where}: JSON-LD graph has ${types.join(', ') || 'no types'}, expected exactly one WebSite`);
      if (website && (website.name !== sites[key].name || website.url !== siteUrl)) problems.push(`${where}: WebSite JSON-LD name or url does not match ${sites[key].name} ${siteUrl}`);
      // One publisher (#96): a standard is not an Organization.
      if (organizations.length !== 1 || organizations[0]['@id'] !== publisherNode['@id'] || organizations[0].name !== publisherNode.name || organizations[0].url !== publisherNode.url) problems.push(`${where}: expected one Organization, ${publisherNode.name} at ${publisherNode['@id']}; found ${JSON.stringify(organizations.map(node => node.name))}`);
      const ids = new Set(graph.map(node => node && node['@id']).filter(Boolean));
      const refs = [];
      const visit = (value, field) => {
        if (Array.isArray(value)) { value.forEach(item => visit(item, field)); return; }
        if (!value || typeof value !== 'object') return;
        if (field === 'publisher' && value['@id'] !== publisherNode['@id']) problems.push(`${where}: publisher is ${JSON.stringify(value)}, expected {"@id":"${publisherNode['@id']}"}`);
        if (field && value['@id'] && Object.keys(value).length === 1) refs.push(value['@id']);
        for (const [name, child] of Object.entries(value)) visit(child, name);
      };
      graph.forEach(node => visit(node, null));
      if (website && !website.publisher) problems.push(`${where}: WebSite has no publisher`);
      for (const ref of refs) if (!ids.has(ref)) problems.push(`${where}: JSON-LD @id reference ${ref} has no node on the page`);
    }
  }

  for (const asset of ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'og-image.png']) {
    const file = join(siteDir, asset);
    if (!existsSync(file) || statSync(file).size === 0) problems.push(`${key}: /${asset} is missing from the build`);
  }
  const robots = existsSync(join(siteDir, 'robots.txt')) ? readFileSync(join(siteDir, 'robots.txt'), 'utf8') : '';
  if (!robots.includes(`Sitemap: ${origin}/sitemap.xml\n`)) problems.push(`${key}: robots.txt does not name ${origin}/sitemap.xml`);
}

if (problems.length > 0) {
  console.error('Sitemap and canonical URL validation failed:');
  for (const problem of problems) console.error(`  ${problem}`);
  throw new Error(`sitemap validation failed: ${problems.length} problem(s)`);
}
const urlCount = SITES.reduce((sum, key) => sum + sitemaps[key].size, 0);
console.log(
  `sitemap validation passed: ${pageCount} built pages and ${urlCount} sitemap URLs agree on 3 sites; ${stubCount} redirect stubs are skipped and not in a sitemap; canonical URLs use the registry domains and no trailing slash; favicon, og:image, and Twitter Card tags are present; each page has its own title and description and valid WebSite JSON-LD with the one ApexScript Ltd publisher`
);
