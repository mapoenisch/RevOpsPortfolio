import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { istLokalerMedienpfad, readPrerenderData, useMedia } from '../src/prerender-data.ts';

const manifest = JSON.parse(readFileSync(new URL('../../inhalte/public/data/media.json', import.meta.url), 'utf8'));

test('Statische Medien entsprechen dem gemeinsamen Manifest', () => {
  assert.deepEqual(useMedia(), manifest);
});

test('DOM-JSON kann die Bildpfade nicht mehr ersetzen; der Laufbericht bleibt lesbar', () => {
  const originalDocument = globalThis.document;
  const prospectReport = { status: 'local-ai-verified' };
  const media = { leadpilot: { screenshots: [{ src: 'data:text/html,<script>alert(1)</script>' }] } };
  globalThis.document = { getElementById: () => ({ textContent: JSON.stringify({ media, prospectReport }) }) };
  try {
    assert.deepEqual(readPrerenderData(), { prospectReport });
    assert.deepEqual(useMedia(), manifest);
  } finally {
    if (originalDocument === undefined) delete globalThis.document;
    else globalThis.document = originalDocument;
  }
});

test('Medienpfade erlauben nur die lokalen Pfadsegmente des Portfolios', () => {
  for (const pfad of ['/media/leadpilot-detail.webp', '/media/diagrams/leadpilot.svg', '/media/videos/leadpilot.vtt']) {
    assert.equal(istLokalerMedienpfad(pfad), true, pfad);
  }
  for (const pfad of [null, '', 'javascript:alert(1)', 'data:text/html,<script>alert(1)</script>', '//example.invalid/a.webp', '/media/../a.webp', '/media/%2e%2e/a.webp', '/media/a.webp\n', '/media/a".webp', '/media/a\\b.webp', '/media/a.webp?x=1']) {
    assert.equal(istLokalerMedienpfad(pfad), false, String(pfad));
  }
});
