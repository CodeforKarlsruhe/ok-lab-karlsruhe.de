---
title: Open Data Geobasisdaten BW (odbw)
date: '2025-01-13'
teaser: >-
  QGIS- und QField-Ressourcen, Dienstdefinitionen und Skripte für den direkten
  Zugriff auf offene Geobasisdaten aus Baden-Württemberg (LGL-BW & LUBW).
image: /assets/images/projects/odbw-geobasisdaten/image.webp
imageAlt: >-
  Screenshot des Codeberg-Repositories LTZ-Digitalisierung/odbw mit QGIS-
  Projekten, Dienstdefinitionen und Dokumentation (© LTZ Augustenberg)
scope: external
status: active
category: 'Dateninfrastruktur & Werkzeuge'
tags:
  - Geodaten
  - QGIS
  - ALKIS
  - BW
  - OGC API
repoUrl: https://codeberg.org/LTZ-Digitalisierung/odbw
personIds:
  - martin-weis
organizationIds:
  - lgl-bw
  - lubw
datasetIds: []
relatedProjectIds:
  - opendata-seminar
  - opendata-karlsruhe
  - odportals
externalLinks:
  - name: Open-Data-Angebot des LGL-BW
    url: https://opengeodata.lgl-bw.de/
press: []
featured: false
---

## Offene Geobasisdaten direkt in QGIS und QField nutzen

Das Repository **[LTZ-Digitalisierung/odbw](https://codeberg.org/LTZ-Digitalisierung/odbw)** wird von der AG Digitalisierung des LTZ Augustenberg gepflegt (Committer: Martin Weis). Es bündelt fertige QGIS- und QField-Vorlagen, XML-Dienstdefinitionen, Stile und Hilfsskripte, um die als EU-High-Value-Datasets freigegebenen offenen Geodaten aus dem [LGL BW: Open GeoData Portal](/daten/portale/lgl-bw-open-data-angebot-des-landesvermessungsamts) ([opengeodata.lgl-bw.de](https://opengeodata.lgl-bw.de/)) und der LUBW ohne langwieriges Einzel-Einrichten zu verwenden.

### Enthaltenes Material

- **Fertige Projekte:** `lgl-opendata.qgz` für QGIS am Desktop sowie eine mobile Variante unter `qfield/lgl-opendata/`.
- **Dienstdefinitionen (`qgis-services/`):** XML-Importdateien für `WMS`, `WFS`, `WCS` und `OGC API`, darunter ALKIS-Flurstücke, Luftbilder (`DOP 20`), Geländemodelle (`DGM1`/`DGM025`), `Basis-DLM`, `DTK10–100`, 3D-Gebäudemodelle (`LoD1`/`LoD2`) und Verwaltungsgrenzen.
- **Darstellung & Ebenen:** vorbereitete QGIS-Stile (`qgis-styles/`) und Ebenen-Definitionen (`qgis-layerdef/`), etwa für `DGM1`.
- **Skripte & Metadaten:** Shell- und Python-Skripte (`create_qgis_import_bw.sh`, `create_qgis_import_lubw.sh`, `getmetauuids.sh`, `wfsdump`) samt exportierter `metadata_latest.csv` und Hinweisen zu cloud-optimierten Vektordaten.

### Dokumentation & Lizenzen

Die zweisprachige README (kurze Zusammenfassung auf Deutsch und Englisch, ausführlicher Teil auf Englisch) erklärt den Import und das Entfernen der Dienste in QGIS, das Filtern nach EU-High-Value-Datasets auf `data.europa.eu` und `govdata.de` sowie Besonderheiten der ALKIS-WFS-Ebenen. Die Konfigurationen folgen dem REUSE-Standard (u. a. `EUPL-1.2` für `qgis-styles/**`); die angebundenen Geodaten des LGL-BW unterliegen der Datenlizenz Deutschland (`dl-de/by-2-0`).
