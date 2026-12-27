import { useSyncExternalStore } from 'react';

// Film oder ruhige Fassung. Beim Vorrendern und beim Übernehmen gilt immer „film“,
// danach entscheidet die Systemeinstellung und schließlich der Schalter in der Leiste.
export type Modus = 'film' | 'ruhig';
let modus: Modus = 'film';
let geprueft = false;
const hoerer = new Set<() => void>();

export function setModus(neu: Modus) { modus = neu; hoerer.forEach(h => h()); }

export function modusPruefen() {
  if (geprueft) return; geprueft = true;
  const verbindung = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || verbindung?.saveData || !('createImageBitmap' in window)) setModus('ruhig');
}

export const useModus = () => useSyncExternalStore(h => { hoerer.add(h); return () => { hoerer.delete(h); }; }, () => modus, () => 'film' as Modus);
