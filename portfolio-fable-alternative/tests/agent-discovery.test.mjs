import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { apiKatalog, discoveryLinks, SUCHANFANG } from '../worker/discovery.mjs';
import { portfolioHandler } from '../worker/handler.mjs';
import { API_KATALOG, BASIS, MARKDOWN_ROUTES, OPENAPI, WORKER_ROUTES } from '../worker/routes.mjs';
import { erzeugeDiscoveryIndex, leseFrontmatter, SCHEMA, sha256Digest } from '../worker/build-discovery.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const PUBLIC = join(ROOT, 'inhalte', 'public');
const seiten = Object.fromEntries(MARKDOWN_ROUTES.map(pfad => [pfad, '# Portfolio']));
const handler = portfolioHandler(seiten);
const env = { ASSETS: { fetch: async request => {
  const pfad = new URL(request.url).pathname;
  return new Response(request.method === 'HEAD' ? null : '<h1>HTML</h1>', {
    status: pfad === '/unbekannt' || pfad.startsWith('/.well-known/unbekannt') ? 404 : 200,
    headers: { 'Content-Type': 'text/html', 'Vary': 'Accept-Encoding' },
  });
} } };

function linkWerte(header) {
  return (header ?? '').split(/,\s*(?=<)/).map(wert => wert.trim());
}

test('API-Katalog ist ein valides Linkset auf die vorhandene Suche', () => {
  const katalog = apiKatalog();
  assert.equal(Array.isArray(katalog.linkset), true);
  assert.equal(katalog.linkset.length, 1);
  const eintrag = katalog.linkset[0];
  assert.equal(eintrag.anchor, SUCHANFANG);
  assert.equal(eintrag.anchor, 'https://marc-poenisch.de/.well-known/search');
  assert.equal(eintrag['service-desc'][0].href, `${BASIS}${OPENAPI}`);
  assert.equal(eintrag['service-desc'][0].type, 'application/json');
  assert.equal(WORKER_ROUTES.at(-1), API_KATALOG);
  assert.deepEqual(WORKER_ROUTES.slice(0, -1), MARKDOWN_ROUTES);
});

test('Katalog liefert GET und HEAD mit korrektem Typ, unbekannte Discovery-Pfade bleiben 404', async () => {
  for (const methode of ['GET', 'HEAD']) {
    const response = await handler.fetch(new Request(`${BASIS}${API_KATALOG}`, {
      method: methode, headers: { Accept: 'application/linkset+json' },
    }), env);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Content-Type'), 'application/linkset+json');
    assert.match(response.headers.get('Cache-Control'), /max-age=0/);
    assert.match(response.headers.get('Link'), /rel="service-desc"/);
    const body = await response.text();
    if (methode === 'HEAD') assert.equal(body, '');
    else assert.deepEqual(JSON.parse(body), apiKatalog());
  }
  const unbekannt = await handler.fetch(new Request(`${BASIS}/.well-known/unbekannt`), env);
  assert.equal(unbekannt.status, 404);
});

test('Alle sechs Dokumentrouten verlinken Katalog und OpenAPI bei HTML, Markdown und HEAD', async () => {
  for (const pfad of MARKDOWN_ROUTES) {
    for (const [accept, markdown] of [['text/html', false], ['text/markdown', true]]) {
      for (const methode of ['GET', 'HEAD']) {
        const response = await handler.fetch(new Request(BASIS + pfad, { method: methode, headers: { Accept: accept } }), env);
        assert.equal(response.status, 200);
        const links = linkWerte(response.headers.get('Link'));
        assert.ok(links.some(link => link.includes(`<${BASIS}${API_KATALOG}>; rel="api-catalog"; type="application/linkset+json"`)), `${pfad} ${accept} ${methode}`);
        assert.ok(links.some(link => link.includes(`<${BASIS}${OPENAPI}>; rel="service-desc"; type="application/json"`)), `${pfad} ${accept} ${methode}`);
        assert.equal(response.headers.get('Vary')?.toLowerCase().includes('accept'), true);
        if (markdown) {
          assert.ok(links.includes(`<${BASIS}${pfad}>; rel="canonical"`));
          assert.equal(response.headers.get('Content-Type'), 'text/markdown; charset=utf-8');
        }
        const body = await response.text();
        if (methode === 'HEAD') assert.equal(body, '');
        else assert.equal(body, markdown ? '# Portfolio' : '<h1>HTML</h1>');
      }
    }
  }
});

test('OpenAPI beschreibt nur die öffentliche GET-Suche mit Beispielen und Fehlerfällen', () => {
  const doc = JSON.parse(readFileSync(join(PUBLIC, OPENAPI), 'utf8'));
  assert.match(doc.openapi, /^3\.1\./);
  assert.equal(doc.servers[0].url, BASIS);
  assert.deepEqual(Object.keys(doc.paths), ['/.well-known/search']);
  const get = doc.paths['/.well-known/search'].get;
  const q = get.parameters.find(parameter => parameter.name === 'q');
  assert.equal(q.in, 'query');
  assert.equal(q.schema.maxLength, 8000);
  assert.ok(Object.keys(q.examples).length >= 3);
  assert.ok(get.responses['200'].content['text/markdown']);
  assert.ok(get.responses['503']);
  assert.deepEqual(doc.security, []);
});

test('SKILL.md ist gültig und der Index-Digest entspricht den Rohbytes', () => {
  const bytes = readFileSync(join(PUBLIC, '.well-known/agent-skills/portfolio-recherche/SKILL.md'));
  const markdown = bytes.toString('utf8');
  const frontmatter = leseFrontmatter(markdown);
  assert.equal(frontmatter.name, 'portfolio-recherche');
  assert.ok(frontmatter.description.length > 20);
  assert.match(frontmatter.description, /Portfolio/);
  assert.doesNotMatch(markdown, /Erika-von-Brockdorff|kontakt@marc-poenisch/);

  const url = `${BASIS}/.well-known/agent-skills/portfolio-recherche/SKILL.md`;
  const index = erzeugeDiscoveryIndex(bytes, url);
  assert.equal(index.$schema, SCHEMA);
  assert.equal(index.skills.length, 1);
  const skill = index.skills[0];
  assert.equal(skill.name, 'portfolio-recherche');
  assert.equal(skill.type, 'skill-md');
  assert.equal(skill.url, url);
  assert.equal(skill.description, frontmatter.description);
  assert.equal(skill.digest, sha256Digest(bytes));
  assert.match(skill.digest, /^sha256:[0-9a-f]{64}$/);

  // Eine Skill-Änderung erzeugt zwingend einen anderen Digest.
  assert.notEqual(sha256Digest(Buffer.concat([bytes, Buffer.from('\n')])), skill.digest);
});

test('Discovery-Link-Header bleiben eindeutig und zeigen auf tatsächliche Ressourcen', () => {
  const links = discoveryLinks();
  assert.equal(links.length, 2);
  assert.match(links[0], /rel="api-catalog"/);
  assert.match(links[1], /rel="service-desc"/);
});
