---
title: mobi.mapr (BWIM)
date: '2026-06-05'
teaser: >-
  Interaktives Mobilitätsanalyse-Tool des BWIM an der Hochschule Karlsruhe zur
  Alltagserreichbarkeit nach Verkehrsmittel, Region und Personengruppe.
image: /assets/images/projects/mobi-mapr/image.webp
imageAlt: >-
  Screenshot des Dashboards mobi.mapr (Alltagsmobilität 2026) mit
  Hexagon-Bewertung und Ranking (© mobi.mapr / BWIM, Hochschule Karlsruhe,
  Frontend AGPL-3.0, Daten CC BY 4.0, Kartendaten © OpenStreetMap-Mitwirkende)
scope: external
status: active
category: 'Urban Data'
tags:
  - Mobilität
  - Mobilitätsforschung
  - Karte
  - BW
  - Open Source
projectUrl: https://mapr.mobi/
repoUrl: https://gitlab.opencode.de/bwim/mobi.mapr-frontend
personIds:
  - christoph-hupfer
  - marc-le-large
  - mikeala-sparks
organizationIds:
  - bwim
  - hochschule-karlsruhe
datasetIds: []
relatedProjectIds: []
externalLinks:
  - name: Projektseite beim BWIM
    url: https://mobimapr.bw-im.de/
  - name: GitHub-Spiegel (Frontend)
    url: https://github.com/BWIM/mobi.mapr-frontend
  - name: API-Dokumentation (Swagger)
    url: https://api.mapr.mobi/swagger/
press: []
featured: false
---

**mobi.mapr** ist ein interaktives Analysetool des **Baden-Württemberg Instituts für Nachhaltige Mobilität (BWIM)** an der Hochschule Karlsruhe. Es zeigt auf Karten, wie gut alltägliche Ziele zu Fuß, per Rad, mit dem Auto oder dem ÖPNV erreichbar sind.

### Funktionen & Auswertung

- **Vier Maßstabsebenen:** Auswertungen lassen sich vom Bundesland über Landkreis und Gemeinde bis auf feine Hexagon-Raster erkunden (im öffentlichen Datensatz _Alltagsmobilität 2026_ führt etwa Karlsruhe als Stadt im Kreisranking mit der Note `A+`).
- **Vergleich & Bewertung:** Erreichbarkeiten können nach Mobilitätszeit oder auf einer A–F-Qualitätsskala zwischen Verkehrsmitteln verglichen werden, inklusive Aufschlüsselung nach Alltagsaktivitäten wie Einkaufen oder Besuchen.

### Technik & Lizenzen

- **Frontend-Quellcode:** Offen unter `AGPL-3.0` auf openCode (Spiegel auf GitHub); basiert u. a. auf OpenStreetMap, MOTIS, Valhalla, VersaTiles und MapLibre.
- **Projektdaten & Einschränkung:** Die veröffentlichten Projektdaten stehen unter `CC BY 4.0` und sind über eine dokumentierte API abrufbar. Das Backend ist derzeit noch nicht als Open Source veröffentlicht.
