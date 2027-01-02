---
name: oklab-project-author
description: >-
  Creates or upgrades project entries in CodeforKarlsruhe/ok-lab-karlsruhe.de
  with primary-source live browser verification, EXIF-free WebP screenshots,
  Keystatic-compliant frontmatter, bidirectional graph links, humanized German
  prose, and full QA. Use this skill when adding a new internal project,
  recommended external civic-tech project, or topic hub, or when upgrading a
  thin project page.
---

# OK Lab Karlsruhe Projekt-Autor

Erstellt und überarbeitet Projektseiten in `src/content/projects/*.md`, die den Qualitätsstandards von `CodeforKarlsruhe/ok-lab-karlsruhe.de` entsprechen: faktenbasiert, live geprüft, sauber verknüpft, barrierefrei und im ruhigen, natürlichen Deutsch ohne Werbesprech.

## 1. Vor der Anlage: Einordnung & Trennung prüfen

1. **Bestandsprüfung gegen Dubletten:** Vor dem Anlegen prüfen, ob das Projekt (oder eine eng verwandte Variante) bereits unter `src/content/projects/`, `src/content/portale/` oder `src/content/datasets/` existiert.
2. **Offizielles Portal vs. Community-Projekt sauber trennen:** Wenn ein offizielles Behördenangebot (z. B. `sensorcity-dashboard`) und eine unabhängige Community-App auf denselben Daten (z. B. `sensorcity` / *SensorCity Explorer*) existieren, zwei getrennte Einträge anlegen und gegenseitig verlinken — nie beide in einer Datei vermischen.
3. **Passenden `scope` und `status` wählen:**
   - `scope: internal`: im OK Lab Karlsruhe entwickelt oder betrieben.
   - `scope: external`: empfohlenes Civic-Tech- oder Open-Source-Projekt Dritter (regionales Verzeichnis).
   - `scope: idea`: Themen-Hub oder offene Projektidee (`status: idea`).
   - `status`: `active`, `completed`, `idea` oder `archived`. Auch bei `scope: external` werden `completed` (`Abgeschlossen`) und `archived` (`Archiviert`) direkt als Badge auf Karte und Detailseite angezeigt — abgeschlossene Pilotprojekte entsprechend ehrlich markieren.
4. **Kategorie & Tags schlank halten:** Genau eine kanonische Kategorie aus `src/content.config.ts` (`Urban Data`, `Barrierefreiheit`, `Politik`, `Umwelt & Klima`, `Open Data`, `Civic Tech`). Keine generischen Rausch-Tags wie doppelte Kategorienamen, keine Exakt-Dubletten (`ris` vs. `RIS`). 3–6 präzise Tags genügen.

## 2. Primärquellen- & Live-Prüfung (Pflicht)

Nichts halluzinieren und nichts ungeprüft aus alten Notizen abschreiben:

1. **Live-URL im Browser prüfen:** Website, Repository, API/Demo und ggf. verlinkte PDFs direkt öffnen (Statuscode, Titel, tatsächlicher Inhalt, Funktionsstand, Sprache). Tote oder zertifikatsfehlerhafte URLs nie als `projectUrl` setzen — auf eine funktionierende Alternative oder das Repo ausweichen und den Befund im PR vermerken.
2. **Exakte Fakten erfassen:** Betreiber/Autor:in, Lizenz (`CC0-1.0`, `CC BY 4.0`, `dl-de/by-2-0`, `MIT`, `GPL-3.0`, `ODbL` usw.), echte Funktionen/Reiter/Kennzahlen, technische Basis (soweit belegt), Einschränkungen (z. B. fehlender CSV-Export, Pilot beendet, Beta).
3. **Aussagekräftiger Screenshot:**
   - Immer die **laufende Anwendung** zeigen, nie die GitHub-/GitLab-Repo-Ansicht. Bei pausierten oder archivierten Projekten auf dokumentierte Anwendungs-Screenshots (z. B. Code for Germany, offizielle Projektseite) mit sauberem Copyright-Hinweis ausweichen.
   - Saubere Desktop-Ansicht im Querformat (z. B. `1280×800` oder `1440×900`, Cookies/Banner wegklicken, warten bis Karten/Charts geladen sind).
   - EXIF-frei als WebP unter `public/assets/images/projects/<slug>/image.webp`, max. `1920×1080 px` (z. B. `ffmpeg -y -i <src> -map_metadata -1 -vf "scale='min(1920,iw)':'min(1080,ih)':force_original_aspect_ratio=decrease" -c:v libwebp -quality 82 <dest>`).
   - Bild visuell über `read_file` gegenprüfen (scharf, keine abgeschnittenen Überschriften, keine Login-Wand, keine weiße Fläche).
   - Urheberrecht/Datenschutz beachten: `imageAlt` beschreibt sachlich, was zu sehen ist, und nennt die Quelle/Urheberschaft (z. B. `(© Stadt Karlsruhe / Geoportal Karlsruhe)`).

## 3. Frontmatter & Wissensgraph (Keystatic-konform)

- Pflichtfelder exakt passend zu `src/content.config.ts` und `keystatic.config.ts`: `title`, `date`, `teaser`, `image`, `imageAlt`, `scope`, `status`, `category`, `tags`.
- **`externalLinks` nur für echte, nicht redundante externe URLs (`https://...`):** Die Detail-Sidebar rendert dort automatisch `target="_blank"` und einen `↗`-Pfeil. Interne Links zu anderen Projekten gehören in `relatedProjectIds` und in den Fließtext, nicht in `externalLinks`. URLs, die bereits in eigenen Feldern (`projectUrl`, `registrationUrl`, `locationUrl`) oder direkt im Fließtext verlinkt sind, nicht zusätzlich in `externalLinks` doppeln.
- **Verknüpfungen nur mit realen IDs:** `personIds`, `organizationIds`, `datasetIds` und `relatedProjectIds` vorab gegen die Dateien in `src/content/` abgleichen (`contentIntegrity.test.ts` bricht bei toten IDs ab). Keine neuen Organisationen erfinden oder ungefragt anlegen.
- **Belege für Verknüpfungen (`relatedProjectIds`, `projectIds`, `datasetIds`):** Nur verknüpfen, wenn der Bezug über Primärquellen belegt ist (z. B. ausdrückliche Nennung oder Verlinkung auf Projektseite, im Repo oder in offiziellen Unterlagen) — nicht bloß thematisch raten oder ungeprüft aus alten Einträgen übernehmen. Bei unklaren oder vermuteten Zusammenhängen mindestens beim Nutzer nachfragen, statt auf Verdacht IDs zu setzen.
- **Bidirektional denken:** Bei neu angelegten Gegenstücken (z. B. Dashboard ↔ Explorer, Hub ↔ Einzelprojekt) beide Seiten verlinken.

## 4. Textqualität (Humanizer-Stil auf Deutsch)

- **Einstieg ohne Umwege:** Erster Absatz sagt direkt, was das Projekt ist und welches konkrete Problem es löst.
- **Anwendung & Nutzen vor Tech-Stack:** Fokus auf Inhalte, Use Cases und praktischen Mehrwert statt langer Bibliotheks-/Framework-Aufzählungen oder schnell veraltender Versionsnummern (z. B. Release `11.9.2`). Lizenz und wesentliche technische Grenzen kurz bündeln.
- **Konkret statt allgemein:** Zielwert ca. **100–250 Wörter** (bei Hubs/Funktionskatalogen gerne mehr). Gliederung mit `##`/`###`-Zwischenüberschriften und knappen Listen für Funktionen, Datenquellen/Lizenzen, Einschränkungen und Einordnung.
- **Kein Werbesprech & keine KI-Floskeln:** Keine Sätze wie *„bietet eine innovative Lösung“*, *„nahtlose Integration“*, *„umfassendes Ökosystem“* oder übermäßige Gedankenstriche (`—`). Lieber echte Datenquellen, Lizenzen, Grenzen und Beispiele nennen.
- **Keine Redundanz zu Metadaten & Fokus auf die Zielgruppe:** Fakten aus Frontmatter-Feldern (`personIds`, `organizationIds`, `facts`, `dates`, `location`, `registrationText`, `schedule`, `status`) nicht unnötig in Titel, Teaser oder Fließtext wiederholen (und umgekehrt). Rein interne Details ohne Mehrwert für externe Besuchende (z. B. hochschulinterne Leistungspunkte oder Platzkontingente) weglassen; Begleit-Repositories knapp verweisen statt Dateistrukturen nachzuerzählen.
- **Konsistenter Projektname:** Den offiziellen Projektnamen verwenden und ggf. im Teaser klar machen, ob es sich um ein OK-Lab-Projekt, eine externe Empfehlung oder ein archiviertes Vorbild handelt.

## 5. Pflicht-Prüfung vor dem Draft-PR

1. `node scripts/check-images.mjs` (WebP, max. `1920×1080 px`).
2. `npx prettier --check --end-of-line auto <geänderte Dateien>`
3. `pnpm run lint && pnpm run test && pnpm run sync && pnpm run check && pnpm run build` (bei Worktrees mit `node_modules`-Junction `--config.verify-deps-before-run=false` und `ASTRO_TELEMETRY_DISABLED=1`).
4. **Live-Browser-QA** der gerenderten Detailseite `/projekte/<slug>` (und ggf. verknüpfter Seiten): Hero-Bild sichtbar, Sidebar-Links intern auf `/suche?org=...`, `externalLinks` nur extern, `Verknüpfte Projekte` korrekt, `Status`-Badge passend.
5. **Draft-PR** erstellen, im PR-Body tote/eingeschränkte Quellen und offene Fragen (z. B. Bildrechte oder Titel-Abstimmung mit Autor:innen) ehrlich dokumentieren und die KI-Signatur anfügen.
