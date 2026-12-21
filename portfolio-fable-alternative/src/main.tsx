import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-400-italic.css';
import '@fontsource/barlow/latin-500.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow-condensed/latin-500.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/b612-mono/latin-400.css';
import './werkplan.css';
import App from './App';
import { PrerenderDataContext, readPrerenderData } from './prerender-data';
import { WebMcp } from './webmcp';

const wurzel = document.getElementById('root')!;
const app = (
  <React.StrictMode>
    <PrerenderDataContext.Provider value={readPrerenderData()}>
      <BrowserRouter><App /><WebMcp /></BrowserRouter>
    </PrerenderDataContext.Provider>
  </React.StrictMode>
);
// Im Build steht der Seiteninhalt schon im HTML (scripts/prerender-meta.mjs) und wird übernommen;
// im Entwicklungsserver ist der Rahmen leer.
if (wurzel.hasChildNodes()) hydrateRoot(wurzel, app);
else createRoot(wurzel).render(app);
