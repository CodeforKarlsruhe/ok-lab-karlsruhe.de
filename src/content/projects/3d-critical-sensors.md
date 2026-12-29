---
title: Katzenwedelwiesen (3D Critical Sensors)
date: '2026-11-10'
teaser: >-
  Interaktive 3D-Umweltbeobachtung der Streuobstwiese Katzenwedelwiesen in
  Karlsruhe mit Sensorzeitreihen, Fotoreihe und Jahreszeitensimulation.
image: /assets/images/projects/3d-critical-sensors/image.webp
imageAlt: >-
  3D-Ansicht und Messwert-Diagramme von Katzenwedelwiesen (3D Critical Sensors)
  mit Jahreszeitenschieber und Sensorzeitreihen (© Dr. Andreas Kugel / OK Lab
  Karlsruhe)
scope: internal
status: active
category: Umwelt & Klima
tags:
  - 3D
  - Sensoren
  - Umwelt
  - Umweltdaten
  - Visualisierung
  - Karlsruhe
projectUrl: https://3d.critical-sensors.de/
repoUrl: https://github.com/digital-codes/critical-sensors-3d
personIds:
  - andreas-kugel
organizationIds:
  - ok-lab-karlsruhe
  - zkm
datasetIds:
  - ka-umweltdaten
  - ka-baumkataster-data
relatedProjectIds:
  - sensorcity
  - sensor-community
  - umweltsensor-das-fest-2024
externalLinks:
  - name: Vorgängerprojekt critical-sensors.de
    url: https://critical-sensors.de/
press: []
featured: false
---

## Umweltbeobachtung der Katzenwedelwiesen in 3D

**3D Critical Sensors** (`3d.critical-sensors.de`) verbindet Umweltmessdaten aus Karlsruhe mit einer interaktiven 3D-Ansicht der Streuobstwiese Katzenwedelwiesen. Das Projekt entstand durch Dr. Andreas Kugel in Zusammenarbeit mit dem ZKM | Zentrum für Kunst und Medien Karlsruhe und knüpft an das Vorgängerprojekt [critical-sensors.de](https://critical-sensors.de/) an.

### Was die Anwendung zeigt

Über einen Tagesschieberegler im Kopf der Seite lässt sich der Jahresverlauf von Tag 1 bis 365 erkunden, ergänzt um einen 7-Tage-Schalter sowie mehrere Kameraperspektiven (`Tafel`, `Süd`, `Nord`, `Katze`, `Flug`, `Blitz`). Die prozedurale 3D-Szene stellt 28 Bäume in acht saisonalen Varianten sowie zuschaltbare Gras- und Windanimationen dar.

Darunter fasst die Oberfläche aktuelle und historische Messreihen in kompakten Diagrammen zusammen:

- **CO₂:** Atmosphärenstation AS_KIT (ICOS ERIC, KIT)
- **Lufttemperatur, Luftfeuchte & Wind:** DWD-Klimastation Rheinstetten (`FF_10`)
- **Solarstrahlung:** SensorCity-Station 116 (Breite Straße)
- **Bodenfeuchte & Bodentemperatur:** SensorCity-Station 002 (Hohenzollernstraße)
- **Licht & Lichtfarbe:** auf der Seite transparent als geplanter Platzhalter markiert

Ergänzt werden die Messkurven durch eine Fotoreihe der Wiese mit Aufnahmen von September 2020 bis Juni 2021 sowie eine Übersichtskarte auf Basis von `basemap.de`.

### Technik & Datenquellen

Die Web-App nutzt **Vue 3**, **Vite**, **three.js** (inklusive `ez-tree` für prozedurale Bäume), **Leaflet** und **ImgSmear** über eine lesende PHP/MySQL-Schnittstelle. Die zugrunde liegenden Datenquellen sind im Info-Dialog dokumentiert und stehen jeweils unter offenen Lizenzen bereit, darunter DWD (`© Deutscher Wetterdienst`), ICOS ERIC (`CC BY 4.0`), SensorCity / Baumkataster / LoD2 der Stadt Karlsruhe (`CC BY 4.0`), LGL Baden-Württemberg (`dl-de/by-2-0`), OpenStreetMap (`ODbL`) und GeoBasis-DE/BKG (`CC BY 4.0`). Die Seite setzt keine Tracking-Cookies.
