# Contributing to OK Lab Karlsruhe

Vielen Dank für dein Interesse an der Website und Wissensgraph-Plattform des **OK Lab Karlsruhe**! Beiträge zu Code, Inhalten, Projekten, Datensätzen und Fehlerbehebungen sind herzlich willkommen.

## Verhaltenskodex

Bitte beachte unseren [Code of Conduct](CODE_OF_CONDUCT.md) in allen Issues, Pull Requests und Diskussionen.

## Arten von Beiträgen

- **Inhalte (Projekte, Termine, Datensätze, Blog):** Als Markdown/JSON unter `src/content/` per Pull Request oder über das Keystatic CMS (`/keystatic`) für Lab-Mitglieder.
- **Code & UI:** Astro-Komponenten, Styles, Utilities und Tests unter `src/`.
- **Fehlermeldungen & Ideen:** Über die [GitHub Issue Templates](.github/ISSUE_TEMPLATE).

## Lokale Entwicklung

Voraussetzungen: **Node.js 22+** und **pnpm 11+**.

```bash
pnpm install
pnpm run dev
```

- Website: `http://localhost:4321/`
- Keystatic Admin (lokaler Modus): `http://localhost:4321/keystatic`

## Qualitätssicherung vor dem Pull Request

Bitte stelle sicher, dass folgende Checks lokal ohne Fehler durchlaufen:

```bash
pnpm run format:check
pnpm run lint
pnpm run test
pnpm run sync
pnpm run check
pnpm run build
```

## Bilder & Medien

Alle Rasterbilder unter `public/assets/images/` (außer `.svg` und Favicons) sollen im **WebP**-Format vorliegen und maximal **1920×1080 px** groß sein. Du kannst dies lokal mit `node scripts/check-images.mjs` prüfen.

## Mindestqualität für Projekt- & Content-Beiträge

- **Aussagekräftiger Text:** Etwa 100–250 Wörter auf Deutsch (Ziel, Funktionen, Datenquellen/Lizenzen, Einschränkungen, Status) — sachlich und ohne Werbesprech.
- **Geprüfte URLs & Trennung:** Externe Links vor dem PR live aufrufen; offizielle Portale und unabhängige Community-Tools als getrennte Projekte anlegen und verknüpfen.
- **Barrierefreiheit & Bildrechte:** Jedes `image` braucht ein beschreibendes `imageAlt` mit Quellen-/Urheberhinweis (ohne Erfinden fremder Urheberrechte).
- **Wissensgraph & Tags:** 3–6 präzise Tags, reale IDs in `organizationIds`/`datasetIds`/`personIds`/`relatedProjectIds` (keine Klartext-Passwörter in Inhalten).

## Tags & Kategorien

Jeder Eintrag behält genau **eine** kanonische `category` (Projekte: `Urban Data`, `Umwelt & Klima`, `Politik`, `Daten & Tools`, `Kultur & Stadt`, `Barrierefreiheit`). Tags ergänzen den Eintrag um konkrete Themen (empfohlen: 2–5 spezifische Tags):

- **Nicht als Tag vergeben (Stopp-Tags):** den Ortsnamen `Karlsruhe`, zu generische Begriffe wie `Daten`, `Projekte`, `Open Data` oder `Civic Tech` (beschreiben die Mission der gesamten Website statt eines einzelnen Eintrags), den redundanten Tag `Gastauftritt` (wird über externe `organizationIds` abgebildet) sowie die eigene `category` desselben Eintrags.
- **Empfohlene Tag-Dimensionen:**
  - **Datensätze & Portale:** Fachdomäne (`Geodaten`, `Mobilität`, `Umwelt & Klima`, `Politik`, `Haushalt`, `Statistik`, `Energie`, `Kultur`) plus Technik/Standard (`OGC`, `CKAN`, `DCAT-AP`, `GTFS`, `API`).
  - **Blog:** Beitragstyp (`Ankündigung`, `Rückblick`, `Impuls`, `Projekt-Update`) plus konkretes Thema (`Sensoren`, `Hackathon`, `RIS`, `Transparenz`, `Open Government`, `Datenkompetenz`, `Dateninfrastruktur`).
- **Einheitliche Schreibweisen nutzen:** `Karte` (statt `Map`), `Workshop` (statt `Workshops`), `ÖPNV` (statt `Nahverkehr`), `Bürgerbeteiligung` (statt `Beteiligung`), `Datenkompetenz` (statt `Data Literacy`).
- **Keine Dubletten:** Groß-/Kleinschreibung und Doppelungen werden automatisch in `src/utils/contentIntegrity.test.ts` geprüft.
- **Termin-Fakten (`facts`):** Bei Events ausschließlich für praktische Teilnahme-Infos nutzen (z. B. `Ausrüstung`, `Verpflegung`, `Kosten`, `Zielgruppe`, `Teilnehmer`, `Format`) — keine Doppelungen zu Strukturfeldern wie `Veranstalter`, `Ort`, `Datum`, `Uhrzeit`, `Dauer`, `Anmeldung`, `Tickets`, `Thema`, `Session` oder `Slot`.

## Lizenzierung von Beiträgen

Mit dem Einreichen eines Pull Requests erklärst du dich einverstanden, dass:

- **Code-Beiträge** unter der **Apache License 2.0** lizenziert werden,
- **redaktionelle Inhalte** unter **CC-BY-4.0** lizenziert werden,
- und du für beigesteuerte **Medien (Bilder/Videos)** die erforderlichen Nutzungsrechte besitzt (siehe [LICENSE](LICENSE)).
