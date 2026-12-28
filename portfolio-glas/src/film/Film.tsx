import { useEffect, useRef } from 'react';
import markenDaten from './marken.json';
import { ENDE, Lager, START, type Format } from './lager';
import posterQuer from './standbilder/quer-15.avif';
import posterHoch from './standbilder/hoch-15.avif';

/* Welche Stelle der Seite zeigt welches Filmbild?
   [Abschnitt, Abstand in Bildschirmhöhen-Prozent, Filmschritt, ab Unterkante?]
   Flache Stücke sind Lesepausen: Der Film steht, der Text läuft. */
const WEG: [string, number, number, boolean?][] = [
  ['einstieg', 0, 15], ['einstieg', 30, 18], ['einstieg', 205, 36],
  ['szene-leadpilot', 40, 84], ['szene-leadpilot', 320, 128], ['szene-leadpilot', 355, 130], ['szene-leadpilot', 430, 150],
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
const RUHE = [192, 241, 268, 300];
const AUSLAUF = 12;
/* Haltepunkte im Funnel (Abschnitt, Abstand, Filmschritt wie in WEG): 1.776 Leads bis 47 Neukunden.
   Eine kurze Scrollbewegung führt zum nächsten, eine lange oder kräftige über mehrere hinweg.
   Am ersten und am letzten hält jede Bewegung an. */
const HALTE: [string, number, number][] = [
  ['szene-leadpilot', 40, 84], ['szene-leadpilot', 110, 95], ['szene-leadpilot', 180, 107], ['szene-leadpilot', 250, 117], ['szene-leadpilot', 320, 128],
];
const TEMPO_FUNNEL = 15; // eine Stufe dauert so rund eine Sekunde: Man sieht, wie die Blöcke fallen
/* So viele Scroll-Pixel braucht eine Bewegung für den zweiten und für jeden weiteren Haltepunkt.
   Ein normaler Wisch auf dem Trackpad bringt mit Schwung rund 1.000 Pixel und soll nur eine Stufe weit führen. */
const WEITER_AB = 1300; const WEITER_JE = 500;
/* „Drei Arbeitsproben“ läuft zwischen diesen Filmschritten durchs Bild. Der Text hängt am Film statt an der Seite:
   So ist er beim schnellen Scrollen schneller, aber nie zu schnell zum Lesen. Beim Scrollen hält hier nichts an;
   wer aufhört, bei dem bleibt die Überschrift in der Bildmitte stehen.
   Erst danach erscheint das CRM-Dashboard, und mit ihm steht die Mauer. */
const DURCHLAUF = [38, 75];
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
    let halte: [number, number][] = []; let auftaktY = Infinity; let finger = false;
    let zielNr = -1; let haltNr = -1; let soll = 0; let versatzY = 0; let ankunft = 0; // Fahrt zu einem Haltepunkt und Stand darauf
    let weiter = false; // Überschrift stand schon in der Mitte: Die nächste Bewegung führt aus dem Durchlauf hinaus
    let ausklang = false; // Trackpad schickt nur noch Restschwung: zählt als aufgehört
    let ruheY = -1; let ruheSeit = 0; // Seite steht mit der Überschrift in der Mitte, Restschwung schiebt sie nicht weg
    let versatz = 0; // Abstand des Films zur Seite nach einer Umkehr
    let letztesRad = 0; let radRichtung = 0; let geste = 0; let menge = 0; let spitze = 0; let schnitt = 0; let stufen = 0;

    const lage = () => {
      const [bb, bh] = masse[format];
      if (format === 'hoch') { const h = Math.min(H * .66, B * bh / bb); const s = Math.max(B / bb, h / bh); return { b: bb * s, h: bh * s, x: (B - bb * s) / 2, y: Math.min(0, (h - bh * s) / 2), unten: h }; }
      const s = Math.max(B / bb, H / bh); return { b: bb * s, h: bh * s, x: (B - bb * s) * (B / H < 16 / 9 ? .72 : .5), y: (H - bh * s) / 2, unten: H };
    };
    /** Rechnet in einer Liste [a, b] von a nach b um (von = 0) oder zurück (von = 1). */
    const umrechnen = (liste: [number, number][], wert: number, von: 0 | 1) => {
      const nach = von ? 0 : 1; if (wert <= liste[0][von]) return liste[0][nach];
      for (let i = 1; i < liste.length; i++) if (wert <= liste[i][von]) { const a = liste[i - 1]; const b = liste[i]; return a[nach] + (b[nach] - a[nach]) * (wert - a[von]) / Math.max(.001, b[von] - a[von]); }
      return liste[liste.length - 1][nach];
    };
    const innen = (y: number) => halte.length > 1 && y >= halte[0][0] - 2 && y <= halte[halte.length - 1][0] + 2;
    const bildBei = (y: number) => innen(y) ? umrechnen(halte, y, 0) : punkte.length ? umrechnen(punkte, y, 0) : START;
    const zielbild = () => Math.max(START, Math.min(ENDE, bildBei(window.scrollY) + versatz));
    const durchlauf = document.querySelector<HTMLElement>('#arbeitsproben .szene-text');
    /** Filmschritt, bei dem die Überschrift mittig steht (am Handy mittig unter dem Film). */
    const mitte = () => {
      const h = durchlauf?.offsetHeight ?? 0; const oben = format === 'hoch' ? H * .4 : -h;
      const lage = format === 'hoch' ? Math.max(H * .53, H * .7 - h / 2) : (H - h) / 2;
      return DURCHLAUF[0] + (DURCHLAUF[1] - DURCHLAUF[0]) * (H - lage) / (H - oben);
    };
    const texte = () => {
      const y = window.scrollY;
      for (const s of szenen) {
        const v = (y - s.offsetTop) / vh; const frei = s.id === 'einstieg' ? ist < DURCHLAUF[0] + 1 : s.id !== 'szene-leadpilot' || ist > DURCHLAUF[1];
        s.classList.toggle('an', frei && v >= Number(s.dataset.von) && v <= Number(s.dataset.bis));
      }
      if (!durchlauf) return;
      const t = (ist - DURCHLAUF[0]) / (DURCHLAUF[1] - DURCHLAUF[0]); const da = t > 0 && t < 1; if (!da) { weiter = false; durchlauf.style.opacity = '0'; return; } // unsichtbar, für Vorleseprogramme aber da
      // Am Handy liegt der Film oben: Dort blendet der Text aus, bevor er über die Blöcke läuft.
      const oben = format === 'hoch' ? H * .4 : -durchlauf.offsetHeight; const lage = H + (oben - H) * t;
      durchlauf.style.transform = `translateY(${lage.toFixed(1)}px)`; durchlauf.style.opacity = format === 'hoch' ? String(Math.max(0, Math.min(1, (lage - oben) / (H * .12)))) : '1';
    };
    const zeichnen = (ziel: number) => {
      texte();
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
      let ziel = zielNr >= 0 ? halte[zielNr][1] : zielbild();
      if (rast !== null) { if ((rast - ziel) * richtung <= 0) rast = null; else ziel = rast; }
      const weg = ziel - ist; const funnel = zielNr >= 0 && ist > halte[0][1] - 1 && ist < halte[halte.length - 1][1] + 1;
      const durch = ist > DURCHLAUF[0] - 2 && ist < DURCHLAUF[1] + 2;
      const hoechst = durch ? 12 + Math.max(0, Math.abs(weg) - 12) * .35 : funnel ? TEMPO_FUNNEL + Math.max(0, Math.abs(weg) - 12) * .5 : TEMPO + Math.max(0, Math.abs(weg) - ABSTAND) * 4;
      const wunsch = Math.max(-hoechst, Math.min(hoechst, weg * (funnel ? 5 : 2.6)));
      schwung += (wunsch - schwung) * (1 - Math.exp(-(funnel ? 14 : 9) * dt)); ist = Math.max(START, Math.min(ENDE, ist + schwung * dt));
      if (zielNr >= 0) {
        // Im Funnel führt der Film die Seite, nicht umgekehrt: So bleiben Text und Bild zusammen.
        versatzY *= Math.exp(-8 * dt); const da = Math.abs(ziel - ist) < .15 && Math.abs(versatzY) < 1;
        soll = da ? halte[zielNr][0] : Math.round(umrechnen(halte, ist, 1) + versatzY);
        if (Math.abs(window.scrollY - soll) >= 1) window.scrollTo({ top: soll, behavior: 'instant' });
        if (da) { haltNr = zielNr; zielNr = -1; ankunft = jetzt; }
      }
      if (zielNr < 0 && Math.abs(ziel - ist) < .15 && Math.abs(schwung) < 1.2) { ist = ziel; schwung = 0; uhr = 0; laeuft = false; if (Math.abs(ist - mitte()) < .5) weiter = true; }
      zeichnen(ziel); if (laeuft) takt = requestAnimationFrame(schritt);
    };
    const wecken = () => { if (!laeuft) { laeuft = true; takt = requestAnimationFrame(schritt); } };
    const messen = () => {
      const einstieg = document.getElementById('einstieg'); if (!einstieg) return;
      vh = einstieg.offsetHeight / 300; // Der Abschnitt ist 300vh hoch: unabhängig von der Adressleiste am Handy
      B = wurzel.clientWidth; H = c.clientHeight; dichte = Math.min(format === 'hoch' ? 2 : 1.5, window.devicePixelRatio || 1);
      const neu: Format = B / H < 1 ? 'hoch' : 'quer';
      if (!lager || neu !== format) { lager?.schliessen(); format = neu; dichte = Math.min(format === 'hoch' ? 2 : 1.5, window.devicePixelRatio || 1); const eigenes = new Lager(format, () => { zuletzt = -1; wecken(); }); lager = eigenes; void eigenes.laden(() => ist); }
      const cb = Math.round(B * dichte); const ch = Math.round(H * dichte); if (c.width !== cb || c.height !== ch) { c.width = cb; c.height = ch; }
      let tiefste = 0;
      punkte = WEG.flatMap(([id, ab, bild, unten]) => { const e = document.getElementById(id); if (!e) return []; tiefste = Math.max(tiefste, (unten ? e.offsetTop + e.offsetHeight - 100 * vh : e.offsetTop) + ab * vh); return [[tiefste, bild] as [number, number]]; });
      halte = HALTE.flatMap(([id, ab, bild]) => { const e = document.getElementById(id); return e ? [[Math.round(e.offsetTop + ab * vh), bild] as [number, number]] : []; });
      const auftakt = document.getElementById('arbeitsproben'); auftaktY = auftakt ? auftakt.offsetTop : Infinity;
      zuletzt = -1; texte(); wecken();
    };
    const naechster = (y: number, r: number) => r > 0 ? halte.findIndex(h => h[0] > y + 2) : halte.filter(h => h[0] < y - 2).length - 1;
    /** Richtungswechsel: Der Film läuft sofort von dort zurück, wo er gerade ist. */
    const wenden = (r: number) => {
      if (r === richtung) return;
      richtung = r; rast = null; schwung *= .2; versatz = Math.max(-40, Math.min(40, ist - bildBei(window.scrollY)));
      // Mitten im Durchlauf umgekehrt: gleich zurück, nicht erst nach der Scrollpause. Liegt die Mitte noch vor uns, zunächst bis dorthin.
      if (ist > DURCHLAUF[0] - 1 && ist < DURCHLAUF[1] + 6) {
        if ((mitte() - ist) * r > .6) { weiter = false; rast = mitte(); } else { weiter = true; rast = r > 0 ? halte[0]?.[1] ?? null : DURCHLAUF[0] - 2; }
        wecken();
      }
    };
    const fahren = (nr: number) => {
      if (zielNr < 0) { soll = window.scrollY; versatzY = soll - umrechnen(halte, ist, 1); }
      clearTimeout(pause); zielNr = nr; haltNr = -1; rast = null; versatz = 0; richtung = halte[nr][0] >= soll ? 1 : -1; wecken();
    };
    /** Eine kräftige Bewegung reicht bis zum CRM-Dashboard, der Film ist aber noch bei der Überschrift: Endet sie jetzt, bleibt die Überschrift stehen. */
    const nachsehen = (immer = false) => { if (!weiter && (immer || !ausklang) && ist < DURCHLAUF[1]) { clearTimeout(pause); pause = window.setTimeout(auslaufen, 300); } };
    const freigeben = () => { zielNr = -1; haltNr = -1; };
    /** Finger, Maustaste oder Tastatur übernehmen sofort. */
    const loslassen = () => { letztesRad = 0; ruheY = -1; ausklang = false; if (zielNr >= 0) { clearTimeout(pause); pause = window.setTimeout(auslaufen, 400); } freigeben(); };
    /** Offenes Menü: Der Header sperrt das Scrollen, dann bewegt auch der Film die Seite nicht. */
    const gesperrt = () => document.body.style.overflow === 'hidden';
    const rad = (e: WheelEvent) => {
      if (gesperrt() || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const halt = () => { if (e.cancelable) e.preventDefault(); };
      const jetzt = performance.now(); const luecke = jetzt - letztesRad; const y = window.scrollY; const r = Math.sign(e.deltaY);
      const a = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? H : 1);
      const drin = zielNr >= 0 || innen(y);
      if (a < 4 && (r !== radRichtung || luecke > 140)) { if (drin) halt(); return; } // Nachzittern des Trackpads
      letztesRad = jetzt;
      // Restschwung wird nur schwächer. Eine Pause, eine Umkehr oder neuer Druck ist eine neue Bewegung.
      const dreht = r !== radRichtung; const druck = jetzt - geste > 450 && a > schnitt * 2.2 + 12;
      const anhaltend = zielNr < 0 && haltNr >= 0 && jetzt - ankunft > 700 && a > spitze * .6;
      const neu = dreht || luecke > 140 || druck || anhaltend || ruheY >= 0 && jetzt - ruheSeit > 1200 && a >= 12;
      if (neu) { ruheY = -1; geste = jetzt; menge = 0; spitze = 0; schnitt = a; stufen = 0; radRichtung = r; } else schnitt = schnitt * .8 + a * .2;
      menge += a; spitze = Math.max(spitze, a); ausklang = spitze > 30 && a < spitze * .2;
      if (ruheY >= 0) { halt(); return; }
      if (!drin) {
        wenden(r); if (halte.length < 2) return;
        const rand = r > 0 ? 0 : halte.length - 1; const bis = (halte[rand][0] - y) * r;
        if (bis > 0 && bis <= a + 40) { halt(); stufen = Infinity; fahren(rand); if (r > 0) nachsehen(true); }
        return;
      }
      if (zielNr === 0 && r > 0 && ist < halte[0][1] - 1) { stufen = Infinity; halt(); nachsehen(); return; } // noch unterwegs zum festen ersten Haltepunkt: Diese Bewegung endet dort
      if (neu) {
        const ort = zielNr < 0 ? y : r === richtung ? halte[zielNr][0] : umrechnen(halte, ist, 1);
        const nach = naechster(ort, r);
        if (nach < 0) { if (zielNr >= 0 && r === richtung) { halt(); return; } wenden(r); freigeben(); return; }
        wenden(r); stufen = 1; halt(); fahren(nach); return;
      }
      if (haltNr < 0 && zielNr < 0) { if (stufen === 0) return; }
      halt();
      for (; stufen < 1 + Math.floor((menge - WEITER_AB) / WEITER_JE + 1) && stufen < halte.length; stufen++) {
        const nach = naechster(zielNr >= 0 ? halte[zielNr][0] : y, r); if (nach < 0) break; fahren(nach);
      }
    };
    const auslaufen = () => {
      if (finger || gesperrt()) { pause = window.setTimeout(auslaufen, 100); return; }
      const y = window.scrollY;
      // Aufgehört zu scrollen, während die Überschrift läuft: Sie bleibt in der Bildmitte stehen. Stand sie dort schon oder ist sie fast hinaus, geht es in Scrollrichtung weiter.
      if (halte.length && (zielNr === 0 && richtung > 0 || zielNr < 0 && y > auftaktY - 90 * vh && y < halte[0][0] - 2)) {
        const m = mitte(); const ort = Math.round(umrechnen(punkte, m, 1));
        if (zielNr < 0 && Math.abs(y - ort) <= 2 && Math.abs(ist - m) < 1) return;
        if (!weiter && (ist - m) * richtung < 11) { freigeben(); rast = null; versatz = 0; hoehe = ort; ruheY = ort; ruheSeit = performance.now(); window.scrollTo({ top: ort, behavior: 'instant' }); wecken(); }
        else if (richtung > 0) { if (zielNr < 0) fahren(0); } else window.scrollTo({ top: auftaktY - 100 * vh, behavior: 'smooth' });
        return;
      }
      if (innen(y)) { const nach = naechster(y, richtung); if (nach >= 0 && !halte.some(h => Math.abs(h[0] - y) <= 2)) fahren(nach); return; }
      const ziel = zielbild(); const naechste = RUHE.filter(n => (n - ziel) * richtung > 0 && Math.abs(n - ziel) <= AUSLAUF);
      if (naechste.length) { rast = richtung > 0 ? naechste[0] : naechste[naechste.length - 1]; wecken(); }
    };
    const scrollen = () => {
      const y = window.scrollY; const vorher = hoehe; const sprung = y - vorher; hoehe = y;
      const satz = Math.abs(sprung) > 150 * vh; const amRad = performance.now() - letztesRad < 300;
      if (zielNr >= 0) { if (Math.abs(y - soll) < 100 * vh) { texte(); wecken(); return; } freigeben(); }
      // Schwung, den der Browser nicht mehr abgeben kann, darf die Seite nicht vom Haltepunkt schieben.
      if (haltNr >= 0) { const fest = halte[haltNr][0]; if (Math.abs(y - fest) <= 1) { texte(); return; } if (amRad && !satz) { hoehe = fest; window.scrollTo({ top: fest, behavior: 'instant' }); return; } haltNr = -1; }
      if (ruheY >= 0) { if (Math.abs(y - ruheY) <= 1) { texte(); return; } if (amRad && !satz) { hoehe = ruheY; window.scrollTo({ top: ruheY, behavior: 'instant' }); return; } ruheY = -1; }
      // Mit dem Rad über den ersten oder letzten Haltepunkt gefahren: dort anhalten.
      if (amRad && halte.length > 1) { const nr = sprung > 0 ? 0 : halte.length - 1; const rand = halte[nr][0]; if ((vorher - rand) * sprung < 0 && (y - rand) * sprung > 0 && Math.abs(vorher - rand) > 2) { stufen = Infinity; soll = rand; fahren(nr); versatzY = 0; if (sprung > 0) nachsehen(true); return; } }
      // Ein Satz über mehr als anderthalb Bildschirme ist kein Scrollen (z. B. „Zurück“): gleich dort weitermachen.
      if (satz) { versatz = 0; weiter = false; ist = zielbild(); schwung = 0; rast = null; richtung = sprung > 0 ? 1 : -1; }
      else if (sprung) {
        if (!amRad) wenden(sprung > 0 ? 1 : -1);
        // Nach einer Umkehr finden Film und Seite beim Weiterscrollen wieder zusammen, ohne dass der Film kehrtmacht.
        const lauf = bildBei(y) - bildBei(vorher); versatz = Math.sign(versatz) * Math.max(0, Math.abs(versatz) - Math.abs(lauf) * .5);
      }
      if (!(ausklang && amRad && y > auftaktY - 90 * vh && y < (halte[0]?.[0] ?? 0))) { clearTimeout(pause); pause = window.setTimeout(auslaufen, innen(y) ? 140 : 400); }
      texte(); wecken();
    };
    messen(); ist = zielbild();
    const groesse = new ResizeObserver(messen); groesse.observe(document.body); groesse.observe(c);
    const tippen = (e: TouchEvent) => { finger = e.touches.length > 0; if (e.type === 'touchstart') loslassen(); };
    window.addEventListener('scroll', scrollen, { passive: true }); window.addEventListener('wheel', rad, { passive: false });
    window.addEventListener('pointerdown', loslassen); window.addEventListener('keydown', loslassen);
    for (const art of ['touchstart', 'touchend', 'touchcancel'] as const) window.addEventListener(art, tippen, { passive: true });
    return () => { cancelAnimationFrame(takt); clearTimeout(pause); groesse.disconnect(); window.removeEventListener('scroll', scrollen); window.removeEventListener('wheel', rad);
      window.removeEventListener('pointerdown', loslassen); window.removeEventListener('keydown', loslassen);
      for (const art of ['touchstart', 'touchend', 'touchcancel'] as const) window.removeEventListener(art, tippen);
      lager?.schliessen(); wurzel.classList.remove('film-an'); szenen.forEach(s => s.classList.remove('an')); durchlauf?.removeAttribute('style'); };
  }, []);
  return <div className="film" aria-hidden="true">
    <picture className="film-poster"><source media="(max-aspect-ratio: 1/1)" srcSet={posterHoch} width="720" height="960" /><img src={posterQuer} alt="" width="1920" height="1080" fetchPriority="high" /></picture>
    <canvas ref={leinwand} />
    <div ref={marken}>{MARKEN.map(([name, text]) => <span className="marke" key={name}>{text}</span>)}</div>
  </div>;
}
