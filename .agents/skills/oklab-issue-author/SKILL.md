---
name: oklab-issue-author
description: >-
  Researches, fact-checks, drafts, and creates structured GitHub TODO, concept,
  hub, or audit issues for CodeforKarlsruhe/ok-lab-karlsruhe.de. Use this skill
  when the user asks to prepare or open a well-researched issue, backlog item,
  topic hub concept, or content/architecture audit matching the repository's
  quality standards and humanized German style.
---

# OK Lab Karlsruhe Issue-Autor

Workflow für fundierte, sachliche und direkt umsetzbare GitHub-Issues im Repo `CodeforKarlsruhe/ok-lab-karlsruhe.de`. Jedes Issue basiert auf geprüften Primärquellen, vermeidet Redundanzen und bleibt frei von internen Geheimnissen.

## Schritt 0: Optionale externe Quellen abfragen

Enthält die Anfrage bereits alle benötigten Quellen, direkt zu Schritt 1 übergehen. Andernfalls kurz nachfragen (eine gebündelte Rückfrage genügt):

1. **Lokaler Ordner / Nextcloud-Mount (optional, strikt read-only):** Soll ein lokaler Pfad mit Notizen, Pads oder Bestandsdaten einbezogen werden? *(Pfad nie raten und nie fest im Skill hinterlegen.)*
2. **Deployed Vorschau- oder Live-URL (optional):** Gibt es eine laufende Instanz, die gegengeprüft werden soll?
3. **Externe Repos, URLs oder Issues/PRs (optional):** Sollen bestimmte GitHub-Repos, Webseiten oder bestehende Issues berücksichtigt werden?
4. **Ausgabe-Modus:** Direkt auf GitHub erstellen oder zuerst als Entwurf (Chat / lokale Markdown-Datei) vorlegen?

Überspringt der Nutzer optionale Quellen, nur mit Repo, GitHub und Web weiterarbeiten.

## Schritt 1: Primärquellen-Recherche & Faktencheck

Keine Zahlen, URLs, Rollen, Dateinamen oder Features raten. Vor dem Schreiben gegen echte Quellen prüfen:

1. **Repo zuerst:**
   - Betroffene Dateien, Schemas (`src/content.config.ts`, `keystatic.config.ts`), Komponenten und `src/content/` direkt lesen.
   - Zählungen, Dubletten oder Lücken per Skript messen (bei Markdown nur YAML-Frontmatter auswerten, nicht den Body).
   - Bei Umbenennungen oder Altlasten kurz `git log` prüfen.
2. **GitHub abgleichen:**
   - Offene Issues und PRs prüfen (`gh issue list --repo CodeforKarlsruhe/ok-lab-karlsruhe.de --state open`, `gh pr list --state open`), um Dubletten zu vermeiden und Querverweise (`#123`) zu setzen.
3. **Web & APIs verifizieren:**
   - Jede externe URL, Projektbeschreibung, Lizenz, Organisation und Person via Websuche, `gh api` oder HTTP-HEAD/GET-Check bestätigen.
   - Namensvettern ausschließen (z. B. fremde Firmen unter ähnlicher Domain).
4. **Optionale lokale Quellen (z. B. Nextcloud):**
   - **Strikt read-only:** Nichts anlegen, ändern, verschieben oder löschen.
   - **Datenschutz-Firewall:** Niemals Secrets, Tokens, Gutscheine, Verträge, Klartext-Passwörter, interne Kosten, Förderablehnungen oder private E-Mail-Adressen/Telefonnummern in öffentliche GitHub-Issues übernehmen. Sensible Details, Aufräumlisten oder E-Mail-Entwürfe gehören nur in eine lokale Notiz.
5. **Unsicheres kennzeichnen:**
   - Alles, was sich nicht zweifelsfrei belegen ließ (z. B. Rollen, Schreibweisen, Bildrechte, finale Weiterleitungen), explizit als *(vor Veröffentlichung prüfen)* oder unter `### Offene Fragen` markieren.

## Schritt 2: Struktur, Titel & Template

### Titel-Konvention & Labels

Format: `[Präfix]: Kurzer, konkreter Titel`

- Präfixe: `[Content]:`, `[Feature]:`, `[Idee / Hub]:`, `[Bug]:`, `[Recht]:`, `[SEO / GEO]:`, `[Infrastruktur]:`, `[Architektur]:`, `[Konzept]:`
- Labels: `enhancement` (Ideen, Features, Inhalte, Audits) oder `bug` (Fehler, tote Links, rechtliche Blocker).

### Modulares Issue-Template

Nur Abschnitte übernehmen, die echten Mehrwert liefern:

```markdown
### Ziel

1–2 Sätze: Was soll erreicht oder geklärt werden, und warum? (Bei Fehlern/Audits alternativ `### Problem` oder `### Einordnung`.)

### Bestandsaufnahme / Verifizierte Quellen (Stand TT.MM.JJJJ)

- Konkrete Zahlen, Dateipfade (`src/content/...`), HTTP-Status oder gefundene Lücken.
- Geprüfte Links mit kurzem Kontext.
- Bei mehr als 3 vergleichbaren Einträgen eine kompakte Tabelle statt Textwand.

### Konzept / Technische Umsetzung

- Schlankster vollständiger Ansatz (Ponytail: bestehende Komponenten, Schemas und Helper wiederverwenden).
- Bei echten Alternativen kurze Abwägung mit klarer Empfehlung (z. B. Tabelle: Option / Stärken / Schwächen / Eignung).
- Bei Content-Issues optional ein fertiger, geprüfter Markdown-Entwurf.

### Offene Fragen

- Nur tatsächlich ungeklärte Punkte (z. B. kanonische URL, Bildfreigabe, Zuständigkeit). Weglassen, wenn nichts offen ist.

### Aufgaben

- [ ] Konkrete, prüfbare Einzelschritte (mit Dateipfad oder Ziel-Issue, wo sinnvoll)

---

_🤖 Hinweis: Dieser Beitrag wurde KI-gestützt im Auftrag des OK Lab Karlsruhe erstellt und basiert auf Repo-, Web- und Bestandsrecherchen._
```

## Schritt 3: Sprachstil (Humanizer, Deutsch)

- Klar, sachlich, aktiv und knapp schreiben wie eine erfahrene Projektperson.
- Vermeiden: KI-Floskeln („nicht nur X, sondern Y“), pathetische Schlusszeilen, Werbesprech, erzwungene Dreiergruppen, Gedankenstrich-Flut und einleitendes Füllgerede.
- Redundanzen streichen: Keine doppelten Zusammenfassungen derselben Punkte in Einleitung und Fazit.
- Fakten nicht ausschmücken, um Lücken zu kaschieren.

## Schritt 4: Prüf-Checkliste & Veröffentlichung

Vor dem Absenden kurz gegenprüfen:

- [ ] Keine internen Geheimnisse, Passwörter, Verträge, Kosten oder privaten Kontaktdaten enthalten.
- [ ] Jede URL, Zahl, Lizenz und Rollenangabe ist aus einer gelesenen Primärquelle belegt.
- [ ] Keine Dublette zu offenen Issues; bestehende Issues/PRs sind verlinkt.
- [ ] Aufgaben sind als konkrete `- [ ]`-Checkliste formuliert.
- [ ] KI-Signatur steht am Ende des Issue-Textes.

Beim Anlegen auf GitHub den Text über eine temporäre Markdown-Datei übergeben (vermeidet Shell-Escaping-Fehler unter Windows/PowerShell):

```powershell
gh issue create --repo CodeforKarlsruhe/ok-lab-karlsruhe.de --label enhancement --title "[Präfix]: Titel" --body-file <pfad-zur-temp.md>
```

Anschließend die erstellte Issue-URL zurückmelden und die temporäre Datei aufräumen (oder im Scratch-Ordner belassen).

## Kopierbares Prompt-Template (für andere KI-Tools / ad-hoc)

```text
Erstelle ein fundiertes GitHub-Issue für `CodeforKarlsruhe/ok-lab-karlsruhe.de` zum Thema:
<THEMA / IDEE / PROBLEM>

Optionale externe Quellen (leer lassen oder streichen, wenn nicht relevant):
- Lokaler Ordner / Nextcloud (strikt read-only): <PFAD ODER "keine">
- Vorschau-/Live-URL: <URL ODER "keine">
- Externe Repos / URLs / Bezugs-Issues: <LINKS ODER "keine">
- Modus: <"Erst als Entwurf vorlegen" | "Direkt auf GitHub erstellen">

Regeln:
1. Erst recherchieren, dann schreiben: Repo-Dateien, Schemas (`src/content.config.ts`, `keystatic.config.ts`), offene GitHub-Issues/PRs sowie relevante Web-/API-Quellen direkt prüfen. Nichts halluzinieren; Ungeprüftes als offene Frage markieren.
2. Optionale lokale Quellen nur lesend auswerten. Keine Secrets, Tokens, Passwörter, Gutscheine, Verträge, interne Kosten oder privaten Kontaktdaten ins öffentliche Issue übernehmen (bei Bedarf separat lokal notieren).
3. Struktur: Titel `[Präfix]: Konkreter Titel` + Label (`enhancement`/`bug`), Abschnitte `### Ziel` (oder `### Problem`), `### Bestandsaufnahme / Verifizierte Quellen (Stand Datum)` mit konkreten Pfaden/Zahlen/Tabellen, `### Konzept / Technische Umsetzung` (schlank, bestehende Komponenten wiederverwenden), optional `### Offene Fragen`, konkrete `- [ ]`-Checkliste unter `### Aufgaben`.
4. Sprachstil nach blader/humanizer: natürliches, kurzes, sachliches Deutsch ohne KI-Floskeln („nicht nur X, sondern Y“, Werbesprech, pathetische Einzeiler, Gedankenstrich-Flut).
5. Am Ende diese Signatur anhängen:
   ---
   *🤖 Hinweis: Dieser Beitrag wurde KI-gestützt im Auftrag des OK Lab Karlsruhe erstellt und basiert auf Repo-, Web- und Bestandsrecherchen.*
6. Falls direkt auf GitHub erstellt wird: per `--body-file` anlegen und die Issue-URL zurückmelden.
```
