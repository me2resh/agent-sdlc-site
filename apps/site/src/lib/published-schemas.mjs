// Paths where this site publishes vendored schema files (GH-80).
//
// ORBIT: the path is the pathname of the schema's own $id. The vendored
// file stays the bytes that the build copies. Do not hand-edit those files;
// scripts/check-orbit-spec-sync.mjs pins them.
//
// AgDR: the vendored $id values still name the source repository. This
// module publishes the agdr.dev paths that repository will adopt. The
// vendored files stay byte-identical; scripts/check-agdr-spec-sync.mjs
// pins them.
//
// JSON imports, not readFileSync: the page build bundles this module, and
// a filesystem path next to the bundle does not point at the source tree.
import plan from '../data/orbit/plan.schema.json' with { type: 'json' };
import snapshot from '../data/orbit/project-snapshot.schema.json' with { type: 'json' };
import reconciliation from '../data/orbit/reconciliation.schema.json' with { type: 'json' };
import slice from '../data/orbit/execution-slice.schema.json' with { type: 'json' };

const ORBIT_ORIGIN = 'https://orbitspec.dev';

/**
 * @typedef {'orbit' | 'agdr'} SchemaSite
 * @typedef {{ site: SchemaSite, path: string, dataFile: string }} PublishedSchema
 */

/**
 * @param {{ $id?: string }} schema
 * @param {string} dataFile
 * @returns {PublishedSchema}
 */
function orbitSchema(schema, dataFile) {
  const id = schema.$id;
  if (typeof id !== 'string' || id.length === 0) throw new Error(`ORBIT schema ${dataFile} has no URL in $id`);
  let url;
  try {
    url = new URL(id);
  } catch {
    throw new Error(`ORBIT schema ${dataFile} has no URL in $id`);
  }
  if (url.origin !== ORBIT_ORIGIN || url.search || url.hash || !url.pathname.startsWith('/schema/') || !url.pathname.endsWith('.json')) {
    throw new Error(`ORBIT schema ${dataFile} $id is not an ${ORBIT_ORIGIN} schema file: ${id}`);
  }
  return { site: 'orbit', path: url.pathname, dataFile };
}

/** @type {readonly PublishedSchema[]} */
export const publishedSchemas = [
  orbitSchema(plan, 'orbit/plan.schema.json'),
  orbitSchema(snapshot, 'orbit/project-snapshot.schema.json'),
  orbitSchema(reconciliation, 'orbit/reconciliation.schema.json'),
  orbitSchema(slice, 'orbit/execution-slice.schema.json'),
  { site: 'agdr', path: '/schema/agdr/v1.2.json', dataFile: 'agdr/released-1.2.0.schema.json' },
  { site: 'agdr', path: '/schema/agdr/draft.json', dataFile: 'agdr/agdr.schema.json' },
  { site: 'agdr', path: '/schema/agdr-json/draft.json', dataFile: 'agdr/agdr-json.schema.json' }
];

/** @param {string} dataFile */
export function publishedSchemaPath(dataFile) {
  const match = publishedSchemas.find(schema => schema.dataFile === dataFile);
  if (!match) throw new Error(`No published schema path for ${dataFile}`);
  return match.path;
}

const seen = new Set();
for (const schema of publishedSchemas) {
  const key = `${schema.site}${schema.path}`;
  if (seen.has(key)) throw new Error(`Published schema path ${key} is listed twice`);
  seen.add(key);
  if (!schema.path.startsWith('/schema/') || schema.path.endsWith('/')) throw new Error(`Published schema path ${schema.path} is not a schema file path`);
}
