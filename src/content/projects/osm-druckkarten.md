---
title: OSM-Druckkarten (MyOSMatic & Printmaps)
date: '2026-07-09'
teaser: >-
  Freie Webdienste zum Erzeugen druckfertiger OpenStreetMap-Stadt- und
  Poster-Karten als PNG, PDF oder SVG.
image: /assets/images/projects/osm-druckkarten/image.webp
imageAlt: >-
  Startseite von MyOSMatic zum Erstellen druckfertiger OpenStreetMap-Karten
  (© MyOSMatic / OpenStreetMap)
scope: external
status: active
category: Urban Data
tags:
  - OpenStreetMap
  - Karte
  - Open Source
  - Visualisierung
  - Geodaten
projectUrl: https://print.get-map.org/
personIds: []
organizationIds:
  - openstreetmap
datasetIds: []
relatedProjectIds:
  - osmand-heatmap
  - osm-live-edit
externalLinks:
  - name: Printmaps OSM (großformatige Karten & Overlays)
    url: https://printmaps-osm.de/en/index.html
press: []
featured: false
---

## Druckfähige Stadt- und Themenkarten für Stände und Workshops

Für Infostände, Workshops und gedruckte Stadtpläne nutzen viele OK-Lab-Gruppen zwei spezialisierte OpenStreetMap-Dienste:

### MyOSMatic (`print.get-map.org`)

**[MyOSMatic](https://print.get-map.org/)** ist ein kostenloser, werbefreier Fork von MapOSMatic (Software unter **AGPLv3**). Er erzeugt aus täglichen OSM-Daten druckfertige Karten als **PNG, PDF oder SVG** mit wählbaren Layouts (_Plain_, _Index_ mit Straßenverzeichnis und _Multi Page_). Unterstützt werden verschiedene Stile und Overlays (z. B. _OSM Generic_, _OSM Carto flex_, _WayMarked Routes_). Die Technik basiert auf PostgreSQL/PostGIS, `osm2pgsql`, Mapnik, Cairo und OCitySMap.

### Printmaps (`printmaps-osm.de`)

Ergänzend erlaubt **[Printmaps](https://printmaps-osm.de/en/index.html)** großformatige Druckkarten in Stilen wie `osm-carto`, `osm-carto-ele20` oder `schwarzplan+`. Nutzerinnen und Nutzer können Rahmen, Gitter, Legende, Maßstabsleiste sowie eigene Datenebenen (GPX, KML, Shapefile, GeoJSON, CSV) und Projektionen (u. a. `EPSG:3857`, `EPSG:32632`) per Browser, CLI oder Webservice kombinieren.

Die erzeugten Karten unterliegen jeweils der OpenStreetMap-Datenlizenz (`ODbL`).
