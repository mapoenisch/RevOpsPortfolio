# Designsystem „Glasmauer“

**Idee:** Datensätze sind Glasblöcke, Marc ist der eine rote Ziegel. Die Kamera folgt ihm durch sechs Szenen, am Ende schließt er die Lücke in der Mauer.

## Zwei Welten

- **Startseite:** schwarz, der Film füllt den Bildschirm, Text steht links auf der dunklen Seite. Am Handy oben das Geschehen, unten der Text.
- **Unterseiten:** weiß und ruhig. Der Übergang fährt in einen Glasblock und wird weiß.

## Farben

| Name | Hell | Dunkel | Einsatz |
|---|---|---|---|
| `--paper` | `#fff` | `#000` | Grund |
| `--sheet` | `#f4f5f6` | `#0c0f11` | Tabellen, Kästen |
| `--ink` | `#14191c` | `#eef2f4` | Text |
| `--ink-2` | `#4b555b` | `#b9c3c9` | Nebentext |
| `--red` | `#b8432a` | `#b8432a` | einzige Akzentfarbe: Aktionen, Schalter, Ziegel |

## Schrift

Funnel Display 500 für Überschriften und Zahlen am Film, Funnel Sans 400/500/600 für Text. Beide selbst gehostet (Fontsource, OFL). Keine Versalien, keine gesperrten Beschriftungen.

## Regeln

- Der Text ist immer echtes HTML und funktioniert ohne Film. Die H1 startet nie unsichtbar.
- Ein Glasblock im Funnel ist genau ein Lead: 1.776, 516, 192, 108, 47. Neben den Zahlen steht, dass das Unternehmen fiktiv ist.
- Der Film spielt nur, wenn man scrollt. Kein Ton, nichts läuft von allein.
- Bei reduzierter Bewegung oder Datensparen kommt automatisch die ruhige Fassung mit Standbildern.
- Ab 2600 px Bildschirmhöhe (so rendern Suchmaschinen teils) gilt ebenfalls die ruhige Fassung, und die Abschnittshöhen sind über `--vh` begrenzt. Höhen auf der Startseite deshalb mit `calc(n * var(--vh))` angeben, nicht mit `vh`.
- Neue Szenenlängen in `Start.tsx` (`hoehe`, `bis`) immer zusammen mit `WEG` in `Film.tsx` ändern.
