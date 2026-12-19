import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';

// Rendert eine Route als HTML. Nur für scripts/prerender-meta.mjs beim Build.
export function rendere(pfad: string) {
  return renderToString(<React.StrictMode><StaticRouter location={pfad}><App /></StaticRouter></React.StrictMode>);
}
