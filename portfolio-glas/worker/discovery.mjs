import { API_KATALOG, BASIS, OPENAPI } from './routes.mjs';

// RFC 9727: Link-Header und API-Katalog zeigen auf dieselben Ressourcen.
export const SUCHANFANG = `${BASIS}/.well-known/search`;

export function discoveryLinks() {
  return [
    `<${BASIS}${API_KATALOG}>; rel="api-catalog"; type="application/linkset+json"`,
    `<${BASIS}${OPENAPI}>; rel="service-desc"; type="application/json"`,
  ];
}

// Linkset-Format application/linkset+json: ein Kontextobjekt mit Anker
// (der tatsächlichen Suche) und ihren maschinenlesbaren Beschreibungen.
export function apiKatalog() {
  return {
    linkset: [
      {
        anchor: SUCHANFANG,
        'service-desc': [
          { href: `${BASIS}${OPENAPI}`, type: 'application/json' },
        ],
      },
    ],
  };
}
