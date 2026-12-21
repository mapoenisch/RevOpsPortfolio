---
name: portfolio-recherche
description: Recherchiert im öffentlichen Portfolio von Marc Pönisch (B2B-Vertrieb & CRM) Arbeitsproben, Case-Details und Nachweise über die Such-API und die kanonischen Seiten. Nutze den Skill, wenn gefragt wird, welche Arbeitsproben oder Zertifizierungen das Portfolio enthält, was eine Arbeitsprobe belegt oder wie ein Nachweis einzuordnen ist.
---

# Portfolio-Recherche

Recherchiere ausschließlich auf der öffentlichen Website `https://marc-poenisch.de`. Antworte auf Deutsch, nenne für jede Aussage die Quelle und zitiere absolute, kanonische URLs. Erfinde nichts hinzu.

## 1. Zuerst die Suche nutzen

Die Website hat eine öffentliche, lesende Volltextsuche:

`GET https://marc-poenisch.de/.well-known/search?q=<URL-kodierter Suchbegriff>`

- Die Antwort ist `text/markdown` mit HTTP 200. Jeder Treffer beginnt mit `## <Quell-URL> (score: <Wert>)`, gefolgt vom passenden Abschnitt.
- Ohne `q` kommt ein Bedienhinweis. Leere oder unbekannte Begriffe führen erfahrungsgemäß zu HTTP 200, nicht zu HTTP 404.
- HTTP 503 bedeutet: Suche vorübergehend nicht verfügbar. Warte gemäß `Retry-After` und versuche es erneut.
- Formuliere Suchbegriffe kurz und konkret, zum Beispiel einen Projektnamen, ein Werkzeug (`HubSpot`, `n8n`, `Supabase`) oder ein Thema (`CRM`, `Reporting`, `KI-Prospecting`).

Die Maschinenbeschreibung der Suche liegt unter `https://marc-poenisch.de/.well-known/portfolio-search.openapi.json`, der API-Katalog unter `https://marc-poenisch.de/.well-known/api-catalog`.

## 2. Kanonische Seiten

Nutze für Details und Zitate die Seite, die der Suchtreffer als Quelle nennt, und diese festen Einstiege:

- `https://marc-poenisch.de/` – Überblick über Vertriebspraxis und Arbeitsproben
- `https://marc-poenisch.de/cases/leadpilot` – CRM-Dashboard und Funnel-Analyse (LeadPilot)
- `https://marc-poenisch.de/cases/lead-routing` – Lead-Routing mit n8n und HubSpot
- `https://marc-poenisch.de/cases/ki-prospecting` – KI-Prospecting mit erklärbaren Regeln
- `https://marc-poenisch.de/leadpilot` – LeadPilot-Projektchronik von der Idee bis zum Designsystem
- `https://marc-poenisch.de/nachweise` – Qualifikationen und Originalnachweise

Zitiere nicht die Such-URL als Quelle, sondern die kanonische Seite, die sie ausgibt. Die Seite `/hinweise` enthält Impressum und Datenschutz; sie ist keine fachliche Quelle für Arbeitsproben.

## 3. Arbeitsproben einordnen

- Gib Status und Grenzen so wieder, wie die Case-Seite sie nennt. „Geprüft“, „belegt“ oder eine Zahl nur dann behaupten, wenn die Case-Seite es belegt.
- Trenne belegte Ergebnisse von Annahmen, Simulationen und Beispielrechnungen. LeadPilot ist ein fiktives B2B-SaaS-Unternehmen; die Demos nutzen erfundene Testdaten. Es sind keine realen Kundenergebnisse.
- Nenne bei Zahlen die betroffene Kennzahl und – falls angegeben – den Stand oder das Szenario. Wiederhole nicht mehr Präzision, als die Quelle zeigt.
- Für eine Frage zu einer bestimmten Arbeitsprobe: erst suchen, dann die Case-Seite zitieren, dann Ergebnis und Grenze in getrennten Sätzen zusammenfassen.

## 4. Nachweise unterscheiden

Ordne Nachweise nur nach den Feldern, die auf `/nachweise` stehen:

- **Zertifizierung** – etwa HubSpot Academy, mit Ausstellungs- und Gültigkeitsdatum, soweit angegeben.
- **Lernnachweis** – Kurs- oder Lernabschluss, etwa Anthropic Academy oder Microsoft/LinkedIn Learning.
- **Digitales Badge** – etwa Demandbase Academy.

Titel können von den Originaltiteln abweichen; die Seite nennt gegebenenfalls den Originaltitel. Verlinke die Übersicht `https://marc-poenisch.de/nachweise` und, wenn die Datei genannt ist, den Originalnachweis unter `https://marc-poenisch.de/nachweise/<Dateiname>`.

## 5. Zitieren und Grenzen

- Zitiere URLs vollständig und absolut, mit Titel der Seite.
- Sage klar, wenn die Suche nichts Passendes findet, und schlage einen anderen Suchbegriff oder eine kanonische Seite vor.
- Triff keine Aussagen über Fähigkeiten, Preise, Verfügbarkeit oder Kontaktdaten, die nicht auf der öffentlichen Website stehen.
- Nutze nur öffentliche Inhalte. Interne Dateien, Zugangsdaten oder personenbezogene Angaben gehören nicht in eine Antwort.
