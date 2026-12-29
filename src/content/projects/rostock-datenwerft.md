---
title: Datenwerft.HRO (Stadt Rostock)
date: '2026-05-12'
teaser: >-
  Modulare Django- und PostGIS-Webanwendung der Stadt Rostock zum Erfassen und
  Pflegen kommunaler Geodaten (CC0-1.0).
image: /assets/images/projects/rostock-datenwerft/image.webp
imageAlt: >-
  GitHub-Repository rostock/datenwerft der Stadt Rostock (© Hanse- und
  Universitätsstadt Rostock)
scope: external
status: active
category: Open Data
tags:
  - Geodaten
  - Verwaltung
  - Open Source
  - Python
  - OGC API
projectUrl: https://geo.sv.rostock.de/datenwerft
repoUrl: https://github.com/rostock/datenwerft
personIds: []
organizationIds: []
datasetIds: []
relatedProjectIds:
  - rostock-trafficsign-recognition
  - mark-a-spot
  - opendata-karlsruhe
externalLinks: []
press: []
featured: false
---

## Kommunale Geodatenpflege als Open Source

**[Datenwerft.HRO](https://github.com/rostock/datenwerft)** (Release `v13.32.0`) ist die zentrale, von der Hanse- und Universitätsstadt Rostock veröffentlichte Webanwendung zum Erfassen und Bearbeiten kommunaler Geo- und Fachdaten. Das Projekt steht vollständig unter **CC0-1.0** und lässt sich dadurch ohne Lizenzhürden von anderen Kommunen nachnutzen.

### Module & Technik

Die Plattform bündelt modulare **Django**-Apps für unterschiedliche Verwaltungsaufgaben (u. a. `datenmanagement`, `angebotsdb`, `antragsmanagement`, `bemas`, `gdihrocodelists`, `gdihrometadata`, `pygeoapi` mit feingranularer Rechtevergabe, `stadtbereichskatalog`, `d3`-DMS-Anbindung sowie PDF-Export).

Technisch setzt Datenwerft.HRO auf **Python (≥ 3.13)**, **Django**, **GDAL**, **PostgreSQL mit PostGIS**, **pygeoapi**, optional Redis/RQ-Worker sowie **Docker Compose / Traefik**.
