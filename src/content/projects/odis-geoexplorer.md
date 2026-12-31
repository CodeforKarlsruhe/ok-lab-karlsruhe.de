---
title: ODIS GeoExplorer Berlin
date: '2025-10-28'
teaser: >-
  KI-gestützte semantische Suche über 3.150 Berliner Geodatensätze aus CSW-,
  WMS- und WFS-Diensten (MIT-Lizenz).
image: /assets/images/projects/odis-geoexplorer/image.webp
imageAlt: >-
  Weboberfläche des ODIS GeoExplorer Berlin mit Beispielsuchanfragen (© ODIS /
  Technologiestiftung Berlin)
scope: external
status: active
category: 'Dateninfrastruktur & Werkzeuge'
tags:
  - Geodaten
  - KI
  - Suche
  - Open Source
  - OGC API
projectUrl: https://geoexplorer.odis-berlin.de/
repoUrl: https://github.com/technologiestiftung/odis-geoexplorer
personIds: []
organizationIds: []
datasetIds: []
relatedProjectIds:
  - odis-energiecheckpoint
  - ris-ki
  - opendata-karlsruhe
externalLinks: []
press: []
featured: false
---

## Geodaten mit Alltagssprache finden

Der **[GeoExplorer Berlin](https://geoexplorer.odis-berlin.de/)** ist ein Open-Source-Prototyp der Open Data Informationsstelle (ODIS) / Technologiestiftung Berlin. Er indexiert 3.150 Berliner Geodatensätze aus amtlichen CSW-, WMS- und WFS-Schnittstellen und macht sie ohne Kenntnis technischer Fachbegriffe per Vektorsuche durchsuchbar.

### Funktionen & Technik

Nutzerinnen und Nutzer können sowohl Stichworte als auch ganze Fragen eingeben (etwa „Schwammstadt“ oder „Welches ist das höchste Gebäude Berlins?“). Zu jedem Treffer liefert der Prototyp eine verständliche Inhaltszusammenfassung sowie einen WFS-Explorer.

Im Backend arbeiten **Apache Airflow** (Metadata-DAG), **PostgreSQL mit `pgvector`**, **Hasura GraphQL**, **Mistral AI** und ein **Next.js / TypeScript**-Frontend (Tailwind CSS, Matomo). Der Quellcode steht unter der **MIT-Lizenz** auf [GitHub](https://github.com/technologiestiftung/odis-geoexplorer).
