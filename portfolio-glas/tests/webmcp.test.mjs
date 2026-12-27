import assert from 'node:assert/strict';
import test from 'node:test';
import {
  erzeugeWerkzeuge,
  istOeffentlicherPfad,
  nachweisDarstellung,
  registriereWerkzeuge,
  sucheArbeitsproben,
  sucheNachweise,
} from '../src/webmcp-tools.mjs';

const arbeitsproben = [
  {
    slug: 'leadpilot', number: '01', name: 'LeadPilot', category: 'Revenue-Steuerung',
    title: 'CRM-Dashboard: Wo der Umsatz verloren geht.', short: 'Dashboard-CRM für ein fiktives B2B-SaaS-Unternehmen.',
    status: 'Laufende Anwendung · v4.0', stack: ['React', 'Supabase', 'n8n'], problem: 'Funnel und Übergabe sind verstreut.',
    goal: 'Eine Datenbasis für Marketing, Vertrieb und Success.', results: ['Funnel mit Conversion-Stufen'], limits: 'Fiktives Unternehmen, keine Kundenergebnisse.',
    intern: 'nicht veröffentlichen',
  },
  {
    slug: 'lead-routing', number: '02', name: 'Anfragen sauber übergeben', category: 'Automation & CRM-Hygiene',
    title: 'Lead-Routing mit n8n und HubSpot.', short: 'Anfragen prüfen, Dubletten erkennen, eine Folgeaufgabe vorbereiten.',
    status: 'n8n & HubSpot geprüft', stack: ['n8n', 'HubSpot API'], problem: 'Anfragen gehen verloren.',
    goal: 'Genau eine Folgeaufgabe je Anfrage.', results: ['Dubletten erkannt'], limits: 'Prototyp mit Testdaten.',
    intern: 'nicht veröffentlichen',
  },
];

const nachweise = [
  { title: 'Sales-Software', issuer: 'HubSpot Academy', kind: 'Zertifizierung', topic: 'CRM & Vertrieb', date: '26.08.2026', until: '25.09.2027', file: 'hubspot-sales.png', text: 'Funktionen des Sales Hub.' },
  { title: 'Claude 101', issuer: 'Anthropic Academy', kind: 'Lernnachweis', topic: 'KI & Umsetzung', file: 'claude-101.png', text: 'Grundlagen von Claude.' },
];

test('Werkzeuge haben stabile Namen, JSON-Schema, Themenlisten und Lese-Kennzeichnung', () => {
  const werkzeuge = erzeugeWerkzeuge({ cases: arbeitsproben, certificates: nachweise });
  assert.deepEqual(werkzeuge.map(w => w.name), ['list_portfolio_cases', 'list_portfolio_certificates']);
  for (const werkzeug of werkzeuge) {
    assert.equal(werkzeug.inputSchema.type, 'object');
    assert.equal(werkzeug.inputSchema.additionalProperties, false);
    assert.equal(werkzeug.annotations.readOnlyHint, true);
    assert.equal(typeof werkzeug.execute, 'function');
  }
  assert.deepEqual(werkzeuge[0].inputSchema.properties.topic.enum, ['Revenue-Steuerung', 'Automation & CRM-Hygiene']);
  assert.deepEqual(werkzeuge[1].inputSchema.properties.topic.enum, ['CRM & Vertrieb', 'KI & Umsetzung']);
});

test('Arbeitsproben werden nach Suchbegriff und Thema gefiltert, Links sind kanonisch', () => {
  const alle = sucheArbeitsproben(arbeitsproben);
  assert.equal(alle.ok, true);
  assert.equal(alle.anzahl, 2);
  assert.equal(alle.treffer[0].link, 'https://marc-poenisch.de/cases/leadpilot');
  assert.equal(alle.treffer[0].ergebnisse, undefined);

  const hubspot = sucheArbeitsproben(arbeitsproben, { query: 'hubspot' });
  assert.equal(hubspot.anzahl, 1);
  assert.equal(hubspot.treffer[0].id, 'lead-routing');
  // Detailbezogene Suche ergänzt belegte Ergebnisse und Grenzen.
  assert.deepEqual(hubspot.treffer[0].ergebnisse, ['Dubletten erkannt']);
  assert.match(hubspot.treffer[0].grenzen, /Prototyp/);

  const thema = sucheArbeitsproben(arbeitsproben, { topic: 'Revenue-Steuerung' });
  assert.deepEqual(thema.treffer.map(t => t.id), ['leadpilot']);
});

test('Arbeitsproben: leere Treffer und ungültige Eingaben werden verständlich beantwortet', () => {
  const leer = sucheArbeitsproben(arbeitsproben, { query: 'gibt es nicht' });
  assert.equal(leer.ok, true);
  assert.equal(leer.anzahl, 0);
  assert.match(leer.hinweis, /Keine Arbeitsprobe/);

  const thema = sucheArbeitsproben(arbeitsproben, { topic: 'Unbekannt' });
  assert.equal(thema.anzahl, 0);
  assert.match(thema.hinweis, /Revenue-Steuerung/);

  assert.equal(sucheArbeitsproben(arbeitsproben, { query: 42 }).ok, false);
  assert.equal(sucheArbeitsproben(arbeitsproben, { query: 'CRM', extra: true }).ok, false);
  assert.equal(sucheArbeitsproben(arbeitsproben, ['CRM']).ok, false);
});

test('Nachweise liefern Art, Thema, Datum, Gültigkeit und Original-Link', () => {
  const alle = sucheNachweise(nachweise);
  assert.equal(alle.anzahl, 2);
  const hubspot = sucheNachweise(nachweise, { query: 'HubSpot' }).treffer[0];
  assert.equal(hubspot.art, 'Zertifizierung');
  assert.equal(hubspot.datum, '26.08.2026');
  assert.equal(hubspot.gueltigBis, '25.09.2027');
  assert.equal(hubspot.original, 'https://marc-poenisch.de/nachweise/hubspot-sales.png');
  assert.equal(hubspot.uebersicht, 'https://marc-poenisch.de/nachweise');
  const ki = sucheNachweise(nachweise, { topic: 'KI & Umsetzung' });
  assert.deepEqual(ki.treffer.map(t => t.titel), ['Claude 101']);
  assert.equal(ki.treffer[0].datum, null);
});

test('Ergebnisse enthalten nur öffentliche Felder', () => {
  const faelle = JSON.stringify(sucheArbeitsproben(arbeitsproben, { query: 'CRM' }));
  const nachweis = JSON.stringify(nachweisDarstellung(nachweise[0]));
  for (const text of [faelle, nachweis]) {
    assert.doesNotMatch(text, /nicht veröffentlichen/);
    assert.doesNotMatch(text, /Erika-von-Brockdorff|kontakt@marc-poenisch/);
  }
});

test('Nur freigegebene öffentliche Routen aktivieren die Werkzeuge', () => {
  for (const pfad of ['/', '/leadpilot', '/nachweise', '/cases/leadpilot', '/cases/lead-routing', '/cases/ki-prospecting', '/nachweise/']) {
    assert.equal(istOeffentlicherPfad(pfad), true, pfad);
  }
  for (const pfad of ['/hinweise', '/unbekannt', '/cases/unbekannt', '/.well-known/search']) {
    assert.equal(istOeffentlicherPfad(pfad), false, pfad);
  }
});

test('Registrierung nutzt AbortSignal, fängt Ablehnungen und stört ohne Schnittstelle nicht', async () => {
  const aufrufe = [];
  const kontext = {
    registerTool(werkzeug, optionen) {
      aufrufe.push({ name: werkzeug.name, signal: optionen?.signal });
      return Promise.reject(new Error('abgelehnt'));
    },
  };
  const controller = new AbortController();
  const werkzeuge = erzeugeWerkzeuge({ cases: arbeitsproben, certificates: nachweise });
  assert.deepEqual(registriereWerkzeuge(kontext, werkzeuge, controller.signal), ['list_portfolio_cases', 'list_portfolio_certificates']);
  assert.deepEqual(aufrufe.map(a => a.name), ['list_portfolio_cases', 'list_portfolio_certificates']);
  assert.ok(aufrufe.every(a => a.signal === controller.signal));
  controller.abort();
  assert.equal(controller.signal.aborted, true);
  assert.deepEqual(registriereWerkzeuge(undefined, werkzeuge, controller.signal), []);
  assert.deepEqual(registriereWerkzeuge({}, werkzeuge, controller.signal), []);
  // Ablehnungen dürfen nicht als unbehandelte Promise-Rejection auftauchen.
  await new Promise(resolve => setImmediate(resolve));
});
