import { agdrCurrentVersion } from './agdr-changelog';

// Keep vendored files byte-identical to the pinned source. Add this shared
// notice to the served specification and the specification/schema pages.
export const AGDR_UNRELEASED_HEADING = '## 2. Frontmatter fields';

export const agdrUnreleasedNotice =
  `Unreleased. Section 9 "JSON serialisation" and the optional approver_type and rules_version fields ` +
  `in section 2 and /schema/agdr.schema.json are not part of AgDR ${agdrCurrentVersion}. ` +
  'These additions and /schema/agdr-json.schema.json are drafts and may change before release.';

/**
 * Returns the spec text with the unreleased notice placed directly above
 * the section 2 heading. Throws when the heading is missing, so a changed
 * upstream heading breaks the build instead of silently dropping the notice.
 */
export function withUnreleasedNotice(spec: string): string {
  const index = spec.indexOf(`\n${AGDR_UNRELEASED_HEADING}\n`);
  if (index === -1) {
    throw new Error(`Cannot find "${AGDR_UNRELEASED_HEADING}" in the vendored SPEC.md. Update apps/site/src/lib/agdr-unreleased.ts.`);
  }
  const note = `\n> **Note from agdr.dev:** ${agdrUnreleasedNotice}\n`;
  return spec.slice(0, index) + note + spec.slice(index);
}
