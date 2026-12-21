import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { cases, certificates } from './content';
import { erzeugeWerkzeuge, istOeffentlicherPfad, registriereWerkzeuge } from './webmcp-tools.mjs';

type ModelContext = {
  registerTool: (werkzeug: unknown, optionen?: { signal?: AbortSignal }) => unknown;
};

function modelContext(): ModelContext | undefined {
  if (typeof document === 'undefined') return undefined;
  const kontext = (document as Document & { modelContext?: ModelContext }).modelContext;
  return kontext && typeof kontext.registerTool === 'function' ? kontext : undefined;
}

// Registriert die beiden Lese-Werkzeuge nur auf den öffentlichen
// Portfolio-Routen und meldet sie beim Routenwechsel wieder ab.
export function WebMcp() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!istOeffentlicherPfad(pathname)) return;
    const kontext = modelContext();
    if (!kontext) return;
    const controller = new AbortController();
    registriereWerkzeuge(kontext, erzeugeWerkzeuge({ cases, certificates }), controller.signal);
    return () => controller.abort();
  }, [pathname]);
  return null;
}
