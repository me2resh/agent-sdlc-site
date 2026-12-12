// The docs menu of each site (#94): the "Docs" link target in the header and
// the grouped sidebar (OrbitContents.astro). All three sites use the ORBIT
// pattern from #85. Each sidebar link is [label, href]. An href that starts
// with "https://" goes to another site of the family.
import { orbitDocs } from './orbit-docs.ts';
import type { SiteKey } from './site';

export type DocsGroups = Readonly<Record<string, readonly (readonly [string, string])[]>>;

export interface DocsNav {
  /** The page that the header "Docs" link opens. */
  readonly home: string;
  readonly groups: DocsGroups;
}

export const docsNav: Record<SiteKey, DocsNav> = {
  agentsdlc: {
    home: '/standards',
    groups: {
      'The standards': [['Choose a standard', '/standards'], ['ORBIT', 'https://orbitspec.dev'], ['AgDR', 'https://agdr.dev']],
      'Reference': [['Interoperability', '/interoperability'], ['Implementations', '/implementations']],
      'Compare': [['Other ways to build software', '/vs-traditional-sdlc']],
      'Project': [['Governance', '/governance'], ['Contribute', '/contribute']]
    }
  },
  orbit: { home: '/concepts', groups: orbitDocs },
  agdr: {
    home: '/concepts',
    groups: {
      'Get started': [['Concepts', '/concepts'], ['Quick start', '/quick-start']],
      'Guides': [['Examples', '/examples'], ['Integrations', '/integrations']],
      'Reference': [['Specification', '/specification'], ['Schema', '/schema'], ['Conformance', '/conformance']],
      'Compare': [['Architecture Decision Records', '/vs-adr'], ['Commit messages and agent logs', '/vs-commit-messages']],
      'Project': [['Changelog', '/changelog'], ['Related standards', '/related-standards'], ['Interoperability', '/interoperability']]
    }
  }
};
