import plan from './film.json';

// Lädt die Filmpakete und hält nur die Bilder entpackt, die gleich gebraucht werden.
// Alle Bilder entpackt wären mehrere Gigabyte, deshalb gibt es die Obergrenze.
const pakete = import.meta.glob<string>('./pakete/*.bin', { query: '?url', import: 'default', eager: true });

export type Format = 'quer' | 'hoch';
export const START = plan.start;
export const ENDE = plan.ende;

export class Lager {
  readonly fein: number;
  private roh = new Map<number, Blob>();
  private fertig = new Map<number, ImageBitmap>();
  private laufend = new Set<number>();
  private geladen = new Set<string>();
  private abbruch = new AbortController();
  private mitte = 0;
  private grenze: number;
  private zahl = plan.grenzen.length - 1;
  private grobDa = false;
  private holtFein = false;
  private feinAb = -1;

  constructor(private format: Format, private melden: () => void) {
    this.fein = plan[format].fein;
    this.grenze = format === 'quer' ? 44 : 60;
  }

  /** Lädt die groben Bilder aller Szenen, danach die feinen, die beim Scrollen angefordert wurden. */
  async laden(schritt: () => number) {
    for (;;) {
      const hier = this.szene(schritt());
      const s = Array.from({ length: this.zahl }, (_, i) => (hier + i) % this.zahl).find(n => !this.geladen.has(`${n}-a`));
      if (s === undefined) break;
      await this.holen(s, 'a');
      if (this.abbruch.signal.aborted) return;
    }
    this.grobDa = true;
    void this.feineHolen();
  }

  /** Feine Bilder nur für die Szene, in der man gerade ist, und die nächste. Erst aufrufen, wenn gescrollt wurde. */
  feinAnfordern(schritt: number) {
    const hier = this.szene(schritt); if (hier === this.feinAb) return;
    this.feinAb = hier; void this.feineHolen();
  }

  private async feineHolen() {
    if (!this.grobDa || this.holtFein) return;
    this.holtFein = true;
    for (;;) {
      // Nach jedem Paket neu entscheiden: Wer schnell weiterscrollt, überspringt Szenen dazwischen.
      const s = this.feinAb < 0 ? undefined : [this.feinAb, this.feinAb + 1].find(n => n < this.zahl && !this.geladen.has(`${n}-b`));
      if (s === undefined || this.abbruch.signal.aborted) break;
      await this.holen(s, 'b');
    }
    this.holtFein = false;
  }

  private szene(schritt: number) { return Math.max(0, plan.grenzen.findIndex((g, i) => i > 0 && schritt < g) - 1); }

  private holen(szene: number, teil: 'a' | 'b') {
    this.geladen.add(`${szene}-${teil}`);
    return this.paket(`./pakete/${this.format}-${szene}-${teil}.bin`);
  }

  private async paket(name: string) {
    const adresse = pakete[name]; if (!adresse) return;
    try {
      const antwort = await fetch(adresse, { signal: this.abbruch.signal }); if (!antwort.ok) return;
      const daten = await antwort.arrayBuffer();
      const kopf = new DataView(daten).getUint32(0, true);
      const liste: [number, number][] = JSON.parse(new TextDecoder().decode(new Uint8Array(daten, 4, kopf)));
      let ab = 4 + kopf;
      for (const [nr, bytes] of liste) { this.roh.set(nr, new Blob([new Uint8Array(daten, ab, bytes)], { type: 'image/avif' })); ab += bytes; }
      this.vorbereiten(this.mitte, 1);
    } catch { /* Ohne Netz bleibt das zuletzt gezeigte Bild stehen, der Text funktioniert weiter. */ }
  }

  /** Entpackt das gewünschte Bild und die nächsten in Scrollrichtung. */
  vorbereiten(nr: number, richtung: number) {
    this.mitte = nr;
    const wunsch = [nr];
    for (let i = 1; i <= 14; i++) { wunsch.push(nr + i * richtung); if (i <= 4) wunsch.push(nr - i * richtung); }
    if (!this.roh.has(nr)) { const grob = Math.round(nr / 6) * 6; wunsch.unshift(grob); wunsch.push(grob + 6 * richtung, grob + 12 * richtung); }
    for (const n of wunsch) {
      if (this.laufend.size >= 6) break;
      const blob = this.roh.get(n); if (!blob || this.fertig.has(n) || this.laufend.has(n)) continue;
      this.laufend.add(n);
      createImageBitmap(blob).then(bild => {
        if (this.abbruch.signal.aborted) { bild.close(); return; }
        this.fertig.set(n, bild); this.aufraeumen(); this.melden();
      }).catch(() => { this.roh.delete(n); }).finally(() => { this.laufend.delete(n); if (!this.abbruch.signal.aborted) this.vorbereiten(this.mitte, richtung); });
    }
  }

  private aufraeumen() {
    if (this.fertig.size <= this.grenze) return;
    const weit = [...this.fertig.keys()].sort((a, b) => Math.abs(b - this.mitte) - Math.abs(a - this.mitte));
    for (const n of weit.slice(0, this.fertig.size - this.grenze)) { this.fertig.get(n)?.close(); this.fertig.delete(n); }
  }

  /** Das nächstliegende fertige Bild. */
  bild(nr: number): { nr: number; bild: ImageBitmap } | null {
    let beste = -1; let abstand = Infinity;
    for (const n of this.fertig.keys()) { const d = Math.abs(n - nr); if (d < abstand) { abstand = d; beste = n; } }
    return beste < 0 ? null : { nr: beste, bild: this.fertig.get(beste)! };
  }

  schliessen() { this.abbruch.abort(); this.fertig.forEach(b => b.close()); this.fertig.clear(); this.roh.clear(); }
}
