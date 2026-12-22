---
title: Bike Accident Map Karlsruhe
date: '2023-04-01'
teaser: >-
  Spezialisierte Mapping-Anwendung zur punktgenauen Visualisierung und
  Auswertung von Fahrradunfällen in Karlsruhe auf Basis des Unfallatlas.
image: /assets/images/projects/bike-accident-map/image.webp
imageAlt: Bike Accident Map Karlsruhe Live Demo
scope: external
status: active
category: Urban Data
tags:
  - Radverkehr
  - Unfallatlas
  - Verkehrssicherheit
  - Karte
  - Karlsruhe
  - Open Data
projectUrl: https://maxliesegang.github.io/ppka-bike-accident-map/
repoUrl: https://github.com/maxliesegang/ppka-bike-accident-map
personIds:
  - max-liesegang
organizationIds: []
datasetIds:
  - ka-fahrradunfaelle
relatedProjectIds:
  - rad-qualitaetsindex
  - bike-parking
  - openbikesensor
externalLinks:
  - name: FragDenStaat-Anfrage (Rohdaten seit 2017)
    url: https://fragdenstaat.de/anfrage/rohdaten-zu-verkehrsunfaellen-seit-2017/
---

Die Bike Accident Map Karlsruhe stellt Fuß- und Fahrradunfälle im Stadt- und Landkreis Karlsruhe punktgenau auf einer interaktiven Karte (OpenFreeMap/OpenMapTiles, OpenStreetMap-Daten) dar. Im Filter lassen sich drei Datenquellen umschalten: die [FragDenStaat-Anfrage an das Polizeipräsidium Karlsruhe](https://fragdenstaat.de/anfrage/rohdaten-zu-verkehrsunfaellen-seit-2017/), der Unfallatlas für Karlsruhe sowie der Unfallatlas für Baden-Württemberg.

Einzelne Jahre zwischen 2018 und 2025 sind einzeln an- und abwählbar. Die Farbe der Punkte unterscheidet sechs Unfallarten (etwa Fahrrad-Fahrzeug, Fußgänger-Fahrzeug, Fahrrad-Fußgänger, Alleinunfall oder nur Fahrräder), die Punktgröße zeigt drei Schweregrade (Schwerverletzungen, Verletzungen, keine Verletzungen).

Eine separate Schwerpunkte-Liste fasst nah beieinander liegende Unfälle zu einer Rangliste mutmaßlicher Gefahrenstellen zusammen und springt per Klick dorthin. Die Anwendung weist darauf hin, dass diese Gruppierung nicht nach Verkehrsaufkommen normiert ist; Demo und Quellcode stehen öffentlich auf GitHub bereit.
