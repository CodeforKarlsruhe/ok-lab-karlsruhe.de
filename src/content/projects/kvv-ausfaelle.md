---
title: KVV Ausfälle Viewer
date: '2026-12-22'
teaser: >-
  Inoffizielle Auswertung von Zug- und Bahnausfällen im KVV-Netz mit Filtern,
  Ursachenkategorien und automatischer Gegenprüfung.
image: /assets/images/projects/kvv-ausfaelle/image.webp
imageAlt: >-
  Screenshot des KVV Ausfälle Viewers mit Filtern und Diagrammen (© Max
  Liesegang)
scope: external
status: active
category: Urban Data
tags:
  - ÖPNV
  - Mobilität
  - Auswertung
  - Dashboard
  - KVV
  - Karlsruhe
  - Open Data
projectUrl: https://maxliesegang.github.io/kvv-ausfaelle-viewer/
repoUrl: https://github.com/maxliesegang/kvv-ausfaelle-viewer
personIds:
  - max-liesegang
organizationIds: []
datasetIds:
  - ka-mobilitaet
relatedProjectIds:
  - kvv-bahn-hub-karlsruhe
externalLinks:
  - name: 'Datenquelle: kvv-ausfaelle-scraper (GitHub)'
    url: https://github.com/maxliesegang/kvv-ausfaelle-scraper
press: []
featured: false
---

Der **KVV Ausfälle Viewer** von Max Liesegang bereitet gemeldete Ausfälle im KVV-Netz übersichtlich auf und macht Muster bei Linien, Tageszeiten und Ursachen sichtbar. Die zugehörigen Rohdaten sammelt ein separates Open-Source-Repository ([kvv-ausfaelle-scraper](https://github.com/maxliesegang/kvv-ausfaelle-scraper)).

Auf der Website ist das Dashboard klar als „Inoffizielle Auswertung“ gekennzeichnet.

## Oberfläche, Filter & Gegenprüfung

- **Darstellung:** Unterstützt Dunkel- und Hell-Design.
- **Filteroptionen:** `Suche`, `Ursache` (14 Kategorien, darunter Streik, Fahrzeugstörung, Bauarbeiten und Personalmangel), `Prüfung`, `Linien` und `Zeitraum`.
- **Gegenprüfung:** Der Filter `Prüfung` zeigt Ergebnisse eines Abgleichs über `bahn.expert` und `transitous` – unterteilt in bestätigt, fuhr trotz Meldung und kein Befund.
- **Diagramme & Details:** Visualisiert Ausfälle pro Tag inklusive 7-Tage-Mittel sowie Aufschlüsselungen nach Linie, Ursache, Abfahrtsstunde, Starthaltestelle, Wochentag und Prüfstatus, ergänzt durch eine Detail-Liste.

Als Momentaufnahme beim Live-Check im Dezember 2026 zeigte die Ansicht beispielsweise 145 Ausfälle auf 10 Linien; die konkreten Kennzahlen ändern sich fortlaufend mit dem ausgewählten Zeitraum.
