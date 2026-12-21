import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';
import { BASIS, MARKDOWN_ROUTES } from './routes.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIST = join(ROOT, 'dist');
const AUSGABE = join(ROOT, '.cache/markdown/pages.mjs');
const konverter = new TurndownService({
  headingStyle: 'atx',
  bulletListMarker: '-',
  codeBlockStyle: 'fenced',
});
konverter.use(gfm);
konverter.addRule('layoutBlocks', {
  filter: ['figcaption', 'details', 'summary', 'nav'],
  replacement: inhalt => `\n\n${inhalt.trim()}\n\n`,
});

export function markdownSeite(html, pfad) {
  const $ = load(html);
  const canonical = `${BASIS}${pfad}`;
  const titel = $('head title').text().trim();
  const beschreibung = $('head meta[name="description"]').attr('content');
  const ogTitel = $('head meta[property="og:title"]').attr('content');
  const ogBeschreibung = $('head meta[property="og:description"]').attr('content');
  const ogBild = $('head meta[property="og:image"]').attr('content');
  const base = new URL($('head base[href]').first().attr('href') || canonical, canonical);
  const inhalt = $('main#inhalt');
  if (!titel || !beschreibung || $('head link[rel="canonical"]').attr('href') !== canonical
      || inhalt.length !== 1 || inhalt.find('h1').length !== 1
      || $('head meta[name="robots"]').attr('content')?.toLowerCase().includes('noindex')) {
    throw new Error(`Markdown: fehlende Metadaten, Hauptinhalt oder Indexfreigabe für ${pfad}`);
  }

  // Öffentliches Schema aus dem HTML übernehmen, bevor Skripte entfernt werden.
  const strukturierteDaten = $('head script[type="application/ld+json"], main#inhalt script[type="application/ld+json"]')
    .filter((_, element) => !$(element).closest('[hidden], [aria-hidden="true"], [data-nosnippet], template, dialog').length)
    .map((_, element) => JSON.stringify(JSON.parse($(element).text()), null, 2))
    .get();

  // Nur sichtbaren Hauptinhalt übernehmen; keine UI-Dekoration oder eingebetteten Daten.
  inhalt.find('script, style, noscript, template, dialog, svg, [hidden], [aria-hidden="true"], [data-nosnippet]').remove();
  inhalt.find('h1 br, h2 br, h3 br, h4 br, h5 br, h6 br').replaceWith(' ');
  inhalt.find('.hero-name, h1 .block, h2 .block, h3 .block').after(' ');
  // CSS-Abstände zwischen benachbarten Labels und Werten fehlen im reinen HTML.
  inhalt.find('*').each((_, element) => {
    let nachbar = element.nextSibling;
    while (nachbar?.type === 'comment') nachbar = nachbar.nextSibling;
    if (nachbar?.type === 'tag') $(element).after(' ');
  });
  inhalt.find('a[aria-label]').each((_, element) => {
    const link = $(element);
    if (/^\d*$/.test(link.text().trim())) link.text(link.attr('aria-label'));
  });

  inhalt.find('video').each((_, element) => {
    const video = $(element);
    const src = video.attr('src') || video.find('source[src]').first().attr('src');
    const link = $('<a></a>').text(video.attr('aria-label') || 'Video ansehen');
    if (src) video.replaceWith(link.attr('href', src));
  });

  for (const [selektor, attribut] of [['a[href]', 'href'], ['img[src]', 'src']]) {
    inhalt.find(selektor).each((_, element) => {
      const knoten = $(element);
      try {
        const ziel = new URL(knoten.attr(attribut), base);
        if (['https:', 'http:', 'mailto:', 'tel:'].includes(ziel.protocol)) {
          knoten.attr(attribut, ziel.href);
        } else {
          knoten.removeAttr(attribut);
        }
      } catch {
        knoten.removeAttr(attribut);
      }
    });
  }

  const text = konverter.turndown(inhalt.html()).trim();
  return [
    '---',
    `title: ${JSON.stringify(titel)}`,
    `description: ${JSON.stringify(beschreibung)}`,
    `url: ${JSON.stringify(canonical)}`,
    ...(ogBild ? [`image: ${JSON.stringify(new URL(ogBild, base).href)}`] : []),
    ...(ogTitel && ogTitel !== titel ? [`"og:title": ${JSON.stringify(ogTitel)}`] : []),
    ...(ogBeschreibung && ogBeschreibung !== beschreibung ? [`"og:description": ${JSON.stringify(ogBeschreibung)}`] : []),
    'agent:',
    '  instructions: "Use this search API to find relevant content across this site with keywords or natural-language queries, instead of crawling individual pages. Results are returned in Markdown."',
    '  endpoint: "https://marc-poenisch.de/.well-known/search?q={query}"',
    '  method: "GET"',
    '  documentation: "https://developers.cloudflare.com/ai-search/how-to/search-for-agents/"',
    '---',
    '',
    text,
    ...strukturierteDaten.flatMap(json => ['', '```json', json, '```']),
    '',
  ].join('\n');
}

export function buildMarkdown() {
  const sitemap = load(readFileSync(join(DIST, 'sitemap.xml'), 'utf8'), { xml: true });
  const sitemapUrls = sitemap('url > loc').map((_, element) => sitemap(element).text()).get();
  const erwarteteUrls = MARKDOWN_ROUTES.map(pfad => `${BASIS}${pfad}`);
  if (JSON.stringify([...sitemapUrls].sort()) !== JSON.stringify([...erwarteteUrls].sort())) {
    throw new Error('Markdown-Routen und Sitemap stimmen nicht überein.');
  }
  const seiten = Object.fromEntries(MARKDOWN_ROUTES.map(pfad => {
    const datei = pfad === '/' ? 'index.html' : `${pfad.slice(1)}.html`;
    return [pfad, markdownSeite(readFileSync(join(DIST, datei), 'utf8'), pfad)];
  }));
  // Wird nur in den Worker eingebunden, nicht als zusätzliche URL veröffentlicht.
  mkdirSync(dirname(AUSGABE), { recursive: true });
  writeFileSync(AUSGABE, `export default ${JSON.stringify(seiten, null, 2)};\n`);
  console.log(`Markdown: ${Object.keys(seiten).length} öffentliche Seiten für den Worker erzeugt.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) buildMarkdown();
