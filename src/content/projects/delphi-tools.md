---
title: Delphi Tools
date: '2026-12-22'
teaser: >-
  Offlinefähige Sammlung aus 92 lokalen Browser-Werkzeugen für Audio, Video,
  Bild, PDF, Farbe, Text und Entwicklung — ohne Konto, Tracking oder
  Server-Upload.
image: /assets/images/projects/delphi-tools/image.webp
imageAlt: 'Screenshot der Startseite von Delphi Tools mit Suchfeld und Werkzeugkategorien (© Ruby Morgan Voigt)'
scope: external
status: active
category: Civic Tech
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
  - name: delphi.tools
    url: https://delphi.tools
  - name: Quellcode auf GitHub
    url: https://github.com/1612elphi/delphitools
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

Die Startseite ist als zweispaltige Oberfläche aufgebaut:

- **Feste linke Navigation:** Schneller Zugriff auf `Home`, `Substrata`, `Errata`, `Schemata`, `Workflows` und `Experiments` sowie auf die einzelnen Werkzeugkategorien.
- **Schnellsuche:** Über das Suchfeld oben links (`Ctrl+K`) lassen sich einzelne Tools direkt anspringen.
- **Zentrales Drop- und Eingabefeld:** Mit dem Hinweis _„Drop a file, search for a tool, paste in text“_ und den Aktionen _Choose a file_, _Paste from clipboard_ sowie _I'm feeling lucky_ lassen sich Dateien, Text oder direkte Werkzeugsuchen ohne Umwege starten.
- **Darstellung:** Ein Theme-Umschalter wechselt direkt zwischen Hell- und Dunkelmodus.

## Ökosystem & Plattformen

Rund um die Web-App pflegt **Ruby Morgan Voigt** ([rmv.fyi](https://rmv.fyi/)) mehrere Begleitprojekte für unterschiedliche Arbeitsumgebungen:

- **[delphitools-cli](https://github.com/1612elphi/delphitools-cli):** Kommandozeilen-Version für die Offline-Nutzung im Terminal.
- **[delphitools-core](https://github.com/1612elphi/delphitools-core):** Gemeinsame Kernlogik für die Werkzeuge.
- **[delphitools-android](https://github.com/1612elphi/delphitools-android):** Android-Beta für unterwegs.
- **[delphi-tools-raycast-extension](https://github.com/1612elphi/delphi-tools-raycast-extension):** Raycast-Erweiterung für den Schnellzugriff auf dem Desktop.
- **[homebrew-delphitools](https://github.com/1612elphi/homebrew-delphitools):** Homebrew-Tap zur einfachen Installation.

In der Live-Oberfläche wird zudem auf eine **iOS-Version** verwiesen.

## Praktische Anwendungsfälle für Vereine, Civic Tech & Presse

Im Alltag ehrenamtlicher Gruppen, Initiativen und Redaktionen lassen sich wiederkehrende Aufgaben ohne Cloud-Zwang erledigen:

- **Datenschutz vor dem Veröffentlichen:** `Metadata Stripper` entfernt Metadaten (z. B. Kamera- und Standortinformationen) aus Bildern, bevor sie in Berichte oder Pressemitteilungen wandern.
- **Dokumente & Drucksachen:** `PDF Compressor` verkleinert Protokolle und Präsentationen für den Versand, `PDF Preflight` prüft Druckdaten vor der Abgabe.
- **Barrierefreie Gestaltung:** `Contrast Checker` und `Colour Blindness Simulator` helfen dabei, Farbkontraste und Lesbarkeit von Grafiken, Webseiten oder Folien einzuschätzen.
- **Schlanke Web-Grafiken:** `SVG Optimiser` bereinigt und verkleinert Logos sowie Vektorgrafiken für Websites und Beitragsbilder.
- **Audio, Video & Vorträge:** `Audio Extractor` trennt Tonspuren aus Mitschnitten, `Auto Subtitle` unterstützt beim Erstellen von Untertiteln für Kurzvideos oder Aufzeichnungen.
- **Veranstaltungen & Print vor Ort:** `Zine Imposer` ordnet Seiten für kleine Falt-Zines und Infoblätter druckfertig an; `QR Generator` erstellt QR-Codes für Aushänge und Anmeldelinks direkt lokal.
- **Daten & Textfassungen:** `JSON Formatter` macht API-Antworten und offene Datensätze lesbar, `Text Diff` zeigt Unterschiede zwischen Fassungen von Satzungen, Anträgen oder Protokollen.

## Funktionskatalog (11 Kategorien, 92 Werkzeuge)

Die Übersicht umfasst **92 einzelne Tools** in elf Kategorien. Kategorien- und Werkzeugnamen bleiben im englischen Original, damit sie sich direkt mit der Oberfläche von Delphi Tools decken.

### Audio & Video (16)

Audio Atlas, Audio Extractor, Audio Normaliser, Audio Trimmer, Auto Subtitle, Frame Extractor, Screen Recorder, Subtitle Converter, Subtitle Studio, Timecode Calculator, Video Atlas, Video Muter, Video to GIF, Video Trimmer, Voice Recorder, Waveform Generator.

### Calculators (7)

Algebra Calculator, Base Converter, Encoding Tools, Graph Calculator, Scientific Calculator, Time Calculator, Unit Converter.

### Colour (11)

Colour Atlas, Colour Blindness Simulator, Colour Converter, Contrast Checker, Gradient Generator, Harmony Generator, Palette Collection, Palette Extractor, Palette Generator, Pixel Picker, Tailwind Shade Generator.

### Dev Tools (9)

Cron Builder, HTTP Status, JSON Formatter, JWT Decoder, Meta Tag Generator, Regex Tester, Request Builder, Tailwind Cheat Sheet, UUID Generator.

### Images & Assets (16)

Artwork Enhancer, Background Remover, Base64 Image Encoder, Favicon Generator, Image Clipper, Image Compressor, Image Converter, Image De-skewer, Image Splitter, Image Stitcher, Image Tracer, Metadata Stripper, Paste Image, Placeholder Generator, Substrata, SVG Optimiser.

### Other Tools (5)

Barcode Generator, Cipher Decoder, Password Generator, QR Generator, Text Scratchpad.

### PDF (6)

Images to PDF, PDF Compressor, PDF Organiser, PDF Page Numbers, PDF Preflight, PDF Rotate & Crop.

### Print & Production (2)

Print Imposer, Zine Imposer.

### Social Media (4)

Matte Generator, Seamless Scroll Generator, Social Media Cropper, Watermarker.

### Originalkategorie „Turbo-nerd Shit“ (5)

Braille Converter, IPA Transcription, Morse Code, NATO Phonetic, Shavian Transliterator.

### Typography & Text (11)

Document Converter, Font File Explorer, Glyph Browser, Large Type, Line Height Calculator, Paper Sizes, PX to REM, Text Diff, Text Editor, Typography Calculator, Word Counter.
