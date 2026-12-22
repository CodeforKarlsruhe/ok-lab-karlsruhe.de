---
name: oklab-reviewer
description: >-
  Performs thorough read-only reviews of pull requests, branches, or commits
  for CodeforKarlsruhe/ok-lab-karlsruhe.de covering Keystatic architecture,
  shared CSS/component reuse, Nextcloud/web content depth, live links and WebP
  screenshots, privacy/legal safety, SEO/a11y, and humanized German copy. Use
  this skill when the user asks to review a PR, branch, or diff, or post
  structured GitHub review comments.
---

# OK Lab Karlsruhe Reviewer

Workflow für gründliche, belastbare Reviews im Repo `CodeforKarlsruhe/ok-lab-karlsruhe.de`. Ein Review bleibt strikt **read-only**, liest den verbundenen Kontext statt nur das Diff und belegt jeden Punkt konkret mit `datei:zeile`.

## Schritt 0: Ziel & optionale Quellen abfragen

Sind alle Angaben in der Anfrage enthalten, direkt zu Schritt 1 übergehen. Andernfalls kurz gebündelt nachfragen:

1. **Prüfziel:** PR-Nummer(n), Branch-Name oder Commit-Range.
2. **Lokaler Ordner / Nextcloud-Mount (optional, strikt read-only):** Soll gegen interne Notizen, Pads, Logos oder Projektordner abgeglichen werden (fehlende Fakten + Leak-Prüfung)? *(Pfad nie raten und nie fest im Skill hinterlegen.)*
3. **Vorschau- oder Live-URL (optional):** Gibt es eine Instanz für Live-Checks im Browser?
4. **Ausgabe-Modus:** Nur Bericht im Chat oder zusätzlich als Kommentar auf dem GitHub-PR veröffentlichen?

Überspringt der Nutzer optionale Quellen, nur mit Repo, GitHub und Web prüfen.

## Schritt 1: Kontext vollständig erfassen

- Vollständiges Diff (`git diff origin/main..HEAD` bzw. `gh pr diff <NR>`) **plus** die verbundenen Caller, Schemas, Styles und Komponenten lesen.
- Gegen Repo-Maßstäbe spiegeln:
  - `src/content.config.ts` ↔ `keystatic.config.ts`
  - `src/styles/{card,page-section,detail-section,global,variables}.css`
  - `src/components/ui/*` und `src/components/layout/*`
  - `src/utils/{contentIntegrity.test.ts,seo.ts,llmsTxt.ts,searchDocs.ts}`
  - Bei Hubs: `src/content/projects/karlsruhe-event-kalender.md`
  - Bei Singletons/Seiten: `src/content/pages/{home,about}.json`
- Optionale lokale Quellen (Nextcloud) **strikt read-only** prüfen: sowohl auf fehlende, öffentlich nutzbare Fakten/Assets als auch auf versehentliche Leaks.

## Schritt 2: 7-Punkte-Prüfraster (`datei:zeile`)

1. **Keystatic & Single Source of Truth:**
   - Steckt redaktioneller Content fest in `.astro`-Templates, der in eine Collection oder ein Singleton gehört?
   - Sind `src/content.config.ts` und `keystatic.config.ts` synchron (ohne ungeschütztes `process`)?
   - Sind Editor-Hilfetexte, `defaultValue`s und Validierungen verständlich gepflegt?
2. **Code, Styles & Ponytail:**
   - Gibt es redundantes CSS statt `.card`, `.page-section`, `.cards-grid`, `.meetups-grid`, `.usecases-box`, `<PageHeader>`, `<Button>`, `<Badge>`, `<TagPill>` oder `<Icon>`?
   - Sind Konstanten/Helper dupliziert (z. B. Region-Labels, Filter-Prädikate)?
   - Gibt es unnötige neue Dependencies oder „für später“-Abstraktionen?
   - Hat neue nicht-triviale Logik (Branches, Parser, Filter, Sicherheits-/Datenlogik) einen passenden Unit-Test?
3. **Inhaltstiefe & Recherche:**
   - Hält ein neuer Themen-Hub in Struktur und Tiefe mit `karlsruhe-event-kalender.md` mit (kategorisierte Übersichten, Markdoc-Tabellen, Standards/Lücken, Mitmach-Hinweise)?
   - Fehlen öffentlich nutzbare Informationen aus Nextcloud, Web, Reddit oder GitHub?
   - Sollten starke regionale Community-Projekte eigene `scope: external`-Seiten statt bloßer Linkzeilen erhalten?
   - Nutzen Ideen/Hubs `scope: idea` + `status: idea`? Sind `relatedProjectIds` gegenseitig gepflegt?
4. **Links, Bilder & Live-QA (`/browser`):**
   - Sind neue/geänderte externe URLs live erreichbar (kein 404/500, keine Namensvettern)?
   - Liegen WebP-Screenshots unter `/assets/images/<collection>/<slug>/` (`≤ 1920×1080 px`, echtes WebP, `imageAlt` mit Quelle/Copyright, kein Cookie-Banner im Bild)?
   - Passt die Darstellung in **Light & Dark Mode** (~1280×800, kein Überlauf, **0 Console-Errors**)?
5. **Recht, Datenschutz & Sicherheit:**
   - **Leak-Check:** Keine Secrets, Tokens, Gutscheine, Verträge, Klartext-Passwörter, internen Kosten, Förderablehnungen, privaten E-Mails/Telefonnummern, ungeprüften Entwürfe oder ungeklärten Fotos?
   - Korrekte Rechtsform (`Code for Karlsruhe (i. G.)`, kein `e. V.`)?
   - Keine automatischen Drittanbieter-Requests (DSGVO / 2-Klick-Prinzip)? `public/robots.txt` unverändert?
   - XSS-Hygiene (`textContent` statt ungeprüftem `innerHTML`, `serializeJsonLd` für JSON-LD)?
6. **SEO, GEO, Suche & Barrierefreiheit:**
   - Passende Meta-Description (≤ 155 Zeichen), Canonical/OG/JSON-LD?
   - Neue Hauptseiten bei Bedarf in `llms.txt` / Sitemap berücksichtigt (Utility-Seiten wie `/suche` & `/tooling` weiter ausgeschlossen)?
   - Kontrast, ARIA/Fokus, sinnvolle Alt-Texte, `decoding="async"` auf Kartenbildern und LCP-Preload beachtet?
7. **Sprachstil (Humanizer, Deutsch):**
   - Natürliches, sachliches, aktives Deutsch ohne KI-Floskeln („nicht nur X, sondern Y“), Werbesprech, Gedankenstrich-Flut oder Audit-Debug-Notizen im Lesetext (siehe `.agents/skills/humanizer/SKILL.md`)?

## Schritt 3: Strukturiertes Review-Template

```markdown
### Gründliches Review (<Schwerpunkte>)

Datenschutz-Check: **PASS | FAIL** — <1 kurzer Satz>

- **`[MUST]` <Titel> (`pfad/datei:zeile`):** <Problem + konkreter Fix-Vorschlag>
- **`[SHOULD]` <Titel> (`pfad/datei:zeile`):** <Problem + konkreter Fix-Vorschlag>
- **`[NICE]` <Titel> (`pfad/datei:zeile`):** <Optionale Verbesserung>

### Nicht geprüft / Grenzen
- <Was nicht ausgeführt wurde (z. B. fehlender Live-Check, binäre Dateien) + ggf. Restrisiko>

---
*🤖 Hinweis: Dieser Beitrag wurde KI-gestützt im Auftrag des OK Lab Karlsruhe erstellt und basiert auf Repo-, Web- und Bestandsrecherchen.*
```

Prioritäten sauber trennen:
- **`[MUST]`:** Blocker vor dem Merge (Fehler, Leaks, falsches Schema/Status, kaputte Links, massiver hardcoded Content oder redundantes CSS).
- **`[SHOULD]`:** Sollte direkt im PR verbessert werden (fehlende Tiefe/Quellen/Screenshots, kleinere Style-Duplikate, fehlender Test).
- **`[NICE]`:** Optional oder für einen Folge-PR.

## Schritt 4: Ausgabe & Veröffentlichung

- Im Review-Modus **keine Dateien ändern, nichts committen und nichts pushen**.
- Bei gewünschtem GitHub-Kommentar den Text über eine temporäre Markdown-Datei übergeben (vermeidet Shell-Escaping unter Windows):
  ```powershell
  gh pr comment <NR> --repo CodeforKarlsruhe/ok-lab-karlsruhe.de --body-file <pfad-zur-temp.md>
  ```
- Danach die Kommentar-URL zurückmelden.

## Kopierbares Prompt-Template (für andere KI-Tools / ad-hoc)

```text
Führe ein gründliches, rein lesendes Review für `CodeforKarlsruhe/ok-lab-karlsruhe.de` durch:
<PR-NUMMER / BRANCH / COMMIT-RANGE>

Optionale externe Quellen (leer lassen oder streichen, wenn nicht relevant):
- Lokaler Ordner / Nextcloud (strikt read-only): <PFAD ODER "keine">
- Vorschau-/Live-URL: <URL ODER "keine">
- Ausgabe: <"Nur im Chat berichten" | "Als Kommentar auf dem GitHub-PR posten">

Regeln:
1. Strikt read-only (nichts ändern/committen/pushen). Gesamtes Diff plus verbundene Caller, Schemas (`src/content.config.ts`, `keystatic.config.ts`), shared Styles (`src/styles/`), Komponenten und Vorbilder (z. B. `karlsruhe-event-kalender.md`) lesen.
2. 7 Punkte prüfen und jeweils mit `datei:zeile` belegen: (1) Keystatic & SSOT, (2) Code/Styles/Ponytail/Tests, (3) Inhaltstiefe & fehlende Nextcloud-/Web-/Reddit-/GitHub-Quellen, (4) Links/WebP-Screenshots/Live-Browser-QA, (5) Recht/Datenschutz/Leak-Scan/XSS/`robots.txt`, (6) SEO/GEO/`llms.txt`/A11y/Performance, (7) Deutsch nach blader/humanizer.
3. Ergebnis strukturiert nach `[MUST]` / `[SHOULD]` / `[NICE]` mit konkretem Fix-Vorschlag, explizitem Datenschutz-Check (`PASS`/`FAIL`) und Abschnitt `Nicht geprüft / Grenzen`.
4. Bei GitHub-Kommentar per `--body-file` posten und diese Signatur anhängen:
   ---
   *🤖 Hinweis: Dieser Beitrag wurde KI-gestützt im Auftrag des OK Lab Karlsruhe erstellt und basiert auf Repo-, Web- und Bestandsrecherchen.*
```
