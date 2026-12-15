# Aufnahmeprotokoll LeadPilot v4.0 – Arbeitsproben

**Build** · LeadPilot Dashboard-CRM v4.0.0 (`package.json`), lokaler Vite-Dev-Server des Arbeitsstands (HEAD `cdfe8ad0`, mit lokalen Änderungen im Projekt) mit lokalem Supabase und den synthetischen Seed-Testdaten.

**Sitzung** · Reguläre Anmeldung als `admin-a@e2e.local` (Administrator) gegen die lokale Demo-Datenbank. Fiktive Testdaten, keine Produktiv- oder Kundendaten.

**Aufnahmetag** · 15.12.2026, Zeiten in Europe/Berlin.

| Datei | Ansicht / Route | Aufgenommen | Inhalt der Aufnahme |
|---|---|---|---|
| `inhalte/public/media/leadpilot-funnel-v4.webp` | Sales Funnel 2025 · `/sales/funnel` | 15.12.2026, 17:10 | Funnel-Stufen 1.776 Leads → 516 MQL → 192 SQL → 108 Angebote → 47 Neukunden; Trichtertabelle mit 264 gestarteten Testversionen; Trial-to-Paid-Potenzial |
| `inhalte/public/media/leadpilot-scenario-compare-v4.webp` | Szenariovergleich · `/crm/live-simulation` | 15.12.2026, 17:11 | Zone 1 mit Basis v1 (Referenz) und Alternative v2 (Trial-to-Paid 26 %, Churn 1,8 %, Marketing 80.000 €); ARR-Trajektorie über 30 Ticks |
| `inhalte/public/media/leadpilot-arr-details-v4.webp` | ARR im Detail · `/dashboard`, Kachel „ARR“ → Details | 15.12.2026, 17:11 | Definition (MRR × 12), Wert 411.840 EUR, Zeitraum Stand 31.12.2025, Quelle Stammdaten des Unternehmens, Datenzustand Aktuell |

## Hinweise

- Die Szenario-Version v2 wurde in derselben Demo-Sitzung über „Szenarien & Parameter“ angelegt (Trial-to-Paid 26 %, Churn 1,8 %, Marketing-Budget 80.000 €). In der Aufnahme sind beide Versionen ausgewählt; der Zeitraum von 30 Ticks und der ARR-Wert beider Versionen sind sichtbar. Die Parameterwerte selbst liegen im Vergleich unterhalb des aufgenommenen Ausschnitts.
- Die Aufnahmen wurden mit Chrome über Playwright bei 1440 px Breite erstellt (Funnel 1440×1900, Szenariovergleich 1100×968, ARR 1440×1000) und als WebP gespeichert.
- Die älteren Ansichten (SLA, Kanalperformance, Unit Economics, Executive Dashboard) stammen aus dem gespeicherten Original-Build v2.5.0 und stehen weiterhin in `portfolio-mecha/evidence/captures.json`.
