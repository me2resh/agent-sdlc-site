// Offline structural acceptance checks for the ORBIT-only mockup.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'parse5';
import { routes } from '../apps/site/src/lib/routes.ts';
import { orbitDocs } from '../apps/site/src/lib/orbit-docs.ts';
import { docsNav } from '../apps/site/src/lib/docs-nav.ts';
import { ORBIT_SPEC_SOURCE } from './orbit-spec-source.mjs';
const walk = node => [node, ...(node.childNodes ?? []).flatMap(walk)];
const attr = (node, name) => node.attrs?.find(a => a.name === name)?.value;
const text = node => node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(text).join('');
const pages = routes.orbit.filter(route => route.kind === 'page');
for (const route of pages) {
 const html = readFileSync(new URL(`../apps/site/dist/orbit${route.path === '/' ? '' : route.path}/index.html`, import.meta.url), 'utf8');
 const nodes = walk(parse(html));
 const nav = nodes.find(node => attr(node, 'class') === 'orbit-top');
 assert(nav, route.path);
 assert.deepEqual(nav.childNodes.filter(n => n.tagName).map(n => n.tagName === 'details' ? text(walk(n).find(c => c.tagName === 'summary')) : text(n)), ['Docs','GitHub','Agent SDLC family']);
 assert(!nodes.some(n => attr(n,'class') === 'fam'));
 for (const node of nodes.filter(n => attr(n, 'href')?.startsWith('/vs-'))) {
  assert(pages.some(page => page.path === attr(node, 'href')), `${route.path}: unregistered comparison link`);
 }
 assert(!nodes.some(n => attr(n,'class') === 'ftr__nav'));
 const legal = nodes.find(n => attr(n,'class') === 'ftr__legal');
 assert(legal, `${route.path}: missing footer credit`);
 assert.equal(text(legal), 'Created by Ahmed Mohamed · Built with ApexYard · Supported by ApexScript', route.path);
 assert.deepEqual(walk(legal).filter(n => n.tagName === 'a').map(n => [attr(n,'href'), text(n)]), [
  ['https://me2resh.com', 'Ahmed Mohamed'], ['https://apexyard.ai', 'ApexYard'], ['https://apexscript.com', 'ApexScript']
 ], `${route.path}: footer credit links`);
 if (route.path === '/') continue;
 const sidebar = nodes.find(n => attr(n,'id') === 'orbit-contents');
 assert.deepEqual(walk(sidebar).filter(n => n.tagName === 'h2').map(text), Object.keys(orbitDocs));
 const currentPath = route.path.startsWith('/examples/') ? '/examples' : route.path.startsWith('/schemas/') ? '/schemas' : route.path;
 assert(walk(sidebar).some(n => attr(n,'href') === currentPath && attr(n,'aria-current') === 'page' && attr(n,'data-current-section') === 'true'), route.path);
 assert.deepEqual(walk(sidebar).filter(n => n.tagName === 'a').map(n => [text(n), attr(n,'href')]), Object.values(orbitDocs).flat(), `${route.path}: collapsed sidebar items`);
 const button = nodes.find(n => attr(n,'aria-controls') === 'orbit-contents');
 assert.equal(button.tagName,'button');assert.equal(attr(button,'aria-expanded'),'false');
 for (const link of nodes.filter(n => n.tagName === 'a' && attr(n,'href')?.startsWith('#') && n.parentNode?.tagName === 'li')) assert(nodes.some(n => attr(n,'id') === attr(link,'href').slice(1)), `${route.path}: missing section anchor`);
}
// agentsdlc.ai and agdr.dev use the same header and sidebar with their own docs menu (#94).
for (const key of ['agentsdlc', 'agdr']) {
 const { home, groups } = docsNav[key];
 const sitePages = routes[key].filter(route => route.kind === 'page');
 for (const route of sitePages) {
  const nodes = walk(parse(readFileSync(new URL(`../apps/site/dist/${key}${route.path === '/' ? '' : route.path}/index.html`, import.meta.url), 'utf8')));
  const nav = nodes.find(node => attr(node, 'class') === 'orbit-top');
  assert(nav, `${key} ${route.path}: header menu`);
  assert.deepEqual(nav.childNodes.filter(n => n.tagName).map(n => n.tagName === 'details' ? text(walk(n).find(c => c.tagName === 'summary')) : text(n)), ['Docs','GitHub','Agent SDLC family'], `${key} ${route.path}`);
  assert.equal(attr(nav.childNodes.find(n => n.tagName === 'a'), 'href'), home, `${key} ${route.path}: Docs link`);
  assert(!nodes.some(n => attr(n,'class') === 'fam'), `${key} ${route.path}: top family strip`);
  const versionLine = nodes.some(n => attr(n,'class') === 'version' && /^AgDR \S+ · Published$/.test(text(n)));
  assert.equal(versionLine, key === 'agdr' && (route.path === '/' || route.path === '/specification'), `${key} ${route.path}: version line`);
  assert.equal(text(nodes.find(n => attr(n,'class') === 'brand-name')), { agentsdlc: 'Agent SDLC', agdr: 'AgDR' }[key], `${key} ${route.path}: brand text`);
  if (key === 'agdr' && route.path !== '/' && route.path !== '/specification') {
   for (const eyebrow of nodes.filter(n => attr(n,'class') === 'product-head__name')) assert(!/AgDR \d/.test(text(eyebrow)), `${key} ${route.path}: version in the eyebrow`);
  }
  if (route.path === '/') continue;
  const sidebar = nodes.find(n => attr(n,'id') === 'orbit-contents');
  assert(sidebar, `${key} ${route.path}: sidebar`);
  assert.deepEqual(walk(sidebar).filter(n => n.tagName === 'h2').map(text), Object.keys(groups), `${key} ${route.path}: sidebar groups`);
  assert.deepEqual(walk(sidebar).filter(n => n.tagName === 'a').map(n => [text(n), attr(n,'href')]), Object.values(groups).flat(), `${key} ${route.path}: sidebar items`);
  assert(walk(sidebar).some(n => attr(n,'href') === route.path && attr(n,'aria-current') === 'page'), `${key} ${route.path}: current page in the sidebar`);
 }
 console.log(`${key} docs validation passed: ${sitePages.length} pages, menu, no top strip, version line, sidebar groups and current page`);
}
// Preserve the owner-approved installation routes and the status prerequisite.
const quickStart = walk(parse(readFileSync(new URL('../apps/site/dist/orbit/quick-start/index.html', import.meta.url), 'utf8')));
assert.deepEqual(quickStart.filter(n => n.tagName === 'h3').map(text), ['CLI', 'ORBIT plugin', 'ApexYard /orbit'], 'quick start: three installation routes');
assert(quickStart.some(n => n.tagName === 'a' && attr(n, 'href') === 'https://apexyard.ai/skills' && text(n) === "ApexYard's /orbit skill"), 'quick start: ApexYard skill link');
assert(quickStart.some(n => n.tagName === 'p' && text(n) === 'The status command is newer than v0.1.0. To use it, install from the main branch instead:'), 'quick start: status main-branch prerequisite');
assert(quickStart.some(n => n.tagName === 'pre' && text(n) === 'npm install -g github:me2resh/orbit-spec'), 'quick start: status-capable install');
// Static guard for the shipped rail; the all-page browser probe proves live behavior.
const railHtml = readFileSync(new URL('../apps/site/dist/orbit/specification/index.html', import.meta.url), 'utf8');
const railScript = walk(parse(railHtml)).filter(n => n.tagName === 'script').map(text).find(s => s.includes('const headings =')) || '';
for (const pattern of [/new IntersectionObserver/, /addEventListener\('hashchange'/, /link.addEventListener\('click'/, /window\.location\.hash/, /link.getAttribute\('href'\) === hash/, /mark\(hashTarget\)/, /window\.scrollY \+ window\.innerHeight >= document\.documentElement\.scrollHeight/, /mark\(visible\.lastIndexOf\(true\)\)/]) assert.match(railScript, pattern, 'rail must handle hash targets and the last visible heading at page bottom');
assert(!walk(parse(railHtml)).some(n => n.tagName === 'li' && attr(n, 'class') === 'is-on'), 'rail must stay neutral without JS');
for (const [slug, source] of [['integrations','adapter-contract'],['revising-a-criterion','revising-a-criterion'],['cross-outcome-slices','cross-outcome-slices']]) {
 const html=readFileSync(new URL(`../apps/site/dist/orbit/${slug}/index.html`,import.meta.url),'utf8');
 assert(html.includes(`${ORBIT_SPEC_SOURCE.ref}/docs/${source}.md`));
 assert(html.includes('Source:'));
}
console.log(`ORBIT docs validation passed: ${pages.length} pages, menu, sidebar order/current pages, section anchors, full footer credits, source attribution, registered comparison links, no footer menus`);
// Execute the shipped disclosure script with a small DOM model, offline.
const { runInNewContext } = await import('node:vm');
const html = readFileSync(new URL('../apps/site/dist/orbit/specification/index.html',import.meta.url),'utf8');
const script = walk(parse(html)).find(n => n.tagName === 'script' && text(n).includes("const contents ="));
const handlers = {};
class Element {
 attrs = new Map(); hidden = false; focused = false;
 classList = {add() {}};
 setAttribute(k,v) {this.attrs.set(k,v);}
 getAttribute(k) {return this.attrs.get(k);}
 addEventListener(k,fn) {handlers[k]=fn;}
 focus() {this.focused=true;}
}
class KeyboardEvent {constructor(key) {this.key=key;}}
const contents = new Element(), button = new Element(), nav = new Element();
runInNewContext(text(script), {
 HTMLElement:Element, HTMLButtonElement:Element, KeyboardEvent,
 matchMedia:()=>({matches:true,addEventListener(){}}), window:{},
 document:{documentElement:{classList:{add(){}}},querySelector:s=>s.startsWith('aside')?contents:button,getElementById:()=>nav,querySelectorAll:()=>[]}
});
assert.equal(nav.hidden,true);
handlers.click();assert.equal(nav.hidden,false);assert.equal(button.getAttribute('aria-expanded'),'true');
handlers.keydown(new KeyboardEvent('Escape'));assert.equal(nav.hidden,true);assert(button.focused);
handlers.click();handlers.click();assert.equal(nav.hidden,true);
console.log('ORBIT Contents script passed: click open/close, ARIA state, Escape and focus return. Enter/Space use native button activation.');
