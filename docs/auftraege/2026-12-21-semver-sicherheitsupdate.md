# Sicherheitsupdate für semver in allen Portfolio-Varianten

## Auftrag

Das im Veröffentlichungsrepository gemergte [Dependabot-Update #15](https://github.com/mapoenisch/ma-poenisch-portfolio/pull/15) in allen drei Quellvarianten nachvollziehen, damit spätere Veröffentlichungen den behobenen Stand übernehmen.

Die Entwicklungsabhängigkeit `semver` in Version 6.3.1 ist von [CVE-2026-137201 / GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) betroffen. `semver` wird über Babel als Build-Abhängigkeit installiert. Die korrigierte Version der 6er-Reihe ist 6.3.2. Die vorhandene Version 7.8.6 in zwei Varianten enthält die Korrektur bereits.

## Umsetzung und Abnahme

- [x] `gtm-portfolio`, `portfolio-fable-alternative` und `portfolio-mecha` verwenden in ihren Lockfiles exakt denselben semver-Patch wie Dependabot.
- [x] Frische Installationen und `npm run check` in allen drei Varianten erfolgreich. 100 Tests bestanden, acht Linux-spezifische Deployment-Tests auf macOS übersprungen, kein Fehler.
- [x] Gezielte Prüfung langer ungültiger Versionsbereiche aus `v` oder `=` sowie legitimer Versionsbereiche erfolgreich. Bei 16.000 `=`-Zeichen sank die Laufzeit im lokalen Test von rund 683 ms auf unter 1 ms. Die konkrete Zeit hängt von der Testumgebung ab.
- [x] Inhaltsabgleich erfolgreich. Das Lockfile von Fable Alternative entspricht dem gemergten Veröffentlichungsstand.
- [ ] Quell-PR durch Marc mergen; das bereits gemergte Update im Veröffentlichungsrepository benötigt für diese Änderung keinen zweiten Veröffentlichungs-PR.
