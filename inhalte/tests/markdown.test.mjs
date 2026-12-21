import assert from 'node:assert/strict';
import test from 'node:test';
import { markdownSeite } from '../worker/build-markdown.mjs';
import { bevorzugtMarkdown, portfolioHandler } from '../worker/handler.mjs';
import { MARKDOWN_ROUTES } from '../worker/routes.mjs';

const url = 'https://marc-poenisch.de';
const text = '# Portfolio';
const handler = portfolioHandler(Object.fromEntries(MARKDOWN_ROUTES.map(pfad => [pfad, text])));
const env = { ASSETS: { fetch: async request => {
  const pfad = new URL(request.url).pathname;
  return new Response(request.method === 'HEAD' ? null : '<h1>HTML</h1>', {
    status: pfad === '/unbekannt' ? 404 : 200,
    headers: { 'Content-Type': 'text/html', 'Vary': 'Accept-Encoding' },
  });
} } };

for (const [accept, markdown] of [
  [null, false], ['*/*', false], ['text/html,application/xhtml+xml,*/*;q=0.8', false],
  ['text/markdown', true], ['text/markdown;q=0', false],
  ['text/markdown, text/html;q=0.9', true], ['text/html, text/markdown;q=0.8', false],
  ['text/*, text/markdown;q=0.5', false], ['TEXT/MARKDOWN; charset=utf-8', true],
  ['text/markdown;q=invalid', false],
]) {
  test(`Accept ${accept}: ${markdown ? 'Markdown' : 'HTML'}`, () => {
    assert.equal(bevorzugtMarkdown(accept), markdown);
  });
}

test('Markdown ist auf allen Sitemap-Routen mit Canonical und Vary abrufbar', async () => {
  for (const pfad of MARKDOWN_ROUTES) {
    const response = await handler.fetch(new Request(url + pfad, { headers: { Accept: 'text/markdown' } }), env);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Content-Type'), 'text/markdown; charset=utf-8');
    const links = response.headers.get('Link').split(/,\s*(?=<)/);
    assert.ok(links.includes(`<${url}${pfad}>; rel="canonical"`));
    assert.ok(links.some(link => link.includes('rel="api-catalog"')));
    assert.ok(links.some(link => link.includes('rel="service-desc"')));
    assert.equal(response.headers.get('Vary'), 'Accept');
    assert.match(response.headers.get('Cache-Control'), /max-age=0/);
    assert.equal(await response.text(), text);
  }
});

test('HEAD behält den Markdown-Typ und hat keinen Body', async () => {
  const response = await handler.fetch(new Request(url, { method: 'HEAD', headers: { Accept: 'text/markdown' } }), env);
  assert.match(response.headers.get('Content-Type'), /text\/markdown/);
  assert.equal(await response.text(), '');
});

test('HTML bleibt Standard; ausgeschlossene Routen und Methoden werden durchgereicht', async () => {
  const html = await handler.fetch(new Request(url, { headers: { Accept: 'text/html' } }), env);
  assert.equal(await html.text(), '<h1>HTML</h1>');
  assert.equal(html.headers.get('Vary'), 'Accept-Encoding, Accept');
  for (const pfad of ['/hinweise', '/unbekannt', '/.well-known/search', '/assets/app.js']) {
    const response = await handler.fetch(new Request(url + pfad, { headers: { Accept: 'text/markdown' } }), env);
    assert.equal(response.headers.get('Content-Type'), 'text/html');
    assert.equal(response.status, pfad === '/unbekannt' ? 404 : 200);
  }
  const post = await handler.fetch(new Request(url, { method: 'POST', headers: { Accept: 'text/markdown' } }), env);
  assert.equal(post.headers.get('Content-Type'), 'text/html');
});

test('Konverter verwendet Metadaten, sichtbaren Hauptinhalt und absolute Links', () => {
  const html = `<html><head><title>Portfolio</title><meta name="description" content="Kurztext">
    <link rel="canonical" href="${url}/"></head><body><nav>Menü</nav><main id="inhalt">
    <h1>Über<br>Marc</h1><p>CRM &amp; Vertrieb</p><a href="/leadpilot">Projekt</a>
    <img src="/images/demo.jpg" alt="Demo"><div data-nosnippet>Privat</div><script>Versteckt</script>
    <table><thead><tr><th>Merkmal</th><th>Wert</th></tr></thead><tbody><tr><td>CRM</td><td>Ja</td></tr></tbody></table>
    </main></body></html>`;
  const markdown = markdownSeite(html, '/');
  assert.match(markdown, /^---\ntitle: "Portfolio"/);
  assert.match(markdown, /# Über Marc/);
  assert.match(markdown, /CRM & Vertrieb/);
  assert.ok(markdown.includes(`[Projekt](${url}/leadpilot)`));
  assert.ok(markdown.includes(`![Demo](${url}/images/demo.jpg)`));
  assert.match(markdown, /\| Merkmal \| Wert \|/);
  assert.doesNotMatch(markdown, /Menü|Privat|Versteckt/);
  assert.throws(() => markdownSeite(html.replace('</head>', '<meta name="robots" content="noindex"></head>'), '/'));
});

test('Markdown enthält Open Graph, Suchhinweis, JSON-LD und aufgelöste Links mit erstem base-Element', () => {
  const schema = { '@context': 'https://schema.org', '@type': 'Person', name: 'Marc Pönisch' };
  const html = `<html><head><title>Portfolio</title><meta name="description" content="Kurztext">
    <link rel="canonical" href="${url}/"><base href="${url}/medien/"><base href="${url}/ignoriert/">
    <meta property="og:title" content="Vorschautitel"><meta property="og:description" content="Vorschautext">
    <meta property="og:image" content="vorschau.png"><script type="application/ld+json">${JSON.stringify(schema)}</script>
    </head><body><main id="inhalt"><h1>Portfolio</h1><a href="dokument.pdf">Nachweis</a>
    <div data-nosnippet><script type="application/ld+json">{"privat":true}</script></div>
    </main></body></html>`;
  const markdown = markdownSeite(html, '/');
  assert.ok(markdown.includes(`image: "${url}/medien/vorschau.png"`));
  assert.match(markdown, /"og:title": "Vorschautitel"/);
  assert.match(markdown, /"og:description": "Vorschautext"/);
  assert.match(markdown, /Results are returned in Markdown/);
  assert.ok(markdown.includes(`endpoint: "${url}/.well-known/search?q={query}"`));
  assert.ok(markdown.includes(`[Nachweis](${url}/medien/dokument.pdf)`));
  assert.ok(markdown.endsWith('\n\n```json\n' + JSON.stringify(schema, null, 2) + '\n```\n'));
  assert.doesNotMatch(markdown, /ignoriert|privat/);
});
