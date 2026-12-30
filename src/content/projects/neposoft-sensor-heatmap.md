---
title: Neposoft Sensor Heatmap
date: '2026-03-14'
teaser: >-
  Interaktive Karte und Stationsübersicht für offene Umweltsensoren aus dem
  SensorCity-Netz der Stadt Karlsruhe.
image: /assets/images/projects/neposoft-sensor-heatmap/image.webp
imageAlt: >-
  Screenshot der Neposoft Sensor Heatmap mit Karlsruher Temperaturmessstellen
  auf OpenStreetMap (© Wolfgang Radke / OK Lab Karlsruhe, Karte © OpenStreetMap)
scope: internal
status: active
category: Umwelt & Klima
tags:
  - Sensoren
  - SensorCity
  - Open Data
  - Karte
  - Temperatur
projectUrl: https://neposoft2.de/oklab/sensor/heatmap
personIds:
  - wolfgang-radke
organizationIds: []
datasetIds:
  - ka-umweltdaten
relatedProjectIds:
  - sensorcity
  - sensorcity-dashboard
  - ka-open-sense
  - neposoft-ratssuche
externalLinks:
  - name: OK Lab Datenportal (neposoft2.de)
    url: https://neposoft2.de/oklab/start
press: []
featured: false
---

## Überblick

Die **Neposoft Sensor Heatmap** zeigt offene Messwerte aus dem Karlsruher SensorCity-Netz auf einer schlanken Leaflet-Karte mit OpenStreetMap-Hintergrund. Entwickelt und betrieben wird sie von OK-Lab-Mitglied Wolfgang Radke unter [`neposoft2.de/oklab/sensor/heatmap`](https://neposoft2.de/oklab/sensor/heatmap) (Integration SensorCity laut Portalübersicht seit März 2026).

## Funktionen & Ansichten

- **Temperatur-Heatmap:** Farbige Marker für knapp 100 laufend aktualisierte Temperaturmessstellen im Raum Karlsruhe (grün für niedrige bis rot für höhere Werte) samt Zeitstempel des letzten Datenstands.
- **Stationsliste:** Sortierbare Tabelle mit über 200 Messstellen – darunter Boden-, Temperatur-, Wind- und Wasserpegelsensoren sowie Regenschreiber (u. a. _Stadt Karlsruhe_, _Ettlingen / Alb (HVZ/RP Karlsruhe)_ und _Barani MeteoRain IoT_). Ein Klick auf eine Stations-ID öffnet eine eigene Einzelansicht mit Messwertverlauf.
- **Zustandsspiegel:** Kompakte Statusübersicht mit Stations-ID, letztem Messwert, Farbkodierung und Ort.
- **Einstellungen:** Über das Werkzeugsymbol lassen sich Farbskala (`Nullpunkt`, `Anfang`, `Ende`) und Aktualisierungsintervall (einmalig, alle 30 Minuten oder stündlich) anpassen.

## Einordnung & verwandte Projekte

Die Anwendung ergänzt das offizielle [SensorCity Dashboard](/projekte/sensorcity-dashboard) der Stadt Karlsruhe sowie den [SensorCity Explorer](/projekte/sensorcity) um eine kompakte Live-Karten- und Tabellenansicht. Auf derselben Plattform von Wolfgang Radke läuft auch die [Neposoft Ratssuche](/projekte/neposoft-ratssuche) für Ratsdaten; weitere mobile Sensorzugriffe aus dem Lab dokumentiert [Open Sense](/projekte/ka-open-sense).
