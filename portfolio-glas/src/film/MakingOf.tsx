import { ChevronDown } from 'lucide-react';
import zahlen from './making-of.json';
import halle from './making-of/halle.avif';
import glas from './making-of/glas.avif';
import fertig from './making-of/fertig.avif';

export default function MakingOf() {
  return <section id="making-of" className="making-of" aria-labelledby="making-of-titel">
    <details>
      <summary><h2 id="making-of-titel">Making-of: Wie dieser Film entstanden ist</h2><ChevronDown size={22} aria-hidden="true" /></summary>
      <div className="making-of-inhalt">
        <div className="making-of-text">
          <p>Der Film ist kein gekauftes Video. Ein KI-Coding-Agent hat die Szenen als Programm für die 3D-Software Blender geschrieben, mein Mac hat jedes Bild einzeln gerechnet. Beim Scrollen blättert die Seite durch diese Bilder.</p>
          <p>Idee, Auswahl und Abnahme lagen bei mir: Glas statt Baustofflager, ein roter Ziegel als Wegweiser, ein Block je Lead. Abgenommen habe ich in drei Stufen: erst sechs Standbilder, dann ein grober Film, zuletzt die volle Qualität.</p>
        </div>
        <dl className="making-of-zahlen">{zahlen.map(z => <div key={z.was}><dt>{z.was}</dt><dd>{z.wert}</dd></div>)}</dl>
        <div className="making-of-bilder">
          <figure><img src={halle} alt="Erster Versuch: Ziegel in einer Lagerhalle" loading="lazy" width="960" height="540" /><figcaption>Erster Versuch in einer Halle, verworfen</figcaption></figure>
          <figure><img src={glas} alt="Frühe Probe mit überstrahlten Glasblöcken" loading="lazy" width="960" height="540" /><figcaption>Frühe Glasprobe, noch überstrahlt</figcaption></figure>
          <figure><img src={fertig} alt="Fertiges Filmbild mit Glasmauer und rotem Ziegel" loading="lazy" width="960" height="540" /><figcaption>Bild aus dem fertigen Film</figcaption></figure>
        </div>
      </div>
    </details>
  </section>;
}
