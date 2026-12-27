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

  constructor(private format: Format, private melden: () => void) {
    this.fein = plan[format].fein;
    this.grenze = format === 'quer' ? 44 : 60;
  }

  /** Erst die groben Bilder aller Szenen, dann die feinen ab der Szene, in der man gerade ist. */
  async laden(schritt: () => number) {
    const szene = () => Math.max(0, plan.grenzen.findIndex((g, i) => i > 0 && schritt() < g) - 1);
    const zahl = plan.grenzen.length - 1;
    const naechste = (teil: 'a' | 'b') => {
      const hier = szene();
      return Array.from({ length: zahl }, (_, i) => (hier + i) % zahl).find(s => !this.geladen.has(`${s}-${teil}`));
    };
    for (const teil of ['a', 'b'] as const) {
      for (let s = naechste(teil); s !== undefined; s = naechste(teil)) {
        this.geladen.add(`${s}-${teil}`);
        await this.paket(`./pakete/${this.format}-${s}-${teil}.bin`);
        if (this.abbruch.signal.aborted) return;
      }
    }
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
