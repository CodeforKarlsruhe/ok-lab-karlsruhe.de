# Konzept: Stories & Reels auf der Startseite

> **Status:** Konzeptentwurf (PR zur Diskussion im Team, noch keine Umsetzung)  
> **Bezug:** `HomeTrendingSection` (#87), Video- & Highlight-Reel-Idee (#72), Performance (#102), Rechtssicherheit & Datenschutz (#84)  
> **Stand Datenbestand:** `main` (`c82151a`)

## 1. Zielbild & Ausgangslage

Die Website des OK Lab Karlsruhe bündelt mittlerweile einen breiten Wissens- und Projektbestand:

| Sammlung     | Einträge (`src/content/`) |
| ------------ | ------------------------: |
| Projekte     |                        71 |
| Events       |                        44 |
| Datenportale |                        38 |
| Blogbeiträge |                        29 |
| Datensätze   |                        26 |

Dazu liegen im Repository **303 WebP-Bilder** unter `public/assets/images/` und **17 lokal gehostete Videodateien** (11 eindeutige Clips, darunter `odd26recap.mp4`, `hackdays26trailer.mp4`, `dasfest24.mp4`, `bunte-nacht-24.mp4`, `sensor-workshop-zkm.mp4`, `odd24-recap.mp4`, `odd25-day1.mp4`, `andreas-impact-hub.mp4` und `wheelchairClip.webm`). Mehrere Clips wie `odd25-day1.mp4` oder `odd26recap.mp4` sind derzeit mehrfach in Event- und Blogordnern abgelegt.

Das Problem für Erstbesucherinnen und Erstbesucher ist daher nicht fehlender Inhalt, sondern die Orientierung: Wer zum ersten Mal auf `ok-lab-karlsruhe.de` landet, sieht eine klassische Startseite mit Hero, Terminen, drei ausgewählten Projekten, drei Trendthemen, drei Schwerpunkten und den zwei neuesten Blogposts. Vieles vom Rest (Festivals, Video-Recaps, Datenportale, ältere Klassiker) bleibt tief in Unterseiten verborgen.

### Ziel

Ein **medienorientierter Einstieg über Story-Highlights** auf der Startseite soll:

1. **Neulingen in Sekunden zeigen, was das Lab macht** (visuell, direkt erfassbar, ohne Textwüste).
2. **Verschiedene Generationen und Nutzungsgewohnheiten abholen:** schnelle Wisch- und Tipp-Bedienung auf dem Smartphone ebenso wie ruhiges, übersichtliches Lesen am Desktop ohne Zeitdruck.
3. **Inhalte aus allen Zeiträumen sichtbar machen:** aktuelle Beiträge ebenso wie bewährte Klassiker und ältere, gut dokumentierte Projekte.
4. **Keine zweite Redaktion erzwingen:** Alle Karten werden aus den bestehenden Sammlungen (`projects`, `events`, `blog`, `portale`, `datasets`) gespeist.

### Technische & rechtliche Leitplanken

- **Statischer Build:** Astro (`output: 'static'`) mit SFTP-Deployment auf STRATO sowie Netlify-Branch-Previews. Ein dauerhafter App-Server oder eine Datenbank ist bisher nicht Teil der Architektur.
- **Zero-Tracking-Versprechen:** Laut `src/content/pages/impressum.md` setzt die Website keine Cookies, keine Analyse- oder Tracking-Dienste und keine externen Schriftarten ein. Änderungen an dieser Zusage erfordern eine bewusste Entscheidung und ein Update des Impressums.
- **Pflege im CMS:** Redaktionelle Auswahl und Texte müssen sich sauber über Keystatic (`keystatic.config.ts`) pflegen lassen, ohne Inhalte in Astro-Templates zu verdrahten.

---

## 2. Erfahrungswerte & UX-Erkenntnisse aus der Praxis

Aus etablierten Usability-Untersuchungen zu Karussells, Web Stories und mehrgenerationalen Oberflächen (u. a. Nielsen Norman Group, Baymard Institute sowie Auswertungen von Web-Story-Formaten) ergeben sich vier klare Lehren:

1. **Klassische Auto-Karussells funktionieren schlecht.**
   Studien zeigen regelmäßig, dass rund **84 bis 90 % aller Klicks auf Slide 1** landen; spätere Folien werden kaum wahrgenommen. Automatische Rotation löst Bannerblindheit aus und reißt Lesende mitten im Satz aus dem Text.
2. **Story-Kreise sind als Einstieg wirksam, wenn Erwartung und Tempo stimmen.**
   Nutzerinnen und Nutzer kennen runde Highlight-Symbole aus Instagram und anderen Apps. Entscheidend ist eine klare Beschriftung (1 bis 2 Wörter unter jedem Kreis) und ein schneller, eigener Viewer beim Klick. Führt der Klick stattdessen auf eine langsam ladende Standardseite, steigt die Absprungrate deutlich. In Web-Story-Auswertungen liegt der größte Absprung zwischen Frame 1 und Frame 2 (~20 bis 24 %) – die erste Karte muss also sofort zeigen, warum sich Weiterklicken lohnt.
3. **Alters- und barrierefreundliche Bedienung braucht Kontrolle statt Hektik.**
   Jüngere Besucherinnen und Besucher erwarten vertraute Swipe- und Tap-Gesten. Ältere Lesende sowie Menschen mit eingeschränkter Motorik oder Konzentration brechen bei selbständig weiterlaufenden Slides, winzigen Pfeilen oder Text über unruhigen Videos schneller ab. Ein **reines Weiterklicken auf Wunsch** (kein erzwungenes Auto-Advance für Text- und Bildkarten) ist daher die bessere Standardeinstellung für alle Zielgruppen.
4. **Mobile 9:16-Ansichten dürfen auf dem Desktop nicht verloren wirken.**
   Ein schmales Hochkant-Video in der Mitte eines 1440-px-Monitors lässt den Großteil der Fläche leer. Auf dem Desktop braucht das Format ein ruhiges Split-Layout mit Medienbühne links und gut lesbarem Textbereich rechts.

---

## 3. UI- & Interaktionskonzept (Mobil & Desktop)

### 3.1 Einstieg auf der Startseite (Highlight-Leiste)

Direkt unter dem `SplitHero` (noch vor `HomeMeetupsSection`) sitzt eine schlanke, horizontal scrollbare Reihe runder Vorschaubilder:

```text
+----------------------------------------------------------------------+
|  [SplitHero: Offene Daten für ein besseres Karlsruhe]                |
+----------------------------------------------------------------------+
|   ( O )    ( O )    ( O )    ( O )    ( O )    ( O )    ( O )   ( * )|
| Aktuelles Best of Festivals Projekte  News   Portale  Archiv  Gemerkt|
+----------------------------------------------------------------------+
|  Termine / Ausgewählte Projekte / Aktuelle Trendthemen / ...         |
+----------------------------------------------------------------------+
```

- **Größe:** 64 px Durchmesser auf Mobilgeräten, 72 bis 76 px am Desktop, als kompakte WebP-Vorschaubilder (`loading="eager"` für sichtbare Kreise, aber nur wenige Kilobyte pro Bild).
- **Statusring:** Ein dezenter Rahmen in der Primärfarbe markiert Kategorien mit noch nicht angesehenen Einträgen (rein lokal über `localStorage`). Bereits durchgesehene Kreise erhalten einen ruhigen grauen Rahmen.
- **Abgrenzung zu bestehenden Bereichen:** Die Leiste ersetzt weder `HomeMeetupsSection` (nächste Termine) noch `HomeProjectsSection` oder `HomeTrendingSection` (vertiefte Themenkarten), sondern bietet einen schnellen visuellen Zugang quer durch die gesamte Website.
- **Gemerkt-Kreis:** Erscheint erst dynamisch, sobald mindestens ein Eintrag lokal gespeichert wurde.

### 3.2 Viewer auf Mobilgeräten (`< 768 px`)

Vollbild-`<dialog>` mit Bild oder Video im Vordergrund und ausklappbarem Textbereich (ähnlich Instagram Stories kombiniert mit der Texttiefe eines Reddit-Beitrags):

```text
+--------------------------------+
| ====  ====  ----  ----   [X]   |  <- Fortschritt (klickbar) + Schließen
| Festivals · 2 / 6              |
|                                |
|     [ Bild / lokales Video ]   |  <- Tap links/rechts oder Swipe
|     [    mit Untertiteln   ]   |     (<- / -> zwischen Einträgen)
|                                |
|                     [Ton] [||] |  <- explizite Steuerung
|                                |
| +----------------------------+ |
| | ODD 2026 – Rückblick       | |  <- halbtransparente Karte / Scrim
| | 2 Tage offene Daten im FZI | |
| | [^ Mehr lesen]  [Merken]   | |  <- zieht Bottom Sheet hoch
| | [Zur Detailseite ->]       | |
| +----------------------------+ |
+--------------------------------+
```

- **Swipe & Tap:** Horizontal wischen (oder linkes/rechtes Drittel tippen) wechselt zwischen Einträgen einer Kategorie. Nach oben wischen oder auf „Mehr lesen“ tippen öffnet ein ruhiges **Bottom Sheet** mit vollständigem Teaser, Metadaten (Datum, Kategorie, Tags), verwandten Projekten, Teilen-Button und Link zur Detailseite.
- **Kein erzwungenes Auto-Advance:** Bild- und Textkarten bleiben stehen, bis die Person weitergeht. Videos laufen auf Wunsch einmal durch oder pausieren; ein automatischer Sprung zur nächsten Karte ist standardmäßig aus (optionaler Schalter im Viewer für reines „Reel-Abspielen“ kann später ergänzt werden).

### 3.3 Viewer auf dem Desktop (`>= 768 px`)

Zentriertes Split-Stage-`<dialog>` (`max-width: 1040px`, `max-height: 86vh`) mit sanft abgedunkeltem Hintergrund, Kategorie-Wechsler oben und klaren Navigationspfeilen **außerhalb** der Inhaltsfläche:

```text
            [Aktuelles] [Best of] [Festivals] [Projekte] [News] [Portale] [Archiv]
                                                                               [X]
+---------------------------------------------------------------------------------+
|  +----------------------------------+  +-------------------------------------+  |
|  | ==== ==== ---- ----    2 / 6     |  | EVENT · 14.03.2026                  |  |
|  |                                  |  | Open Data HackDays 2026             |  |
|  |   (weichgezeichneter Backdrop)   |  |                                     |  |
|  |   +--------------------------+   |  | Zwei Tage offene Daten, Prototypen  |  |
|  |   |                          |   |  | und Vorträge im FZI House of        |  |
|  |   |   Bild / lokales Video   |   |  | Living Labs in Karlsruhe.           |  |
|  |   |   (16:9, 4:3 oder 9:16)  |   |  |                                     |  |
|  |   |                          |   |  | Tags: #OpenData #Hackathon #ZKM     |  |
|  |   +--------------------------+   |  | Quelle: OK Lab Karlsruhe            |  |
|  |                                  |  |                                     |  |
|  |           [Play/Pause] [Ton] [CC]|  | [Mehr auf der Detailseite ->]       |  |
|  +----------------------------------+  | [Merken]  [Teilen]  [↑ Hilfreich]   |  |
| <                                    > +-------------------------------------+  |
+---------------------------------------------------------------------------------+
```

- **Saubere Mischung aus Hoch- und Querformat:** Unsere Screenshots sind überwiegend 16:9 oder 4:3, einige Social-Clips dagegen 9:16. Statt harter schwarzer Balken nutzt die linke Medienbühne eine leicht abgedunkelte, weichgezeichnete Kopie des eigenen Bildes/Posters als Hintergrund (`object-fit: contain` im Vordergrund), sodass weder Texte im Screenshot angeschnitten noch Hochkant-Clips verzerrt werden.
- **Tastaturbedienung:** `←` / `→` (Eintrag wechseln), `↑` / `↓` (Kategorie wechseln), `Leertaste` (Video pausieren/starten), `M` (Ton an/aus), `B` (Merken), `Esc` (Schließen).

### 3.4 Barrierefreiheit, Deep-Links & Performance

- **WCAG 2.2 AA:** Natives `<dialog>`-Element (bringt Fokus-Bindung und `Esc`-Unterstützung mit), sichtbare Fokusrahmen, `aria-live="polite"` für Kartenwechsel, mindestens `4,5:1` Kontrast für Texte auf Overlays und im Panel, eindeutige `aria-label`s auf Icon-Buttons.
- **Bewegungsreduzierung:** Bei `prefers-reduced-motion: reduce` werden Übergangsanimationen abgeschaltet und Videos nicht automatisch gestartet.
- **Untertitel für Videos:** Wie in Issue #72 angeregt, sollten kurze Highlight-Videos WebVTT-Untertitel (`.vtt`) bekommen – wichtig für Barrierefreiheit und lautloses Abspielen im Zug oder Büro.
- **Performance (Bezug zu #102):**
  - Auf der Startseite selbst werden **nur** die kleinen runden WebP-Thumbnails geladen; der komplette Viewer-Datenbestand liegt in einer separaten statischen JSON-Datei (`/stories-index.json`, analog zu `/search-index.json`) und wird erst beim ersten Klick auf einen Kreis nachgeladen.
  - Videos bekommen `preload="none"` und ein leichtes WebP-Posterbild, sodass weder LCP noch Time-to-First-Render der Startseite leiden.
  - In einem Begleitschritt lohnt es sich, mehrfach kopierte Clips (`odd25-day1.mp4`, `odd26recap.mp4`, `hackdays26trailer.mp4`) auf einen kanonischen Pfad zu konsolidieren, damit Browser-Caching greift.
- **Deep-Links & Teilen:** Jeder geöffnete Eintrag aktualisiert URL-Parameter (z. B. `/?story=festivals&item=odd26` oder ein Hash). So lassen sich einzelne Story-Karten direkt auf Mastodon, Instagram oder in Chats teilen, und der Zurück-Button des Browsers schließt den Viewer statt die Seite zu verlassen.

---

## 4. Highlight-Kategorien, Inhalts-Kurierung & Datenmodell

### 4.1 Vorgeschlagene Start-Kategorien (7 + 1 dynamisch)

| #   | Kreis         | Fülllogik                                                                                 | Format-Schwerpunkt |
| --- | ------------- | ----------------------------------------------------------------------------------------- | ------------------ |
| 1   | **Aktuelles** | Automatisch: neueste Blogposts, anstehende bzw. gerade gelaufene Events, neue Projekte    | Gemischt           |
| 2   | **Best of**   | Redaktionell in Keystatic gepinnt (z. B. `ris-ki`, `platachat`, `klimadashboard`, ODD)    | Bild & Video       |
| 3   | **Festivals** | Automatisch über Tags/IDs (`odd*`, `fest*`, `kamuna*`, `bunte-nacht*`)                    | Video-First        |
| 4   | **Projekte**  | Mix aus eigenen OK-Lab-Projekten und empfohlenen Projekten (klarer Herkunfts-Badge)       | Screenshot/Bild    |
| 5   | **News**      | Automatisch aus `src/content/blog/` inkl. Link zur Fediverse-/Instagram-Diskussion        | Bild + Text        |
| 6   | **Portale**   | Automatisch aus `src/content/portale/` und ausgewählten Datensätzen (mit Vorschaubildern) | Screenshot         |
| 7   | **Archiv**    | Deterministische Tagesauswahl älterer, gut dokumentierter Einträge (> 6 Monate)           | Bild + Kontext     |
| 8   | **Gemerkt**   | Dynamisch, nur sichtbar bei ≥ 1 lokal gespeichertem Eintrag                               | Persönliche Liste  |

### 4.2 Qualitätsregel statt leerer Karten

In den Viewer gelangen nur Einträge, die:

- mindestens ein gültiges Vorschaubild (`image`) **oder** ein lokales Video haben,
- einen aussagekräftigen `teaser` / `description`-Text besitzen (kein Platzhalter, keine Dubletten),
- beim Bild eine saubere `imageAlt`-Angabe mitbringen (im Sinne von #84).

### 4.3 Keine doppelte Pflege: Bauzeit-Index aus bestehenden Sammlungen

Zur Build-Zeit erzeugt ein Astro-Endpoint `src/pages/stories-index.json.ts` (analog zu `src/pages/search-index.json.ts`) die kompakte Nutzlast für den Viewer. Die Konfiguration der Kreise liegt im bestehenden Singleton `src/content/pages/home.json` unter einem neuen optionalen Feld `storyHighlights`:

```jsonc
// Auszug src/content/pages/home.json
{
  "storyHighlights": {
    "enabled": true,
    "circles": [
      { "id": "aktuelles", "label": "Aktuelles", "mode": "auto-recent", "limit": 8 },
      {
        "id": "best-of",
        "label": "Best of",
        "mode": "curated",
        "items": ["project:ris-ki", "project:platachat", "event:odd26", "project:klimadashboard"],
      },
      { "id": "festivals", "label": "Festivals", "mode": "tag", "tags": ["Hackathon", "Festival"] },
      {
        "id": "projekte",
        "label": "Projekte",
        "mode": "collection",
        "collections": ["projects"],
        "limit": 10,
      },
      { "id": "news", "label": "News", "mode": "collection", "collections": ["blog"], "limit": 8 },
      {
        "id": "portale",
        "label": "Portale",
        "mode": "collection",
        "collections": ["portale"],
        "limit": 10,
      },
      {
        "id": "archiv",
        "label": "Archiv",
        "mode": "evergreen-daily",
        "minAgeDays": 180,
        "limit": 6,
      },
    ],
  },
}
```

Jeder erzeugte Eintrag in `/stories-index.json` enthält nur die nötigen Felder:

```ts
interface StoryItem {
  key: string; // z. B. "event:odd26"
  type: 'project' | 'event' | 'blog' | 'portal' | 'dataset';
  title: string;
  teaser: string; // Kurztext (<= 220 Zeichen)
  mediaType: 'image' | 'video';
  mediaUrl: string;
  posterUrl?: string;
  subtitleUrl?: string; // optionales .vtt
  mediaAlt: string;
  date?: string; // ISO-Datum für Sortierung & Anzeige
  badge?: string; // z. B. "OK Lab Projekt", "Empfehlung", "Datenportal"
  tags: string[];
  href: string; // Link zur Detailseite
  discussionUrl?: string;
  score?: number; // optional: Build-Time-Signal (siehe Abschnitt 5)
}
```

Optional lassen sich später pro Eintrag in Keystatic zwei Felder ergänzen (`storyCaption`, `storyMedia`), falls ein Titel für das Kartenformat kürzer sein oder ein eigener Hochkant-Clip verknüpft werden soll. Notwendig für den Start ist das nicht.

---

## 5. Entdeckbarkeit & Upvote-/Star-/Saves-System ohne Tracking

Hier liegt die eigentliche Gestaltungsfrage: **Wie können sowohl brandneue als auch beliebte und ältere Inhalte auffindbar werden, wenn wir bewusst auf Tracking und Nutzerkonten verzichten?**

Sinnvoll ist ein dreistufiges Modell, das im ersten Schritt völlig ohne Server-Backend auskommt.

### Stufe 1: Lokal & 100 % statisch (Empfehlung für den Start)

- **Gemerkt (`Saves`):** Jede Person kann Projekte, Portale, Events oder Blogposts per Stern/Lesezeichen lokal speichern. Gespeichert wird nur eine Liste von Schlüsseln (`["project:ris-ki", "portal:datenraum-karlsruhe"]`) im `localStorage`.
- **Gesehen-Status:** Bereits angesehene Story-Karten werden lokal markiert, damit der Rahmen der Kreise zeigt, wo es etwas Neues gibt.
- **Tagesrotation im „Archiv“-Kreis:** Mit dem aktuellen Datum als Seed wählt der Client täglich deterministisch 6 ältere, gut gepflegte Einträge (> 6 Monate). Das verhindert, dass gute Inhalte nach zwei Wochen in Vergessenheit geraten – ganz ohne Tracking oder Backend.
- **Datenschutz & Recht:** Analog zu `localStorage.theme` dient die lokale Speicherung ausschließlich der vom Nutzenden gewünschten Funktion (**§ 25 Abs. 2 Nr. 2 TDDDG**, kein Cookie-Banner). In `src/content/pages/impressum.md` Abschnitt 4 wird lediglich ein kurzer Satz ergänzt, der `theme` um Merkliste und Story-Status erweitert.

### Stufe 2: Offene Community-Signale zur Build-Zeit (Zero-Backend)

Um „beliebt / aktiv“ objektiv abzubilden, ohne Besucherinnen und Besucher zu vermessen, lassen sich beim CI-Build (mit Fallback bei Rate-Limits) bereits vorhandene öffentliche Signale einsammeln:

- **GitHub (`repoUrl`):** Sterne und Datum des letzten Commits öffentlicher Repos.
- **Fediverse (`fediverseUrl`):** Öffentliche Favoriten, Boosts und Antworten zu verknüpften Mastodon- oder Feddit-Beiträgen.
- **Redaktionelle Gewichtung:** `featured: true` und Aktualität aus dem Repository selbst.

Vorteil: Keine Anfragen von Besucher-Browsern an Drittanbieter, weiterhin 100 % statische Auslieferung über STRATO-SFTP. Einschränkung: Reine Datenportale oder ältere Events ohne GitHub-Repo haben seltener externe Zähler; sie profitieren vor allem von `Best of` und `Archiv`.

### Stufe 3: Anonymes Upvote-/Star-System (Optionaler Ausbau)

Wenn das Team echte, aggregierte Stimmen direkt auf der Website möchte („X Personen fanden das hilfreich“), stehen drei Architekturen zur Wahl:

| Kriterium               | Option 3A: Minimaler PHP/SQLite-Endpunkt auf STRATO                      | Option 3B: Serverless Worker (Cloudflare/Netlify + KV/D1)       | Option 3C: Nur externe Reaktionen (GitHub/Fediverse) |
| ----------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------- | ---------------------------------------------------- |
| **DSGVO / Datenschutz** | Sehr gut: gleicher Hoster & bestehender AVV, kein neuer Drittanbieter    | Gut bei IP-Hashing, aber zusätzlicher Drittanbieter / AVV nötig | Maximal: keine eigenen Daten                         |
| **Datensparsamkeit**    | Nur Zähler je `entityKey` + kurzlebiger Tages-Hash gegen Mehrfachklicks  | Gleichwertig umsetzbar                                          | Keine Datenverarbeitung auf eigener Seite            |
| **Missbrauchsschutz**   | Rate-Limit per tagesrotiertem Hash (mit geheimem Salt, kein Klartext-IP) | Rate-Limit im Worker + Bot-Regeln                               | Durch Plattform-Accounts bereits gelöst              |
| **Betrieb & Hosting**   | Läuft direkt auf dem bestehenden STRATO-Webspace neben dem SFTP-Deploy   | Neuer Deploy-Pfad abseits STRATO nötig                          | Kein Betrieb                                         |
| **Hürde für Neulinge**  | Sehr niedrig (1 Klick, kein Account)                                     | Sehr niedrig (1 Klick, kein Account)                            | Hoch (erfordert GitHub- oder Fediverse-Konto)        |
| **Aufwand**             | Klein bis mittel (~80 Zeilen PHP + SQLite-Datei außerhalb `public_html`) | Mittel (separates Projekt, Secrets, Monitoring)                 | Sehr klein (einmaliges Build-Skript)                 |

**Einordnung zur Option 3A (STRATO):** Ein kleiner Endpunkt (`POST /api/vote.php`, `GET /api/votes.json`) nutzt die ohnehin bezahlte Infrastruktur. Pro Stimme wird kein Nutzerprofil angelegt: gespeichert wird nur die Zahl pro Inhaltsschlüssel, und ein täglich automatisch rotierender Salt-Hash verhindert versehentliche Doppelstimmen desselben Browsers. Den eigenen Zustand merkt sich der Browser zusätzlich in `localStorage`, damit der Button direkt als gedrückt erscheint. Rechtlicher Hinweis: Auch bei anonymisierten Tages-Hashes sollte kurz geprüft werden, ob im Impressum ein einzeiliger Hinweis zum Abstimmungszähler aufgenommen wird.

> **Empfehlung:** Mit **Stufe 1** (Merkliste + Gesehen-Status + tägliches Archiv) starten, optional **Stufe 2** (Build-Time-Signale) ergänzen und **Stufe 3A** erst nach dem Public Release (#65) bewerten, wenn echte Nutzungszahlen und Feedback vorliegen.

---

## 6. Stufenweise Umsetzungs-Roadmap

1. **PR A – MVP Story-Leiste & Viewer (Stufe 1):**
   - `src/pages/stories-index.json.ts` (Build-Time-Index aus bestehenden Sammlungen)
   - Kompakte Highlight-Leiste unter `SplitHero` (`src/components/home/HomeStoriesBar.astro`)
   - Barrierefreies `<dialog>` für Mobil & Desktop inkl. Swipe, Tastatursteuerung, lokalem Merken (`Gemerkt`-Kreis) und Gesehen-Status
   - Kleiner Zusatz in `src/content/pages/impressum.md` Abschnitt 4 (`localStorage`)
2. **PR B – Kuratierung, Deep-Links & Video-Feinschliff:**
   - Keystatic-Schema für `home.json -> storyHighlights`
   - URL-Deep-Links (`?story=...&item=...`) und Teilen-Button
   - Konsolidierung doppelt gespeicherter Clips + WebVTT-Untertitel für Highlight-Videos (abgestimmt mit #72)
3. **PR C – Entdeckungs-Signale & optionale Upvotes (Stufe 2 / 3A):**
   - Build-Time-Aggregation von GitHub-/Fediverse-Signalen für Sortieroption „Beliebt / Aktiv“
   - Nur bei Bedarf: anonymer STRATO-PHP/SQLite-Zähler (`POST /api/vote.php`) nach kurzer Datenschutzprüfung

---

## 7. Offene Entscheidungen fürs Team

1. **Auswahl & Reihenfolge der Kreise:** Passt das Set `Aktuelles`, `Best of`, `Festivals`, `Projekte`, `News`, `Portale`, `Archiv` (+ dynamisch `Gemerkt`) – oder soll z. B. `Termine` oder `Daten` als eigener Kreis hinzukommen?
2. **Position auf der Startseite:** Direkt unter dem Hero (vor `Termine`) für maximale Sichtbarkeit bei Erstbesucherinnen und Erstbesuchern, oder erst unter `Termine`?
3. **Video-Start:** Sollen kurze lokale Clips stumm automatisch starten (mit großem Pause-Button und `prefers-reduced-motion`-Ausnahme) oder erst nach Klick auf Play?
4. **Upvote-Zähler:** Reichen im ersten Schritt lokale Merklisten (`Saves`) + Build-Time-Signale (GitHub/Fediverse), oder möchten wir direkt den anonymen STRATO-Zähler (Option 3A) einplanen?
5. **Verhältnis zu `HomeTrendingSection`:** Bleiben die drei Karten „Aktuelle Trendthemen“ eigenständig stehen (Empfehlung), oder sollen sie künftig direkt einen passenden Story-Kreis öffnen?
