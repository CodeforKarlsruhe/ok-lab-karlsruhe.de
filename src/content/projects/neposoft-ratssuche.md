---
title: Neposoft Ratssuche
date: '2026-03-14'
teaser: >-
  Alternative Weboberfläche zur Durchsuchung von Tagesordnungspunkten,
  Sitzungen und Gremien auf Basis öffentlicher OParl-Schnittstellen.
image: /assets/images/projects/neposoft-ratssuche/image.webp
imageAlt: >-
  Screenshot der Neposoft Ratssuche mit OParl-Städteübersicht (© Wolfgang Radke
  / OK Lab Karlsruhe)
scope: external
status: active
category: Politik
tags:
  - RIS
  - Ratsinformationssystem
  - OParl
  - Transparenz
  - Suche
projectUrl: https://neposoft2.de/oklab/ris/start/1
personIds:
  - wolfgang-radke
organizationIds: []
datasetIds:
  - ka-ris
relatedProjectIds:
  - ris-ki
  - gemeinderats-radar
  - desinformationssystem
  - meinbezirk-karlsruhe
  - ris-hub-karlsruhe
externalLinks:
  - name: Sitzungskalender Karlsruhe (offiziell)
    url: https://sitzungskalender.karlsruhe.de/db/ratsinformation/start
  - name: OParl-API Karlsruhe (web2)
    url: https://web2.karlsruhe.de/ris/oparl/system
press: []
featured: false
---

## Überblick

Die **Neposoft Ratssuche** bietet eine schlanke, alternative Weboberfläche für öffentliche kommunale Ratsdaten außerhalb des städtischen [Sitzungskalenders](https://sitzungskalender.karlsruhe.de/db/ratsinformation/start). Betrieben wird das Angebot von OK-Lab-Mitglied Wolfgang Radke unter [`neposoft2.de/oklab/ris/start/1`](https://neposoft2.de/oklab/ris/start/1).

Die Anwendung basiert auf dem offenen [OParl-Standard](https://oparl.org/) und ist mehrstädtefähig angelegt. Sie entstand im Karlsruher OK-Lab-Umfeld (u. a. im Kontext des Open Data Day 2026) und wird laufend aktualisiert.

## Unterstützte Städte (OParl-Übersicht)

Auf der Startseite (_Ratssitzungen in verschiedenen Orten_) lassen sich verfügbare Kommunen samt OParl-Version, Betriebsstatus und Datenstand direkt auswählen:

{% table %}

- Ort
- Kürzel
- Status
- OParl-Version
- Datenstand (laut Oberfläche)

---

- Karlsruhe
- KA
- aktiv
- OParl 1.1
- 05.11.2026 (10:35:49)

---

- Heidelberg
- HD
- aktiv
- OParl 1.1
- 28.03.2026 (20:19:30)

---

- Stadt München
- M
- im Aufbau
- OParl 1.0
- 18.04.2026 (00:00:00)

---

- Münster
- MS
- im Aufbau
- OParl 1.1
- 18.04.2026 (08:08:43)

{% /table %}

## Funktionen der Oberfläche

- **Kopfbereich & Navigation:** Die feste gelbe Werkzeugleiste bietet Schnellzugriffe auf den Jahresfilter (`Jahr: alle`), `Status`, `Meetings`, `Startseite`, die Systemauswahl (`System KA` für Karlsruhe) sowie das Suchfeld (`Suche ...`). Im oberen Balken ist außerdem ein direkter Kontaktlink (`info@ok-lab-karlsruhe.de`) eingebunden.
- **Stichwortsuche (`Suche ...`-Overlay):** Volltext- bzw. Stichwortsuche über Tagesordnungspunkte. Als direkte Suchbeispiele schlägt die Oberfläche unter anderem `Kindergarten`, `Neureut` und `Schule` vor.
- **Sitzungs- & Gremienansicht (`Meetings`):** Strukturierte Übersicht aller erfassten Sitzungen mit:
  - **Jahrgangsfilter** von `2014` bis `2026` (im Jahr 2026 sind für Karlsruhe 168 Sitzungen verzeichnet),
  - **Filter über 27 Organisationseinheiten bzw. Gremien** mit ausgewiesenen Sitzungszahlen – darunter _Gemeinderat_, _Haupt- und Finanzausschuss_, _Planungsausschuss_ und _Ortschaftsrat Neureut_.

## Einordnung im Karlsruher RIS-Ökosystem

Die Neposoft Ratssuche konzentriert sich bewusst auf eine schnelle, kompakte Navigation über Sitzungen, Gremien und Tagesordnungspunkte – ohne KI-Zusammenfassungen oder komplexe Graphen. Sie ergänzt damit andere Community-Zugänge zu den Karlsruher Ratsdaten:

- [RIS-KI](/projekte/ris-ki) für semantische Suche und Wissensgraph
- [GemeinderatsRadar](/projekte/gemeinderats-radar) für strukturierte Beratungs- und Tagesordnungsansichten
- [Desinformationssystem](/projekte/desinformationssystem) für aufbereitete Ratsdokumente und MCP-Zugriff
- [MeinBezirk Karlsruhe](/projekte/meinbezirk-karlsruhe) als alltagssprachliches Prototyp-Konzept nach Lebenslage und Stadtteil

Eine vollständige Übersicht offizieller Schnittstellen, lokaler Werkzeuge und überregionaler Open-Source-Referenzen sammelt der [RIS-Hub Karlsruhe](/projekte/ris-hub-karlsruhe). Der zugrunde liegende nachverarbeitete Karlsruher Datensatz ist unter [Ratsinformationssystem Karlsruhe](/daten/ka-ris) dokumentiert.
