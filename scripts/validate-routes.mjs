// Checks each site build against the route registry (agent-sdlc-site#31,
// design #18 PR 1). Run by `npm run validate` after `npm run build:all`.
//
// It fails when:
//   - a site build contains a file that the registry does not assign to
//     that site (for example an ORBIT page in the AgDR build). The HTML
//     redirect stubs are the one exception: a stub at an HTML key of the
//     redirect map is allowed. scripts/validate-redirects.mjs checks them,
//   - a site build contains a file whose extension the edge function does
//     not serve as a file (edgeFileExtensions in config/redirects.ts), so
//     the edge would map its URL to <path>/index.html,
//   - the registry assigns a page or file to a site, and the build of that
//     site does not contain it,
//   - a registry path is not in the one URL form, or is listed twice,
//   - a registry source file does not exist, or a file under src/routes/
//     is in no registry entry,
//   - a canonical owner does not build the page,
//   - a page has no meta description, or two pages share a title or a
//     description (GH-52),
//   - an internal link in a built page goes to no file and no redirect key
//     of the same site.
//
// Node strips the TypeScript types of the imported registry modules.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { builtUrls } from './generate-url-inventory.mjs';
import { routes } from '../apps/site/src/lib/routes.ts';
import { documentTitle, sites } from '../apps/site/src/lib/site.ts';
import { edgeFileExtensions, htmlRedirects, isFilePath, redirects } from '../config/redirects.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const siteRoot = join(root, 'apps/site');
const dist = join(siteRoot, 'dist');
const SITES = ['agentsdlc', 'orbit', 'agdr'];

/** @type {string[]} */
const problems = [];

/** @param {string} source */
function sourceFile(source) {
  if (source.startsWith('public/')) return join(siteRoot, source);
  if (source.startsWith('config/')) return join(root, source);
  return join(siteRoot, 'src', source);
}

/** @param {string} dir @returns {string[]} */
function filesUnder(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap(entry => {
    const full = join(dir, entry);
    return statSync(full).isDirectory() ? filesUnder(full) : [full];
  });
}

// 1. Registry shape.
const usedSources = new Set();
for (const site of SITES) {
  const list = routes[site];
  if (!Array.isArray(list)) {
    problems.push(`${site}: the route registry has no route list`);
    continue;
  }
  const seen = new Set();
  for (const route of list) {
    const where = `${site}${route.path}`;
    if (seen.has(route.path)) problems.push(`${where}: listed twice in the route registry`);
    seen.add(route.path);
    if (!route.path.startsWith('/') || (route.path.length > 1 && route.path.endsWith('/'))) problems.push(`${where}: registry path is not in the one URL form (no trailing slash, except "/")`);
    if (!existsSync(sourceFile(route.source))) problems.push(`${where}: registry source ${route.source} does not exist`);
    usedSources.add(route.source);
    if (route.canonicalOwner) {
      if (!SITES.includes(route.canonicalOwner)) problems.push(`${where}: unknown canonical owner ${route.canonicalOwner}`);
      else if (!routes[route.canonicalOwner].some(other => other.path === route.path)) problems.push(`${where}: canonical owner ${route.canonicalOwner} does not build ${route.path}`);
    }
  }
}
// 1b. Every page has its own title and description (GH-52).
const seenTitles = new Map();
const seenDescriptions = new Map();
for (const site of SITES) {
  for (const route of routes[site] ?? []) {
    const where = `${site}${route.path}`;
    if (route.kind !== 'page') {
      if (route.title || route.description) problems.push(`${where}: a file route has a page title or description`);
      continue;
    }
    if (!route.description || !route.description.trim()) problems.push(`${where}: a page needs a meta description`);
    const title = documentTitle(site, route.title);
    const priorTitle = seenTitles.get(title);
    if (priorTitle) problems.push(`${where}: title "${title}" is also used by ${priorTitle}`);
    else seenTitles.set(title, where);
    const priorDescription = seenDescriptions.get(route.description);
    if (route.description && priorDescription) problems.push(`${where}: description is also used by ${priorDescription}`);
    else if (route.description) seenDescriptions.set(route.description, where);
  }
  const home = (routes[site] ?? []).find(route => route.path === '/');
  if (home?.description !== sites[site].description) problems.push(`${site}/: home description must match the site description in src/lib/site.ts`);
}

for (const file of filesUnder(join(siteRoot, 'src/routes'))) {
  const source = relative(join(siteRoot, 'src'), file).split(sep).join('/');
  if (!usedSources.has(source)) problems.push(`${source}: no route registry entry injects this file`);
}

// 2. Each build equals its registry list, in the two directions.
/** @type {Record<string, Set<string>>} */
const built = {};
for (const site of SITES) {
  const siteDir = join(dist, site);
  if (!existsSync(siteDir)) {
    problems.push(`${site}: no build output at ${relative(root, siteDir)}. Run npm run build:all first.`);
    continue;
  }
  built[site] = new Set(builtUrls(siteDir));
  const registered = new Map((routes[site] ?? []).map(route => [route.path, route]));
  const stubs = new Set(htmlRedirects(site).map(entry => entry.from));
  for (const url of built[site]) {
    if (!registered.has(url) && !stubs.has(url)) problems.push(`${site}${url}: the build contains this file, but the route registry does not assign it to ${site}`);
  }
  for (const [path, route] of registered) {
    const file = route.kind === 'page' ? (path === '/' ? join(siteDir, 'index.html') : join(siteDir, path.slice(1), 'index.html')) : join(siteDir, path.slice(1));
    if (!existsSync(file)) problems.push(`${site}${path}: the route registry assigns this ${route.kind} to ${site}, but the build does not contain ${relative(siteDir, file)}`);
  }
}

// 2b. The edge serves each built file (design #18 section 4.3, step 5). A
//     page is <path>/index.html. Any other file needs a listed extension.
//     Hashed assets under /_astro/ are checked too.
let fileCount = 0;
for (const site of SITES) {
  if (!built[site]) continue;
  const siteDir = join(dist, site);
  for (const file of filesUnder(siteDir)) {
    fileCount++;
    const path = `/${relative(siteDir, file).split(sep).join('/')}`;
    if (!isFilePath(path)) problems.push(`${site}${path}: the edge function does not serve this extension as a file. Allowed: ${edgeFileExtensions.join(' ')}`);
  }
}

// 3. Internal links resolve to a built file or a redirect key of the same site.
let linkCount = 0;
for (const site of SITES) {
  if (!built[site]) continue;
  const keys = new Set((redirects[site] ?? []).map(entry => entry.from));
  for (const file of filesUnder(join(dist, site)).filter(f => f.endsWith('.html'))) {
    const html = readFileSync(file, 'utf8');
    const page = `/${relative(join(dist, site), file).split(sep).join('/')}`;
    for (const [, href] of html.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)) {
      if (href.startsWith('//') || href.startsWith('/_astro/')) continue;
      let path = href.replace(/[#?].*$/, '') || '/';
      while (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
      linkCount++;
      if (!built[site].has(path) && !keys.has(path)) problems.push(`${site}${page}: link ${href} goes to no built file and no redirect key`);
    }
  }
}

if (problems.length > 0) {
  console.error('Route registry validation failed:');
  for (const problem of problems) console.error(`  ${problem}`);
  throw new Error(`route validation failed: ${problems.length} problem(s)`);
}
const counts = SITES.map(site => `${site} ${built[site].size}`).join(', ');
console.log(`route validation passed: each build equals its route registry list (${counts} files); ${linkCount} internal links resolve; ${fileCount} built files use an edge file extension; ${seenTitles.size} page titles and ${seenDescriptions.size} descriptions are unique`);
