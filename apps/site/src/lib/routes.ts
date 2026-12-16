// Route registry: the one list of the pages and files that each site builds
// (agent-sdlc-site#31, design #18 section 7.2, PR 1).
//
// Rules:
//   - A site build contains a page or file only when this registry assigns
//     it to that site. scripts/validate-routes.mjs compares each build with
//     this list, in the two directions.
//   - seo.ts reads this list for sitemap.xml, the canonical owner of a
//     page, and the title and description of each page. There is no second
//     route list.
//   - Paths use the one URL form: no trailing slash, except the root "/".
//   - The primary nav and the footer of each site read this list through
//     menuLinks() (agent-sdlc-site#16, design #18 section 7.3). A menu entry
//     is a `menus` value on the route it links to. There is no second link
//     list.
//
// How a route gets built:
//   - `source` names the file that renders the route (see Route.source).
//   - A source under `routes/` is not a file-system route. The site-routes
//     integration in astro.config.mjs injects it only for the sites that
//     list it here.
//   - A dynamic source under `pages/` (for example `pages/[slug].astro`)
//     reads this list in getStaticPaths().
//   - A static source under `pages/` is built for every site, so every site
//     must list it.
//
// This module has no runtime import, so the Node validators can import it.
import { publishedSchemas } from './published-schemas.mjs';
// Home descriptions repeat the site descriptions in src/lib/site.ts. The
// route validator checks that the two copies stay the same.
import type { SiteKey } from './site';

/** The section of a page. The 9 standard sections come from design #18 section 1.1. */
export type Section =
  | 'overview'
  | 'quick-start'
  | 'specification'
  | 'schema'
  | 'examples'
  | 'conformance'
  | 'implementations'
  | 'changelog'
  | 'governance'
  /** Files for browsers, crawlers, and the deploy, not content. */
  | 'site';

export interface Route {
  /** The URL path, in the one URL form. */
  readonly path: string;
  /** `page` is an HTML page (`<path>/index.html`). `file` is any other file. */
  readonly kind: 'page' | 'file';
  readonly section: Section;
  /**
   * The file that renders the route: a path under apps/site/src/ (`pages/...`
   * or `routes/...`), a static file under apps/site/public/ (`public/...`),
   * or the repository file that a generated file comes from (`config/...`).
   */
  readonly source: string;
  /**
   * Another site owns the content of this page. The canonical URL points to
   * that site, and this site's sitemap does not list the page.
   */
  readonly canonicalOwner?: SiteKey;
  /** false: the page is not in sitemap.xml. Default true for a page. */
  readonly sitemap?: boolean;
  /** The menu entries that link to this route. */
  readonly menus?: readonly MenuEntry[];
  /**
   * The document title before " — {site name}". Omit it on the home page.
   * The home page uses "{site name} — {kicker}".
   */
  readonly title?: string;
  /** The meta description. Required for a page. Unique across the three sites. */
  readonly description?: string;
}

/** One link to a route in the primary nav or the footer of a site. */
export interface MenuEntry {
  readonly menu: 'nav' | 'footer';
  readonly label: string;
  /** The position in the menu. The lowest number comes first. */
  readonly order: number;
  /** The site that shows the link. Default: the site that builds the route. */
  readonly site?: SiteKey;
}

/** A menu link that a layout renders. */
export interface MenuLink {
  readonly label: string;
  readonly order: number;
  readonly path: string;
  /** The site that builds the linked route. */
  readonly owner: SiteKey;
}

const page = (path: string, section: Section, source: string, description: string, extra: Partial<Route> = {}): Route => ({ path, kind: 'page', section, source, description, ...extra });
const titled = (path: string, section: Section, source: string, title: string, description: string, extra: Partial<Route> = {}): Route => page(path, section, source, description, { title, ...extra });
const file = (path: string, source: string, section: Section = 'site'): Route => ({ path, kind: 'file', section, source });
const nav = (label: string, order: number, site?: SiteKey): MenuEntry => ({ menu: 'nav', label, order, ...(site ? { site } : {}) });
const footer = (label: string, order: number, site?: SiteKey): MenuEntry => ({ menu: 'footer', label, order, ...(site ? { site } : {}) });
const menus = (...entries: MenuEntry[]): Partial<Route> => ({ menus: entries });

// Footer position 2 is the site's Source link. It goes to a GitHub
// repository, not to a route, so StandardLayout.astro adds it.

/** Files that every site builds. */
const siteFiles: readonly Route[] = [
  file('/404.html', 'public/404.html'),
  file('/.well-known/security.txt', 'public/.well-known/security.txt'),
  file('/fonts/archivo-latin.woff2', 'public/fonts/archivo-latin.woff2'),
  file('/fonts/ibm-plex-mono-latin-500-normal.woff2', 'public/fonts/ibm-plex-mono-latin-500-normal.woff2'),
  file('/fonts/OFL-Archivo.txt', 'public/fonts/OFL-Archivo.txt'),
  file('/fonts/OFL-IBM-Plex.txt', 'public/fonts/OFL-IBM-Plex.txt'),

  file('/apple-touch-icon.png', 'pages/apple-touch-icon.png.ts'),
  file('/favicon.ico', 'pages/favicon.ico.ts'),
  file('/favicon.svg', 'pages/favicon.svg.ts'),
  file('/llms-full.txt', 'pages/llms-full.txt.ts'),
  file('/llms.txt', 'pages/llms.txt.ts'),
  file('/og-image.png', 'pages/og-image.png.ts'),
  file('/robots.txt', 'pages/robots.txt.ts'),
  file('/sitemap.xml', 'pages/sitemap.xml.ts'),
  // The redirect map for the edge (design #18 section 4.3). The site-routes
  // integration writes it from config/redirects.ts after the build.
  file('/_redirects.json', 'config/redirects.ts')
];

// The short interoperability page on ORBIT and AgDR. agentsdlc.ai owns the
// profile (#25, PR #28) and the short page links to it. The short page has
// its own content, so it is self-canonical and in its site's sitemap (#96).
const interoperabilityShort = (description: string): Route => titled('/interoperability', 'overview', 'pages/interoperability.astro', 'Interoperability', description);

const orbitExamples: readonly [string, readonly string[]][] = [
  ['plan', ['minimal', 'customer-sso']],
  ['project-snapshot', ['minimal', 'customer-platform']],
  ['reconciliation', ['minimal', 'partial-verification']],
  ['execution-slice', ['minimal', 'customer-sso']]
];

const orbitSchemaRecords = ['plan', 'project-snapshot', 'reconciliation', 'execution-slice'] as const;

const orbitSchemaPages: Record<(typeof orbitSchemaRecords)[number], readonly [string, string]> = {
  plan: ['Plan resource', 'The Plan resource records durable intent, outcomes, and acceptance criteria.'],
  'project-snapshot': ['Project Snapshot resource', 'The Project Snapshot resource records project and repository state at one time.'],
  reconciliation: ['Reconciliation resource', 'The Reconciliation resource assesses a Plan revision against a Project Snapshot.'],
  'execution-slice': ['Execution Slice resource', 'The Execution Slice resource describes one bounded change and its provenance.']
};

const orbitExamplePages: Record<string, readonly [string, string]> = {
  'plan/minimal': ['Plan: Minimal Plan', 'A minimal Plan record that validates against the ORBIT Plan schema.'],
  'plan/customer-sso': ['Plan: Complete Plan', 'A complete Plan record with outcomes and acceptance criteria for one ORBIT Plan.'],
  'project-snapshot/minimal': ['Project Snapshot: Minimal Project Snapshot', 'A minimal Project Snapshot with only the required fields and an empty repository list.'],
  'project-snapshot/customer-platform': ['Project Snapshot: Complete Project Snapshot', 'A complete Project Snapshot that records one repository at a point in time.'],
  'reconciliation/minimal': ['Reconciliation: Minimal Reconciliation', 'A minimal Reconciliation that assesses one Plan against one Project Snapshot.'],
  'reconciliation/partial-verification': ['Reconciliation: Complete Reconciliation', 'A complete Reconciliation with criterion assessments and the evidence behind them.'],
  'execution-slice/minimal': ['Execution Slice: Minimal Execution Slice', 'A minimal Execution Slice that names one bounded ORBIT change.'],
  'execution-slice/customer-sso': ['Execution Slice: Complete Execution Slice', 'A complete Execution Slice with scope, exclusions, and repository provenance.']
};

/** Pages and files of each site. The sitemap uses this order. */
export const routes: Record<SiteKey, readonly Route[]> = {
  agentsdlc: [
    titled('/vs-traditional-sdlc', 'overview', 'routes/vs-traditional-sdlc.astro', 'Agent SDLC compared with the traditional lifecycle and vibe coding', 'Compare durable intent and decision records with traditional lifecycle stages and unstructured vibe coding. See how to use the practices together.', menus(nav('How it compares', 5))),
    page('/', 'overview', 'pages/index.astro', 'Portable planning, execution context and decision provenance for agentic software engineering.', menus(footer('About Agent SDLC', 1), footer('About Agent SDLC', 1, 'orbit'), footer('About Agent SDLC', 1, 'agdr'))),
    titled('/standards', 'overview', 'routes/standards.astro', 'Standards', 'ORBIT and AgDR are the open specifications in the Agent SDLC family.', menus(footer('Standards', 3))),
    titled('/interoperability', 'overview', 'pages/interoperability.astro', 'Interoperability', 'An optional profile for references between ORBIT and AgDR artefacts.', menus(nav('Interoperability', 3))),
    titled('/governance', 'governance', 'pages/[slug].astro', 'Governance', 'How Agent SDLC specifications are proposed, reviewed, and published.', menus(nav('About', 4))),
    titled('/implementations', 'implementations', 'pages/[slug].astro', 'Implementations', 'What is known about software that implements the Agent SDLC specifications.', menus(footer('Implementations', 4))),
    titled('/contribute', 'governance', 'pages/[slug].astro', 'Contribute', 'How to propose a change to an Agent SDLC specification, schema, or example.', menus(footer('Contribute', 5))),
    ...siteFiles
  ],
  orbit: [
    titled('/vs-spec-driven-development', 'overview', 'routes/vs-spec-driven-development.astro', 'ORBIT and spec-driven development (SDD)', 'Compare how spec-driven development specifies intended behaviour with how ORBIT reconciles evidence and derives the next bounded change. Use them together.'),
    titled('/vs-ticket-boards', 'overview', 'routes/vs-ticket-boards.astro', 'ORBIT and ticket boards or roadmaps', 'Compare durable outcomes and evidence-based reconciliation in ORBIT with how ticket boards track tasks and how roadmaps set direction.'),
    titled('/integrations', 'specification', 'routes/orbit-doc.astro', 'Adapter contract', 'An adapter connects a coding harness to the ORBIT CLI. The adapter must expose the required operations.'),
    titled('/revising-a-criterion', 'specification', 'routes/orbit-doc.astro', 'Revising a criterion', 'When a change to an acceptance criterion needs a new Plan revision, and how to keep that history clear.'),
    titled('/cross-outcome-slices', 'specification', 'routes/orbit-doc.astro', 'Cross-outcome slices', 'How one ORBIT 0.2 Execution Slice can contribute to acceptance criteria from more than one outcome.'),
    page('/', 'overview', 'pages/index.astro', 'ORBIT is a set of record formats for the plan of a software project. A Reconciliation compares the Plan with the current code. An Execution Slice states only the next change.', menus(nav('ORBIT', 1, 'agentsdlc'), footer('ORBIT', 6, 'agentsdlc'), footer('ORBIT', 6, 'agdr'))),
    titled('/concepts', 'overview', 'routes/concepts.astro', 'Concepts', 'ORBIT separates durable intent, observed project state, reconciliation, and the next bounded change.', menus(nav('Concepts', 1))),
    titled('/quick-start', 'quick-start', 'routes/quick-start.astro', 'Quick Start', 'Write one ORBIT Plan. Observe the project. Reconcile the Plan. Produce one slice.'),
    titled('/specification', 'specification', 'routes/specification.astro', 'Specification', 'The ORBIT draft defines the Plan, Project Snapshot, Reconciliation, and Execution Slice.', menus(nav('Specification', 2))),
    titled('/schemas', 'schema', 'pages/[slug].astro', 'Resources & schemas', 'Four ORBIT resources, each with a JSON Schema and a stable URL.', menus(nav('Schemas', 3))),
    ...orbitSchemaRecords.map(record => titled(`/schemas/${record}`, 'schema', 'pages/schemas/[resource].astro', orbitSchemaPages[record][0], orbitSchemaPages[record][1])),
    titled('/adopter-guide', 'quick-start', 'routes/adopter-guide.astro', 'Adopter guide', 'How to take one outcome through an ORBIT plan, snapshot, reconciliation, and slice.', menus(nav('Adopter guide', 6))),
    titled('/reconciliation', 'overview', 'pages/[slug].astro', 'Reconciliation', 'How a reconciler compares a Plan with current project facts and records the evidence.', menus(nav('Reconciliation', 4))),
    titled('/execution-slices', 'overview', 'pages/[slug].astro', 'Execution slices', 'How an execution slice states one justified change, its scope, and its provenance.', menus(nav('Execution slices', 5))),
    titled('/examples', 'examples', 'pages/[slug].astro', 'Examples', 'ORBIT examples as readable pages and as JSON that validates against the schemas.'),
    ...orbitExamples.flatMap(([record, slugs]) => slugs.map(slug => {
      const seo = orbitExamplePages[`${record}/${slug}`];
      if (!seo) throw new Error(`Missing SEO for /examples/${record}/${slug}`);
      return titled(`/examples/${record}/${slug}`, 'examples', 'pages/examples/[resource]/[example].astro', seo[0], seo[1]);
    })),
    titled('/conformance', 'conformance', 'pages/[slug].astro', 'Conformance', 'The evidence an ORBIT producer, observer, reconciler, or executor shows.', menus(nav('Conformance', 7))),
    titled('/changelog', 'changelog', 'pages/[slug].astro', 'Changelog', 'Published changes to the ORBIT specification.', menus(nav('Changelog', 8))),
    titled('/contribute', 'governance', 'pages/[slug].astro', 'Contribute', 'How to propose a change to the ORBIT specification, its schemas, or its examples.', menus(nav('Contribute', 9), footer('Contribute', 5))),
    interoperabilityShort('The Agent SDLC interoperability profile is published on agentsdlc.ai. ORBIT stays independent.'),
    ...orbitExamples.flatMap(([record, slugs]) => slugs.map(slug => file(`/examples/${record}/${slug}.json`, 'pages/examples/[resource]/[example].json.ts', 'examples'))),
    // Legacy schema file names. Design #18 PR 7 moves them to the $id URLs.
    ...orbitSchemaRecords.flatMap(record => [
      file(`/schema/${record === 'plan' ? 'orbit-plan' : record}.json`, 'pages/schema/[name].json.ts', 'schema'),
      file(`/schema/${record}.schema.json`, 'pages/schema/[name].json.ts', 'schema')
    ]),
    // The $id path of each vendored schema. The build copies the file bytes.
    ...publishedSchemas.filter(schema => schema.site === 'orbit').map(schema => file(schema.path, `data/${schema.dataFile}`, 'schema')),
    ...siteFiles
  ],
  agdr: [
    titled('/vs-commit-messages', 'overview', 'routes/vs-commit-messages.astro', 'Decision records compared with commit messages, PR descriptions and agent logs', 'Compare what decision records, commit messages, PR descriptions and agent logs capture, where each fits, and how to use them together.'),
    page('/', 'overview', 'pages/index.astro', 'A durable record of a consequential technical decision made by an AI agent.', menus(nav('AgDR', 2, 'agentsdlc'), footer('AgDR', 7, 'agentsdlc'), footer('AgDR', 7, 'orbit'))),
    titled('/concepts', 'overview', 'routes/concepts.astro', 'Concepts', 'An AgDR stores one consequential decision and the rationale that remains after the session.'),
    titled('/quick-start', 'quick-start', 'routes/quick-start.astro', 'Quick Start', 'Copy the AgDR template. Record one decision. Check the record against the published schema.', menus(nav('Quick Start', 1))),
    titled('/specification', 'specification', 'routes/specification.astro', 'Specification', 'The AgDR specification defines the file, the frontmatter, the status values, and the decision body.', menus(nav('Specification', 2))),
    titled('/schema', 'schema', 'pages/[slug].astro', 'Schema', 'The JSON Schema that checks Agent Decision Record frontmatter.', menus(nav('Schema', 3))),
    titled('/examples', 'examples', 'pages/[slug].astro', 'Examples', 'Example Agent Decision Records for authentication, storage, migration, and release choices.', menus(nav('Examples', 4))),
    titled('/integrations', 'implementations', 'pages/[slug].astro', 'Integrations', 'Set up AgDR in your coding agent from a tagged source. Then validate the records in CI.', menus(nav('Integrations', 5))),
    titled('/conformance', 'conformance', 'pages/[slug].astro', 'Conformance', 'What an AgDR producer, validator, and consumer each does.', menus(nav('Conformance', 6))),
    titled('/vs-adr', 'overview', 'routes/vs-adr.astro', 'AgDR and Architecture Decision Records (ADRs)', 'Compare AgDR and ADRs: shared decision rationale, agent-specific metadata, required structure and where each fits. Use them together.', menus(nav('How it compares', 8))),
    titled('/related-standards', 'overview', 'pages/[slug].astro', 'Related standards', 'AgDR records one agent decision. You can use another standard together with AgDR to describe the deliberation.', menus(nav('Related standards', 7))),
    titled('/changelog', 'changelog', 'pages/[slug].astro', 'Changelog', 'Published releases of the Agent Decision Record specification.'),
    interoperabilityShort('The Agent SDLC interoperability profile is published on agentsdlc.ai. AgDR stays independent.'),
    file('/agdr-spec.md', 'routes/agdr-spec.md.ts', 'specification'),
    file('/changelog.md', 'routes/changelog.md.ts', 'changelog'),
    file('/schema/agdr-json.schema.json', 'routes/schema/agdr-json.schema.json.ts', 'schema'),
    // Published paths for the vendored AgDR schemas. The source repository
    // points $id here in its own ticket. The build copies the file bytes.
    ...publishedSchemas.filter(schema => schema.site === 'agdr').map(schema => file(schema.path, `data/${schema.dataFile}`, 'schema')),
    ...siteFiles
  ]
};

/** The routes of one site. */
export function siteRoutes(site: SiteKey): readonly Route[] {
  return routes[site];
}

/** The routes of one site that one source file renders. */
export function routesFrom(site: SiteKey, source: string): readonly Route[] {
  return routes[site].filter(route => route.source === source);
}

/** True when the site builds the path. */
export function hasRoute(site: SiteKey, path: string): boolean {
  return routes[site].some(route => route.path === path);
}

/**
 * The links of one menu of a site, in menu order. A link can go to a route
 * of another site (for example the ORBIT home page in the agentsdlc.ai nav).
 */
export function menuLinks(site: SiteKey, menu: MenuEntry['menu']): readonly MenuLink[] {
  const links: MenuLink[] = [];
  for (const owner of Object.keys(routes) as SiteKey[]) {
    for (const route of routes[owner]) {
      for (const entry of route.menus ?? []) {
        if (entry.menu === menu && (entry.site ?? owner) === site) links.push({ label: entry.label, order: entry.order, path: route.path, owner });
      }
    }
  }
  return links.sort((a, b) => a.order - b.order);
}
