# Finaler Neudreh-Plan: LeadPilot-Walkthrough (Portfolio)

Stand: 04.12.2026 · ersetzt die Szenenfolge aus `Video-Neudreh-Plan-LeadPilot.md` (Befund dort bleibt gültig)
App-Stand für den Dreh: **LeadPilot v4.0 (Dashboard-Editor V2)** inkl. Auftrag 175 (PR #233, Lesbarkeit/Leseansicht)
Produktion: **vollständig durch den Agenten** – Marc dreht und schneidet nicht selbst, er gibt frei.

---

## 1. Leitidee

Das Video erzählt **eine** Geschichte in drei Akten – und jede Szene zeigt sichtbar, was der Satz behauptet:

1. **Analyse** – Wo verliert LeadPilot Umsatz? (Ausgangslage → Funnel → Trial → Churn → Unit Economics)
2. **Entscheidung** – Welcher Hebel bringt mehr? (Simulation mit bewegten Reglern)
3. **Steuerung** – Wie behält das Team die Hebel im Griff? (Editor baut einen „Hebel-Monitor“ → Live-Daten über n8n → Alarm → Plan 2026)

Neu gegenüber dem alten Video: Der Dashboard-Editor ist **kein Feature-Schaufenster**, sondern die Brücke von Analyse zu Steuerung. Die Kachel, die im Editor angelegt und mit Schwellenwert versehen wird, ist genau die Kachel, die später live Werte bekommt und den Alarm auslöst. Dadurch hängen Editor, Splitscreen und Alarm logisch zusammen.

---

## 2. Logik-Prüfung der Case Study (Befunde)

| # | Befund | Folge fürs Video | Status |
|---|--------|------------------|--------|
| L1 | **Trial-Stufe fehlt im gezeigten Funnel.** Portfolio-Funnel: Leads → MQL → SQL → Angebote → Neukunden. Der Text sagt aber „Lücke in der Testphase“ (264 Testversionen → 47 Kunden). | **Entschieden:** Laut Faktenblatt §8 liegt die Stufe „Testversionen gestartet: 264 (inkl. Self-Service)“ zwischen SQL und Angeboten. Sie ist größer als SQL (192), weil Self-Service-Tests ohne Vertriebskontakt dazukommen – deshalb **ohne Prozentquote**, nur mit Hinweis „inkl. Self-Service“. Video: Funnel-Szene hält auf dieser Stufe. Portfolio: Stufe in `inhalte/src/content.ts` ergänzen (zusammen mit L8). | entschieden |
| L2 | **Drei Euro-Werte für denselben Hebel:** Befund „≈ 90.000 € ARR“, Plan-Brücke „72.000 €“, Simulation „27.990 € in 30 Tagen“. | **Entschieden – alle drei sind richtig, meinen aber Verschiedenes:** 90.000 € = volles Potenzial (21 Neukunden × ACV 4.300 €, Faktenblatt §8). 72.000 € = Planeffekt 2026, weil Trial-to-Paid stufenweise steigt (Q1 20 % → Q4 26 %, §14). 27.990 € = Simulation über 30 Tage. **Video:** Trial-Szene nennt nur Kunden („rund 21 mehr“), keine Euro; Simulation nennt die 30-Tage-Werte; Schluss nennt nur 620.000 €. **Portfolio-Text:** „etwa 90.000 € ARR bei vollem Jahreseffekt; im Plan 2026 mit stufenweisem Anstieg 72.000 €“. | entschieden |
| L3 | Ziel 2025 = 480.000 €, Ziel 2026 = 620.000 €. Alter Text nennt keins von beiden. | Ausgangslage nennt das 2025-Ziel, Schluss nennt das 2026-Ziel ausdrücklich. | im Skript gelöst |
| L4 | **Alter Hook verrät die Zahl zu früh:** Eine tickende ARR-Kachel (418.080 €) vor dem Satz „lag bei 411.840 €“ verwirrt. | Hook zeigt Bewegung **ohne** ARR-Wert (Aktivitäts-Feed, Puls, Knoten). | im Skript gelöst |
| L5 | **Live-Events erhöhen Kundenzahl/ARR** (47 → 49, 411.840 → 424.320 €). Ohne Einordnung wirkt es, als würden die Case-Zahlen „hochgedreht“. | Einblendung „Live · Demo-Organisation“ + Sprechertext „ab 2026 laufen neue Abschlüsse live ein“. | im Skript gelöst |
| L6 | **„Pipeline-Deckung“ taucht nur im Alarm auf** und wird nirgends erklärt. | Kurzer Halbsatz im Editor-Teil: „reicht die Pipeline fürs Quartalsziel?“ | im Skript gelöst |
| L7 | Schlusssatz „die zwei größten nach dem ersten Kontakt“ ist unverständlich. | Klar benennen: Testphase und Kundenbindung. | im Skript gelöst |
| L8 | **Portfolio-Karte sagt „v2.5“** (Status, Ergebnisse, Quellen in `inhalte/src/content.ts`). Video zeigt v4.0. | Texte auf v4.0 anheben (Editor, Alarme, Kiosk) – in `inhalte/`, danach Sync. | Vorarbeit Agent |

Fazit: Die Kernlogik (Trial-Engpass → Churn = ICP → Payback zu lang → Simulation priorisiert Trial → Plan 2026 mit 5 Hebeln = 411.840 + 208.000 ≈ 620.000 €) **ist schlüssig und rechnet sich**. Schwach sind nur die Belegstellen L1/L2 und die fehlende Verbindung zwischen Analyse und Live-Teil – beides behebt die neue Szenenfolge.

---

## 3. Szenenfolge mit Sprechertext (~1:42)

Sprechtempo der KI-Stimme ≈ 2,3 Wörter/s. **Der Sprechertext wird komplett neu erzeugt** (alte Sätze passen nicht mehr zu Hook, Editor und Alarm).

| Zeit | Szene | Bild & Bewegung | Effekt | Sprechertext |
|------|-------|-----------------|--------|--------------|
| 0:00–0:05 | **Hook** | Splitscreen-Ausschnitt: n8n-Knoten leuchten nacheinander grün, rechts kommt ein Eintrag in die Live-Aktivität. **Keine ARR-Zahl.** | schneller Zoom-out, Titelkarte „LeadPilot · Revenue-Steuerung“ | – (nur Klick-/Puls-Sound) |
| 0:05–0:13 | Ausgangslage | Executive Dashboard v4, Kamerafahrt über die KPI-Reihe, Halt auf ARR mit Ziel 480.000 € | Zoom 1,0 → 1,6 auf ARR-Kachel | „LeadPilot lag 2025 bei 411.840 Euro Jahresumsatz. Ziel waren 480.000. Wo geht der Umsatz verloren?“ |
| 0:13–0:23 | Funnel | `/sales/funnel`: Stufen werden nacheinander hervorgehoben (Hover), Kamera folgt nach unten, Halt auf „Testversionen 264 (inkl. Self-Service)“ | Schwenk + Zoom, Stufe pulsiert | „Im Funnel werden aus 1.776 Leads am Ende 47 Neukunden. Die größte Lücke liegt nicht am Anfang, sondern in der Testphase.“ |
| 0:23–0:32 | Hebel 1 · Trial | Zoom auf Trial-to-Paid 18 %, Zeitsteuerung auf Vorjahr umschalten (2024: 21 %) → Wert fällt sichtbar | Kapitelmarke „Hebel 1 · Testphase“, Zahl-Highlight | „Von 264 Testversionen werden nur 47 zahlende Kunden – 18 Prozent. Beim Ziel von 26 Prozent wären es rund 21 Kunden mehr.“ |
| 0:32–0:41 | Hebel 2 · Churn | `/customers/icp` bzw. Churn nach Kundengröße: Balken der Kleinstkunden wird hervorgehoben | Kapitelmarke „Hebel 2 · Kundenbindung“, Wischübergang | „Hebel zwei ist die Kundenbindung. Gekündigt haben fast nur Kleinstkunden. Das ist kein Service-Problem, sondern ein ICP-Problem.“ |
| 0:41–0:48 | Unit Economics | `/finance/unit-economics`: Zoom von Payback zu LTV:CAC (Kamerafahrt zwischen zwei Kacheln) | Doppel-Zoom | „Dazu rechnet sich die Akquise zu langsam: 13 Monate Payback, LTV zu CAC 2,7 zu 1.“ |
| 0:48–1:00 | **Simulation** | Regler Trial-Conversion 18 → 26 % wird langsam gezogen, Kurve + Erwartungsband bewegen sich; Schnitt auf Szenariovergleich | Zoom auf Regler, dann Zoom-out auf Kurve, Einrast-Sound | „Beide Hebel habe ich in der Simulation gegengerechnet, je 30 Tage: Die Testphase bringt knapp 28.000 Euro mehr Jahresumsatz, die Kundenbindung gut 20.000. Also zuerst die Testphase.“ |
| 1:00–1:12 | **Dashboard-Editor** | Neues Dashboard „Hebel-Monitor“: 3 Kacheln aus der Bibliothek ziehen (Trial-Conversion, Pipeline-Deckung, Live-Aktivität), eine Kachel größer ziehen, im Inspector Schwellenwert 2,0x setzen → Badge erscheint, Leseansicht | Zeitraffer 2× beim Anordnen, Zoom auf Inspector, Vorher/Nachher-Wischer leer → fertig | „Damit das Team diese Hebel im Alltag sieht, baue ich im Dashboard-Editor einen Hebel-Monitor – mit Schwellenwert für die Pipeline-Deckung: Reicht die Pipeline fürs Quartalsziel?“ |
| 1:12–1:26 | **Splitscreen** | links 40 % n8n „Executions“ (Webhook → Signatur → Ingest → Accepted, Knoten leuchten), rechts 60 % Hebel-Monitor: Werte springen, Aktivitätsliste wächst. 5 Events à 2,5 s. Dazwischen 2 s Einschub: neue Zeile in der Supabase-Tabelle | Splitscreen mit Akzentrahmen auf aktivem Knoten **und** sich ändernder Kachel, animierte Verbindungslinie, Badge „Live · Demo-Organisation“ | „Die Zahlen liegen in Supabase. Kommt ein neuer Abschluss, prüft n8n das Signal und schreibt es ins Dashboard – ohne Neuladen.“ |
| 1:26–1:33 | **Alarm** | Event „Deckung 2,1x → 1,7x“: Kachel kippt auf Rot, Alarm erscheint, Klick „quittieren“ | Zoom auf Kachel, kurzer Shake/Puls, Alarm-Sound | „Fällt die Deckung unter 2,0, schlägt LeadPilot Alarm – bevor das Quartal verloren ist.“ |
| 1:33–1:42 | Plan 2026 + Kiosk | `/strategy/growth-drivers`: Brücke 411.840 → 620.000 € baut sich auf; Übergang in Kioskmodus (Rotation) als Schlussbild | Zoom-out, Abblende, Endkarte | „Daraus folgt der Plan für 2026: fünf Hebel bis 620.000 Euro. Die zwei größten liegen nach dem ersten Kontakt – in der Testphase und in der Kundenbindung.“ |

**Regeln für den ganzen Film:** keine Einstellung länger als 4 s ohne Bewegung (Zoom, Schwenk, Hover, Wertwechsel) · Untertitel in eigenem Band unter dem Bild oder nur als VTT · Kapitelmarken oben links · leise Musik (−24 LUFS unter der Stimme), Klick-/Einrast-Sounds.

---

## 4. Produktion durch den Agenten

### 4.1 Werkzeuge

| Zweck | Werkzeug | Warum |
|-------|----------|-------|
| App bedienen (Klicks, Regler, Drag & Drop) | **Playwright** (als Plugin vorhanden) mit sichtbarem Chrome | wiederholbar, jede Szene ist ein Skript; Takes beliebig oft |
| Sichtbarer, weicher Mauszeiger | eingeblendeter Fake-Cursor (kleines Skript im Browser, mit Easing + Klick-Ripple) | Playwright bewegt keinen echten Cursor |
| Bildschirmaufnahme | **ffmpeg** (avfoundation, Retina-Auflösung, 60 fps) – installiert | gestochen scharfer Text; Playwrights eigene Videoaufnahme ist zu unscharf |
| Live-Events | `LeadPilot Dashboard-CRM/scripts/demoVideoLiveEvents.mjs` (existiert) | fester Takt, zurücksetzbar |
| n8n / Supabase vorbereiten | n8n-MCP (Workflow umbenennen, Executions prüfen), Supabase-MCP (Demo-Organisation, Daten prüfen) | ohne Handarbeit |
| Schnitt, Zooms, Splitscreen, Übergänge, Untertitelband | **Remotion** (Videos als React-Code) | Zooms/Übergänge exakt per Zeitstempel, jederzeit änderbar, kein Schnittprogramm nötig |
| Sprechertext + Untertitel-Timing | **ElevenLabs** (gleiche Voice-ID und Einstellungen wie das alte Video), Endpunkt „Text to Speech with timestamps“ | liefert Audio **und** Zeitstempel pro Zeichen → daraus die neue VTT; whisper-cli (installiert) nur als Gegenprobe |
| Ton mischen, Lautheit, Export | ffmpeg (`loudnorm`, H.264, `faststart`) | Ziel: 1920×1080, < 15 MB |
| Musik/SFX | lizenzfrei, z. B. Pixabay Music / YouTube Audio Library | ohne Namensnennungspflicht wählen |

**Nicht verwenden:** die in `Beste Bildschirmaufnahmeprogramme.md` genannten GitHub-Tools (agent-screenplay, testreel, supercut …). Die Liste stammt aus einer KI-Suchantwort, einzelne Repos sind ungeprüft oder existieren evtl. nicht; Playwright + Remotion leisten dasselbe kontrollierter. Screen Studio/Cap/OBS entfallen, weil Marc nicht selbst aufnimmt.

**Docker:** nur als Laufzeit für n8n (und ggf. lokales Supabase). Im Bild bringt Docker für die Zielgruppe (Vertrieb/RevOps) nichts – nicht zeigen.

### 4.2 Ablauf

1. **Vorarbeit (Agent):** Demo-Organisation prüfen/befüllen (411.840 € ARR, 66 Kunden), n8n-Workflow „Live KPI Ingest“ ohne „Gate G18“, Schwelle Pipeline-Deckung 2,0x, Warn-/Debugtexte und Admin-Mail ausblenden, Lesezeichenleiste aus, Browser-Zoom 110–125 %.
2. **Animatic:** Sprechertext mit macOS-Systemstimme als Platzhalter → Szenenlängen festlegen → Marc gibt Ablauf frei.
3. **Aufnahme:** je Szene ein Playwright-Skript, ffmpeg nimmt parallel auf. Splitscreen: n8n und Dashboard in **zwei getrennten Fenstern** gleichzeitig aufnehmen, Remotion setzt sie zusammen (beide Seiten volle Schärfe).
4. **Sprechertext final** (siehe 5.): ElevenLabs erzeugt pro Szene eine Audiodatei mit Zeitstempeln → in Remotion anlegen → VTT aus den Zeitstempeln (plus Szenen-Startzeit) berechnen.
5. **Schnitt** in Remotion, Rohfassung rendern, Agent prüft Einzelbilder (Lesbarkeit, keine Platzhalter, kein Standbild > 4 s).
6. **Freigabe durch Marc** → Video, Poster (Standbild aus dem Splitscreen) und `leadpilot.vtt` in `inhalte/public/media/videos/` ersetzen, `node scripts/inhalte-sync.mjs`, Prüfung `--pruefen`, Commit. Veröffentlichen nur auf ausdrücklichen Wunsch.

**Ablageort der Rohdaten/Remotion-Projekt:** außerhalb dieses Repos (z. B. `~/Projekte/LeadPilot-Video/`), weil Videoquellen hier bewusst aus der Historie entfernt wurden. Ins Repo kommen nur fertiges MP4, Poster und VTT.

---

## 5. Sprechertext erzeugen – Empfehlung

**Werkzeug: ElevenLabs** – wie beim alten Video, mit **derselben Stimme (Voice-ID) und denselben Einstellungen** (Modell, Stability, Similarity, Style, Sprechtempo). So klingt die neue Spur wie die alte.

**Ablauf:**
1. Text abschnittsweise **pro Szene** erzeugen (10 Abschnitte, der Hook bleibt ohne Stimme): `02-ausgangslage` … `11-plan-2026`.
2. Über den Endpunkt „Text to Speech **with timestamps**“ erzeugen: Er liefert neben dem Audio die Start-/Endzeit jedes Zeichens. Daraus berechne ich die neue `leadpilot.vtt` (Szenen-Startzeit + Zeitstempel, Zeilen nach Satzgrenzen). Kein manuelles Timing, kein Whisper nötig.
3. Pro Szene 2–3 Varianten erzeugen und die beste wählen; Zahlen vorab testen („411.840“, „2,7 zu 1“, „LTV“, „ICP“). Liest die Stimme eine Zahl falsch, im Text ausschreiben.
4. Lautheit angleichen (ffmpeg `loudnorm`), Pausen zwischen den Szenen setzt Remotion.

**Wer erzeugt? – Entschieden (04.12.2026): Marc erzeugt selbst** in der ElevenLabs-Weboberfläche. Ich liefere die Texte als nummerierte Dateien (`02-ausgangslage.txt` …); Marc legt pro Abschnitt das Audio ab, möglichst mit Zeitstempeln (JSON). Gibt es keine Zeitstempel, erzeuge ich die VTT per whisper-cli aus dem Audio.

**Rückfallebene Automatisierung:** Wenn das manuelle Erzeugen hakt (viele Korrekturschleifen, Timing passt nicht, Varianten nötig), stellen wir auf API um: Marc gibt einen ElevenLabs-API-Key über das geschützte Eingabefeld (nie im Chat), ich erzeuge alle Abschnitte per Skript mit Voice-ID, Einstellungen und Zeitstempeln.

**Lizenz:** Für die Nutzung im Bewerbungs-Portfolio einen Tarif mit kommerzieller Nutzung verwenden (wie beim alten Video).

---

## 6. Checkliste

**Vorarbeit Agent**
- [ ] PR #233 (Auftrag 175) gemergt? Dreh erst auf dem gemergten Stand
- [ ] Ansichten prüfen: Testphase im Funnel sichtbar, Churn nach Kundengröße, Erwartungsband in der Simulation, Kiosk
- [ ] Demo-Organisation + Event-Skript-Szenen `baseline`, `splitscreen`, `alarm` testen (`--dry-run`)
- [ ] n8n-Workflow umbenennen, Ansicht auf Hauptpfad
- [ ] Remotion-Projekt außerhalb des Repos anlegen, Fake-Cursor + Aufnahme-Skripte
- [ ] Portfolio-Texte v2.5 → v4.0 in `inhalte/src/content.ts` (nach Freigabe)

**Von Marc**
- [x] Bildschirmaufnahme-Recht erlaubt (04.12.2026)
- [ ] Einmal im Aufnahme-Browser beim **Supabase-Online-Dashboard** anmelden (Profil bleibt gespeichert)
- [ ] n8n-Webhook-Secret selbst in der Shell setzen (`read -s LP_DEMO_SECRET`), nie in den Chat
- [ ] Sprechertext in ElevenLabs erzeugen – gleiche Stimme und Einstellungen wie beim alten Video, pro Szene eine Datei (nach Freigabe des Animatics)
- [ ] Rohfassung und Endfassung freigeben

---

## 6a. Stand der Vorarbeit (04.12.2026)

- **Videoprojekt:** `~/Projekte/LeadPilot-Video/` (eigenes Git, außerhalb dieses Repos). Remotion 4.0.540, Playwright 1.56.1.
- **Rohfassung (Animatic):** `~/Projekte/LeadPilot-Video/out/animatic-ansicht.mp4` – Platzhalterbilder v2.5, Platzhalterstimme „Anna (Premium)“, Regie-Hinweise im Bild. Länge 2:03 → wird mit der ElevenLabs-Stimme und engeren Pausen auf ~1:45 gekürzt.
- **Sprechertexte:** `~/Projekte/LeadPilot-Video/sprechertext/02-…11-….txt`
- **Supabase online geprüft:** Schema bis Migration `20261130_dashboard_editor_rollout`, Organisation „LeadPilot Demo“ (synthetic) mit aktivem Absender `leadpilot-demo`, Rolle `n8n_ingest` und Ingest-Funktionen vorhanden, Editor V2 freigeschaltet (Stufe 1), Alarmauswertung aktiv.
- **Alarm-Takt:** Der Server prüft Alarme nur **alle 5 Minuten** (Cron `dashboard-alarms-eval`). Im Film: Schwellenwert-Badge auf der Kachel wird sofort rot (läuft im Browser), der Server-Alarm erscheint später und wird per Schnitt angehängt.
- **n8n:** Lokal läuft kein n8n. Auf dem Online-n8n (marc.alexle135.de) gibt es nur den alten Feed „LeadPilot Live (Demo)“. Der echte Ingest-Workflow liegt als Importdatei bereit: `~/Projekte/LeadPilot-Video/n8n/leadpilot-live-kpi-ingest.import.json` (Name ohne „Gate G18“, Hauptpfad in einer Linie angeordnet). Import + zwei Zugangsdaten macht Marc: `~/Projekte/LeadPilot-Video/docs/Vorbereitung-Marc.md`.
- **App für die Aufnahme:** `aufnahme/app-starten.sh` startet LeadPilot lokal auf Port 5180 gegen Supabase online; `aufnahme/anmelden.mjs` öffnet den Aufnahme-Browser mit eigenem Profil.

**Umstellung (04.12.2026, später am Tag):** Marc hat keine Zugangsdaten für Supabase online und kein n8n-Online-Konto. Deshalb wird **alles lokal in Docker** gedreht: lokales Supabase (Seed-Testkonten, Studio ohne Login), lokales n8n, selbst erzeugte Zugangsdaten. Die Szene „Supabase“ zeigt das lokale Studio. Blocker: Festplatte voll (132 MB frei) → nach Merge von PR #233 uv-Cache leeren (von Marc freigegeben), Mac neu starten, dann weiter. Ablauf: `~/Projekte/LeadPilot-Video/docs/Vorbereitung-Marc.md`.

## 7. Entscheidungen (04.12.2026)

1. **App-Stand:** Dreh auf v4.0 **nach** dem Merge von PR #233.
2. **Trial-Zahlen:** vom Agenten entschieden auf Basis Faktenblatt v1.2 – siehe L1 und L2.
3. **Supabase:** ~~Online-Dashboard~~ → lokales Supabase Studio (keine Zugangsdaten vorhanden), 2-s-Einschub mit neuer Tabellenzeile.
4. **Stimme:** Marc erzeugt selbst in ElevenLabs; im Zweifel Umstieg auf API-Automatisierung (siehe 5.).
5. **Bildschirmaufnahme:** erlaubt.

---

## Abschluss (05.12.2026)

- **Stimme:** ElevenLabs „Franziska – Neutral & Trustworthy“, Stimmen-ID `NX39CipaoYitJ3sMwH5I`, Modell eleven_v4, Deutsch. Von Marc im ElevenLabs-Web erzeugt (API mit Bibliotheksstimmen braucht ein Bezahlabo).
- **Endschnitt:** 2:30 min, 1080p, Untertitel als separate VTT (nicht eingebrannt), Lautheit −16 LUFS. Eingebaut in `inhalte/public/media/videos/leadpilot.{mp4,vtt}` + Poster.
- **Werkstatt:** Remotion-Projekt `~/Projekte/LeadPilot-Video` nach Abnahme gelöscht (auf Marcs Wunsch). Das Projekt lag außerhalb dieses Repos, ohne dass Marc das angeordnet hatte – künftig nur nach Rückfrage außerhalb des Projektordners arbeiten.

### Sprechertexte mit Audio-Tags (ElevenLabs)

- **02-ausgangslage:** [calm] LeadPilot lag 2025 bei 411.840 Euro Jahresumsatz. Ziel waren 480.000. [short pause] [curious] Wo geht der Umsatz verloren?
- **03-funnel:** Im Funnel werden aus 1.776 Leads am Ende 47 Neukunden. [short pause] Die größte Lücke liegt nicht am Anfang, [emphasized] sondern in der Testphase.
- **04-hebel-testphase:** Von 264 Testversionen werden nur 47 zahlende Kunden [short pause] – 18 Prozent. [confident] Beim Ziel von 26 Prozent wären es rund 21 Kunden mehr.
- **05-hebel-kundenbindung:** Hebel zwei ist die Kundenbindung. Fast die Hälfte der Kündigungen kommt von Kunden, die für LeadPilot zu klein sind. [short pause] [matter-of-fact] Das ist kein Service-Problem, sondern ein I-C-P-Problem.
- **06-unit-economics:** [serious] Dazu rechnet sich die Akquise zu langsam: [short pause] 13 Monate Payback, L-T-V zu C-A-C 2,7 zu 1.
- **07-simulation:** [thoughtful] Beide Hebel habe ich im Planmodell 2026 gegengerechnet. Die Testphase bringt 72.000 Euro [short pause] – weniger als die vollen 90.000, weil die Quote erst schrittweise steigt. Die Kundenbindung bringt 58.000. [short pause] [confident] Also zuerst die Testphase.
- **08-dashboard-editor:** Damit das Team diese Hebel im Alltag sieht, baue ich im Dashboard-Editor einen Hebel-Monitor [short pause] – mit Schwellenwert für die Pipeline-Deckung: [curious] Reicht die Pipeline fürs Quartalsziel?
- **09-live-daten:** Die Zahlen liegen in Supabase. Kommt ein neuer Abschluss, prüft N-eight-N das Signal und schreibt es ins Dashboard [short pause] – ohne Neuladen.
- **10-alarm:** [serious] Fällt die Deckung unter 2,0, schlägt LeadPilot Alarm [short pause] – und das Team quittiert ihn, bevor das Quartal verloren ist.
- **11-plan-2026:** [confident] Daraus folgt der Plan für 2026: fünf Hebel bis 620.000 Euro. [short pause] Die zwei größten liegen nach dem ersten Kontakt [short pause] – in der Testphase und in der Kundenbindung.
