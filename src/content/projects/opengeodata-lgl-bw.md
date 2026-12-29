---
title: Open GeoData Portal (LGL BW)
date: '2026-05-21'
teaser: >-
  Amtliche Geobasisdaten für Baden-Württemberg als Open Data: Luftbilder, ALKIS,
  3D-Gebäude und OGC API Features (Beta).
image: /assets/images/projects/opengeodata-lgl-bw/image.webp
imageAlt: >-
  Startansicht des Open GeoData Portals des LGL Baden-Württemberg mit
  Produktauswahl (u. a. OGC API Features, ALKIS, DOP 20) und Landeskarte
  (© LGL, www.lgl-bw.de, dl-de/by-2-0)
scope: external
status: active
category: Open Data
tags:
  - Geodaten
  - Open Data
  - OGC API
  - ALKIS
  - GIS
  - Baden-Württemberg
projectUrl: https://opengeodata.lgl-bw.de/
personIds: []
organizationIds:
  - lgl-bw
datasetIds: []
relatedProjectIds:
  - karlsruhe-3d
  - open-unseal
  - opendata-karlsruhe
  - osm-live-edit
externalLinks:
  - name: OGC API Features im Portal (Beta)
    url: https://opengeodata.lgl-bw.de/#/(sidenav:product/oaf)
  - name: OGC API Features Endpunkt (ldproxy, Beta)
    url: https://ogcapi.lgl-bw.de/beta/ldproxy/
  - name: OGC API Features Endpunkt (pygeoapi, Beta)
    url: https://ogcapi.lgl-bw.de/beta/pygeoapi/
  - name: LGL Open-Data-Übersicht
    url: https://www.lgl-bw.de/Produkte/Open-Data/
  - name: Geoportal Baden-Württemberg
    url: https://www.geoportal-bw.de/
press:
  - title: Einstieg in die neue Generation von Geodatendiensten
    outlet: LGL Baden-Württemberg
    date: 21.05.2026
    teaser: >-
      Das LGL startet die Beta-Testphase für OGC API Features mit direkten
      Vektordaten aus ALKIS und Basis-DLM.
    url: >-
      https://www.lgl-bw.de/artikel-detailseite/Einstieg-in-die-neue-Generation-von-Geodatendiensten/
featured: false
---

Das Open GeoData Portal des Landesamts für Geoinformation und Landentwicklung Baden-Württemberg (LGL) bündelt amtliche Geobasisdaten für das ganze Bundesland, darunter auch Karlsruhe und die Region. Neben vorprozessierten ZIP-Downloads im Portal bietet das LGL klassische Geodatendienste (WMS, WMTS, WFS, WCS), eine Kartenansicht im Geoportal-BW sowie seit Mai 2026 eine Beta-Schnittstelle nach dem Standard OGC API Features.

### Datenangebot im Portal

Die Produktauswahl umfasst 36 aktuelle und 6 historische Datensätze:

- Liegenschaftskataster: ALKIS ohne Eigentümerangaben, Hauskoordinaten, Hausumringe und Verwaltungsgrenzen
- Luftbilder: Digitale Orthophotos (`DOP 20`)
- 3D- und Höhendaten: Geländemodelle (`DGM1`, `DGM025`), Oberflächenmodelle (`DOM1`, `nDOM1`) und 3D-Gebäudemodelle (`LoD1`, `LoD2`)
- Landschaftsmodelle: `Basis-DLM`, Landnutzung (`LN`) und Landbedeckung (`LB`)
- Kartenwerke und Kataloge: Digitale Topographische Karten (`DTK10` bis `DTK100`), thematische Karten sowie Schlüsselkataloge (u. a. Gemeinde-, Gemarkungs-, Flur- und Straßenverzeichnisse)
- Historische Karten und Modelle: `DGK5` (Baden), `FK25` (Württemberg), historische `TK25`/`TK50`/`TK100` sowie `DOM5`

### Neu: OGC API Features (Beta)

Mit [OGC API Features](<https://opengeodata.lgl-bw.de/#/(sidenav:product/oaf)>) ergänzt das LGL den klassischen WFS durch eine REST-basierte Web-Schnittstelle, die standardmäßig GeoJSON und HTML ausliefert und gezielte Abfragen auf Attributtabellen erlaubt. Während der Testphase stehen aktuelle Vektordaten aus **ALKIS** und dem **Basis-DLM** bereit. Das LGL betreibt die Beta parallel auf zwei offenen Server-Implementierungen (`ldproxy` und `pygeoapi`) und bittet über eine verlinkte EU-Survey-Umfrage um Rückmeldungen aus der Praxis.

### Lizenz und Quellenangabe

Sofern beim jeweiligen Produkt nichts anderes vermerkt ist, sind kommerzielle und nicht-kommerzielle Nutzungen unter der _Datenlizenz Deutschland – Namensnennung – Version 2.0_ (`dl-de/by-2-0`) erlaubt. Die empfohlene Quellenangabe lautet:

`Datenquelle: LGL, www.lgl-bw.de, dl-de/by-2-0`
