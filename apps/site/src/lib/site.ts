export const sites = {
  agentsdlc: { name: 'Agent SDLC', kicker: 'Open standards for agentic software engineering', canonicalUrl: 'https://agentsdlc.ai', description: 'Portable planning, execution context and decision provenance for agentic software engineering.', sourceRepo: 'https://github.com/me2resh/agent-sdlc-site' },
  orbit: { name: 'ORBIT', kicker: 'Planning and Reconciliation Specification', canonicalUrl: 'https://orbitspec.dev', description: 'A portable specification for expressing durable software intent and reconciling it against the current project state before work is created.', sourceRepo: 'https://github.com/me2resh/orbit-spec' },
  agdr: { name: 'AgDR', kicker: 'Agent Decision Record', canonicalUrl: 'https://agdr.dev', description: 'A durable record of a consequential technical decision made by an AI agent.', sourceRepo: 'https://github.com/me2resh/agent-decision-record' }
} as const;
export type SiteKey = keyof typeof sites;

/**
 * The one publisher of the three sites: ApexScript Ltd (#96). A standard is
 * not an Organization. Every `publisher` value on every page is this `@id`.
 */
export const publisherId = 'https://apexscript.com/#organization';
export const publisherNode = { '@type': 'Organization', '@id': publisherId, name: 'ApexScript Ltd', url: 'https://apexscript.com/' } as const;
export function currentSite(key?: string): SiteKey { return key === 'orbit' || key === 'agdr' ? key : 'agentsdlc'; }

/**
 * Twitter/X site handle, including the @. A site with no account is absent,
 * and the layout then omits twitter:site.
 * None of the three sites has a public account.
 */
export const twitterSite: Partial<Record<SiteKey, `@${string}`>> = {};

const titleSeparator = ' — ';

/** The document title for one page. `label` is the route's `title`, if it has one. */
export function documentTitle(key: SiteKey, label?: string): string {
  const site = sites[key];
  return label ? `${label}${titleSeparator}${site.name}` : `${site.name}${titleSeparator}${site.kicker}`;
}
