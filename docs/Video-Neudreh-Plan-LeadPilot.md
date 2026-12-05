# Neudreh-Plan: LeadPilot-Walkthrough (Portfolio)

Stand: 25.11.2026 · Grundlage: `gtm-portfolio/public/media/videos/leadpilot.mp4` (93 s, 1920×1080, App v2.5) · App aktuell v3.1

## 1. Befund zum jetzigen Video

**Was gut ist (behalten):**
- Die Story trägt: Problem → Funnel → Trial-Lücke → Churn/ICP → Unit Economics → Simulation → Live-Daten → Plan 2026.
- Sprechertext und Untertitel sind knapp und sachlich. Der Text kann fast 1:1 bleiben.

**Was es unprofessionell wirken lässt:**

| # | Problem | Stelle |
|---|---------|--------|
| 1 | **Der Beweis-Moment ist leer.** Satz: „n8n spielt neue Werte live ins Dashboard“. Zu sehen: „Keine Daten“ in Live-Aktivität und Live-ARR, Kopfzeile „Leads: 0 · Won: 0“. | 01:09–01:25 |
| 2 | **n8n-Workflow ist statisch.** „Waiting for you to call the Test URL“, Logs „Nothing to display yet“. Kein Knoten läuft, nichts passiert. Interner Titel „Gate G18“. | 01:09–01:17 |
| 3 | **Orange Hinweistexte wirken wie Fehler** („Live-Feed, nicht nach Organisation getrennt …“). | Live-Szene |
| 4 | **Text zu klein.** Volle 1080p-Totale mit Sidebar, KPI-Karten winzig. Kaum Zooms. | durchgehend |
| 5 | **Untertitel liegen auf der Oberfläche** und verdecken teils die Kopfzeile. | 01:09 ff. |
| 6 | **Lange Standbilder** (bis ~10 s dieselbe Ansicht), wenig Bewegung. | 00:24–00:58 |
| 7 | **Alte Optik (v2.5).** Neue Stärken fehlen: Dashboard-Editor V2, Alarme, Erwartungsband, Heatmap, Zeitsteuerung, Kiosk-Modus. | gesamt |

## 2. Splitscreen n8n + Live-Dashboard – Einschätzung

**Gute Idee – das ist die stärkste Szene des Videos**, weil sie Ursache und Wirkung gleichzeitig zeigt. Das beweist „echte Daten, echte Automatisierung“ besser als jeder Satz.

Damit sie funktioniert:
- **Nicht 50/50 teilen.** Zwei halbierte Vollbild-Oberflächen sind auf einem Laptop unlesbar. Besser: **links ~40 % n8n**, nur der Hauptpfad (Webhook → Signatur prüfen → Ingest → „Respond Accepted“). **Rechts ~60 % Dashboard**, gezoomt auf 2–3 Live-Kacheln (Live-ARR-Verlauf, Live-Aktivität, eine KPI-Zahl).
- **Es muss wirklich etwas laufen.** n8n im Ausführungsmodus: Knoten leuchten grün nacheinander. Gleichzeitig springt rechts der Wert, ein Punkt kommt in die Linie, die Aktivitätsliste bekommt einen Eintrag.
- **Visuelle Klammer:** gleiche Akzentfarbe/Puls auf dem feuernden Knoten und der sich ändernden Kachel. Optional eine dünne animierte Linie von links nach rechts im Schnitt.
- **3–5 Events im Abstand von 2–3 s**, nicht nur eins. Ein Event wirkt wie Zufall, eine Serie wie ein System.
- **Länge 10–14 s.** Danach Vollbild aufs Dashboard.

**Technisch nötig:** ein kleines Skript, das in festem Takt Test-Events an den Webhook schickt (realistische Werte, Demo-Organisation). Damit ist der Dreh wiederholbar, bis der Take sitzt.

**Aufnahme:** beide Fenster nebeneinander auf dem Bildschirm, in einem Take aufnehmen (kein Nachsynchronisieren nötig). Danach im Schnitt zuschneiden.

## 3. Weitere Ideen

1. **Alarm als Höhepunkt:** Ein Live-Event drückt eine Kennzahl unter den Schwellenwert → Alarm erscheint in der App. Das zeigt Steuerung statt nur Anzeige. Passt direkt an den Splitscreen.
2. **Simulation mit Erwartungsband:** Regler (z. B. Trial-Conversion 18 → 26 %) bewegen, Kurve und Band passen sich an. Ersetzt die statische Tabellen-Szene (00:59).
3. **Kiosk-Modus als Schlussbild:** Dashboard im Vollbild mit Rotation – „so hängt es im Vertriebsbüro“. Ruhiger, starker Abschluss vor der Plan-2026-Karte.
4. **Hook in den ersten 3 Sekunden:** Kurz die laufende Live-Kachel zeigen, dann erst „LeadPilot lag 2025 bei …“. Wer nicht weiterschaut, hat das Wichtigste gesehen.
5. **Saubere Demo-Daten:** eigene Demo-Organisation, keine Platzhalter („1.234“), keine Warn-/Debugtexte, Admin-Mailadresse ausblenden.
6. **Zooms statt Totale:** Aufnahme in 2560×1440, Browser-Zoom 110–125 %, Sidebar einklappen, wo sie nicht gebraucht wird. Tool: Screen Studio oder Cap (siehe `BestPractice-ScreeRec-DemoVid.md`).
7. **Untertitel in eigenes Band** unter dem Bild (oder nur als VTT-Spur, nicht eingebrannt). Oberfläche bleibt frei.
8. **Kapitelmarken** passend zu den Hebeln (z. B. „Hebel 1 · Trial“) als kleine Einblendung oben links – hilft beim Überfliegen.
9. **Dezenter Ton:** leise Musik, Klick-/Einrast-Sounds bei Reglern und beim Live-Event.
10. **Poster-Bild erneuern:** Standbild aus dem Splitscreen – zeigt sofort, worum es geht.

## 4. Neue Szenenfolge (Vorschlag, ~90 s)

| Zeit | Szene | Bild | Neu/alt |
|------|-------|------|---------|
| 0:00–0:04 | Hook | Live-Kachel tickt, Zoom raus aufs Dashboard | neu |
| 0:04–0:12 | Ausgangslage | Executive Dashboard v3.1, Zoom auf ARR 411.840 € | neu drehen |
| 0:12–0:22 | Funnel | Sales Funnel, Zoom auf Trial→Kunde | neu drehen |
| 0:22–0:32 | Hebel 1 · Trial | Heatmap/Vergleich Vorperiode, 18 % hervorheben | neu drehen |
| 0:32–0:42 | Hebel 2 · Churn/ICP | Churn nach Kundengröße | neu drehen |
| 0:42–0:50 | Unit Economics | Zoom: Payback 13 Monate, LTV:CAC 2,7:1 | neu drehen |
| 0:50–1:02 | Simulation | Regler bewegen, Erwartungsband, Szenariovergleich | neu |
| 1:02–1:16 | **Splitscreen** | links n8n läuft, rechts Live-Kacheln ändern sich | neu |
| 1:16–1:22 | Alarm | Schwellenwert unterschritten → Alarm in der App | neu |
| 1:22–1:32 | Plan 2026 | Wachstumstreiber, Kiosk-Ansicht als Schluss | neu drehen |

## 5. Vorbereitung vor dem Dreh (Checkliste)

- [ ] Demo-Organisation mit Szenariodaten (411.840 € ARR, 66 Kunden) – keine Platzhalter
- [ ] Event-Skript für den n8n-Webhook (3–5 Events, fester Takt, zurücksetzbar)
- [ ] n8n-Workflow umbenennen (ohne „Gate G18“), Ansicht auf Hauptpfad
- [ ] Alarm-Schwelle so setzen, dass das 3. oder 4. Event sie auslöst
- [ ] Warn-/Debugtexte für die Demo-Ansicht ausblenden
- [ ] Browser: Lesezeichenleiste aus, Zoom 110–125 %, 2560×1440
- [ ] Sprechertext an neue Szenen anpassen, Untertitel (VTT) neu timen
- [ ] Poster-Bild und `leadpilot.vtt` im Portfolio ersetzen

## 6. Event-Skript für den Splitscreen

Skript: `LeadPilot Dashboard-CRM/scripts/demoVideoLiveEvents.mjs` (ohne Zusatzpakete, nur Node).

Es schickt signierte Events (HMAC wie im Workflow verlangt) im Takt an den n8n-Webhook `live-kpi-ingest`. Die Werte stammen aus dem Faktenblatt.

| Szene | Events | Wofür |
|-------|--------|-------|
| `baseline` | SQL 192, Neukunden 47, MRR 34.320 €, Deckung 2,4x, ARR 411.840 € | Vor jedem Take: Ausgangsstand herstellen |
| `splitscreen` | SQL 193 → Deal gewonnen (48) → ARR 418.080 € → MRR 34.840 € → Deal (49) → ARR 424.320 € | Hauptszene |
| `alarm` | Deckung 2,1x → 1,7x | Alarm-Szene (Schwelle in der App vorher auf 2,0x setzen) |

**Ablauf beim Dreh:**
1. n8n starten, Workflow „Live KPI Ingest“ aktiv schalten.
2. In der Shell Zugangsdaten setzen (Secret wird nicht angezeigt und nicht gespeichert):
   ```bash
   export LP_DEMO_WEBHOOK_URL="http://localhost:5678/webhook/live-kpi-ingest"
   export LP_DEMO_SENDER="<deine-absenderkennung>"
   read -s LP_DEMO_SECRET && export LP_DEMO_SECRET
   ```
3. Ausgangsstand: `node scripts/demoVideoLiveEvents.mjs --scene baseline --no-wait --countdown 0`
4. Fenster anordnen (links n8n „Executions“, rechts Dashboard), Aufnahme starten.
5. `node scripts/demoVideoLiveEvents.mjs` → Enter → 3-2-1 → Events laufen alle 2,5 s.
6. Für den nächsten Take wieder bei Schritt 3 beginnen.

Probelauf ohne Senden: `node scripts/demoVideoLiveEvents.mjs --dry-run --no-wait`. Takt ändern: `--interval 3`.
