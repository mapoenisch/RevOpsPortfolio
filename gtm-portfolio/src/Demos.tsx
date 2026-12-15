import { Fragment, useMemo, useState, useEffect, useRef } from 'react';
import { ArrowRight, Check, ChevronDown, CircleAlert, Copy, Database, GitBranch, Mail, Pause, Play, RefreshCw, RotateCcw, Search, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { createRouter } from '../demos/routing/core.mjs';
import { profiles } from '../demos/prospecting/fixtures.mjs';
import { scoreProfile } from '../demos/prospecting/core.mjs';

type RoutingResult = { status: string; steps: string[]; reason?: string; owner?: string };
export function RoutingDemo({ compact = false }: { compact?: boolean }) {
  const [scenario, setScenario] = useState('new');
  const [result, setResult] = useState<RoutingResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [counts, setCounts] = useState({ contacts: 0, tasks: 0 });
  const Heading = compact ? 'h2' : 'h3';
  const statuses: Record<string, string> = { accepted: 'Sauber übergeben', duplicate: 'Dublette abgefangen', review: 'Manuelle Prüfung', error: 'Übergabe unvollständig' };
  const input = { eventId: 'portfolio-test-01', email: ' Mara@Testfirma.example ', firstName: 'Mara', lastName: 'Beispiel', company: scenario === 'missing' ? '' : 'Testfirma', employees: 42, source: 'demo' };
  const evidence = <>
    <dl className="routing-input">
      <div><dt>E-Mail im Eingang</dt><dd><code>{input.email}</code></dd></div>
      <div><dt>Unternehmen</dt><dd>{input.company || 'Fehlt in diesem Testfall'}</dd></div>
      <div><dt>Unternehmensgröße</dt><dd>{input.employees} Beschäftigte</dd></div>
    </dl>
    <p className="routing-rule">Die Regel: unter 50 Beschäftigten → Inside Sales, ab 50 → Account Management. Fehlt eine Pflichtangabe, wird die Anfrage manuell geprüft.</p>
  </>;
  async function run() {
    setBusy(true);
    try {
      const contacts = new Map(); const tasks = new Map();
      const crm = {
        async upsertContact(lead: { email: string }) { contacts.set(lead.email, 'DEMO-K01'); return { id: 'DEMO-K01' }; },
        async ensureTask(_: string, lead: { email: string }) { if (scenario === 'error') throw new Error('Testfehler'); tasks.set(lead.email, 'DEMO-A01'); return { id: 'DEMO-A01' }; },
      };
      const router = createRouter({ crm });
      if (scenario === 'duplicate') await router.route(input);
      const value = await router.route(input);
      setResult(value as RoutingResult); setCounts({ contacts: contacts.size, tasks: tasks.size });
    } finally { setBusy(false); }
  }
  const reset = () => { setScenario('new'); setResult(null); setCounts({ contacts: 0, tasks: 0 }); };
  return <div className={`routing-demo ${compact ? 'compact-demo' : ''}`}>
    <div className="demo-toolbar"><span className="tiny-label"><span className="live-dot" /> Lokale Arbeitsprobe</span><span className="mono">02</span></div>
    <div className="demo-intro"><div className="demo-symbol" aria-hidden="true"><ArrowRight size={20}/></div><div><Heading>Eine Anfrage. Ein klarer nächster Schritt.</Heading><p>Synthetische Daten · simuliertes CRM</p></div></div>
    <div className="incoming-record"><div className="record-avatar" aria-hidden="true">MB</div><div><strong>Mara Beispiel</strong><span>{input.company || 'Unternehmen fehlt'}</span></div><span className="record-state">{scenario === 'duplicate' ? 'Erneuter Eingang' : 'Neue Anfrage'}</span></div>
    {compact ? <details className="routing-evidence"><summary>Eingang & Regel ansehen <ChevronDown size={17} aria-hidden="true"/></summary><div>{evidence}</div></details> : <div className="routing-evidence routing-evidence-expanded">{evidence}</div>}
    <div className="demo-controls"><label htmlFor={compact ? 'scenario-hero' : 'scenario-case'}>Testfall<select id={compact ? 'scenario-hero' : 'scenario-case'} aria-label="Testfall" value={scenario} onChange={e => { setScenario(e.target.value); setResult(null); setCounts({ contacts: 0, tasks: 0 }); }}><option value="new">Vollständige Anfrage</option><option value="duplicate">Doppelte Anfrage</option><option value="missing">Pflichtangabe fehlt</option><option value="error">CRM nicht erreichbar</option></select></label><button type="button" className="button blue" onClick={run} disabled={busy}>{busy ? 'Wird geprüft …' : 'Anfrage prüfen'} <ArrowRight size={16} aria-hidden="true"/></button></div>
    <div className="demo-result" aria-live="polite" aria-atomic="true">{result ? <>
      <div className={`result-heading result-${result.status}`}>{result.status === 'error' || result.status === 'review' ? <CircleAlert size={18} aria-hidden="true"/> : <Check size={18} aria-hidden="true"/>}<strong>{statuses[result.status]}</strong></div>
      <p>{result.status === 'review' && scenario === 'missing' ? 'Die Unternehmensangabe fehlt. Vor der Übergabe muss sie ergänzt und geprüft werden.' : result.status === 'error' ? 'Der Kontakt wurde angelegt. Die Folgeaufgabe fehlt, weil der simulierte CRM-Zugriff unterbrochen wurde.' : result.reason || 'Aus „ Mara@Testfirma.example “ wird „mara@testfirma.example“. 42 Beschäftigte → Inside Sales.'}</p>
      <div className="result-counts"><span className="result-counts-label">{scenario === 'duplicate' ? 'Bereits im CRM vorhanden – in diesem Lauf nichts neu angelegt:' : 'In diesem Lauf neu im simulierten CRM angelegt:'}</span><span><strong>{counts.contacts}</strong> {counts.contacts === 1 ? 'Kontakt' : 'Kontakte'}</span><span><strong>{counts.tasks}</strong> {counts.tasks === 1 ? 'Folgeaufgabe' : 'Folgeaufgaben'}</span></div>
      {result.status === 'error' && <p className="routing-recovery">Nächster Schritt im echten Ablauf: Kontakt und Aufgaben im CRM abgleichen, dann den gesicherten Vorgang fortsetzen. Jeder Klick hier startet einen neuen Demolauf.</p>}
      {!compact && <ol className="execution-log">{result.steps.map((s, i) => <li key={s}><span>{String(i + 1).padStart(2, '0')}</span>{s}</li>)}</ol>}
    </> : <><div className="result-placeholder"><span className="status-outline" />Bereit für den Testlauf</div><p>Wähle einen Fall und prüfe die Verarbeitung.</p></>}</div>
    <div className="demo-foot"><span>Keine externen Schreibzugriffe</span><button type="button" className="text-action" onClick={reset} aria-label="Demo zurücksetzen"><RotateCcw size={16} aria-hidden="true"/> Zurücksetzen</button></div>
  </div>;
}

type FlowAction = 'send' | 'missing' | 'outage' | 'resume';
type FlowStageState = 'idle' | 'active' | 'done' | 'warn' | 'error' | 'skipped';
type FlowRun = {
  action: FlowAction;
  rawEmail: string;
  normalizedEmail: string;
  company: string;
  employees: number;
  status: 'ready' | 'accepted' | 'duplicate' | 'review' | 'error';
  httpCode: string;
  ownerLabel: string;
  contactId: string | null;
  taskId: string | null;
  contactReused: boolean;
  message: string;
  endStage: number;
};

const FLOW_LEADS = {
  small: { eventId: 'flow-42-01', email: ' Mara@Testfirma.example ', firstName: 'Mara', lastName: 'Beispiel', company: 'Testfirma', employees: 42, source: 'demo' },
  large: { eventId: 'flow-120-01', email: ' Lukas@Nordwerk.example ', firstName: 'Lukas', lastName: 'Nord', company: 'Nordwerk GmbH', employees: 120, source: 'demo' },
  missing: { eventId: 'flow-missing-01', email: ' Clara@Unvollstaendig.example ', firstName: 'Clara', lastName: 'Fehlt', company: '', employees: 42, source: 'demo' },
  outage: { eventId: 'flow-outage-01', email: ' Jonas@Beispiel.example ', firstName: 'Jonas', lastName: 'Kranz', company: 'Beispielfirma', employees: 42, source: 'demo' },
};

const TOUR_STEPS: { label: string; action: FlowAction; size: 42 | 120; holdMs: number }[] = [
  { label: 'Vollständige Anfrage (42 MA → Inside Sales)', action: 'send', size: 42, holdMs: 2600 },
  { label: 'Erneuter Eingang derselben Mail (Dublette abgefangen)', action: 'send', size: 42, holdMs: 2600 },
  { label: 'Großkunde mit 120 MA (Account Management)', action: 'send', size: 120, holdMs: 2600 },
  { label: 'CRM-Ausfall nach Kontaktanlage (Zwischenstand gesichert)', action: 'outage', size: 42, holdMs: 2700 },
  { label: 'Wiederaufnahme: nur fehlende Aufgabe nachholen', action: 'resume', size: 42, holdMs: 2600 },
];

export function RoutingFlowDemo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const storeRef = useRef<Map<string, unknown>>(new Map());
  const crmDbRef = useRef<{ contacts: Map<string, string>; tasks: Map<string, string>; nextContact: number; nextTask: number }>({ contacts: new Map(), tasks: new Map(), nextContact: 1, nextTask: 1 });
  const requestsRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const tourTimerRef = useRef<number | null>(null);
  const latestRunRef = useRef<{ endStage: number } | null>(null);
  const tourActiveRef = useRef(false);
  const hasAutoPlayedRef = useRef(false);

  const [teamSize, setTeamSize] = useState<42 | 120>(42);
  const [activeStage, setActiveStage] = useState(-1);
  const [settled, setSettled] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [tourStep, setTourStep] = useState<number | null>(null);
  const [counts, setCounts] = useState({ requests: 0, contacts: 0, tasks: 0 });
  const [run, setRun] = useState<FlowRun>({
    action: 'send',
    rawEmail: FLOW_LEADS.small.email,
    normalizedEmail: 'mara@testfirma.example',
    company: FLOW_LEADS.small.company,
    employees: 42,
    status: 'ready',
    httpCode: '—',
    ownerLabel: '—',
    contactId: null,
    taskId: null,
    contactReused: false,
    message: 'Wähle eine Aktion oder starte den geführten Durchlauf.',
    endStage: 4,
  });

  const clearTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  };

  const clearTourTimer = () => {
    if (tourTimerRef.current !== null) {
      window.clearTimeout(tourTimerRef.current);
      tourTimerRef.current = null;
    }
  };

  const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  async function executeFlow(action: FlowAction, sizeOverride?: 42 | 120, fromTour = false) {
    clearTimers();
    if (!fromTour) {
      tourActiveRef.current = false;
      clearTourTimer();
      setTourStep(null);
    }
    hasAutoPlayedRef.current = true;
    const effectiveSize = sizeOverride ?? teamSize;
    if (sizeOverride) setTeamSize(sizeOverride);

    if (action === 'outage') {
      const outageKey = 'email:jonas@beispiel.example';
      const entry = storeRef.current.get(outageKey) as { status?: string } | undefined;
      if (entry?.status === 'done') {
        storeRef.current.delete(outageKey);
        storeRef.current.delete('event:flow-outage-01');
        crmDbRef.current.contacts.delete('jonas@beispiel.example');
        crmDbRef.current.tasks.delete('jonas@beispiel.example');
      }
    }

    const lead = action === 'missing'
      ? FLOW_LEADS.missing
      : action === 'outage' || action === 'resume'
        ? FLOW_LEADS.outage
        : effectiveSize >= 50
          ? FLOW_LEADS.large
          : FLOW_LEADS.small;

    let contactUpserted = false;
    const crm = {
      async upsertContact(item: { email: string }) {
        contactUpserted = true;
        if (!crmDbRef.current.contacts.has(item.email)) {
          const nextId = `DEMO-K${String(crmDbRef.current.nextContact++).padStart(2, '0')}`;
          crmDbRef.current.contacts.set(item.email, nextId);
        }
        return { id: crmDbRef.current.contacts.get(item.email)! };
      },
      async ensureTask(_contactId: string, item: { email: string }) {
        if (action === 'outage') throw new Error('CRM_TASK_TIMEOUT');
        if (!crmDbRef.current.tasks.has(item.email)) {
          const nextId = `DEMO-A${String(crmDbRef.current.nextTask++).padStart(2, '0')}`;
          crmDbRef.current.tasks.set(item.email, nextId);
        }
        return { id: crmDbRef.current.tasks.get(item.email)! };
      },
    };

    const router = createRouter({ crm, store: storeRef.current });
    const res = await router.route(lead) as {
      status: 'accepted' | 'duplicate' | 'review' | 'error';
      contactId?: string;
      taskId?: string;
      owner?: string;
      reason?: string;
    };

    const normalizedEmail = lead.email.trim().toLowerCase();
    const savedRecord = storeRef.current.get(`email:${normalizedEmail}`) as { contactId?: string; taskId?: string } | undefined;
    const ownerLabel = res.owner === 'account-management'
      ? 'Account Management'
      : res.owner === 'inside-sales'
        ? 'Inside Sales'
        : res.status === 'review'
          ? 'Manuelle Prüfung'
          : lead.employees >= 50
            ? 'Account Management'
            : 'Inside Sales';

    const endStage = res.status === 'review' ? 1 : res.status === 'duplicate' ? 2 : 4;
    const httpCode = res.status === 'review' ? 'HTTP 422' : res.status === 'duplicate' ? 'HTTP 200' : res.status === 'error' ? 'HTTP 503' : 'HTTP 201';
    const contactId = res.contactId ?? savedRecord?.contactId ?? null;
    const taskId = res.taskId ?? savedRecord?.taskId ?? null;
    const contactReused = action === 'resume' && !contactUpserted && Boolean(contactId);

    const message = res.status === 'review'
      ? `Pflichtangabe fehlt: „Unternehmen“ ist leer. Ausgang HTTP 422 · keine CRM-Änderung.`
      : res.status === 'duplicate'
        ? `Dublette erkannt (${normalizedEmail}): HTTP 200 · vorhandener Kontakt ${contactId} und Aufgabe ${taskId} bleiben ohne Duplikat.`
        : res.status === 'error'
          ? `CRM-Unterbrechung nach Kontaktanlage (${contactId}): Zwischenstand gesichert, Aufgabe noch offen. „Vorgang fortsetzen“ holt nur die Aufgabe nach.`
          : contactReused
            ? `Vorgang aus Zwischenstand fortgesetzt: Kontakt ${contactId} übersprungen, fehlende Folgeaufgabe ${taskId} ergänzt (${ownerLabel}).`
            : `Sauber übergeben (${httpCode}): „${lead.email}“ → „${normalizedEmail}“ · ${lead.employees} Beschäftigte → ${ownerLabel} · ${contactId} + ${taskId}.`;

    const nextRun: FlowRun = {
      action,
      rawEmail: lead.email,
      normalizedEmail,
      company: lead.company,
      employees: lead.employees,
      status: res.status,
      httpCode,
      ownerLabel,
      contactId,
      taskId,
      contactReused,
      message,
      endStage,
    };

    requestsRef.current += 1;
    const nextCounts = {
      requests: requestsRef.current,
      contacts: crmDbRef.current.contacts.size,
      tasks: crmDbRef.current.tasks.size,
    };

    latestRunRef.current = { endStage };
    setRun(nextRun);

    if (prefersReducedMotion() || (fromTour && !tourActiveRef.current)) {
      setActiveStage(endStage);
      setSettled(true);
      setCounts(nextCounts);
      return;
    }

    setSettled(false);
    setActiveStage(0);
    const stepMs = 280;
    for (let step = 1; step <= endStage; step++) {
      const id = window.setTimeout(() => setActiveStage(step), step * stepMs);
      timersRef.current.push(id);
    }
    const finishId = window.setTimeout(() => {
      setSettled(true);
      setCounts(nextCounts);
    }, (endStage + 1) * stepMs);
    timersRef.current.push(finishId);
  }

  function resetAll() {
    tourActiveRef.current = false;
    clearTimers();
    clearTourTimer();
    setTourStep(null);
    latestRunRef.current = null;
    hasAutoPlayedRef.current = true;
    storeRef.current = new Map();
    crmDbRef.current = { contacts: new Map(), tasks: new Map(), nextContact: 1, nextTask: 1 };
    requestsRef.current = 0;
    setActiveStage(-1);
    setSettled(false);
    setCounts({ requests: 0, contacts: 0, tasks: 0 });
    const lead = teamSize >= 50 ? FLOW_LEADS.large : FLOW_LEADS.small;
    setRun({
      action: 'send',
      rawEmail: lead.email,
      normalizedEmail: lead.email.trim().toLowerCase(),
      company: lead.company,
      employees: lead.employees,
      status: 'ready',
      httpCode: '—',
      ownerLabel: '—',
      contactId: null,
      taskId: null,
      contactReused: false,
      message: 'Speicher und simuliertes CRM geleert. Bereit für einen neuen Lauf.',
      endStage: 4,
    });
  }

  function toggleTour() {
    if (tourStep !== null) {
      tourActiveRef.current = false;
      clearTourTimer();
      clearTimers();
      setTourStep(null);
      if (latestRunRef.current) {
        setActiveStage(latestRunRef.current.endStage);
        setSettled(true);
        setCounts({
          requests: requestsRef.current,
          contacts: crmDbRef.current.contacts.size,
          tasks: crmDbRef.current.tasks.size,
        });
      }
      return;
    }
    clearTimers();
    clearTourTimer();
    tourActiveRef.current = true;
    latestRunRef.current = null;
    hasAutoPlayedRef.current = true;
    storeRef.current = new Map();
    crmDbRef.current = { contacts: new Map(), tasks: new Map(), nextContact: 1, nextTask: 1 };
    requestsRef.current = 0;
    setCounts({ requests: 0, contacts: 0, tasks: 0 });
    setTourStep(0);
  }

  useEffect(() => {
    clearTourTimer();
    if (tourStep === null) return;
    if (tourStep >= TOUR_STEPS.length) {
      setTourStep(null);
      return;
    }
    const current = TOUR_STEPS[tourStep];
    void executeFlow(current.action, current.size, true);
    tourTimerRef.current = window.setTimeout(() => {
      setTourStep(prev => (prev === null ? null : prev + 1 < TOUR_STEPS.length ? prev + 1 : null));
    }, current.holdMs);
    return () => clearTourTimer();
  }, [tourStep]);

  useEffect(() => {
    const onVis = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      const visible = entries.some(e => e.isIntersecting);
      setInView(visible);
      if (visible && !hasAutoPlayedRef.current) {
        hasAutoPlayedRef.current = true;
        void executeFlow('send', 42, false);
      }
    }, { threshold: 0.2 });
    observer.observe(el);
    return () => {
      observer.disconnect();
      clearTimers();
      clearTourTimer();
    };
  }, []);

  const stageState = (idx: number): FlowStageState => {
    if (activeStage < 0) return 'idle';
    if (settled && idx > run.endStage) return 'skipped';
    if (idx > activeStage) return 'idle';
    if (idx === activeStage && !settled) return 'active';
    if (idx === 1 && run.status === 'review') return 'warn';
    if (idx === 2 && run.status === 'duplicate') return 'warn';
    if (idx === 4 && run.status === 'error') return 'error';
    if (settled && idx <= run.endStage) return 'done';
    return 'done';
  };

  const stages = [
    {
      num: '01',
      title: 'Eingang',
      sub: 'n8n-Webhook',
      icon: Mail,
      detail: activeStage < 0
        ? `${(teamSize >= 50 ? FLOW_LEADS.large : FLOW_LEADS.small).email.trim()} · ${teamSize} MA`
        : `${run.rawEmail.trim()} · ${run.employees} MA`,
      badge: activeStage >= 0 ? 'Empfangen' : 'Bereit',
    },
    {
      num: '02',
      title: 'Prüfung',
      sub: 'Normalisieren',
      icon: ShieldCheck,
      detail: activeStage < 1
        ? 'E-Mail & Pflichtfelder'
        : run.status === 'review'
          ? 'Unternehmen fehlt → Abbruch'
          : run.normalizedEmail,
      badge: activeStage < 1 ? 'Wartet' : run.status === 'review' ? 'HTTP 422' : 'Normalisiert',
    },
    {
      num: '03',
      title: 'Dubletten',
      sub: 'Store-Abgleich',
      icon: Database,
      detail: activeStage < 2
        ? 'Event-ID & E-Mail prüfen'
        : run.status === 'review'
          ? 'Nicht erreicht'
          : run.status === 'duplicate'
            ? 'Treffer · keine 2. Aufgabe'
            : run.contactReused
              ? `Zwischenstand (${run.contactId})`
              : 'Kein Treffer · Vorgang neu',
      badge: activeStage < 2 ? 'Wartet' : run.status === 'review' ? 'Übersprungen' : run.status === 'duplicate' ? 'HTTP 200' : 'Gesichert',
    },
    {
      num: '04',
      title: 'Regel',
      sub: 'Zuständigkeit',
      icon: GitBranch,
      detail: activeStage < 3
        ? '< 50 Inside · ≥ 50 Account'
        : run.endStage < 3
          ? 'Nicht erreicht'
          : `${run.employees} MA → ${run.ownerLabel}`,
      badge: activeStage < 3 ? 'Wartet' : run.endStage < 3 ? 'Übersprungen' : run.ownerLabel,
    },
    {
      num: '05',
      title: 'CRM',
      sub: 'Kontakt & Aufgabe',
      icon: run.status === 'error' && activeStage >= 4 ? CircleAlert : Check,
      detail: activeStage < 4
        ? 'Kontakt + 1 Folgeaufgabe'
        : run.endStage < 4
          ? 'Kein Schreibzugriff'
          : run.status === 'error'
            ? `Kontakt ${run.contactId} ✓ · Aufgabe offen`
            : `${run.contactId} ✓ · ${run.taskId} ✓`,
      badge: activeStage < 4 ? 'Wartet' : run.endStage < 4 ? 'Ohne Schreibzugriff' : run.status === 'error' ? 'Unterbrochen' : run.httpCode,
    },
  ];

  const isAmbientActive = settled && inView && pageVisible && tourStep === null && run.status === 'accepted';
  const showResume = settled && run.status === 'error';

  const isRunning = activeStage >= 0 && !settled;
  const statusTone = isRunning ? 'running' : run.status;
  const statusBadge = isRunning ? 'Läuft …' : run.status === 'ready' ? 'Bereit' : run.httpCode;
  const statusMessage = isRunning
    ? `Anfrage (${run.rawEmail.trim()}) durchläuft Schritt ${Math.min(activeStage + 1, 5)} von 5: ${stages[Math.min(activeStage, 4)]?.title} …`
    : run.message;

  return <div ref={rootRef} className={`routing-flow ${isAmbientActive ? 'is-ambient' : ''} ${!inView || !pageVisible ? 'is-offscreen' : ''}`}>
    <div className="flow-head">
      <div>
        <span className="tiny-label"><span className="live-dot" /> Live-Simulation · echte Routing-Regeln</span>
        <h3>Der Ablauf in Bewegung</h3>
        <p>Vom geschützten n8n-Eingang bis zur HubSpot-Übergabe · inklusive Dubletten-Stopp und gesichertem Zwischenstand.</p>
      </div>
      <div className="flow-head-actions">
        <button type="button" className="button quiet flow-tour-btn" aria-pressed={tourStep !== null} onClick={toggleTour}>
          {tourStep !== null ? <><Pause size={15} aria-hidden="true" /> Tour stoppen</> : <><Play size={15} aria-hidden="true" /> Tour abspielen</>}
        </button>
        <button type="button" className="text-action" onClick={resetAll} aria-label="Speicher der Pipeline-Simulation leeren">
          <RotateCcw size={14} aria-hidden="true" /> Speicher leeren
        </button>
      </div>
    </div>

    <div className="flow-controls">
      <div className="flow-size-group" role="group" aria-label="Unternehmensgröße für nächste Anfrage">
        <span>Unternehmensgröße:</span>
        <button type="button" className={`flow-pill ${teamSize === 42 ? 'is-selected' : ''}`} aria-pressed={teamSize === 42} onClick={() => setTeamSize(42)}>42 MA (&lt; 50)</button>
        <button type="button" className={`flow-pill ${teamSize === 120 ? 'is-selected' : ''}`} aria-pressed={teamSize === 120} onClick={() => setTeamSize(120)}>120 MA (≥ 50)</button>
      </div>
      <div className="flow-action-group">
        <button type="button" className="button blue" onClick={() => void executeFlow('send')}>Anfrage senden <ArrowRight size={15} aria-hidden="true" /></button>
        <button type="button" className="button quiet" onClick={() => void executeFlow('missing')}>Ohne Unternehmen</button>
        <button type="button" className="button quiet" onClick={() => void executeFlow('outage')}>CRM-Ausfall testen</button>
      </div>
    </div>

    {tourStep !== null && (
      <div className="flow-tour-bar" role="status" aria-live="polite">
        <strong>Geführter Durchlauf · Schritt {tourStep + 1} / {TOUR_STEPS.length}:</strong>
        <span>{TOUR_STEPS[tourStep]?.label}</span>
      </div>
    )}

    <ol className="flow-track" aria-label="Verarbeitungsschritte der Pipeline">
      {stages.map((stage, idx) => {
        const Icon = stage.icon;
        const state = stageState(idx);
        const connActive = activeStage > idx && idx < run.endStage;
        const connMoving = activeStage === idx + 1 && !settled;
        return <Fragment key={stage.num}>
          <li className={`flow-stage is-${state}`}>
            <div className="flow-stage-top">
              <span className="flow-stage-num">{stage.num}</span>
              <span className="flow-stage-badge">{stage.badge}</span>
            </div>
            <div className="flow-stage-title">
              <Icon size={16} aria-hidden="true" />
              <div>
                <strong>{stage.title}</strong>
                <small>{stage.sub}</small>
              </div>
            </div>
            <p className="flow-stage-detail">{stage.detail}</p>
          </li>
          {idx < stages.length - 1 && (
            <li className={`flow-connector ${connActive ? 'is-passed' : ''} ${connMoving ? 'is-moving' : ''} ${settled && idx >= run.endStage ? 'is-stopped' : ''}`} aria-hidden="true">
              <span className="flow-rail" />
              <span className="flow-pulse" />
            </li>
          )}
        </Fragment>;
      })}
    </ol>

    <div className={`flow-status is-${statusTone}`} aria-live="polite" aria-atomic="true">
      <div className="flow-status-copy">
        <div className="flow-status-head">
          <strong>{statusBadge}</strong>
          <span>{statusMessage}</span>
        </div>
        {showResume && (
          <button type="button" className="button blue flow-resume-btn" onClick={() => void executeFlow('resume')}>
            <RefreshCw size={15} aria-hidden="true" /> Vorgang fortsetzen
          </button>
        )}
      </div>
      <dl className="flow-counters">
        <div><dt>Eingänge</dt><dd>{counts.requests}</dd></div>
        <div><dt>Kontakte</dt><dd>{counts.contacts}</dd></div>
        <div><dt>Aufgaben</dt><dd>{counts.tasks}</dd></div>
        <div><dt>Zuständig</dt><dd>{settled ? run.ownerLabel : '—'}</dd></div>
      </dl>
    </div>
  </div>;
}

export type ProspectReport = { generatedAt: string; status: string; model: string | null; durationMs: number; cloudModel: string | null; stats: { total: number; prefiltered: number; eligible: number; prioritized: number; aiReviewed: number; aiValid: number; drafts: number; aiErrors: number; localCalls: number; cloudCalls: number }; results: { profile: typeof profiles[number]; aiStatus: string; ai: { relevant: boolean; reason: string } | null; opener: string | null }[] };
export type ProspectReportState = { report: ProspectReport | null; status: 'loading' | 'ready' | 'error' };
export function useProspectReport(): ProspectReportState {
  const [value, setValue] = useState<ProspectReportState>({ report: null, status: 'loading' });
  useEffect(() => {
    const controller = new AbortController();
    fetch('/data/prospecting-report.json', { signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error('REPORT_MISSING'); return r.json(); })
      .then(report => setValue({ report, status: 'ready' }))
      .catch(error => { if (error?.name !== 'AbortError') setValue({ report: null, status: 'error' }); });
    return () => controller.abort();
  }, []);
  return value;
}

export function ProspectingDemo() {
  const { report, status: reportStatus } = useProspectReport();
  const [filter, setFilter] = useState('all'); const [selected, setSelected] = useState('LP-P001'); const [query, setQuery] = useState('');
  const [compareOpen, setCompareOpen] = useState(false);
  const rows = useMemo(() => profiles.map(profile => ({ profile, ...scoreProfile(profile) })), []);
  const filtered = rows.filter(r => (filter === 'all' || (filter === 'priority' ? r.createOpener : !r.eligible)) && `${r.profile.company} ${r.profile.role}`.toLowerCase().includes(query.toLowerCase()));
  const current = rows.find(r => r.profile.id === selected)!;
  const ai = report?.results.find(r => r.profile.id === selected);
  const comparison = ['LP-P003', 'LP-P004'].map(id => ({ row: rows.find(r => r.profile.id === id)!, entry: report?.results.find(r => r.profile.id === id) }));
  const comparisonQuestion = comparison.every(item => item.entry?.ai?.relevant) && comparison.filter(item => item.entry?.opener).length === 1 ? 'Beide Profile hält die KI für relevant. Warum bekommt nur eines einen Kontaktentwurf?' : 'Was entscheidet die Schwelle von 75 Punkten?';
  const reportField = (entry: (typeof comparison)[number]['entry'], text: string) => reportStatus === 'loading' ? 'Laufbericht wird geladen …' : reportStatus === 'error' || !entry ? 'Laufbericht nicht verfügbar.' : text;
  const aiText = (entry: (typeof comparison)[number]['entry']) => entry?.ai ? (entry.ai.relevant ? 'Relevant' : 'Nicht relevant') : entry?.aiStatus === 'error' ? 'KI-Einschätzung fehlgeschlagen' : entry?.aiStatus === 'not-run' ? 'KI-Einschätzung nicht ausgeführt' : entry?.aiStatus === 'prefiltered' ? 'Vor dem Modellaufruf ausgesondert' : 'Keine KI-Einschätzung im Lauf';
  const draftText = (entry: (typeof comparison)[number]['entry']) => entry?.opener ? 'Kontaktentwurf vorhanden · nicht versandt' : entry?.ai ? 'Kein Kontaktentwurf' : 'Kein Entwurf · keine KI-Einschätzung';
  const comparisonSummary = (() => {
    if (reportStatus === 'loading') return 'Laufbericht wird geladen …';
    if (reportStatus === 'error' || comparison.some(item => !item.entry)) return 'Laufbericht nicht verfügbar.';
    if (comparison.some(item => !item.entry!.ai)) {
      const statuses = comparison.map(item => item.entry!.aiStatus);
      if (statuses.includes('error')) return 'Die KI-Einschätzung ist für mindestens ein Profil fehlgeschlagen.';
      if (statuses.every(status => status === 'not-run' || status === 'prefiltered')) return 'Die KI-Einschätzung wurde im gespeicherten Lauf für mindestens ein Profil nicht ausgeführt.';
      return 'Für mindestens ein Profil enthält der gespeicherte Lauf keine KI-Einschätzung.';
    }
    const relevant = comparison.filter(item => item.entry!.ai!.relevant);
    const drafted = comparison.filter(item => item.entry!.opener);
    const relevanz = relevant.length === 2 ? 'Im gespeicherten Lauf stuft die KI beide Profile als relevant ein.' : relevant.length === 0 ? 'Im gespeicherten Lauf stuft die KI keines der beiden Profile als relevant ein.' : `Im gespeicherten Lauf stuft die KI nur ${relevant[0].row.profile.company} als relevant ein.`;
    const entwurf = drafted.length === 1 ? `Nur ${drafted[0].row.profile.company} erreicht die Schwelle von 75 Punkten und erhält einen Kontaktentwurf.` : drafted.length === 2 ? 'Beide erreichen die Schwelle von 75 Punkten und erhalten einen Kontaktentwurf.' : 'Keines der beiden Profile erhält einen Kontaktentwurf.';
    return `${relevanz} ${entwurf}`;
  })();
  return <div className="prospecting-demo">
    <div className="demo-toolbar"><span className="tiny-label"><span className="live-dot" /> Nachvollziehbare Priorisierung</span><span className="mono">CASE 03</span></div>
    <div className="score-summary"><div><strong>50</strong><span>Testprofile</span></div><div><strong>6</strong><span>Kriterien</span></div><div><strong>75</strong><span>Punkte als Schwelle</span></div></div>
    <div className="score-compare">
      <div className="score-compare-intro"><p>{comparisonQuestion}</p><button type="button" className="button blue" aria-expanded={compareOpen} aria-controls="prospect-compare" onClick={() => setCompareOpen(open => !open)}>Bewertung vergleichen <ChevronDown size={16} aria-hidden="true" /></button></div>
      <div id="prospect-compare" className="score-compare-body" hidden={!compareOpen}>
        <p className="score-compare-note">Synthetische Testprofile · Punkte aus festen Regeln, KI-Einschätzung aus dem gespeicherten Laufbericht.</p>
        <div className="score-compare-grid">{comparison.map(({ row, entry }) => <article key={row.profile.id} className="score-compare-card">
          <header><strong>{row.profile.company}</strong><span>{row.profile.id}</span></header>
          <p className="score-compare-total">{row.score}<span>/ 100</span></p>
          <ul className="criteria">{row.criteria.map((c: { id: string; label: string; max: number; points: number }) => <li key={c.id}><span>{c.label}</span><strong>{c.points}<span>/{c.max}</span></strong></li>)}</ul>
          <dl className="score-compare-facts"><div><dt>KI-Einschätzung</dt><dd>{reportField(entry, aiText(entry))}</dd></div><div><dt>Ergebnis im gespeicherten Lauf</dt><dd>{reportField(entry, draftText(entry))}</dd></div></dl>
        </article>)}</div>
        <p className="score-compare-threshold">Entscheidungsschwelle: <strong>75 Punkte</strong> und eine positive KI-Relevanz.</p>
        <p className="score-compare-summary">{comparisonSummary}</p>
      </div>
    </div>
    <div className="score-tools"><label className="search-label"><Search size={17} /><span className="sr-only">Testprofile durchsuchen</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Testfirma oder Rolle suchen" /></label><label><span className="sr-only">Profile filtern</span><select value={filter} onChange={e => setFilter(e.target.value)}><option value="all">Alle Profile</option><option value="priority">Priorisiert · ab 75</option><option value="excluded">Ausgesondert</option></select></label></div>
    <div className="score-layout"><div className="score-list" aria-label="Synthetische Testprofile"><div className="list-caption">{filtered.length} Profile · vollständig erfundene Daten</div>{filtered.length ? filtered.map(r => <button className={`score-row ${selected === r.profile.id ? 'selected' : ''}`} key={r.profile.id} onClick={() => setSelected(r.profile.id)} aria-pressed={selected === r.profile.id}><span><strong>{r.profile.company}</strong><small>{r.profile.role} · {r.profile.country}</small></span><span className={`score-value ${r.createOpener ? 'high' : ''}`}>{r.score}<span className="sr-only"> von 100 Punkten</span></span></button>) : <p className="empty-state">Keine passenden Testprofile.</p>}</div>
    <div className="score-detail"><span className="tiny-label">Bewertung im Detail</span><h3>{current.profile.company}</h3><p>{current.profile.role} · {current.profile.employees} Beschäftigte</p><div className="score-total">{current.score}<span>/ 100</span></div>{current.eligible ? <ul className="criteria">{current.criteria.map((c: { id: string; label: string; max: number; points: number }) => <li key={c.id}><span>{c.label}</span><strong>{c.points}<span>/{c.max}</span></strong></li>)}</ul> : <p className="notice">{current.reason}</p>}<div className="ai-context"><span className="tiny-label">Ergänzende KI-Einschätzung</span><p>{ai?.ai?.reason || (current.eligible ? 'Für dieses Profil liegt noch keine geprüfte Modellantwort vor.' : 'Vor dem Modellaufruf ausgesondert.')}</p>{ai?.opener && <blockquote>{ai.opener}<small>KI-Entwurf · nicht versandt</small></blockquote>}</div></div></div>
    <div className="demo-foot"><span>Punkte aus Regeln · Kontext aus KI</span><a href="/data/prospecting-report.json" download className="text-action">Laufbericht herunterladen <ArrowRight size={13} /></a></div>
  </div>;
}
