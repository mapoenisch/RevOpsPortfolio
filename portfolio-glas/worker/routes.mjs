export const BASIS = 'https://marc-poenisch.de';

// Nur die öffentlichen, indexierbaren Seiten aus der Sitemap.
export const MARKDOWN_ROUTES = [
  '/',
  '/leadpilot',
  '/nachweise',
  '/cases/leadpilot',
  '/cases/lead-routing',
  '/cases/ki-prospecting',
];

// Vom Worker erzeugte Discovery-Ressource (RFC 9727).
export const API_KATALOG = '/.well-known/api-catalog';

// Maschinenlesbare Beschreibung des vorhandenen Cloudflare-Suchendpunkts.
export const OPENAPI = '/.well-known/portfolio-search.openapi.json';

// Alle Pfade, die der Worker zuerst bedienen muss. Die übrigen
// Discovery-Dateien liegen als statische Assets unter inhalte/public.
export const WORKER_ROUTES = [...MARKDOWN_ROUTES, API_KATALOG];
