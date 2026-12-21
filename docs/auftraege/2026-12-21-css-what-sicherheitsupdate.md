# Sicherheitsupdate für css-what in allen Portfolio-Varianten

## Auftrag

Die Dependabot-Warnungen [#24](https://github.com/mapoenisch/RevOpsPortfolio/security/dependabot/24), [#27](https://github.com/mapoenisch/RevOpsPortfolio/security/dependabot/27) und [#30](https://github.com/mapoenisch/RevOpsPortfolio/security/dependabot/30) betreffen `css-what` 6.2.2 in den drei Lockfiles. Laut [CVE-2026-141401 / GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4) kann der Parser beim Serialisieren unzureichend maskierte CSS-Regelgrenzen ausgeben. Die erste korrigierte Version ist 8.1.0.

## Umsetzung

Cheerio 1.2.0 verwendet `cheerio-select` 2.1.0 und darüber `css-select` 5.2.2. Beide verlangen `css-what` aus der 6er-Reihe. Da keine neuere Cheerio-Version mit der korrigierten Abhängigkeit verfügbar ist, pinnen die drei Manifeste `css-what` per npm-Override auf 8.1.0. In jedem Lockfile wird exakt eine korrigierte Kopie als Entwicklungsabhängigkeit aufgelöst. Die Anwendung verwendet Cheerio beim Markdown-Build mit fest definierten Selektoren.

## Abnahme

- Frische Installationen und `npm run check` mit Node 22 in allen drei Varianten. 139 Tests bestanden, acht Linux-spezifische Deployment-Tests auf macOS übersprungen.
- Advisory-Reproduktion: Maskierte geschweifte Klammern bleiben maskiert. Unmaskierte Regelgrenzen werden abgelehnt. Ein weiterer Selektor mit maskierten Sonderzeichen sowie ein tatsächlich verwendeter legitimer Selektor wurden geprüft. Cheerio funktioniert auch per CommonJS-Import.
- Inhaltsabgleich und Build der sechs öffentlichen Markdown-Seiten sowie des Skills Index erfolgreich.
- Alle drei Lockfiles unterscheiden sich vom Ausgangsstand ausschließlich im `css-what`-Eintrag.
- Nach dem Quell-Merge muss Dependabot die korrigierten Lockfiles neu bewerten. Die Produktionsvariante wird über den regulären Veröffentlichungsprozess übernommen.
- `npm audit --json` meldet in keiner Variante mehr eine Schwachstelle in `css-what`.

## Prüfbasis

Ausgangscommit `91a54ee`. SHA-256 der Lockfiles vor und nach dem Update:

| Datei | Vorher | Nachher |
| --- | --- | --- |
| `gtm-portfolio/package-lock.json` | `a109aca5326a0340157719ed6d0f97cb6eed1f7de58019275adf9fe3934a87d8` | `9b3aad92c6f4e218363151cfd809c0d0276717a7f587dcf2edede93d0255e022` |
| `portfolio-fable-alternative/package-lock.json` | `5113fc4a34970f5af1ae9eb14b6b39700ba447be11e5dc832e5d9d7cd1761e8a` | `cb132f94e1996734c0d02156d702f637f70bf70d659c2747ed0e5554225ad84c` |
| `portfolio-mecha/package-lock.json` | `a109aca5326a0340157719ed6d0f97cb6eed1f7de58019275adf9fe3934a87d8` | `9b3aad92c6f4e218363151cfd809c0d0276717a7f587dcf2edede93d0255e022` |
