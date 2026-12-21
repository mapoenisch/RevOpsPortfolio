import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { PrerenderDataContext, type PrerenderData } from './prerender-data';

// Rendert eine Route als HTML. Nur für scripts/prerender-meta.mjs beim Build.
export function rendere(pfad: string, data: PrerenderData) {
  return renderToString(
    <React.StrictMode>
      <PrerenderDataContext.Provider value={data}>
        <StaticRouter location={pfad}><App /></StaticRouter>
      </PrerenderDataContext.Provider>
    </React.StrictMode>
  );
}
