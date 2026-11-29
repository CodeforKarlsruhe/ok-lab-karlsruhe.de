# Content Audit Schema & Arbeitsregeln (OK Lab Karlsruhe)

Dieses Dokument definiert das einheitliche Datenformat und die Regeln für alle Audit-Worker im Swarm.

## Ziel

Vollständiger inhaltlicher & struktureller Vergleich zwischen:

- **Neue Website (`oklab-home`)**: `src/content/**` (Astro + Keystatic)
- **Alte Website (`../codeforka`)**: `../codeforka/content/de/**` + `../codeforka/config.yaml` (Hugo)
- **Web-Recherche**: Echtheitsprüfung von neuen Entitäten, Fakten, Personen, Organisationen, Datensätzen, Portalen, Blogposts, Events und Projekten (Erkennung von KI-Halluzinationen & Platzhaltern vs. echten menschlichen Ergänzungen).

## Pflicht-Ausgabeformat pro Worker (`tools/audit/parts/<part>.json`)

```json
{
  "part": "<name-des-parts>",
  "auditedAt": "2026-11-29",
  "coveredNewFiles": ["src/content/..."],
  "coveredOldFiles": ["../codeforka/content/de/..."],
  "unchangedOrCleanNotes": [
    {
      "entity": "Anzeigename",
      "newFile": "src/content/...",
      "oldFile": "../codeforka/content/de/... oder null",
      "note": "Kurze Bestätigung, dass geprüft und sauber/deckungsgleich."
    }
  ],
  "items": [
    {
      "id": "<part>-<kurzer-slug>-<nr>",
      "entityType": "project | event | event-series | blog | person | organization | dataset | portal | data-format | page | footer | protocol | tool | structure",
      "entitySlug": "slug-oder-dateiname",
      "entityTitle": "Lesbarer Titel",
      "category": "Potentieller Platzhalter / Halluzination | Inhaltlicher Fehler / Veraltet | Inhalt ergänzt | Inhalt ausgetauscht | Inhalt entfernt / Fehlt | Person hinzugefügt / geändert | Organisation hinzugefügt / geändert | Projekt verknüpft / geändert | Struktur- & Entitätsänderung | Link- / Bild- / Referenzfehler",
      "severity": "critical | high | medium | low | info",
      "status": "open",
      "autoFixCandidate": true,
      "autoFixProposal": "Nur wenn autoFixCandidate=true: Konkreter, eindeutig per Alt-Repo oder Web-Recherche belegter Korrekturvorschlag (Datei, Feld, Alt -> Neu).",
      "summary": "Prägnante 1-Satz-Überschrift der Differenz auf Deutsch",
      "newFile": "src/content/... oder null",
      "oldFile": "../codeforka/content/de/... oder null",
      "field": "frontmatter.<feld> | body | file | <json-pfad>",
      "oldVersion": "Text/Wert der alten Website (oder null wenn komplett neu)",
      "newVersion": "Text/Wert der neuen Website (oder null wenn entfernt/fehlend)",
      "context": "Ausführlicher Kontext auf Deutsch: Vergleich Alt vs. Neu, Ergebnis der Web-Recherche, Hinweis ob vermutlich KI-generiert oder menschlich ergänzt (z.B. Git-History).",
      "sources": [{ "label": "Beschreibung der Quelle", "url": "https://..." }],
      "recommendation": {
        "action": "keep_new | restore_old | delete | merge | fix_manual",
        "confidence": "high | medium | low",
        "reason": "Klare 1-2 Satz Begründung für die Empfehlung."
      },
      "applySpec": {
        "kind": "delete_file | set_field | replace_text | manual_ai",
        "file": "src/content/...",
        "field": "optionaler Feldname",
        "oldValue": "optionaler alter Wert für restore_old",
        "newValue": "aktueller/vorgeschlagener Wert"
      }
    }
  ]
}
```

## Kategorien (exakt diese Bezeichnungen verwenden)

1. `Potentieller Platzhalter / Halluzination` — Erfundene Personen, fiktive Protokolle/Beschlüsse, generische KI-Texte ohne realen Bezug, halluzinierte URLs/Zahlen/Projekte/Blogposts.
2. `Inhaltlicher Fehler / Veraltet` — Falsche Daten, falsche Orte, falsche Urheber/Rollen, Widersprüche zur alten Website oder realen Fakten, fehlende wichtige Fakten aus dem Alt-Bestand.
3. `Inhalt ergänzt` — Sinnvolle oder zu prüfende neue Inhalte/Abschnitte/Entitäten, die auf der alten Website nicht existierten.
4. `Inhalt ausgetauscht` — Umgeschriebene Texte, geänderter Ton, ausgetauschte Bilder/Beschreibungen, geänderte Titel/Teaser.
5. `Inhalt entfernt / Fehlt` — Seiten, Projekte, Events, ODD-Abstracts/Workshops, Abschnitte oder Details, die auf der alten Website vorhanden waren, aber auf der neuen fehlen.
6. `Person hinzugefügt / geändert` — Neue oder veränderte Personen-Einträge oder Personenzuordnungen (`personIds`, `authorId`, `isCoreTeam`).
7. `Organisation hinzugefügt / geändert` — Neue oder veränderte Organisationen/Partner/Herausgeber.
8. `Projekt verknüpft / geändert` — Neue Verknüpfungen (`relatedProjectIds`, `datasetIds`, `projectIds`), Status-/Scope-/Kategorie-Änderungen.
9. `Struktur- & Entitätsänderung` — Neue Inhaltstypen, geänderte Navigation/URL-Struktur, Wegfall von `en/`, Zusammenlegung von Seiten.
10. `Link- / Bild- / Referenzfehler` — Tote Links (404/DNS), fehlende Bilder, kaputte interne IDs, falsche URLs.

## Regeln für `autoFixCandidate`

Setze `autoFixCandidate: true` NUR wenn der Fehler **eindeutig** über `../codeforka` oder verlässliche Web-Recherche belegbar ist:

- Kaputte/tote Links mit eindeutiger korrekter Ziel-URL, fehlende Bildpfade die im Alt-Repo oder `public/` existieren, ungültige ID-Referenzen.
- Klare Tippfehler, offensichtliche Platzhalter/Faktenfehler (z. B. falsches Veranstaltungsdatum, falscher Ort, falsche URL, eindeutig fehlender faktischer Hinweis aus dem Alt-Text wie Uhrzeit/Adresse/Lizenz/Impressums-Pflichtangabe).
- Setze `autoFixCandidate: false` bei Geschmacksfragen, Text-Umformulierungen, Löschung ganzer Dateien/Entitäten (außer absolut unzweifelhafte Dummy-Dateien — selbst bei mutmaßlichen KI-Halluzinationen von ganzen Seiten lieber `autoFixCandidate: false` und `recommendation.action: "delete"`, damit der Mensch vor dem Löschen grünes Licht gibt!).
- **Wichtig für Audit-Worker**: Audit-Worker editieren KEINE Dateien in `src/content/`! Sie schreiben ausschließlich ihre eigene Datei `tools/audit/parts/<part>.json`. Alle Auto-Fixes werden nach Sichtung gebündelt im Fix-Schritt angewendet.

## Qualitätsregeln

- Jede zugewiesene Datei MUSS entweder in mindestens einem `items`-Eintrag ODER in `unchangedOrCleanNotes` erscheinen UND in `coveredNewFiles` bzw. `coveredOldFiles` gelistet sein.
- Bei neuen Entitäten ohne Alt-Vorlage: IMMER kurz per `search_web` prüfen, ob Person/Projekt/Organisation/Portal/Datensatz/Event/Blogpost real existiert (z. B. CodeforKarlsruhe GitHub, ok-lab-karlsruhe.de, karlsruhe.de, transparenzportal, fediverse/mastodon).
- Fasse triviale Formatierungsunterschiede (Markdown-Syntax, YAML-Quotes) NICHT als eigene Items auf — konzentriere dich auf echte inhaltliche, faktische und strukturelle Unterschiede.
- Valides UTF-8 JSON (prüfe deine Datei am Ende per `node -e "JSON.parse(require('fs').readFileSync('tools/audit/parts/<part>.json','utf8'))"`).
