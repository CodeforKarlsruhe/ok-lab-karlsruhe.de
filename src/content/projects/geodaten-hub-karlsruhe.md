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
  - heigit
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

- Cloud-optimierte Formate ([COG](https://cogeo.org/), [GeoParquet](https://geoparquet.org/), [FlatGeobuf](https://flatgeobuf.org/), [PMTiles](https://docs.protomaps.com/pmtiles/)) & [STAC](https://stacspec.org/)
- Große Raster-, Vektor- und Kacheldaten direkt im Browser oder per HTTP-Range-Request ausliefern; Metadaten über STAC-Kataloge auffindbar machen
- Sparen einen eigenen Karten- oder Geodatenserver bei statisch gehosteten Projekten

---

- INSPIRE-Gitterdaten (100 m / 1 km) & `XPlanung`
- Flächendeckende Statistikraster (z. B. Bevölkerung, Gebäude, Mieten und Heizung im Zensus 2022) sowie standardisierte Bebauungs- und Regionalpläne
- Meist unter `dl-de/by-2-0` frei verfügbar; große 100-m-Raster direkt im GIS verarbeiten statt in Tabellenkalkulationen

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

Alle im Verzeichnis gepflegten Geodaten-Portale und Datensätze (Karlsruhe, Baden-Württemberg, Bund & OpenStreetMap — darunter Geoportal Karlsruhe, LGL BW, LUBW, BKG, OpenDEM, IÖR-FDZ und Zensus 2022) findest du gebündelt unter [Geodaten-Portale & Datensätze in der Suche](/suche?type=dataset&tag=Geodaten).

Weitere regionale und europäische Quellen, die noch nicht als eigener Portaleintrag vorliegen:

- **[Geofabrik Download-Server (Reg.-Bez. Karlsruhe)](https://download.geofabrik.de/europe/germany/baden-wuerttemberg/karlsruhe-regbez.html):** Tagesaktuelle OSM-Extrakte (`.osm.pbf`, Shapefiles) für den Regierungsbezirk Karlsruhe und Baden-Württemberg.
- **[Geoportal Baden-Württemberg](https://www.geoportal-bw.de/):** Zentrales Landesportal und Metadatenkatalog der GDI-BW.
- **[LGRBgeoportal](https://geoportal.lgrb-bw.de/):** Geologie (`GK50`), Bodenkarten (`BK50`), Hydrogeologie, Geothermie und Geotope (`WMS`/`WFS`, `dl-de/by-2-0`).
- **[Geoportal Raumordnung BW](https://www.geoportal-raumordnung-bw.de/):** Regionalpläne und `XPlanung`-Dienste (`WMS`/`WFS`), u. a. für den Regionalverband Mittlerer Oberrhein.
- **[CODE-DE](https://code-de.org/) & [Copernicus Data Space](https://dataspace.copernicus.eu/):** Kostenfreie Sentinel-Satellitendaten (optisch & Radar) sowie Landbedeckungsprodukte.

## Freie GIS- & Webkarten-Werkzeuge

- **Desktop & Feldarbeit:** [QGIS](https://qgis.org/) für Analyse, Stilgestaltung und Kartografie; [QField](https://qfield.org/) für mobile Erhebungen unterwegs.
- **Verarbeitung & Datenbank:** [GDAL](https://gdal.org/) für Konvertierung, Zuschnitt und Umprojektion; [PostGIS](https://postgis.net/) und [DuckDB Spatial](https://duckdb.org/docs/stable/core_extensions/spatial/overview) für räumliche SQL-Analysen.
- **Routing & OSM-Analyse:** [openrouteservice](https://openrouteservice.org/) für Routing und Isochronen (inkl. QGIS-Plugin, `AGPL-3.0`) sowie [ohsome](https://ohsome.org/) für zeitliche OpenStreetMap-Auswertungen.
- **Schnelle Webkarten ohne GIS-Server:** [uMap](https://umap.openstreetmap.de/) für interaktive Themenkarten, [Overpass Turbo](https://overpass-turbo.eu/) für gezielte OSM-Abfragen.
- **Eigene Frontends & Kacheln:** [MapLibre](https://maplibre.org/) kombiniert mit freien Vektorkacheln von [VersaTiles](https://versatiles.org/) oder selbst gehosteten [PMTiles](https://docs.protomaps.com/pmtiles/).
- **Einstieg, Community & Standards:** [QGIS-Übungshandbuch (DE)](https://docs.qgis.org/latest/de/docs/training_manual/), [FOSSGIS e.V.](https://www.fossgis.de/), [GDI-DE](https://www.gdi-de.org/) und das [OpenStreetMap Karlsruhe Wiki](https://wiki.openstreetmap.org/wiki/Karlsruhe).

## Offene Ideen & Mitmachen

Für kommende Hackdays bieten sich unter anderem Verschneidungen aus `DGM1`/3D-Gebäuden mit Hitze- und Baumdaten, Auswertungen aus Sentinel-Satellitendaten (`CODE-DE` / `Copernicus`) mit Zensus-2022-100-m-Gitterdaten, schlanke `GeoParquet`- und `PMTiles`-Pipelines für städtische Datensätze sowie gemeinsame OSM-Mapping-Aktionen an (etwa zu Radwegen, Trinkbrunnen oder Barrierefreiheit). Eigene Kartenprojekte oder Ideen kannst du jederzeit an [info@ok-lab-karlsruhe.de](mailto:info@ok-lab-karlsruhe.de) schicken oder bei unseren nächsten [OK Lab Treffen](/events) vorstellen.
