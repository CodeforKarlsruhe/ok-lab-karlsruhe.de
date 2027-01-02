---
title: Übersicht Geodaten & GIS in Karlsruhe
date: '2027-01-02'
teaser: >-
  Übersicht über offene Geodaten-Portale, Schnittstellen- und Dateistandards,
  freie GIS-Werkzeuge und Kartenprojekte rund um Karlsruhe und
  Baden-Württemberg.
image: /assets/images/projects/geodaten-hub-karlsruhe/image.webp
imageAlt: >-
  Screenshot der interaktiven Stadtplan-App im Geoportal Karlsruhe mit
  Fächerstadt, Themenkarten und 3D-Stadtmodell (© Stadt Karlsruhe /
  Liegenschaftsamt; Grundkarte LVermGeo RP, Esri, TomTom, Garmin,
  GeoTechnologies, Inc, METI/NASA, USGS)
scope: idea
status: idea
category: 'Daten & Tools'
tags:
  - Geodaten
  - GIS
  - QGIS
  - OGC API
  - OpenStreetMap
  - Hub
personIds: []
organizationIds:
  - stadt-karlsruhe-liegenschaftsamt
  - lgl-bw
  - open-street-maps-karlsruhe-meetup
datasetIds:
  - ka-3d-model
  - heigit-einzelbaeume-bw
  - ka-baumkataster-data
  - ka-fahrradunfaelle
relatedProjectIds:
  - odbw-geobasisdaten
  - odis-geoexplorer
  - karlsruhe-3d
  - 3d-critical-sensors
  - qgis-deepness
  - osm-druckkarten
  - osm-live-edit
  - osmand-heatmap
  - panoramax
  - rad-qualitaetsindex
  - stadtplan-heisse-tage
  - baumkataster
  - mobi-mapr
externalLinks: []
press: []
featured: false
---

## Ausgangslage

Offene Geodaten für Karlsruhe und Umgebung verteilen sich auf kommunale Angebote, Landesdienste (LGL-BW, LUBW), Bundesportale (BKG, DWD) und OpenStreetMap. Schnittstellen, Koordinatensysteme und Lizenzen unterscheiden sich dabei spürbar. Dieser Hub sammelt geprüfte Portale, zentrale Formate, freie GIS-Werkzeuge und bestehende Projekte als Einstieg für eigene Karten, Auswertungen und Hackdays.

## Standards, Formate & Lizenzkompatibilität

{% table %}

- Standard / Thema
- Einsatz
- Hinweis zu Zugang & Lizenz

---

- `WMS` / `WFS` / `WCS` & [OGC API](https://ogcapi.ogc.org/)
- Einbinden von Kartenbildern, Vektor- und Rasterdaten in GIS-Programme und Webkarten
- `OGC API Features` löst ältere WFS-Dienste schrittweise ab (z. B. im Open GeoData Portal des LGL-BW)

---

- Amtliche Geobasisdaten (`ALKIS`, `DOP 20`, `DGM1`, `LoD1`/`LoD2`)
- Flurstücke, Luftbilder, Geländemodelle und 3D-Gebäude für Stadtplanung, Umwelt und Analysen
- In Baden-Württemberg als EU-High-Value-Datasets weitgehend unter `dl-de/by-2-0` frei verfügbar

---

- Cloud-optimierte Formate ([COG](https://cogeo.org/), [GeoParquet](https://geoparquet.org/), [PMTiles](https://docs.protomaps.com/pmtiles/))
- Große Raster-, Tabellen- und Vektorkacheldaten direkt im Browser oder per HTTP-Range-Request ausliefern
- Sparen einen eigenen Karten- oder Geodatenserver bei statisch gehosteten Projekten

---

- Koordinatenbezug (`EPSG:25832` vs. `EPSG:4326`)
- Landes- und Bundesdaten nutzen meist `ETRS89 / UTM32`, Webkarten fast immer `WGS84`
- Vor dem Überlagern sauber umprojizieren, sonst verschieben sich Layer oder Flächenberechnungen

---

- OpenStreetMap (`ODbL`) vs. `dl-de/by-2-0` / `CC0`
- Kombination von amtlichen Fachlayern mit freien Community-Straßen- und Infrastrukturdaten
- Bei gemischten Karten Quellen getrennt ausweisen; Share-Alike-Pflichten der `ODbL` beachten

{% /table %}

## Offene Geodaten-Portale

{% table %}

- Portal
- Ebene
- Schwerpunkt

---

- [Geoportal Karlsruhe](/daten/portale/geoportal-karlsruhe)
- Karlsruhe
- Stadtplan, Themenkarten, historische Luftbilder und städtische Geodienste

---

- [Urban Data Platform Karlsruhe](/daten/portale/urban-data-platform-karlsruhe)
- Karlsruhe
- Städtische Karten-Apps, Dashboards und räumliche Fachdaten

---

- [DATEN:RAUM:KARLSRUHE](/daten/portale/datenraum-karlsruhe)
- Karlsruhe
- Städtischer Datenraum und Metadatenkatalog im Aufbau

---

- [LGL BW: Open GeoData Portal](/daten/portale/lgl-bw-open-data-angebot-des-landesvermessungsamts)
- Baden-Württemberg
- Amtliche Geobasisdaten (`ALKIS`, `DOP 20`, `DGM1`, `LoD1`/`LoD2`, `OGC API`)

---

- [Umweltportal Baden-Württemberg (LUBW)](/daten/portale/landesamt-fuer-umwelt-lubw)
- Baden-Württemberg
- Umwelt-, Schutzgebiets- und Gewässerdaten mit Kartendiensten

---

- [BKG Geodatenzentrum](/daten/portale/bkg-geodatenzentrum)
- Deutschland
- Bundesweite Verwaltungsgebiete, `DGM`, topographische Karten und Geodienste

---

- [basemap.de](/daten/portale/basemap-de)
- Deutschland
- Einheitliche, offene Grundkarten der Vermessungsverwaltungen als Vektor- und Rasterkacheln

---

- [Geoportal.de](/daten/portale/geoportal-de)
- Deutschland
- Metadatensuche über kommunale, Landes- und Bundesgeodienste

---

- [DWD Geodatendienste](/daten/portale/dwd-geodatendienste)
- Deutschland
- Wetter-, Radar- und Klimadaten als `WMS`/`WFS`

---

- [OpenStreetMap Deutschland](/daten/portale/openstreetmap-deutschland)
- Deutschland / Global
- Freie Community-Geodaten zu Straßen, Gebäuden, Wegen und POIs

---

- [UrbanGreenEye](/daten/portale/urbangreeneye)
- Deutschland
- Stadtgrün-Indikatoren auf Basis von Fernerkundung

---

- [OpenDEM (OpenDTM-DE)](/daten/portale/opendem)
- Deutschland
- Bundesweit zusammengefügtes 1-m-Geländemodell (`GeoTIFF` und 10-m-Höhenlinien; gemischte Landeslizenzen)

---

- [IÖR-Forschungsdatenzentrum](/daten/portale/ioer-fdz)
- Deutschland
- Flächennutzungsindikatoren, 3D-Baummodelle und Raumdaten

{% /table %}

## Bestehende Projekte & Referenzen

{% table %}

- Projekt
- Schwerpunkt
- Einordnung

---

- [Open Data Geobasisdaten BW (odbw)](/projekte/odbw-geobasisdaten)
- Fertige QGIS-/QField-Vorlagen, Stile und XML-Dienstdefinitionen für LGL-BW und LUBW
- Externes Open-Source-Repo

---

- [ODIS GeoExplorer Berlin](/projekte/odis-geoexplorer)
- Semantische Suche über Berliner `CSW`-, `WMS`- und `WFS`-Geodatensätze
- Externes Vorbild

---

- [Karlsruhe Digitaler Zwilling](/projekte/karlsruhe-3d)
- Fotorealistische 3D-Erkundung des Karlsruher Stadtgebiets
- Externes Angebot

---

- [Katzenwedelwiesen (3D Critical Sensors)](/projekte/3d-critical-sensors)
- Interaktive 3D-Umweltbeobachtung mit Sensorzeitreihen
- OK-Lab-Karlsruhe-Projekt

---

- [QGIS Deepness](/projekte/qgis-deepness)
- QGIS-Plugin mit lokalen ONNX-Modellen für PV-, Gebäude- und Baumkronenerkennung
- Externes Werkzeug

---

- [Rad Qualitätsindex für Karlsruhe](/projekte/rad-qualitaetsindex)
- Bewertung der Radweg-Qualität in Karlsruhe auf Basis von OSM und QGIS
- OK-Lab-Karlsruhe-Projekt

---

- [Stadtplan für heiße Tage](/projekte/stadtplan-heisse-tage)
- Kühle Orte, Trinkbrunnen und Grünflächen im Karlsruher Geoportal
- Externes Angebot

---

- [Baumkataster](/projekte/baumkataster)
- Interaktive Darstellung städtischer Bäume nach Art und Stadtteil
- OK-Lab-Karlsruhe-Projekt (abgeschlossen)

---

- [OSM-Druckkarten](/projekte/osm-druckkarten)
- Druckfertige Stadt- und Posterkarten aus OpenStreetMap-Daten
- Externes Werkzeug

---

- [OSM Show Me The Way](/projekte/osm-live-edit)
- Live-Ansicht weltweiter OpenStreetMap-Bearbeitungen
- Externes Werkzeug

---

- [OsmAnd Heatmap](/projekte/osmand-heatmap)
- Öffentliche GPS-Track-Heatmap nach Aktivität und Zeitraum
- Externes Werkzeug

---

- [Panoramax](/projekte/panoramax)
- Freie, föderierte Alternative für Straßen- und 360°-Fotos
- Externes Projekt

---

- [mobi.mapr](/projekte/mobi-mapr)
- Alltagsmobilität und Erreichbarkeitsbewertung auf Hexagon-Rasterkarten
- Externes Angebot

{% /table %}

## Freie GIS- & Webkarten-Werkzeuge

- **Desktop & Feldarbeit:** [QGIS](https://qgis.org/) für Analyse, Stilgestaltung und Kartografie; [QField](https://qfield.org/) für mobile Erhebungen unterwegs.
- **Verarbeitung & Datenbank:** [GDAL](https://gdal.org/) für Konvertierung, Zuschnitt und Umprojektion; [PostGIS](https://postgis.net/) für räumliche SQL-Analysen.
- **Schnelle Webkarten ohne GIS-Server:** [uMap](https://umap.openstreetmap.de/) für interaktive Themenkarten, [Overpass Turbo](https://overpass-turbo.eu/) für gezielte OSM-Abfragen.
- **Eigene Frontends & Kacheln:** [MapLibre](https://maplibre.org/) kombiniert mit freien Vektorkacheln von [VersaTiles](https://versatiles.org/) oder selbst gehosteten [PMTiles](https://docs.protomaps.com/pmtiles/).
- **Lokale OSM-Community:** Konventionen, Hinweise und Treffen stehen im [OpenStreetMap Karlsruhe Wiki](https://wiki.openstreetmap.org/wiki/Karlsruhe).

## Offene Ideen & Mitmachen

Für kommende Hackdays bieten sich unter anderem Verschneidungen aus `DGM1`/3D-Gebäuden mit Hitze- und Baumdaten, schlanke `GeoParquet`- und `PMTiles`-Pipelines für städtische Datensätze sowie gemeinsame OSM-Mapping-Aktionen an (etwa zu Radwegen, Trinkbrunnen oder Barrierefreiheit). Eigene Kartenprojekte oder Ideen kannst du jederzeit an [info@ok-lab-karlsruhe.de](mailto:info@ok-lab-karlsruhe.de) schicken oder bei unseren nächsten [OK Lab Treffen](/events) vorstellen.
