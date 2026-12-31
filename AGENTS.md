# AGENTS.md — OK Lab Karlsruhe Website

Kompakter Leitfaden für KI-Agenten in `CodeforKarlsruhe/ok-lab-karlsruhe.de`.

## 1. Kurzprofil & Doku-Grenzen

- **Stack:** Astro 7 (`output: 'static'`), Keystatic CMS (`keystatic.config.ts`), Content Collections (`src/content.config.ts`), Hosting via Strato SFTP (`.github/workflows/ci.yml`), PR-Previews via Netlify.
- **Keine Doppeldoku:**
  - Lokales Setup, Skripte & Ordnerstruktur → [`README.md`](./README.md)
  - Beitragsregeln & Lizenz (CC BY 4.0 für eigene Inhalte) → [`CONTRIBUTING.md`](./CONTRIBUTING.md)
  - Allgemeiner „lazy senior dev“-Arbeitsstil (kleinster vollständiger Diff, jede Antwort mit 1–2 Zeilen zu _Offen_ und _Risiko_ beenden) → [`.agents/rules/ponytail.md`](./.agents/rules/ponytail.md)

## 2. Verbindliche Grundsätze

- **Faktencheck statt Raten:** URLs, Rollen, Daten, Lizenzen und Organisationsnamen immer direkt gegen Repo, GitHub oder Primärquellen prüfen. Ungeprüftes ausdrücklich als offen markieren; niemals Zitate oder Fakten erfinden.
- **Keystatic-first & SSOT:** Redaktionelle Inhalte in `src/content/` samt passendem Schema (`src/content.config.ts`, `keystatic.config.ts`) pflegen, nicht im `.astro`-Template hartcodieren. Vorhandene Komponenten (`DetailHeader`, `Breadcrumb`, `SideCard`, `Badge`, `Button`, `TagPill`, `EntityCard`) und Helper (`src/utils/*`) wiederverwenden.
- **Datenschutz & Rechtssicherheit:** Keine Cookies, kein Tracking, keine externen Font-CDNs, keine ungeprüften Fremd-Hotlinks oder Direkt-Embeds (OpenStreetMap/YouTube nur lokal oder per 2-Klick-Lösung). Jede neue `localStorage`-Nutzung in `src/content/pages/impressum.md` (Abschnitt 4) nachtragen.
- **Externe lokale Ordner (z. B. Nextcloud-Mount):** Strikt **read-only**. Niemals Secrets, Passwörter, Tokens, Gutscheine, Verträge, interne Kosten oder private Kontaktdaten in öffentliche Issues, PRs oder Commits schreiben.
- **Sprache:** Natürliches, sachliches Deutsch ohne KI-Floskeln oder Werbesprech (Skill `humanizer`).

## 3. Verfügbare Skills & Regeln (`.agents/`)

| Name                       | Pfad                                           | Einsatz                                                                                            |
| :------------------------- | :--------------------------------------------- | :------------------------------------------------------------------------------------------------- |
| **Ponytail-Regel**         | `.agents/rules/ponytail.md`                    | Dauerhafte Arbeitsregel: kleinste vollständige Lösung + Abschlusszeilen (_Offen_/_Risiko_)         |
| **`oklab-implementer`**    | `.agents/skills/oklab-implementer/SKILL.md`    | Keystatic-first-Implementierung, QA & Draft-PR-Workflow                                            |
| **`oklab-reviewer`**       | `.agents/skills/oklab-reviewer/SKILL.md`       | Gründliches PR-, Architektur- und Inhalts-Review                                                   |
| **`oklab-issue-author`**   | `.agents/skills/oklab-issue-author/SKILL.md`   | Recherchierte TODO-, Konzept-, Hub- & Audit-Issues                                                 |
| **`oklab-project-author`** | `.agents/skills/oklab-project-author/SKILL.md` | Projektseiten inkl. Live-Check, Relationen & WebP-Medien                                           |
| **`humanizer`**            | `.agents/skills/humanizer/SKILL.md`            | Natürliche, floskelfreie Texte auf Deutsch                                                         |
| **`unslop`**               | `.agents/skills/unslop/SKILL.md`               | UI-Feinschliff gegen generisches KI-Design                                                         |
| **`ponytail` (+ Suite)**   | `.agents/skills/ponytail*/SKILL.md`            | `ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt`, `ponytail-help`, `ponytail-gain` |

## 4. Git, Worktrees & GitHub-Interaktionen

- **Branches & PRs:** Pro Thema ein fokussierter Branch ab `origin/main` (oder gestackt mit expliziter `--base`). Niemals direkt auf `main` pushen. Autonome oder noch offene Arbeiten als **Draft-PR** (`--draft`) anlegen; nicht merge-bereite PRs im Titel mit `🚧` markieren. Nach Rebase nur Feature-Branches mit `--force-with-lease` pushen.
- **Windows-Worktrees:** Bei einer `node_modules`-Junction vor `git worktree remove --force` immer erst die Junction lösen (`cmd /c rmdir "<wt>\node_modules"`), danach `git worktree prune`. Bei `Filename too long` in `node_modules/.pnpm` mit leerem Spiegelordner (`robocopy <empty> <wt> /MIR`) aufräumen.
- **PowerShell + `gh` CLI:** Mehrzeiliges Markdown für Issues, PRs und Kommentare immer UTF-8-ohne-BOM über eine temporäre Datei (`--body-file <pfad>`) übergeben, um Escaping- und Umlautfehler zu vermeiden.
- **Pflicht-Signatur** am Ende jedes KI-gestützten GitHub-Kommentars, -Issues und jeder PR-Beschreibung:

```markdown
***

_🤖 Hinweis: Dieser Beitrag wurde KI-gestützt im Auftrag des OK Lab Karlsruhe erstellt und basiert auf Repo-, Web- und Bestandsrecherchen._
```

## 5. Content-, Medien- & Design-Standards

- **Bilder:** Lokal unter `public/assets/images/<collection>/<slug>/` als **WebP** (max. `1920×1080 px`), sprechendes `imageAlt` mit Copyright (`© …`). Keine externen Bild-Hotlinks (`pnpm run images:check`).
- **Logos (SVG):** Reine Pfade ohne `<text>`-Tags, damit sie geräte- und renderer-unabhängig scharf bleiben.
- **Taxonomie & Relationen:** Keine Stopp-Tags (`Karlsruhe`, `Daten`, `Projekte`) oder Kategorie-Dubletten; Querverweise (`organizationIds`, `personIds`, `projectIds`, `datasetIds`) sauber pflegen.
- **Markdoc:** Lokale Videos über `{% video src="..." %}` (möglichst mit `.vtt`-Untertiteln), Tabellen über `{% table %}`.

## 6. Qualitätssicherung & bekannte Stolperfallen

- **Standard-Checks vor dem Push:**
  `pnpm run images:check`, `pnpm run format:check`, `pnpm run lint`, `pnpm run test`, `pnpm run sync`, `pnpm run check`, `pnpm run build` (laufen weitgehend automatisch im Husky Pre-Push-Hook).
- **Visuelle Prüfung:** Bei UI-, Layout-, Kalender-, Druck- oder neuen Entitätsseiten kurz `pnpm preview` starten und im Browser prüfen (Desktop + Mobile, Light + Dark Mode, `0` Console-Errors, `0` horizontaler Überlauf). Generierte PNGs/PDFs immer visuell kontrollieren.
- **Stolperfallen im Repo:**
  - `keystatic.config.ts` wird im Browser ohne Node-`process` ausgewertet (`src/utils/contentIntegrity.test.ts`).
  - Datumslogik immer über `parseDateSafe()`, wiederkehrende Termine über `getEffectiveEventDate()` und `groupConsecutiveDateStrings()` (`src/utils/events.ts`).
  - **OG-Cards / Satori (`src/utils/ogCard.ts`, falls vorhanden):** Fehlende Glyphen (`CO₂`) und Emojis normalisieren; Satori rechnet `padding` + `border` nach `content-box` zur Breite dazu.
  - **Strato-SFTP-Deploy (`.github/workflows/ci.yml`):** `dist/.htaccess` (404, Caching, Security-Header) muss vorhanden sein; separat erzeugte Server-Verzeichnisse müssen im `lftp`-Mirror per `--exclude` vor `--delete` geschützt werden.
