// Setzt Titel, Beschreibung, Canonical und Open-Graph-Angaben bei jeder
// Navigation. Die statische Erstfassung je Route erzeugt
// scripts/prerender-meta.mjs beim Build.

const BASIS = 'https://marc-poenisch.de';

// Muss mit SEITEN in scripts/prerender-meta.mjs übereinstimmen.
const BESCHREIBUNGEN: Record<string, string> = {
  '/': 'Vertriebspraxis und drei Arbeitsproben zu CRM-Dashboards, Lead-Routing mit n8n und HubSpot sowie KI-Prospecting.',
  '/leadpilot': 'Die LeadPilot-Projektchronik: von der Geschäftsidee über Marketing, Unternehmensdaten und Pitch bis zu Dashboard und Designsystem.',
  '/nachweise': 'Qualifikationen und Originalnachweise zu CRM, Vertrieb, Reporting und KI – mit Art des Nachweises und Filterung nach Thema.',
  '/hinweise': 'Impressum, Datenschutz und Hinweise zu Beispieldaten, KI-Unterstützung und Nachweisen im Portfolio von Marc Pönisch.',
  '/cases/leadpilot': 'Dashboard-CRM für ein fiktives B2B-SaaS-Unternehmen: Funnel, Lead-Übergabe, Unit Economics und Kundenbindung als Arbeitsprobe.',
  '/cases/lead-routing': 'Routing-Prototyp: Anfragen prüfen, Dubletten erkennen und genau eine Folgeaufgabe vorbereiten – getestet mit n8n und HubSpot.',
  '/cases/ki-prospecting': 'Priorisierung mit erklärbaren Regeln: 50 synthetische Profile, sechs Kriterien und ein lokaler KI-Schritt für Kontext und Kontaktentwürfe.',
};

// Seiten, die bewusst nicht in den Suchindex sollen (Impressum mit Wohnanschrift).
// Muss mit `noindex: true` in SEITEN (scripts/prerender-meta.mjs) übereinstimmen.
const OHNE_INDEX = new Set(['/hinweise']);

function setzeMeta(attribut: 'name' | 'property', schluessel: string, inhalt: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribut}="${schluessel}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribut, schluessel);
    document.head.append(element);
  }
  element.setAttribute('content', inhalt);
}

// React Router akzeptiert abschließende Schrägstriche auch bei bekannten Seiten.
export function normalisiereSeoPfad(pfad: string) {
  return pfad.replace(/\/+$/, '') || '/';
}

export function setSeo(pfad: string, titel: string) {
  pfad = normalisiereSeoPfad(pfad);
  const bekannt = Object.hasOwn(BESCHREIBUNGEN, pfad);
  const beschreibung = BESCHREIBUNGEN[pfad] ?? 'Marc Pönisch aus Leipzig – B2B-Vertrieb & CRM.';
  const url = `${BASIS}${pfad === '/' ? '/' : pfad}`;
  document.title = titel;
  setzeMeta('name', 'description', beschreibung);
  setzeMeta('property', 'og:title', titel);
  setzeMeta('property', 'og:description', beschreibung);
  setzeMeta('property', 'og:url', url);
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.append(canonical);
  }
  canonical.href = url;
  let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (bekannt && !OHNE_INDEX.has(pfad)) {
    robots?.remove();
  } else if (bekannt) {
    // Bekannte Seite ohne Index: noindex, Canonical bleibt.
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.append(robots);
    }
    robots.content = 'noindex';
  } else {
    // Unbekannte Adresse (404-Ansicht): nicht in den Index aufnehmen.
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.append(robots);
    }
    robots.content = 'noindex';
    canonical.remove();
  }
}
