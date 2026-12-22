---
name: oklab-implementer
description: >-
  Implements issues, features, content hubs, project entries, refactors, and
  bugfixes for CodeforKarlsruhe/ok-lab-karlsruhe.de with deep primary-source
  research, Keystatic-first architecture, shared styles, live browser validation
  and WebP screenshots, and full test/build verification. Use this skill when the
  user asks to implement an issue, build or polish a page/hub/project, fix bugs,
  or prepare a Draft-PR matching repository standards.
---

# OK Lab Karlsruhe Implementierer

Workflow für gründliche, wartbare und direkt reviewbare Änderungen im Repo `CodeforKarlsruhe/ok-lab-karlsruhe.de`. Keine Schnellschüsse: erst recherchieren und Bestand prüfen, dann schlank und Keystatic-konform umsetzen, live im Browser validieren und vollständig testen.

## Schritt 0: Optionale externe Quellen & Modus abfragen

Enthält die Anfrage bereits alle Angaben, direkt zu Schritt 1 übergehen. Andernfalls kurz gebündelt nachfragen:

1. **Lokaler Ordner / Nextcloud-Mount (optional, strikt read-only):** Soll ein lokaler Pfad mit Notizen, Pads, Logos oder Bestandsdaten ausgewertet werden? *(Pfad nie raten und nie fest im Skill hinterlegen.)*
2. **Ziel-Issue, Branch oder PR (optional):** Soll an einem konkreten Issue, einem bestehenden Branch/PR oder auf einem neuen Feature-Branch gearbeitet werden?
3. **Vorschau- oder Live-URL (optional):** Gibt es eine laufende Instanz oder externe Zielseiten für Live-Checks und Screenshots?
4. **Ausgabe-Modus:** Nur lokal auf einem Branch committen oder direkt als Draft-PR auf GitHub eröffnen?

Überspringt der Nutzer optionale Quellen, nur mit Repo, GitHub und Web weiterarbeiten.

## Schritt 1: Tiefenrecherche & Bestandsaufnahme

Vor der ersten Code- oder Inhaltsänderung den Kontext sauber erfassen:

1. **Repo & Architektur zuerst:**
   - Schemas synchron lesen: `src/content.config.ts` ↔ `keystatic.config.ts` (kein ungeschütztes `process` in `keystatic.config.ts`).
   - Wiederverwendbare Styles prüfen: `src/styles/{card,page-section,detail-section,global,variables}.css`.
   - Bestehende Komponenten und Helper nutzen: `PageHeader`, `EntityCard`, `ResourceCard`, `SideCard`, `Button`, `Badge`, `TagPill`, `Icon` sowie `src/utils/{seo,llmsTxt,search,projects,events,qrcode}.ts`.
   - Vorbilder beachten: `src/content/projects/karlsruhe-event-kalender.md` als Maßstab für Themen-Hubs; `src/content/pages/{home,about}.json` als Vorlage für Keystatic-Singletons.
2. **GitHub abgleichen:**
   - Offene Issues und PRs prüfen (`gh issue list --state open`, `gh pr list --state open`), um Dubletten und unnötige Merge-Konflikte zu vermeiden.
3. **Gründliche Web-, Reddit- & GitHub-Recherche:**
   - Gerade bei Themen-Hubs und Verzeichnissen nicht nach der ersten Suche abbrechen: einschlägige Communities (z. B. `r/karlsruhe`, `r/de_EDV`, `r/BuyFromEU`, `r/bahn`), GitHub-Repositories und offizielle Portale durchsuchen.
   - Starke, aktive regionale Community-Projekte bei Bedarf als eigenständige Einträge (`scope: external`) anlegen statt sie nur in einer Linkliste zu verstecken.
   - Jede externe URL vor dem Verlinken live per HTTP-Request prüfen; Namensvettern ausschließen.
4. **Optionale lokale Quellen (z. B. Nextcloud):**
   - **Strikt read-only:** Nichts anlegen, ändern, verschieben oder löschen.
   - **Datenschutz-Firewall:** Niemals Secrets, Tokens, Gutscheine, Verträge, Klartext-Passwörter, interne Kosten, Förderablehnungen, private E-Mail-Adressen/Telefonnummern, ungeprüfte Entwürfe oder ungeklärte Fotos übernehmen.

## Schritt 2: Architektur-, Keystatic- & Content-Grundsätze

- **Kein redaktioneller Content im Template:** Texte, Listen, Metadaten, Links und Konfigurationen gehören in Keystatic-Collections oder Singletons (`src/content/` + `src/content.config.ts` + `keystatic.config.ts`), nicht fest in `.astro`-Dateien.
- **Keine redundanten Styles oder Komponenten:** Bestehende CSS-Klassen, Design-Tokens aus `variables.css` und UI-Komponenten konsequent wiederverwenden. Seiten-CSS nur für wirklich seitenspezifische Elemente.
- **Ponytail (kleinste vollständige Lösung):** Keine unnötigen Dependencies, Wrapper oder Vorrats-Abstraktionen. Jede neue nicht-triviale Logik (Branch, Loop, Parser, Datenlogik) bekommt einen kleinen Unit-Test.
- **Repo-Invarianten:**
  - `scope: idea` nutzt konsequent `status: idea` (wie `karlsruhe-event-kalender.md`).
  - Markdoc-Syntax in Keystatic-Markdown: `{% table %} ... --- ... {% /table %}` und `{% video src="/assets/videos/..." caption="..." /%}`.
  - Verknüpfungen (`relatedProjectIds`, `personIds`, `organizationIds`, `datasetIds`) gegenseitig und nur mit existierenden IDs pflegen.
  - Aktuelle Rechtsform beachten: **Code for Karlsruhe (in Gründung / i. G.)**, kein `e. V.` bis zur Registereintragung.
  - `public/robots.txt` (`Disallow: /`) nicht eigenmächtig ändern.
- **Bilder & Rechte:** Rasterbilder unter `/assets/images/<collection>/<slug>/<datei>.webp` als echtes WebP (`ffmpeg -y -i <input> -c:v libwebp -quality 82 <output>.webp`), maximal `1920×1080 px`. Jedes informative Bild erhält ein sachliches `imageAlt` mit Quelle/Copyright.
- **Sprachstil (Humanizer, Deutsch):** Aktiv, sachlich, knapp und natürlich ohne KI-Floskeln („nicht nur X, sondern Y“), Werbesprech oder Audit-Notizen im Lesetext (siehe `.agents/skills/humanizer/SKILL.md`).

## Schritt 3: Live-Browser-Validierung & Screenshots (`/browser`)

- **Neue externe Projekt- und Hub-Seiten live öffnen (~1280×800):** Nur Funktionen und Inhalte beschreiben, die tatsächlich sichtbar geprüft wurden. Cookie-Banner vor dem Screenshot wegklicken und die Aufnahme kontrollieren, dann sauber nach WebP konvertieren.
- **Eigene UI-/Layout-Änderungen:** Gegen lokalen `astro preview` in **Light & Dark Mode** testen (Kontrast, kein horizontaler Überlauf, Interaktionen wie Filter/Copy-Buttons, **0 Console-Errors**).
- Temporäre Preview-Server nach dem Test sofort beenden.

## Schritt 4: Prüfkette, Git & Draft-PR

- **Nie direkt auf `main` pushen** (`main` löst den Live-SFTP-Deploy aus). Immer auf einem Feature-Branch ab aktuellem `origin/main` arbeiten.
- Pflicht-Checks vor dem Push:
  ```powershell
  node scripts/check-images.mjs
  pnpm exec prettier --write --end-of-line auto <geänderte-dateien>
  pnpm exec prettier --check --end-of-line auto <geänderte-dateien>
  pnpm run lint
  pnpm run test
  $env:ASTRO_TELEMETRY_DISABLED = '1'
  pnpm run sync && pnpm run check && pnpm run build
  ```
- **Safety-Check vor dem Push:** `git status` sauber, keine unbeabsichtigten Dateien (`AGENTS.md`, `.agents/`, `public/robots.txt`) und Leak-Scan über `git diff origin/main..HEAD` auf interne Pfade, Passwörter, Verträge oder private Kontaktdaten.
- **Draft-PR per `--body-file` anlegen** (vermeidet Shell-Escaping unter Windows):
  ```powershell
  gh pr create --draft --base main --head <branch> --title "<typ>(<scope>): <titel>" --body-file <temp.md>
  ```
  Der PR-Text enthält: knappe Zusammenfassung, Bezugs-Issue (`Bezieht sich auf #...` bzw. `Closes #...`), Verifikationsergebnisse, offene Review-Fragen/Annahmen und die KI-Signatur:
  ```markdown
  ---
  *🤖 Hinweis: Dieser Beitrag wurde KI-gestützt im Auftrag des OK Lab Karlsruhe erstellt und basiert auf Repo-, Web- und Bestandsrecherchen.*
  ```

## Kopierbares Prompt-Template (für andere KI-Tools / ad-hoc)

```text
Setze folgende Aufgabe für `CodeforKarlsruhe/ok-lab-karlsruhe.de` gründlich um:
<ISSUE-NUMMER / AUFGABE / HUB / BUGFIX>

Optionale externe Quellen (leer lassen oder streichen, wenn nicht relevant):
- Lokaler Ordner / Nextcloud (strikt read-only): <PFAD ODER "keine">
- Branch / PR (bestehend oder neu): <NAME ODER "neuer Feature-Branch">
- Vorschau-/Live-URL: <URL ODER "keine">
- Modus: <"Nur lokal committen" | "Draft-PR erstellen">

Regeln:
1. Erst gründlich recherchieren: Repo-Schemas (`src/content.config.ts`, `keystatic.config.ts`), shared Styles (`src/styles/`), UI-Komponenten, offene Issues/PRs sowie Web/Reddit/GitHub direkt prüfen. Externe URLs live HTTP-prüfen. Starke regionale Projekte bei Bedarf als eigene `scope: external`-Einträge anlegen.
2. Optionale lokale Quellen nur lesend nutzen. Keine Secrets, Tokens, Passwörter, Gutscheine, Verträge, internen Kosten, Ablehnungen, private Kontaktdaten oder ungeklärten Fotos übernehmen.
3. Keystatic-first & Ponytail: Redaktionellen Content nicht in `.astro`-Templates hardcoden; bestehende Styles/Komponenten wiederverwenden; keine unnötigen Dependencies; Unit-Tests für neue Logik. `scope: idea` nutzt `status: idea`; Rechtsform `Code for Karlsruhe (i. G.)`; `public/robots.txt` unverändert lassen.
4. Neue externe Seiten live im Browser prüfen (nur beobachtete Features beschreiben), Cookie-Banner schließen und WebP-Screenshots (`<= 1920x1080`, mit `imageAlt`/Quelle) anlegen. UI-Änderungen in Light & Dark Mode testen (0 Console-Errors).
5. Prüfkette fahren (`check-images.mjs`, `prettier --check --end-of-line auto`, `lint`, `test`, `sync`, `check`, `build`), Leak-Scan prüfen, nie auf `main` pushen. Draft-PR per `--body-file` mit offenen Review-Fragen und KI-Signatur erstellen:
   ---
   *🤖 Hinweis: Dieser Beitrag wurde KI-gestützt im Auftrag des OK Lab Karlsruhe erstellt und basiert auf Repo-, Web- und Bestandsrecherchen.*
6. Sprachstil nach blader/humanizer: natürliches, sachliches Deutsch ohne KI-Floskeln.
```
