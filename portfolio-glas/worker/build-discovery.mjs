import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BASIS } from './routes.mjs';

// Erzeugt den Agent-Skills-Discovery-Index aus der tatsächlich
// veröffentlichten SKILL.md. Ein veralteter Digest ist damit unmöglich:
// Der Index entsteht bei jedem Build neu aus den ausgelieferten Rohbytes.

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SKILL_PFAD = '.well-known/agent-skills/portfolio-recherche/SKILL.md';
const INDEX_PFAD = '.well-known/agent-skills/index.json';
export const SCHEMA = 'https://schemas.agentskills.io/discovery/0.2.0/schema.json';

export function sha256Digest(bytes) {
  return `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
}

export function leseFrontmatter(markdown) {
  const treffer = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(markdown);
  if (!treffer) throw new Error('SKILL.md: YAML-Frontmatter fehlt.');
  const felder = {};
  for (const zeile of treffer[1].split(/\r?\n/)) {
    const doppelpunkt = zeile.indexOf(':');
    if (doppelpunkt <= 0) continue;
    const schluessel = zeile.slice(0, doppelpunkt).trim();
    const wert = zeile.slice(doppelpunkt + 1).trim().replace(/^(["'])(.*)\1$/, '$2');
    if (schluessel) felder[schluessel] = wert;
  }
  return felder;
}

export function erzeugeDiscoveryIndex(skillBytes, skillUrl) {
  const markdown = Buffer.isBuffer(skillBytes) ? skillBytes.toString('utf8') : String(skillBytes);
  const { name, description } = leseFrontmatter(markdown);
  if (!name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || name.length > 64) {
    throw new Error('SKILL.md: name fehlt oder ist ungültig (a-z, 0-9, Bindestriche, max. 64 Zeichen).');
  }
  if (!description || description.length > 1024) {
    throw new Error('SKILL.md: description fehlt oder ist länger als 1024 Zeichen.');
  }
  const rohbytes = Buffer.isBuffer(skillBytes) ? skillBytes : Buffer.from(String(skillBytes), 'utf8');
  return {
    $schema: SCHEMA,
    skills: [
      {
        name,
        type: 'skill-md',
        description,
        url: skillUrl,
        digest: sha256Digest(rohbytes),
      },
    ],
  };
}

export function buildDiscovery() {
  const skillDatei = join(ROOT, 'dist', SKILL_PFAD);
  if (!existsSync(skillDatei)) throw new Error(`Discovery: ${SKILL_PFAD} fehlt im Build.`);
  const index = erzeugeDiscoveryIndex(
    readFileSync(skillDatei),
    `${BASIS}/.well-known/agent-skills/portfolio-recherche/SKILL.md`,
  );
  writeFileSync(join(ROOT, 'dist', INDEX_PFAD), `${JSON.stringify(index, null, 2)}\n`);
  console.log(`Discovery: index.json für ${index.skills.length} Skill(s) erzeugt (${index.skills[0].digest}).`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) buildDiscovery();
