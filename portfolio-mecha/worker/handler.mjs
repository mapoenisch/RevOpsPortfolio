import { apiKatalog, discoveryLinks } from './discovery.mjs';
import { API_KATALOG, BASIS, OPENAPI } from './routes.mjs';

function qualitaet(teil) {
  const [typ, ...parameter] = teil.trim().toLowerCase().split(';');
  const q = parameter.find(wert => /^\s*q\s*=/.test(wert));
  const wert = q === undefined ? 1 : Number(q.split('=')[1]);
  return [typ.trim(), Number.isFinite(wert) && wert >= 0 && wert <= 1 ? wert : 0];
}

export function bevorzugtMarkdown(accept) {
  if (!accept) return false;
  const typen = new Map(accept.split(',').map(qualitaet));
  const markdown = typen.get('text/markdown') ?? 0;
  const html = typen.get('text/html') ?? typen.get('text/*') ?? typen.get('*/*') ?? 0;
  return markdown > 0 && markdown >= html;
}

function linkWerte(pfad) {
  return [...discoveryLinks(), `<${BASIS}${pfad}>; rel="canonical"`];
}

function ergaenzeLinks(headers, werte) {
  const vorhanden = headers.get('Link');
  headers.set('Link', [...(vorhanden ? [vorhanden] : []), ...werte].join(', '));
}

export function portfolioHandler(seiten) {
  return {
    async fetch(request, env) {
      const pfad = new URL(request.url).pathname;
      const lesend = ['GET', 'HEAD'].includes(request.method);

      if (pfad === API_KATALOG && lesend) {
        return new Response(request.method === 'HEAD' ? null : `${JSON.stringify(apiKatalog(), null, 2)}\n`, {
          headers: {
            'Content-Type': 'application/linkset+json',
            'Cache-Control': 'public, max-age=0, must-revalidate',
            'Link': `<${BASIS}${OPENAPI}>; rel="service-desc"; type="application/json"`,
            'X-Content-Type-Options': 'nosniff',
          },
        });
      }

      if (!Object.hasOwn(seiten, pfad) || !lesend) {
        return env.ASSETS.fetch(request);
      }

      if (bevorzugtMarkdown(request.headers.get('Accept'))) {
        return new Response(request.method === 'HEAD' ? null : seiten[pfad], {
          headers: {
            'Content-Type': 'text/markdown; charset=utf-8',
            'Cache-Control': 'public, max-age=0, must-revalidate',
            'Vary': 'Accept',
            'Link': linkWerte(pfad).join(', '),
            'X-Content-Type-Options': 'nosniff',
          },
        });
      }

      const antwort = await env.ASSETS.fetch(request);
      const headers = new Headers(antwort.headers);
      const vary = headers.get('Vary')?.split(',').map(wert => wert.trim().toLowerCase()) ?? [];
      if (!vary.includes('*') && !vary.includes('accept')) headers.append('Vary', 'Accept');
      ergaenzeLinks(headers, discoveryLinks());
      return new Response(antwort.body, { status: antwort.status, statusText: antwort.statusText, headers });
    },
  };
}
