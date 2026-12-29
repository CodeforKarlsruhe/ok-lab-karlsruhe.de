---
title: HeiGIT Climate Action Navigator
date: '2025-11-20'
teaser: >-
  Offene Klima- und Emissionsanalysen des HeiGIT mit neun On-Demand-Werkzeugen,
  darunter eine direkte Wärmeemissions-Auswertung für Karlsruhe.
image: /assets/images/projects/heigit-climate-action-dashboard/image.webp
imageAlt: >-
  Karlsruher Ansicht des HeiGIT Climate Action Navigator für Wärmeemissionen
  (© HeiGIT gGmbH / OpenStreetMap)
scope: external
status: active
category: Umwelt & Klima
tags:
  - Klima
  - Klimaschutz
  - CO2
  - Open Data
  - OpenStreetMap
  - Karte
projectUrl: https://climate-action.heigit.org/
personIds: []
organizationIds:
  - heigit
datasetIds: []
relatedProjectIds:
  - klimadashboard
  - klimawatch
  - stadtplan-heisse-tage
externalLinks:
  - name: Karlsruhe-Demo Wärmeemissionen
    url: >-
      https://climate-action.heigit.org/dashboard/plugin/heating_emissions?share-id=25cd5c4c-6260-4d41-8590-0fd764a39180
  - name: Quellcode (GitLab HeiGIT)
    url: https://gitlab.heigit.org/climate-action
press: []
featured: false
---

## On-Demand-Klimaanalysen für Kommunen und Initiativen

Der **[Climate Action Navigator](https://climate-action.heigit.org/)** (Version 4.0.0) der HeiGIT gGmbH (Heidelberg Institute for Geoinformation Technology) richtet sich an Kommunen, NGOs und Bürgerinitiativen. Über eine gemeinsame Webkarte auf Basis von OpenStreetMap und offenen Verwaltungsdaten lassen sich neun Analysewerkzeuge direkt im Browser ausführen.

### Enthaltene Werkzeuge

- **Wärmeemissionen (`Heating Emissions`):** schätzt Treibhausgase aus der Wohngebäudeheizung auf Basis von Zensus-2022-Daten (u. a. Baujahr, Energieträger, Emissionsfaktor, Wohnfläche pro Person, absolute und Pro-Kopf-Emissionen als Karte und Histogramm). Eine vorbereitete Ansicht für [Karlsruhe ist direkt aufrufbar](https://climate-action.heigit.org/dashboard/plugin/heating_emissions?share-id=25cd5c4c-6260-4d41-8590-0fd764a39180).
- **Mobilität & Stadtraum:** `hiBike`, `hiWalk`, `hiShade` und `Traffic Emissions` analysieren Rad- und Fußwege, Beschattung sowie Verkehrsemissionen.
- **Fläche, Solar & Budget:** `CO₂ Budget`, `Land Consumption`, `LULC Change` und `Rooftop Solar`.

### Technik & Quellcode

Die Oberfläche läuft mit **Angular**, **MapLibre GL** und GeoJSON-Ausgabeebenen auf OpenStreetMap-Basis. Der Quellcode der Teilprojekte wird unter [gitlab.heigit.org/climate-action](https://gitlab.heigit.org/climate-action) veröffentlicht.
