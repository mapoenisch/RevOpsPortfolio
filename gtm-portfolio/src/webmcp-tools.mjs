// WebMCP-Werkzeuge für die öffentliche Portfoliorecherche.
// Reine Logik ohne Browser- oder React-Abhängigkeit, damit sie in Node testbar ist.
// Es werden ausschließlich Felder zurückgegeben, die auf der öffentlichen
// Website stehen – niemals das profile-Objekt (Anschrift, E-Mail) oder interne Quellen.

export const BASIS = 'https://marc-poenisch.de';

export const OEFFENTLICHE_PFADE = [
  '/',
  '/leadpilot',
  '/nachweise',
  '/cases/leadpilot',
  '/cases/lead-routing',
  '/cases/ki-prospecting',
];

export function normalisierePfad(pfad) {
  return pfad.replace(/\/+$/, '') || '/';
}

export function istOeffentlicherPfad(pfad) {
  return OEFFENTLICHE_PFADE.includes(normalisierePfad(pfad));
}

function normal(text) {
  return String(text).toLocaleLowerCase('de').normalize('NFC');
}

function enthaelt(texte, suchbegriff) {
  const nadel = suchbegriff?.trim();
  if (!nadel) return true;
  return texte.some(text => normal(text).includes(normal(nadel)));
}

function pruefeEingabe(eingabe, themen) {
  if (eingabe === undefined || eingabe === null) return {};
  if (typeof eingabe !== 'object' || Array.isArray(eingabe)) {
    return { fehler: 'Eingabe muss ein JSON-Objekt sein (optional mit query und topic).' };
  }
  const unbekannt = Object.keys(eingabe).filter(schluessel => !['query', 'topic'].includes(schluessel));
  if (unbekannt.length) {
    return { fehler: `Unbekannte Felder: ${unbekannt.join(', ')}. Erlaubt sind query und topic.` };
  }
  for (const feld of ['query', 'topic']) {
    if (eingabe[feld] !== undefined && typeof eingabe[feld] !== 'string') {
      return { fehler: `${feld} muss ein Text sein.` };
    }
  }
  if (eingabe.topic !== undefined && !themen.includes(eingabe.topic)) {
    return { themaUnbekannt: true };
  }
  return { query: eingabe.query, topic: eingabe.topic };
}

export function fallDarstellung(arbeitsprobe, mitDetails = false) {
  return {
    id: arbeitsprobe.slug,
    name: arbeitsprobe.name,
    titel: arbeitsprobe.title,
    thema: arbeitsprobe.category,
    kurz: arbeitsprobe.short,
    status: arbeitsprobe.status,
    werkzeuge: [...arbeitsprobe.stack],
    link: `${BASIS}/cases/${arbeitsprobe.slug}`,
    ...(mitDetails ? { ergebnisse: [...arbeitsprobe.results], grenzen: arbeitsprobe.limits } : {}),
  };
}

export function nachweisDarstellung(nachweis) {
  return {
    titel: nachweis.title,
    aussteller: nachweis.issuer,
    art: nachweis.kind,
    thema: nachweis.topic,
    datum: nachweis.date ?? null,
    gueltigBis: nachweis.until ?? null,
    beschreibung: nachweis.text,
    original: `${BASIS}/nachweise/${nachweis.file}`,
    uebersicht: `${BASIS}/nachweise`,
  };
}

export function sucheArbeitsproben(arbeitsproben, eingabe = {}) {
  const themen = [...new Set(arbeitsproben.map(eintrag => eintrag.category))];
  const geprueft = pruefeEingabe(eingabe, themen);
  if (geprueft.fehler) return { ok: false, fehler: geprueft.fehler };
  if (geprueft.themaUnbekannt) {
    return { ok: true, anzahl: 0, treffer: [], hinweis: `Kein Thema "${eingabe.topic}". Verfügbare Themen: ${themen.join(', ')}.` };
  }
  const treffer = arbeitsproben
    .filter(eintrag => (!geprueft.topic || eintrag.category === geprueft.topic)
      && enthaelt([eintrag.name, eintrag.title, eintrag.short, eintrag.category, ...eintrag.stack,
        eintrag.problem, eintrag.goal], geprueft.query))
    .map(eintrag => fallDarstellung(eintrag, Boolean(geprueft.query)));
  return {
    ok: true,
    anzahl: treffer.length,
    ...(treffer.length ? {} : { hinweis: `Keine Arbeitsprobe gefunden. Verfügbare Themen: ${themen.join(', ')}.` }),
    treffer,
  };
}

export function sucheNachweise(nachweise, eingabe = {}) {
  const themen = [...new Set(nachweise.map(eintrag => eintrag.topic))];
  const geprueft = pruefeEingabe(eingabe, themen);
  if (geprueft.fehler) return { ok: false, fehler: geprueft.fehler };
  if (geprueft.themaUnbekannt) {
    return { ok: true, anzahl: 0, treffer: [], hinweis: `Kein Thema "${eingabe.topic}". Verfügbare Themen: ${themen.join(', ')}.` };
  }
  const treffer = nachweise
    .filter(eintrag => (!geprueft.topic || eintrag.topic === geprueft.topic)
      && enthaelt([eintrag.title, eintrag.issuer, eintrag.kind, eintrag.topic, eintrag.text], geprueft.query))
    .map(nachweisDarstellung);
  return {
    ok: true,
    anzahl: treffer.length,
    ...(treffer.length ? {} : { hinweis: `Kein Nachweis gefunden. Verfügbare Themen: ${themen.join(', ')}.` }),
    treffer,
  };
}

function eingabeSchema(beschreibung, themen, themaBeschreibung) {
  return {
    type: 'object',
    properties: {
      query: { type: 'string', description: beschreibung, maxLength: 200 },
      topic: { type: 'string', enum: themen, description: themaBeschreibung },
    },
    additionalProperties: false,
  };
}

export function erzeugeWerkzeuge({ cases, certificates }) {
  const fallThemen = [...new Set(cases.map(eintrag => eintrag.category))];
  const nachweisThemen = [...new Set(certificates.map(eintrag => eintrag.topic))];
  return [
    {
      name: 'list_portfolio_cases',
      description: 'Sucht die öffentlichen Arbeitsproben (Cases) im Portfolio von Marc Pönisch nach Suchbegriff und/oder Thema. Liefert Titel, Kurzbeschreibung, Status, Werkzeuge und den kanonischen Case-Link; bei einer Suchanfrage zusätzlich belegte Ergebnisse und Grenzen. Nur öffentliche Website-Inhalte, keine Kontaktdaten.',
      inputSchema: eingabeSchema(
        'Suchbegriff zu Arbeitsprobe, Werkzeug oder Thema, z. B. "HubSpot" oder "Funnel".',
        fallThemen,
        'Vorhandenes Themenmerkmal einer Arbeitsprobe. Weglassen für alle Themen.',
      ),
      annotations: { readOnlyHint: true },
      execute: eingabe => sucheArbeitsproben(cases, eingabe),
    },
    {
      name: 'list_portfolio_certificates',
      description: 'Sucht die öffentlichen Nachweise und Zertifizierungen im Portfolio von Marc Pönisch nach Thema und/oder Suchbegriff. Liefert Titel, Aussteller, Nachweisart, Thema, Datum bzw. Gültigkeit sowie Links zur Nachweisübersicht und zum Originalnachweis. Nur öffentliche Website-Inhalte.',
      inputSchema: eingabeSchema(
        'Suchbegriff zu Nachweis, Aussteller oder Inhalt, z. B. "HubSpot" oder "Reporting".',
        nachweisThemen,
        'Vorhandenes Thema eines Nachweises. Weglassen für alle Themen.',
      ),
      annotations: { readOnlyHint: true },
      execute: eingabe => sucheNachweise(certificates, eingabe),
    },
  ];
}

// Registriert Werkzeuge über document.modelContext. Fehlende oder
// ablehnende Browser-Schnittstellen dürfen die Seite nie stören.
export function registriereWerkzeuge(kontext, werkzeuge, signal) {
  if (!kontext || typeof kontext.registerTool !== 'function') return [];
  const registriert = [];
  for (const werkzeug of werkzeuge) {
    try {
      const ergebnis = kontext.registerTool(werkzeug, signal ? { signal } : undefined);
      if (ergebnis && typeof ergebnis.catch === 'function') ergebnis.catch(() => {});
      registriert.push(werkzeug.name);
    } catch {
      // Ältere oder unvollständige Implementierungen: Werkzeug überspringen.
    }
  }
  return registriert;
}
