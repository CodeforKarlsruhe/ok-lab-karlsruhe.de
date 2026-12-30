---
title: Klimadashboard Karlsruhe (Prototyp)
date: '2024-06-15'
teaser: >-
  Offener Dashboard-Prototyp zum Karlsruher Klimaschutzkonzept 2030 mit
  Maßnahmen-Fortschritt, Wetterdaten und wiederverwendbarer Vue-3-Codebasis.
image: /assets/images/projects/klimadashboard-karlsruhe/image.webp
imageAlt: >-
  Startseite des Prototyps Klimadashboard Karlsruhe auf dashboard.daten.city
  (© OK Lab Karlsruhe / Stadt Karlsruhe)
scope: internal
status: active
category: Umwelt & Klima
tags:
  - Klima
  - Klimaschutz
  - Dashboard
  - Open Data
  - Vue
projectUrl: https://dashboard.daten.city/
repoUrl: https://github.com/digital-codes/klimaDashboard
personIds:
  - andreas-kugel
organizationIds:
  - ok-lab-karlsruhe
  - stadt-karlsruhe-umwelt
  - stadt-karlsruhe-it
datasetIds:
  - ka-klimadashboard-data
relatedProjectIds:
  - klimakonzept
  - klimadashboard
  - klimawatch
  - stadtplan-heisse-tage
externalLinks: []
press: []
featured: false
---

## Überblick

Das **Klimadashboard Karlsruhe** ist ein offener Dashboard-Prototyp zum Karlsruher _Klimaschutzkonzept 2030_, das der Gemeinderat im April 2020 beschlossen hat. Entwickelt wird die Anwendung ehrenamtlich im OK Lab Karlsruhe (Dr. Andreas Kugel / `digital-codes`) in Abstimmung mit dem Umweltamt und dem IT-Amt der Stadt Karlsruhe, unterstützt durch die städtische Kampagne _KA° – Wir machen Klima_. Ziel ist es, den Umsetzungsstand und die Zielerreichung zentraler Klimaschutz-Indikatoren nachvollziehbar darzustellen – auf einer konfigurierbaren Open-Source-Codebasis, die sich auch auf andere Kommunen übertragen lässt.

## Inhalte & Ansichten

- **Städtischer Klimaschutz (`/dash2_1`):** Filterung nach den fünf Handlungsfeldern _Wärme und Strom_, _Bauen und Sanieren_, _Wirtschaft_, _Mobilität_ und _Übergreifendes_. Interaktive ECharts-Diagramme (mit Daten- und Bild-Download unter `CC-BY-4.0`) zeigen unter anderem `A1.1` _Energieleitplan_, `A1.3` _Stadtwerke NaturStrom/NaturGas_ (Ziele 2030: 60.000 bzw. 20.000 Kund:innen), `A2.1` _Fernwärmeausbau_ (Ziel: 50.000 Anschlüsse), `A4.1` _Photovoltaik-Beratungsoffensive_, `D1.5` _Carsharing_ und `E2.2` _kommunale Förderprogramme_.
- **Wetter und Klima (`/dash1`):** Aktuelle Messwerte Karlsruher Wetterstationen (_Albtalbahnhof_, _Kaiserplatz_ und _Sonnenbad_ via CityClim sowie _Heinrich-Hübsch-Schule_ / LUBW) samt zwei interaktiven Stationskarten (ArcGIS/Geoportal Karlsruhe und Leaflet mit GeoBasis-DE/BKG).
- **Weitere Bereiche im Aufbau:** Die Unterseiten für _Private Maßnahmen_, _THG-Bilanzierung_ und _Klimaanpassung_ enthalten derzeit erste Beispiel-Visualisierungen und Platzhalter.

## Technik & Datenbasis

Technisch basiert der Prototyp auf **Vue 3**, **Vite**, **Vuestic UI**, **Apache ECharts**, **Leaflet**, **PapaParse** und **data-forge-js** und unterstützt Hell-/Dunkelmodus sowie Mehrsprachigkeit. Jede Kachel liegt als eigener Ordner mit `card.json`, `lang.json` und Markdown-Text vor; CSV-, JSON- und GeoJSON-Daten werden direkt im Browser geladen (ergänzt durch einfache PHP-Proxy-Skripte gegen CORS-Sperren).

Die aufbereiteten Karlsruher Eingangsdaten sind im verknüpften Datensatz [Klimaschutzkonzept & Daten für Klima-Dashboard](/daten/ka-klimadashboard-data) gebündelt. Inhaltlich schließt das Dashboard an das [Klimakonzept Karlsruhe](/projekte/klimakonzept) an und ergänzt [Klimawatch](/projekte/klimawatch) sowie [CO₂ runter](/projekte/klimadashboard).

## Hinweis zum Prototypenstatus

Die Anwendung befindet sich ausdrücklich im Prototypenstadium. Einzelne Unterseiten (darunter _Klimaanpassung_, _Impressum_ und _Datenschutz_) enthalten derzeit noch Platzhaltertexte; zudem läuft der Live-Abruf der LUBW-CSV-Daten aus dem Browser aktuell in einen CORS-Fehler.

## Ansicht: Städtischer Klimaschutz

![Fortschrittsansicht für Maßnahme A1.3 im Klimadashboard Karlsruhe](/assets/images/projects/klimadashboard-karlsruhe/massnahmen.webp)
_Ausschnitt aus dem Bereich „Städtischer Klimaschutz“ mit Meilenstein-Zeitachse und Fortschrittskurve zu Maßnahme A1.3 (Stadtwerke NaturStrom/NaturGas)._
