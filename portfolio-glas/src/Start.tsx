import { useEffect, type MouseEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { cases, certificates, profile } from './content';
import { RoutingDemo } from './Demos';
import { LeadPilotTeaser } from './LeadPilotChronik';
import Film from './film/Film';
import MakingOf from './film/MakingOf';
import { modusPruefen, useModus } from './film/modus';

const standbilder = import.meta.glob<string>('./film/standbilder/*.avif', { query: '?url', import: 'default', eager: true });
const funnel = cases[0].revenue!.funnel.filter(step => !step.parallel);
const nebenzweig = cases[0].revenue!.funnel.filter(step => step.parallel);

/* Standbild für die ruhige Fassung */
function Standbild({ nr }: { nr: number }) {
  return <picture className="standbild"><source media="(max-aspect-ratio: 1/1)" srcSet={standbilder[`./film/standbilder/hoch-${nr}.avif`]} /><img src={standbilder[`./film/standbilder/quer-${nr}.avif`]} alt="" loading="lazy" width="1920" height="1080" /></picture>;
}

export function Kontakt() {
  return <>
    <div className="contact-copy">
      <h2>Gute Prozesse beginnen mit einem Gespräch.</h2>
      <p>Sie suchen jemanden, der Vertrieb aus der Praxis kennt und digitale Prozesse direkt im System umsetzt? Dann sprechen wir.</p>
      <p className="contact-mail">Per E-Mail: <a href={`mailto:${profile.email}`}>{profile.email}</a></p>
    </div>
    <div className="contact-actions">
      <a className="button" href={`mailto:${profile.email}`}>Kontakt aufnehmen <ArrowUpRight size={18} aria-hidden="true" /></a>
      <a className="contact-link" href={profile.linkedin} target="_blank" rel="noreferrer">Auf LinkedIn vernetzen <ArrowUpRight size={18} aria-hidden="true" /></a>
      <a className="contact-link" href={profile.github} target="_blank" rel="noreferrer">Projekte auf GitHub <ArrowUpRight size={18} aria-hidden="true" /></a>
    </div>
  </>;
}

/* Kamerafahrt in den Glasblock: Das Bild kommt näher, wird weiß, dahinter liegt die helle Leseseite. */
function useFahrt() {
  const navigate = useNavigate();
  return (ziel: string) => (e: MouseEvent) => {
    const c = document.querySelector<HTMLElement>('.film canvas');
    if (!c || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const weiss = document.createElement('div'); weiss.className = 'blende'; document.body.append(weiss);
    c.animate([{ transform: 'none' }, { transform: 'scale(3.4)' }], { duration: 520, easing: 'cubic-bezier(.6, 0, .9, .4)', fill: 'forwards' });
    weiss.animate([{ opacity: 0 }, { opacity: 0, offset: .35 }, { opacity: 1 }], { duration: 520, fill: 'forwards' }).finished.then(() => {
      navigate(ziel);
      requestAnimationFrame(() => weiss.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 360, easing: 'ease-out', fill: 'forwards' }).finished.then(() => weiss.remove()));
    });
  };
}

/* bis: ab hier (in Prozent der Bildschirmhöhe) blendet der Text aus. hoehe: Scrollweg der Szene. */
const szenenmass = [{ hoehe: 440, bis: 350, bild: 131 }, { hoehe: 365, bis: 285, bild: 190 }, { hoehe: 360, bis: 262, bild: 239 }];
const zusatz: ReactNode[] = [
  <>
    <ol className="funnel-zahlen" aria-label="Sales Funnel 2025 im LeadPilot-Szenario">{funnel.map(s => <li key={s.stage}><strong>{s.value.toLocaleString('de-DE')}</strong> <span>{s.stage}</span></li>)}</ol>
    <details className="begriffe"><summary>Zahlen und Begriffe <ChevronDown size={16} aria-hidden="true" /></summary>
      <p>Jeder Glasblock steht für einen Lead. Zahlen aus dem LeadPilot-Szenario, einem fiktiven Unternehmen.</p>
      <p>MQL: vom Marketing als interessiert eingestuft. SQL: vom Vertrieb als echte Verkaufschance angenommen.</p>
      {nebenzweig.map(s => <p key={s.stage}>Nebenzweig {s.stage} {s.value.toLocaleString('de-DE')} inkl. Self-Service; läuft parallel zum Funnel und ist keine Stufe nach SQL.</p>)}
    </details>
  </>,
  null, null,
];

export default function Start() {
  const modus = useModus(); const film = modus === 'film'; const fahrt = useFahrt();
  useEffect(modusPruefen, []);
  return <div className={`start ${film ? 'mit-film' : 'ruhig'}`}>
    {film && <Film />}
    <section id="einstieg" className="szene an" data-szene data-von="-100" data-bis="205" style={{ '--hoehe': 300 } as React.CSSProperties}>
      {!film && <Standbild nr={50} />}
      <div className="szene-fest"><div className="szene-text">
        <h1 tabIndex={-1}><span className="hero-name">Marc Pönisch · B2B-Vertrieb & CRM · {profile.city}</span>Vertrieb kennen. Prozesse weiterdenken.</h1>
        <p className="hero-description">Ich komme aus dem B2B-Vertrieb. Heute verbinde ich diese Erfahrung mit CRM, Daten und KI – und baue digitale Vertriebsprozesse in eigenen Praxisprojekten direkt nach.</p>
        <div className="hero-actions"><a className="button" href="#arbeitsproben">Arbeitsproben ansehen <ArrowDown size={17} aria-hidden="true" /></a><a className="text-link" href={profile.resume} target="_blank" rel="noreferrer">Lebenslauf als PDF <ArrowUpRight size={17} aria-hidden="true" /></a></div>
      </div></div>
    </section>

    <section id="arbeitsproben" className="auftakt an" data-szene data-von="-100" data-bis="75" aria-labelledby="projects-title">
      <div className="szene-text"><h2 id="projects-title">Drei Arbeitsproben. Entscheidungen zum Nachprüfen.</h2><p>Umsatz analysieren, Anfragen sauber übergeben und passende Profile priorisieren – mit Umsetzung, Ergebnissen und klar benannten Grenzen.</p></div>
    </section>

    {cases.map((project, i) => <section key={project.slug} id={`szene-${project.slug}`} className="szene" data-szene data-von="-15" data-bis={szenenmass[i].bis} style={{ '--hoehe': szenenmass[i].hoehe } as React.CSSProperties} aria-labelledby={`titel-${project.slug}`}>
      {!film && <Standbild nr={szenenmass[i].bild} />}
      <div className="szene-fest"><article className="szene-text">
        <p className="szene-art"><span>{project.category}</span><span>{project.status}</span></p>
        <h3 id={`titel-${project.slug}`}>{project.title}</h3>
        <p>{project.short}</p>
        <p className="entscheidung"><strong>Meine Entscheidung:</strong> {project.decisions[0].title}.</p>
        {zusatz[i]}
        <Link className="button" to={`/cases/${project.slug}`} onClick={fahrt(`/cases/${project.slug}`)} aria-label={`${project.name}: Arbeitsprobe ansehen`}>Arbeitsprobe ansehen <ArrowRight size={17} aria-hidden="true" /></Link>
      </article></div>
    </section>)}

    <section id="demo" className="detail-section" aria-label="Routing-Demo zum Ausprobieren">
      <div className="detail-note">
        <h2>Live-Demo: Anfragen übergeben</h2>
        <p>Vier Testfälle zeigen die Verarbeitung derselben synthetischen Anfrage. Die Demo greift auf kein externes CRM zu.</p>
        <Link className="text-link" to="/cases/lead-routing">Zur vollständigen Routing-Arbeitsprobe <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
      <RoutingDemo compact />
    </section>

    <section id="profil" className="fluss">
      {!film && <Standbild nr={262} />}
      <div className="szene-text">
        <img className="portraet" src="/images/marc.webp" alt="Porträtfoto von Marc Pönisch" width="480" height="480" loading="lazy" />
        <h2>Gelernt am Telefon und im ERP-System.</h2>
        <p className="large-copy">Bei der Raiffeisen Waren GmbH in Erfurt habe ich über 30 Stammkunden aus dem Baustoffhandel betreut und jede Woche mehr als 20 Angebote geschrieben. Nachgefasst habe ich am Telefon.</p>
        <p>Mit der Zusage des Kunden ging die Arbeit erst richtig los: Aufträge abwickeln, Lieferungen mit Kunden, Lieferanten und Lager abstimmen, Gutschriften und Rechnungsabweichungen prüfen, damit Fehler nicht erst nach der Buchung auffallen, und die Stammdaten im ERP aktuell halten. Den Außendienst habe ich mit Preisabfragen bei Zulieferern unterstützt; im Einkauf habe ich Angebote von 30 Lieferanten verglichen und verhandelt.</p>
        <p>Seit dem 18. Mai 2026 mache ich in Vollzeit die Weiterbildung zum Digital Sales Manager und arbeite dort mit HubSpot und Salesforce. Für die Arbeitsproben oben lege ich die fachlichen Regeln fest und lasse KI-Coding-Agenten den Code schreiben; ob das Ergebnis stimmt, prüfe ich selbst.</p>
        <p>Ob die Stelle dann Inside Sales oder Sales Operations heißt, ist mir weniger wichtig als zwei Dinge: dass ich mit Kunden zu tun habe und dass die Daten im CRM stimmen.</p>
        <table className="index-table">
          <caption>Stationen</caption>
          <thead><tr><th scope="col">Zeitraum</th><th scope="col">Station</th><th scope="col">Ort</th></tr></thead>
          <tbody>
            <tr><td>2019–2024</td><th scope="row">Ausbildung & B2B-Kundenbetreuung</th><td>Raiffeisen Waren GmbH, Erfurt</td></tr>
            <tr><td>2025</td><th scope="row">Fachberater</th><td>OBI, Jena</td></tr>
            <tr><td>Seit Mai 2026</td><th scope="row">Digital Sales Manager</th><td>Vollzeit-Weiterbildung · remote</td></tr>
          </tbody>
        </table>
        <a className="text-link" href={profile.resume} target="_blank" rel="noreferrer">Lebenslauf als PDF <ArrowUpRight size={17} aria-hidden="true" /></a>
      </div>
    </section>

    <section id="nachweise" className="fluss" aria-labelledby="qualifications-title">
      <div className="szene-text">
        <h2 id="qualifications-title">Nachweise: Wissen mit Grundlage.</h2><p>Ausgewählte Zertifikate aus meiner Weiterbildung und ergänzenden Kursen.</p>
        <ul className="attachment-list">{certificates.slice(0, 3).map(c => <li key={c.file}><a href={`/nachweise/${c.file}`} target="_blank" rel="noreferrer"><strong>{c.title}</strong><span>{c.issuer} · {c.kind}{c.date && ` · ${c.date.slice(-4)}`}</span><ArrowUpRight size={18} strokeWidth={1.6} aria-hidden="true" /></a></li>)}</ul>
        <Link className="text-link" to="/nachweise">Alle Nachweise ansehen <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
    </section>

    <LeadPilotTeaser />

    <section id="kontakt" className="szene" data-szene data-von="70" data-bis="9999" style={{ '--hoehe': 420 } as React.CSSProperties}>
      {!film && <Standbild nr={300} />}
      <div className="szene-fest"><div className="szene-text"><Kontakt /></div></div>
    </section>
    <MakingOf />
  </div>;
}
