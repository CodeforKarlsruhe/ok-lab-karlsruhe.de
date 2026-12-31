---
title: Delphi Tools
date: '2026-12-22'
teaser: >-
  Offlinefähige Sammlung aus 92 lokalen Browser-Werkzeugen für Audio, Video,
  Bild, PDF, Farbe, Text und Entwicklung. Läuft ohne Konto, Tracking und
  Server-Upload.
image: /assets/images/projects/delphi-tools/image.webp
imageAlt: 'Screenshot der Startseite von Delphi Tools mit Suchfeld und Werkzeugkategorien (© Ruby Morgan Voigt)'
scope: external
status: active
category: 'Dateninfrastruktur & Werkzeuge'
tags:
  - Open Source
  - Werkzeuge
  - Offline
  - Datenschutz
  - Design
projectUrl: https://delphi.tools
repoUrl: https://github.com/1612elphi/delphitools
personIds:
  - ruby-morgan-voigt
organizationIds: []
datasetIds: []
relatedProjectIds:
  - desinformationssystem
externalLinks:
  - name: Ruby Morgan Voigt (rmv.fyi)
    url: https://rmv.fyi/
  - name: CLI (offline)
    url: https://github.com/1612elphi/delphitools-cli
  - name: delphitools-core
    url: https://github.com/1612elphi/delphitools-core
  - name: Android-Beta
    url: https://github.com/1612elphi/delphitools-android
  - name: Raycast-Erweiterung
    url: https://github.com/1612elphi/delphi-tools-raycast-extension
  - name: Homebrew-Tap
    url: https://github.com/1612elphi/homebrew-delphitools
press: []
featured: false
---

**Delphi Tools** ist eine Sammlung aus Browser-Werkzeugen, die vollständig lokal auf dem eigenen Gerät laufen. Alle Dateien und Eingaben bleiben im Browser: Es gibt keine Anmeldung, keine Paywall, keine Datenerhebung und keine Netzwerkaufrufe zur Verarbeitung. Eine eigene _Privacy_-Seite dokumentiert diesen Anspruch.

Technisch basiert die Anwendung auf **Ember.js** und **Crayon CSS** und ist offline nutzbar. Der Quellcode steht unter der **Zero-Clause-BSD-Lizenz (0BSD)** auf GitHub. Das Projekt stammt von **Ruby Morgan Voigt** (GitHub-Account `1612elphi`), von der auch das [Desinformationssystem](/projekte/desinformationssystem) kommt.

## Oberfläche & Bedienung

Die Startseite ist zweispaltig aufgebaut. In der festen linken Navigation liegen die Bereiche `Home`, `Substrata`, `Errata`, `Schemata`, `Workflows` und `Experiments` sowie alle Werkzeugkategorien. Über die Schnellsuche oben links (`Ctrl+K`) lassen sich einzelne Tools direkt anspringen.

In der Mitte steht ein großes Drop- und Eingabefeld mit dem Hinweis _„Drop a file, search for a tool, paste in text“_ samt den Aktionen _Choose a file_, _Paste from clipboard_ und _I'm feeling lucky_. Ein Umschalter wechselt jederzeit zwischen Hell- und Dunkelmodus.

## Ökosystem & Plattformen

Rund um die Web-App pflegt **Ruby Morgan Voigt** ([rmv.fyi](https://rmv.fyi/)) mehrere Begleitprojekte für unterschiedliche Arbeitsumgebungen. Neben der Desktop- und Terminal-Nutzung über das offlinefähige [delphitools-cli](https://github.com/1612elphi/delphitools-cli) (installierbar über den [Homebrew-Tap](https://github.com/1612elphi/homebrew-delphitools)) und die [Raycast-Erweiterung](https://github.com/1612elphi/delphi-tools-raycast-extension) bündelt [delphitools-core](https://github.com/1612elphi/delphitools-core) die gemeinsame Kernlogik. Für unterwegs gibt es eine [Android-Beta](https://github.com/1612elphi/delphitools-android); die Live-Oberfläche verweist außerdem auf eine iOS-Version.

## Praktische Anwendungsfälle für Vereine, Civic Tech & Presse

Im Alltag ehrenamtlicher Gruppen, Initiativen und Redaktionen erledigt die Sammlung wiederkehrende Aufgaben ohne Cloud-Zwang. Vor dem Veröffentlichen von Fotos entfernt `Metadata Stripper` Datei-Metadaten wie Kamera- oder Standortinfos, während `SVG Optimiser` Logos und Vektorgrafiken für Websites schlank hält. Bei Dokumenten und Drucksachen verkleinert `PDF Compressor` Protokolle oder Folien für den Versand, `PDF Preflight` prüft Druckdaten vor der Abgabe und `Zine Imposer` ordnet Seiten für Falt-Zines und Infoblätter an.

Für barrierefreie Gestaltung helfen `Contrast Checker` und `Colour Blindness Simulator` beim Einschätzen von Kontrasten und Lesbarkeit. Mitschnitte und Vorträge lassen sich mit `Audio Extractor` und `Auto Subtitle` aufbereiten, Aushänge und Anmeldelinks mit dem lokalen `QR Generator` ergänzen. Wer mit offenen Daten oder Textfassungen arbeitet, kann API-Antworten im `JSON Formatter` aufbereiten und Änderungen an Satzungen, Anträgen oder Protokollen per `Text Diff` vergleichen.

## Funktionskatalog (11 Kategorien, 92 Werkzeuge)

Die Übersicht umfasst **92 einzelne Tools** in elf Kategorien. Kategorien- und Werkzeugnamen bleiben im englischen Original, damit sie sich direkt mit der Oberfläche von Delphi Tools decken.

### Audio & Video (16)

Werkzeuge zum Aufnehmen, Schneiden und Normalisieren von Ton- und Videospuren, zum Stummschalten, Extrahieren von Audiospuren oder Einzelbildern sowie zum Erzeugen von GIFs und Wellenformen. Dazu kommen Hilfen für Untertitel, Timecode-Berechnungen und Nachschlage-Übersichten für Audio- und Videoformate.

Audio Atlas, Audio Extractor, Audio Normaliser, Audio Trimmer, Auto Subtitle, Frame Extractor, Screen Recorder, Subtitle Converter, Subtitle Studio, Timecode Calculator, Video Atlas, Video Muter, Video to GIF, Video Trimmer, Voice Recorder, Waveform Generator.

### Calculators (7)

Rechner und Konverter für Algebra, Graphen, wissenschaftliches Rechnen, Zeitspannen, Zahlensysteme und Einheiten. Ergänzt wird die Gruppe durch Werkzeuge zum Kodieren und Dekodieren von Daten (`Encoding Tools`).

Algebra Calculator, Base Converter, Encoding Tools, Graph Calculator, Scientific Calculator, Time Calculator, Unit Converter.

### Colour (11)

Farbwerkzeuge für Umrechnungen, Verläufe, harmonische Kombinationen, Paletten aus eigenen Vorlagen und Tailwind-Abstufungen sowie ein Pixel-Farbwähler. `Contrast Checker` und `Colour Blindness Simulator` decken die Prüfung von Kontrasten und Farbfehlsichtigkeit ab.

Colour Atlas, Colour Blindness Simulator, Colour Converter, Contrast Checker, Gradient Generator, Harmony Generator, Palette Collection, Palette Extractor, Palette Generator, Pixel Picker, Tailwind Shade Generator.

### Dev Tools (9)

Alltagshilfen für Webentwicklung und API-Arbeit: JSON formatieren, JWTs dekodieren, reguläre Ausdrücke, Cron-Ausdrücke und HTTP-Anfragen testen sowie Meta-Tags und UUIDs erzeugen. Nachschlage-Werkzeuge zu HTTP-Statuscodes und Tailwind-Klassen runden die Kategorie ab.

Cron Builder, HTTP Status, JSON Formatter, JWT Decoder, Meta Tag Generator, Regex Tester, Request Builder, Tailwind Cheat Sheet, UUID Generator.

### Images & Assets (16)

Umfasst Bildbearbeitung und -optimierung vom Komprimieren, Umwandeln, Zuschneiden, Aufteilen, Zusammenfügen und Entzerren bis zum Entfernen von Hintergründen und Vektorisieren (`Image Tracer`). Für Web- und Datenschutzaufgaben sind unter anderem `SVG Optimiser`, `Favicon Generator`, `Base64 Image Encoder`, `Metadata Stripper` und `Substrata` dabei.

Artwork Enhancer, Background Remover, Base64 Image Encoder, Favicon Generator, Image Clipper, Image Compressor, Image Converter, Image De-skewer, Image Splitter, Image Stitcher, Image Tracer, Metadata Stripper, Paste Image, Placeholder Generator, Substrata, SVG Optimiser.

### Other Tools (5)

Kompakte Einzelwerkzeuge außerhalb der Medien- und Dev-Kategorien: QR-Codes und Barcodes erzeugen, Passwörter generieren, Chiffren dekodieren sowie ein simples Notizfeld (`Text Scratchpad`) für schnelle Zwischenablagen.

Barcode Generator, Cipher Decoder, Password Generator, QR Generator, Text Scratchpad.

### PDF (6)

Grundlegende PDF-Aufgaben direkt lokal im Browser erledigen: Bilder zu einem PDF zusammenfügen, Dateien komprimieren, Seiten neu anordnen, drehen, zuschneiden und nummerieren sowie Druckdaten mit `PDF Preflight` prüfen.

Images to PDF, PDF Compressor, PDF Organiser, PDF Page Numbers, PDF Preflight, PDF Rotate & Crop.

### Print & Production (2)

Spezialisierte Werkzeuge für das Ausschießen von Seiten für den Druck (`Print Imposer`) und für gefaltete Zines (`Zine Imposer`).

Print Imposer, Zine Imposer.

### Social Media (4)

Vorbereitung von Bildern für soziale Netzwerke: Zuschneiden auf passende Formate, nahtlose Karussell-Grafiken erstellen, Wasserzeichen setzen und Rahmen bzw. Ränder (`Matte Generator`) ergänzen.

Matte Generator, Seamless Scroll Generator, Social Media Cropper, Watermarker.

### Originalkategorie „Turbo-nerd Shit“ (5)

Spielerische und spezialisierte Übersetzungs- und Kodierungshilfen zwischen Schriftsystemen und Notationen, darunter Brailleschrift, Lautschrift (IPA), Morsecode, das NATO-Buchstabieralphabet und die Shavian-Schrift.

Braille Converter, IPA Transcription, Morse Code, NATO Phonetic, Shavian Transliterator.

### Typography & Text (11)

Werkzeuge für Textarbeit und Typografie: Editor, Textvergleich (`Text Diff`), Wortzähler, Großschrift-Anzeige und Dokumentkonvertierung. Für Gestaltung und Layout kommen Schriftdatei-Explorer, Glyphen-Browser, Zeilenhöhen- und Typografie-Rechner, `PX to REM` sowie Papierformate hinzu.

Document Converter, Font File Explorer, Glyph Browser, Large Type, Line Height Calculator, Paper Sizes, PX to REM, Text Diff, Text Editor, Typography Calculator, Word Counter.
