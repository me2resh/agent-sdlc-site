// Plain page intros (agent-sdlc-site#90, clarity pass).
//
// Each page of the three sites opens with a plain heading that says what
// the page is for and an everyday opening paragraph. The ORBIT pages share
// one running example ("add a login form"). The AgDR pages share one AgDR
// example about the same login form. The page frames (PageContent and
// OrbitPageContent) put the intro at the top of the page body. The home
// pages render it below the hero.
//
// Every fact here comes from the orbit-spec and agent-decision-record
// repositories. Spelling: ORBIT and Agent SDLC copy is British; AgDR copy is
// American.
import { agdrCurrentVersion } from './agdr-changelog';
import type { SiteKey } from './site';

export interface PageIntro {
  /** A plain heading that says what the page is for. */
  readonly heading: string;
  /** The everyday opening paragraph. Inline HTML is allowed. */
  readonly opening: string;
  /**
   * true: the hero keeps its own h1, because the h1 comes from a synced
   * spec copy that must not change. The plain heading is not shown.
   */
  readonly keepHeroHeading?: boolean;
}

/** The ORBIT running example. The same story is on every ORBIT page. */
export const orbitLoginExample =
  '<div class="callout"><b>Example: add a login form</b><ol>' +
  '<li><strong>Plan.</strong> The intent is that users can sign in. Acceptance criterion <code>ac-1</code> says: "A user can sign in through a login form."</li>' +
  '<li><strong>Project Snapshot.</strong> The snapshot records the branch and the commit of the app repository at one time.</li>' +
  '<li><strong>Reconciliation.</strong> A Reconciliation compares the Plan with the current code. The repository has no login form. The Reconciliation gives <code>ac-1</code> the status <code>not-verified</code> and records that evidence.</li>' +
  '<li><strong>Execution Slice.</strong> A slice is one small change that a person can review alone. The slice <code>slice-login-form</code> adds the login form only. It excludes password reset. It records the Plan revision, the Reconciliation and the commit that it comes from.</li>' +
  '</ol><p>Your own tools then do the work. A new snapshot and a new Reconciliation show the next status of <code>ac-1</code>.</p></div>';

/** The AgDR example. It continues the same login form story. */
export const agdrLoginExample =
  '<div class="callout"><b>Example: one login method for the login form</b><ol>' +
  '<li><strong>The choice.</strong> An agent adds a login form. The agent must choose how users sign in.</li>' +
  '<li><strong>The options.</strong> The agent compares two real options: email and password, or a single sign-on provider.</li>' +
  '<li><strong>The Y-statement.</strong> "In the context of the login form of a web app, facing the need for users to sign in before the first release, I decided to use email and password to achieve sign-in without an outside identity provider, accepting that users cannot use single sign-on."</li>' +
  '<li><strong>The record.</strong> The agent writes <code>docs/agdr/AgDR-0001-one-login-method.md</code>. The frontmatter names the agent, the model, the trigger and the status <code>executed</code>.</li>' +
  '</ol></div>';

/** The two standards in one story, for the Agent SDLC pages that show both. */
export const agentSdlcLoginExample =
  '<div class="callout"><b>Example: add a login form</b><ol>' +
  '<li><strong>ORBIT.</strong> An Execution Slice is one small change. The slice <code>slice-login-form</code> adds the login form.</li>' +
  '<li><strong>AgDR.</strong> The record <code>AgDR-0001</code> states why the agent chose email and password as the one login method.</li>' +
  '<li><strong>Link.</strong> The AgDR can reference the slice with the <code>implements</code> relationship.</li>' +
  '</ol></div>';

const recordTerms: Record<string, string> = {
  plan: 'A Plan states what the software must do. It contains the durable intent, the outcomes and the acceptance criteria. Durable intent is the goal that stays the same while the code changes.',
  'project-snapshot': 'A Project Snapshot records the state of the code at one time. For each repository, it records the branch and the commit.',
  reconciliation: 'A Reconciliation compares one Plan revision with one Project Snapshot. For each acceptance criterion, it records a status and the evidence.',
  'execution-slice': 'An Execution Slice, or slice, is one small change that a person can review alone. A Reconciliation compares a Plan with the current code. The slice records the Plan revision, the Reconciliation and the commits that it comes from. This record of where the slice comes from is its provenance.'
};
const recordNames: Record<string, string> = {
  plan: 'a Plan',
  'project-snapshot': 'a Project Snapshot',
  reconciliation: 'a Reconciliation',
  'execution-slice': 'an Execution Slice'
};

const orbit: Record<string, PageIntro> = {
  '/': {
    heading: 'What ORBIT is for',
    opening: 'ORBIT is a set of record formats for the plan of a software project. A Plan states what the software must do. Durable intent is the goal that stays the same while the code changes. A Reconciliation compares the Plan with the current code. Then an Execution Slice, or slice, states only the next change.'
  },
  '/concepts': {
    heading: 'Learn the four ORBIT records',
    opening: 'ORBIT uses four records. A Plan states the goal. A Project Snapshot records the code at one time. A Reconciliation compares the two. An Execution Slice, or slice, is the next small change.'
  },
  '/quick-start': {
    heading: 'Make your first ORBIT records',
    opening: 'This page shows how to install the ORBIT command-line tool. Then you write one Plan and make one Execution Slice. A slice is one small change that a person can review alone.'
  },
  '/specification': {
    heading: 'Read the rules for ORBIT records',
    opening: 'An ORBIT Plan states what the software must do and how you can see that it is complete. Before work starts, compare the Plan with the current code. Durable intent is the goal that stays the same while the code changes. Provenance is the record of where a change or a decision comes from. Normative text states rules that you must follow. The words MUST, SHOULD and MAY show how strict each rule is.'
  },
  '/schemas': {
    heading: 'Check your records with the ORBIT schemas',
    opening: 'A schema is a file that a tool uses to check the structure of a record. ORBIT has one JSON Schema for each of its four records. Each schema has a canonical URL, which is its one official address. A Reconciliation compares a Plan with the current code. An Execution Slice, or slice, is one small change that a person can review alone. Provenance is the record of where a change or a decision comes from.'
  },
  '/adopter-guide': {
    heading: 'Use ORBIT for one outcome first',
    opening: 'This guide shows one full ORBIT loop for one outcome. An outcome is a result that the software must give. Durable intent is the goal that stays the same while the code changes. You keep your current agent, tracker, repository and CI. Normative text states rules that you must follow.'
  },
  '/reconciliation': {
    heading: 'Compare the plan with the code',
    opening: 'A reconciliation compares the requirements of the plan with the current repository. For each acceptance criterion, it records a status and the evidence. Then it states the next step.'
  },
  '/execution-slices': {
    heading: 'Plan the next change, and only that change',
    opening: 'An execution slice is one small change that a person can review alone. For example: "add the login form". The slice states what the change includes and what it excludes. It also records the plan and the commit that it comes from. This record of where the slice comes from is its provenance. Your tools (issue tracker, branches, CI) use the slice to create the work.'
  },
  '/examples': {
    heading: 'See complete ORBIT records',
    opening: 'Each example shows one ORBIT record as a page and as JSON. Each example is valid against its canonical schema. Canonical means the one official version.'
  },
  '/conformance': {
    heading: 'The tasks that a tool must do to support ORBIT',
    opening: 'A tool does not have to do all tasks. It can do one or more of four tasks. The tasks are: write records, read a repository, compare the plan with the code, and do the work of a slice. A slice is one small change. Thus, ORBIT conformance is capability-based: a tool claims only the tasks that it does. Provenance is the record of where a change or a decision comes from.'
  },
  '/changelog': {
    heading: 'See what changed in each ORBIT version',
    opening: 'This page lists the changes in each version of the ORBIT specification. Version 0.2 is a draft. Every record that is valid under 0.1 stays valid. Provenance is the record of where a change or a decision comes from.'
  },
  '/contribute': {
    heading: 'Propose a change to ORBIT',
    opening: 'You can propose a change to the specification, the schemas or the examples. Open an issue in the source repository. Give the evidence for the change.'
  },
  '/interoperability': {
    heading: 'Find the profile that links ORBIT and AgDR',
    opening: 'An ORBIT record can reference an AgDR, which is a record of one agent decision. The rules for these references are on the Agent SDLC site. ORBIT does not need AgDR.'
  },
  '/integrations': {
    keepHeroHeading: true,
    heading: 'Connect a coding tool to ORBIT',
    opening: 'An adapter connects a coding harness to the ORBIT command-line tool. A coding harness is the tool that runs a coding agent. This page lists the operations that each adapter must expose. Provenance is the record of where a change or a decision comes from.'
  },
  '/revising-a-criterion': {
    keepHeroHeading: true,
    heading: 'Change an acceptance criterion safely',
    opening: 'An acceptance criterion is a check that shows when an outcome is complete. This page tells you when a change to a criterion needs a new Plan revision. A Reconciliation compares a Plan with the current code. For example, a Reconciliation references revision 1 of the login Plan. To change what <code>ac-1</code> means, create revision 2.'
  },
  '/cross-outcome-slices': {
    keepHeroHeading: true,
    heading: 'Use one slice for several outcomes',
    opening: 'An Execution Slice, or slice, is one small change that a person can review alone. By default, all criteria of a slice belong to one outcome. ORBIT 0.2 lets one slice contribute to criteria from more than one outcome. The slice lists those outcomes in the <code>outcomeIds</code> field.'
  },
  '/vs-spec-driven-development': {
    heading: 'Compare ORBIT with spec-driven development',
    opening: 'Spec-driven development (SDD) describes the intended behaviour of software. ORBIT records durable intent, which is the goal that stays the same while the code changes. A Reconciliation compares a Plan with the current code. An Execution Slice, or slice, is one small change that a person can review alone. Provenance is the record of where a change or a decision comes from.'
  },
  '/vs-ticket-boards': {
    heading: 'Compare ORBIT with ticket boards and roadmaps',
    opening: 'A ticket board organises tasks. A roadmap shows direction. An ORBIT Plan is not a list of tasks. Durable intent is the goal that stays the same while the code changes. A Reconciliation compares a Plan with the current code. An Execution Slice, or slice, is one small change that a person can review alone. Provenance is the record of where a change or a decision comes from.'
  }
};
for (const [key, term] of Object.entries(recordTerms)) {
  orbit[`/schemas/${key}`] = { heading: `Check ${recordNames[key]} record`, opening: `${term} Canonical means the one official version.` };
}

const agentsdlc: Record<string, PageIntro> = {
  '/': {
    heading: 'What Agent SDLC is for',
    opening: 'Agent SDLC is a group of two open standards for software that AI agents help to build. ORBIT plans the work. Durable intent is the goal that stays the same while the code changes. A Reconciliation compares a Plan with the current code. An Execution Slice, or slice, is one small change that a person can review alone. AgDR records why an agent made a decision. Provenance is the record of where a change or a decision comes from.'
  },
  '/standards': {
    heading: 'Choose the standard that you need',
    opening: 'Agent SDLC has two standards. Use ORBIT to plan work. A Reconciliation compares a Plan with the current code. An Execution Slice, or slice, is one small change that a person can review alone. Use AgDR to record why an agent made a decision. Provenance is the record of where a change or a decision comes from. You can use one standard without the other.'
  },
  '/interoperability': {
    heading: 'Link ORBIT records and AgDR records',
    opening: 'This profile is a set of optional rules. The rules let an ORBIT record and an AgDR reference each other. A Reconciliation compares a Plan with the current code. A slice is one small change. For example, an AgDR can name the slice that it explains. Normative text states rules that you must follow.'
  },
  '/governance': {
    heading: 'How the specifications change',
    opening: 'Each change to a specification starts as a public proposal. Each release has a version number. Normative text is the part of a specification that states rules.'
  },
  '/implementations': {
    heading: 'See the tools that use the specifications',
    opening: 'An implementation is software that follows a specification. This page lists the known implementations. It states only what is known about each one.'
  },
  '/contribute': {
    heading: 'Help improve the specifications',
    opening: 'You can propose a change to a specification, a schema or an example. Open the issue in the repository of that standard. Give the evidence for the change.'
  },
  '/vs-traditional-sdlc': {
    heading: 'Compare Agent SDLC with other ways to build software',
    opening: 'The traditional lifecycle organises development work in stages. Vibe coding is work from prompts, with no fixed structure. Agent SDLC adds records that stay after an agent session ends. Durable intent is the goal that stays the same while the code changes. A Reconciliation compares a Plan with the current code. An Execution Slice, or slice, is one small change that a person can review alone.'
  }
};

const agdr: Record<string, PageIntro> = {
  '/': {
    heading: 'What AgDR is for',
    opening: 'An AgDR (Agent Decision Record) is a short file about one technical decision of an AI agent. It records what the agent decided and why. The file stays with the code after the session ends.'
  },
  '/concepts': {
    heading: 'Learn what an AgDR records',
    opening: 'An AgDR records one consequential decision. A consequential decision is a choice with lasting effects, such as a library or an architecture. The record also shows its provenance: which agent and model made the decision, and when.'
  },
  '/quick-start': {
    heading: 'Write your first AgDR',
    opening: 'This page shows how to write one AgDR in your project. You copy the template. You write one decision. Then you check the file with the validator.'
  },
  '/specification': {
    heading: 'Read the rules for an AgDR file',
    opening: 'The specification states the rules for an AgDR file. Normative text states rules that you must follow. The words MUST, SHOULD and MAY show how strict each rule is.'
  },
  '/schema': {
    heading: 'Check an AgDR with the schema',
    opening: 'A schema is a file that a tool uses to check the structure of a record. The AgDR schema checks the frontmatter, which is the block of fields at the top of the file.'
  },
  '/examples': {
    heading: 'See complete AgDRs',
    opening: 'Each example is a complete AgDR from the source repository. Each example records one consequential decision. Use the examples to see how much detail a record needs.'
  },
  '/integrations': {
    heading: 'Add AgDR to your coding agent',
    opening: 'A coding agent needs instructions to write AgDRs. This page tells you where to put the AgDR instructions for each tool. Use the instructions from one tagged release, which is a fixed version of the source.'
  },
  '/conformance': {
    heading: 'Learn what each AgDR tool must do',
    opening: 'A tool can make, check or read AgDRs. This page states what each of these three tools must do. A tool does not need a specific agent or storage system.'
  },
  '/vs-adr': {
    heading: 'Compare AgDR with Architecture Decision Records',
    opening: 'An Architecture Decision Record (ADR) records an architectural decision. An AgDR records a consequential decision of an AI agent. You can use both in one project.'
  },
  '/vs-commit-messages': {
    heading: 'Compare AgDR with commit messages, PR descriptions and agent logs',
    opening: 'A commit message describes one commit. An AgDR records why an agent made one decision. Use the records together, and put the AgDR identifier in the related commits.'
  },
  '/related-standards': {
    heading: 'See the standards that work with AgDR',
    opening: 'AgDR records one decision of one agent. Other standards can record how several agents discuss a decision. You can use them together with AgDR.'
  },
  '/changelog': {
    heading: 'See what changed in each AgDR version',
    opening: `This page lists each release of the AgDR specification. The current published version is ${agdrCurrentVersion}.`
  },
  '/interoperability': {
    heading: 'Find the profile that links AgDR and ORBIT',
    opening: 'An AgDR can reference ORBIT records, for example the slice that it explains. A slice is one small change. The rules for these references are on the Agent SDLC site. AgDR does not need ORBIT.'
  }
};

const intros: Record<SiteKey, Record<string, PageIntro>> = { agentsdlc, orbit, agdr };

/** Removes a trailing slash, except on the root path. */
function normalise(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
}

/** The intro of one page, or undefined when the page has none. */
export function pageIntro(site: SiteKey, pathname: string): PageIntro | undefined {
  const path = normalise(pathname);
  const direct = intros[site][path];
  if (direct) return direct;
  const example = site === 'orbit' ? path.match(/^\/examples\/([a-z-]+)\/([a-z-]+)$/) : null;
  if (example && recordTerms[example[1]]) {
    return { heading: `See an example of ${recordNames[example[1]]}`, opening: recordTerms[example[1]] };
  }
  return undefined;
}

/** The example block of one site. */
export function pageExample(site: SiteKey): string {
  return site === 'orbit' ? orbitLoginExample : site === 'agdr' ? agdrLoginExample : agentSdlcLoginExample;
}

/**
 * The example of one page as HTML for the top of the page body. The plain
 * heading is the hero h1 and the opening is directly under it, so the body
 * holds only the example.
 */
export function pageIntroHtml(site: SiteKey, pathname: string): string {
  const intro = pageIntro(site, pathname);
  if (!intro) return '';
  const path = normalise(pathname);
  const example = site === 'agentsdlc' && !['/', '/interoperability', '/standards'].includes(path) ? '' : pageExample(site);
  return example ? `<section id="about-this-page">${example}</section>` : '';
}

/**
 * The hero heading and the paragraphs under it. The plain heading replaces
 * the old h1, except where the h1 comes from a synced spec copy. The
 * opening comes before the old lede, so the opening explains the terms first.
 */
export function pageHeroHtml(site: SiteKey, pathname: string, oldHeading: string, oldLede: string): string {
  const intro = pageIntro(site, pathname);
  if (!intro) return oldHeading + (oldLede ? `<p class="product-head__who">${oldLede}</p>` : '');
  const heading = intro.keepHeroHeading ? oldHeading : `<h1>${intro.heading}</h1>`;
  return heading + `<p class="product-head__who">${intro.opening}</p>` + (oldLede ? `<p class="product-head__who">${oldLede}</p>` : '');
}
