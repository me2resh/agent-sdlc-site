import { agdrCurrentVersion } from './agdr-changelog';
import { orbitDraftVersion } from './orbit-version';
import { publishedSchemaPath } from './published-schemas.mjs';
import { sites, type SiteKey } from './site';

/** The Credit block on llms.txt and llms-full.txt. Keep this text. */
export const llmCredit = `\n## Credit\n\n- Created by Ahmed Mohamed: https://me2resh.com\n- Built with ApexYard: https://apexyard.ai\n- Supported by ApexScript: https://apexscript.com\n`;

/** The discovery summary for one site, without the Credit block. */
export function llmsBody(key: SiteKey): string {
  const base = sites[key].canonicalUrl;
  if (key === 'agdr') {
    return `# AgDR\n\nAgDR is the Agent Decision Record specification. Version ${agdrCurrentVersion} is published.\n\n- Specification: ${base}/specification\n- Released schema: ${base}${publishedSchemaPath('agdr/released-1.2.0.schema.json')}\n- Draft schema (unreleased approver_type and rules_version): ${base}${publishedSchemaPath('agdr/agdr.schema.json')}\n- Draft JSON serialization schema: ${base}${publishedSchemaPath('agdr/agdr-json.schema.json')}\n- Examples: ${base}/examples\n- AgDR and ADRs: ${base}/vs-adr\n- Decision records compared with commit messages, PR descriptions and agent logs: ${base}/vs-commit-messages\n- Source: ${sites.agdr.sourceRepo}`;
  }
  if (key === 'orbit') {
    const raw = ['orbit/plan.schema.json', 'orbit/project-snapshot.schema.json', 'orbit/reconciliation.schema.json', 'orbit/execution-slice.schema.json']
      .map(file => `${base}${publishedSchemaPath(file)}`)
      .join(', ');
    return `# ORBIT\n\nORBIT is the Planning and Reconciliation Specification. Status: ${orbitDraftVersion}.\n\n- How it compares with ticket boards and roadmaps: ${base}/vs-ticket-boards\n- How it compares with spec-driven development: ${base}/vs-spec-driven-development\n- Concepts: ${base}/concepts\n- Quick start: ${base}/quick-start\n- Specification: ${base}/specification\n- Resources and schemas: ${base}/schemas\n- Plan resource: ${base}/schemas/plan\n- ProjectSnapshot resource: ${base}/schemas/project-snapshot\n- Reconciliation resource: ${base}/schemas/reconciliation\n- ExecutionSlice resource: ${base}/schemas/execution-slice\n- Raw schemas: ${raw}\n- Source: ${sites.orbit.sourceRepo}`;
  }
  return `# Agent SDLC\n\nAgent SDLC is a family of open standards for agentic software engineering.\n\n- ORBIT: ${sites.orbit.canonicalUrl}\n- AgDR: ${sites.agdr.canonicalUrl}\n- How it compares: ${base}/vs-traditional-sdlc\n- Interoperability: ${base}/interoperability\n- Source: ${sites.agentsdlc.sourceRepo}`;
}

export function llmsDocument(key: SiteKey): string {
  return `${llmsBody(key).replace(/\n*$/, '\n')}${llmCredit}`;
}

/** One synced file for llms-full.txt: its path in the source repository and its text. */
export interface SyncedFile {
  readonly source: string;
  readonly text: string;
}

/** A block of synced files from one source repository at one pinned commit. */
export interface SyncedSource {
  readonly title: string;
  readonly repo: string;
  readonly ref: string;
  readonly files: readonly SyncedFile[];
}

/**
 * The full text of one source block. Each file starts with a heading that
 * names its path and its source URL at the pinned commit. A JSON file goes
 * in a fenced code block.
 */
export function syncedText({ title, repo, ref, files }: SyncedSource): string {
  const parts = files.map(({ source, text }) => {
    const body = text.replace(/^\n+/, '').replace(/\n*$/, '\n');
    const content = source.endsWith('.json') ? `\`\`\`json\n${body}\`\`\`\n` : body;
    return `## File: ${source}\n\nSource: https://github.com/${repo}/blob/${ref}/${source}\n\n${content}`;
  });
  return `# ${title}\n\nThe text below is copied at build time from ${repo} at commit ${ref.slice(0, 12)}.\n\n${parts.join('\n')}`;
}

/**
 * llms.txt plus the full text of the synced specification and docs copies
 * (#96). The build makes the text from the vendored files, so nobody copies
 * it by hand. The Credit block stays at the end.
 */
export function llmsFullDocument(key: SiteKey, sources: readonly string[]): string {
  const summary = llmsBody(key).replace(/\n*$/, '\n');
  const full = sources.map(text => `\n${text.replace(/^\n+/, '').replace(/\n*$/, '\n')}`).join('');
  return `${summary}${full}${llmCredit}`;
}
