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
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || verbindung?.saveData || !('createImageBitmap' in window)) { setModus('ruhig'); return; }
  // Extrem hohe Bildschirme (Suchmaschinen beim Rendern): Der Film blendet Texte nach Bildschirmhöhe aus,
  // die ruhige Fassung zeigt alle. Dieselbe Grenze steht in start.css.
  const hoch = matchMedia('(min-height: 2600px)'); let umgeschaltet = false;
  const anpassen = () => {
    if (hoch.matches && modus === 'film') { umgeschaltet = true; setModus('ruhig'); }
    else if (!hoch.matches && umgeschaltet) { umgeschaltet = false; setModus('film'); }
  };
  anpassen(); hoch.addEventListener('change', anpassen);
}

export const useModus = () => useSyncExternalStore(h => { hoerer.add(h); return () => { hoerer.delete(h); }; }, () => modus, () => 'film' as Modus);
