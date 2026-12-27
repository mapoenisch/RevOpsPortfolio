import { useEffect, useRef } from 'react';
import markenDaten from './marken.json';
import { ENDE, Lager, START, type Format } from './lager';
import posterQuer from './standbilder/quer-15.avif';
import posterHoch from './standbilder/hoch-15.avif';

/* Welche Stelle der Seite zeigt welches Filmbild?
   [Abschnitt, Abstand in Bildschirmhöhen-Prozent, Filmschritt, ab Unterkante?]
   Flache Stücke sind Lesepausen: Der Film steht, der Text läuft. */
const WEG: [string, number, number, boolean?][] = [
  ['einstieg', 0, 15], ['einstieg', 30, 18], ['einstieg', 190, 50], ['einstieg', 240, 55], ['arbeitsproben', 45, 58],
  ['szene-leadpilot', 30, 80], ['szene-leadpilot', 90, 84], ['szene-leadpilot', 340, 127], ['szene-leadpilot', 400, 132], ['szene-leadpilot', 490, 150],
  ['szene-lead-routing', 210, 186], ['szene-lead-routing', 270, 192], ['szene-lead-routing', 360, 207],
  ['szene-ki-prospecting', 35, 214], ['szene-ki-prospecting', 195, 236], ['szene-ki-prospecting', 255, 241],
  ['profil', -70, 241], ['profil', 25, 255], ['profil', 0, 266, true], ['nachweise', 0, 268, true],
  ['kontakt', -20, 268], ['kontakt', 75, 284], ['kontakt', 120, 287], ['kontakt', 220, 297], ['kontakt', 320, 300],
];
/* Der Film hängt nicht starr am Scrollrad: Er läuft mit begrenztem Tempo hinterher und
   überbrückt so die Pause beim Nachfassen. Tempo in Filmschritten je Sekunde. */
const TEMPO = 16; // schneller erkennt man nichts mehr
const ABSTAND = 20; // liegt der Film weiter zurück, darf er schneller aufholen
/* Fertige Bilder. Endet das Scrollen kurz davor, läuft der Film bis dorthin aus. */
const RUHE = [55, 84, 132, 192, 241, 268, 300];
const AUSLAUF = 12;
/* Zahlen an den Blöcken: Text, sichtbar von/bis Filmschritt, senkrechter Versatz */
const MARKEN: [keyof (typeof markenDaten)['15'], string, number, number, number][] = [
  ['leads', '1.776 Leads', 78, 92, 0], ['mql', '516 MQL', 93.5, 103, -.035], ['sql', '192 SQL', 104.5, 113, 0], ['angebote', '108 Angebote', 114.5, 123, 0], ['kunden', '47 Neukunden', 124.5, 134, -.05],
  ['neu', '2 neu angelegt', 176, 193, .33], ['dublette', '4 Dubletten', 180, 193, 0], ['manuell', '1 manuelle Prüfung', 172, 193, 0],
];
const masse: Record<Format, [number, number]> = { quer: [1920, 1080], hoch: [720, 960] };
const daten = markenDaten as Record<string, Record<string, number[]>>;

export default function Film() {
  const leinwand = useRef<HTMLCanvasElement>(null);
  const marken = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const c = leinwand.current!; const g = c.getContext('2d', { alpha: false }); if (!g) return;
    const wurzel = document.documentElement; wurzel.classList.add('film-an');
    const schilder = [...marken.current!.children] as HTMLElement[];
    const szenen = [...document.querySelectorAll<HTMLElement>('[data-szene]')];
    let B = 0; let H = 0; let dichte = 1; let vh = 1; let format: Format = 'quer'; let lager: Lager | null = null;
    let punkte: [number, number][] = []; let ist = START; let zuletzt = -1; let laeuft = false; let takt = 0;
    let schwung = 0; let uhr = 0; let hoehe = window.scrollY; let richtung = 1; let rast: number | null = null; let pause = 0;

    const lage = () => {
      const [bb, bh] = masse[format];
      if (format === 'hoch') { const h = Math.min(H * .66, B * bh / bb); const s = Math.max(B / bb, h / bh); return { b: bb * s, h: bh * s, x: (B - bb * s) / 2, y: Math.min(0, (h - bh * s) / 2), unten: h }; }
      const s = Math.max(B / bb, H / bh); return { b: bb * s, h: bh * s, x: (B - bb * s) * (B / H < 16 / 9 ? .72 : .5), y: (H - bh * s) / 2, unten: H };
    };
    const zielbild = () => {
      const y = window.scrollY;
      for (let i = 1; i < punkte.length; i++) if (y <= punkte[i][0]) { const [a, x] = punkte[i - 1]; const [b, z] = punkte[i]; return x + (z - x) * Math.max(0, y - a) / Math.max(1, b - a); }
      return ENDE;
    };
    const zeichnen = (ziel: number) => {
      const fein = lager!.fein; const nr = Math.round(ist * fein); lager!.vorbereiten(nr, (schwung || ziel - ist) >= 0 ? 1 : -1);
      const da = lager!.bild(nr); const l = lage();
      if (da && da.nr !== zuletzt) {
        g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high';
        g.drawImage(da.bild, l.x * dichte, l.y * dichte, l.b * dichte, l.h * dichte);
        if (format === 'hoch') { const u = l.unten * dichte; const v = g.createLinearGradient(0, u * .7, 0, u * .86); v.addColorStop(0, '#0000'); v.addColorStop(1, '#000'); g.fillStyle = v; g.fillRect(0, u * .7, c.width, c.height); }
        zuletzt = da.nr; c.dataset.bild = String(da.nr); c.style.opacity = '1';
      }
      const m = daten[Math.round(ist)];
      schilder.forEach((e, i) => {
        const [name, , von, bis, versatz] = MARKEN[i]; const an = format === 'quer' && B > 860 && ist >= von && ist <= bis && !!m; e.classList.toggle('an', an);
        if (an) { const [x, y] = m[name]; const rand = e.offsetWidth / 2 + 20; e.style.transform = `translate(${Math.min(B - rand, Math.max(rand, l.x + x * l.b))}px, ${l.y + (1 - y + versatz) * l.h}px) translate(-50%, -150%)`; }
      });
    };
    const schritt = (jetzt: number) => {
      const dt = uhr ? Math.min(.05, Math.max(0, jetzt - uhr) / 1000) : 1 / 60; uhr = jetzt;
      let ziel = zielbild();
      if (rast !== null) { if ((rast - ziel) * richtung <= 0) rast = null; else ziel = rast; }
      const weg = ziel - ist; const hoechst = TEMPO + Math.max(0, Math.abs(weg) - ABSTAND) * 4;
      const wunsch = Math.max(-hoechst, Math.min(hoechst, weg * 2.6));
      schwung += (wunsch - schwung) * (1 - Math.exp(-9 * dt)); ist = Math.max(START, Math.min(ENDE, ist + schwung * dt));
      if (Math.abs(ziel - ist) < .03 && Math.abs(schwung) < .3) { ist = ziel; schwung = 0; uhr = 0; laeuft = false; }
      zeichnen(ziel); if (laeuft) takt = requestAnimationFrame(schritt);
    };
    const wecken = () => { if (!laeuft) { laeuft = true; takt = requestAnimationFrame(schritt); } };
    const texte = () => { const y = window.scrollY; for (const s of szenen) { const v = (y - s.offsetTop) / vh; s.classList.toggle('an', v >= Number(s.dataset.von) && v <= Number(s.dataset.bis)); } };
    const messen = () => {
      const einstieg = document.getElementById('einstieg'); if (!einstieg) return;
      vh = einstieg.offsetHeight / 300; // Der Abschnitt ist 300vh hoch: unabhängig von der Adressleiste am Handy
      B = wurzel.clientWidth; H = c.clientHeight; dichte = Math.min(format === 'hoch' ? 2 : 1.5, window.devicePixelRatio || 1);
      const neu: Format = B / H < 1 ? 'hoch' : 'quer';
      if (!lager || neu !== format) { lager?.schliessen(); format = neu; dichte = Math.min(format === 'hoch' ? 2 : 1.5, window.devicePixelRatio || 1); const eigenes = new Lager(format, () => { zuletzt = -1; wecken(); }); lager = eigenes; void eigenes.laden(() => ist); }
      const cb = Math.round(B * dichte); const ch = Math.round(H * dichte); if (c.width !== cb || c.height !== ch) { c.width = cb; c.height = ch; }
      let tiefste = 0;
      punkte = WEG.flatMap(([id, ab, bild, unten]) => { const e = document.getElementById(id); if (!e) return []; tiefste = Math.max(tiefste, (unten ? e.offsetTop + e.offsetHeight - 100 * vh : e.offsetTop) + ab * vh); return [[tiefste, bild] as [number, number]]; });
      zuletzt = -1; texte(); wecken();
    };
    const auslaufen = () => {
      const ziel = zielbild(); const naechste = RUHE.filter(n => (n - ziel) * richtung > 0 && Math.abs(n - ziel) <= AUSLAUF);
      if (naechste.length) { rast = richtung > 0 ? naechste[0] : naechste[naechste.length - 1]; wecken(); }
    };
    const scrollen = () => {
      const y = window.scrollY; const sprung = y - hoehe; hoehe = y;
      if (sprung) { const neu = sprung > 0 ? 1 : -1; if (neu !== richtung) { richtung = neu; rast = null; } }
      // Ein Satz über mehr als anderthalb Bildschirme ist kein Scrollen (z. B. „Zurück“): gleich dort weitermachen.
      if (Math.abs(sprung) > 150 * vh) { ist = zielbild(); schwung = 0; rast = null; }
      clearTimeout(pause); pause = window.setTimeout(auslaufen, 400); texte(); wecken();
    };
    messen(); ist = zielbild();
    const groesse = new ResizeObserver(messen); groesse.observe(document.body); groesse.observe(c);
    window.addEventListener('scroll', scrollen, { passive: true });
    return () => { cancelAnimationFrame(takt); clearTimeout(pause); groesse.disconnect(); window.removeEventListener('scroll', scrollen); lager?.schliessen(); wurzel.classList.remove('film-an'); szenen.forEach(s => s.classList.remove('an')); };
  }, []);
  return <div className="film" aria-hidden="true">
    <picture className="film-poster"><source media="(max-aspect-ratio: 1/1)" srcSet={posterHoch} width="720" height="960" /><img src={posterQuer} alt="" width="1920" height="1080" fetchPriority="high" /></picture>
    <canvas ref={leinwand} />
    <div ref={marken}>{MARKEN.map(([name, text]) => <span className="marke" key={name}>{text}</span>)}</div>
  </div>;
}
