---
title: CO₂ runter – Klima-Dashboard und App
date: '2022-07-11'
teaser: >-
  Interaktiver CO₂-Rechner und Stadtteil-Dashboard für Karlsruhe: persönlichen
  Fußabdruck berechnen, vergleichen und Einsparungen in Gruppen sichtbar machen.
image: /assets/images/projects/klimadashboard/image.webp
imageAlt: >-
  Startseite der Webanwendung CO₂ runter mit Kooperationspartnern Stadt
  Karlsruhe, OK Lab Karlsruhe und DHBW Karlsruhe (© Stadt Karlsruhe / OK Lab
  Karlsruhe)
scope: internal
status: active
category: Umwelt & Klima
tags:
  - Klima
  - Dashboard
  - App
projectUrl: https://co2runter.karlsruhe.de/
repoUrl: https://github.com/stadt-karlsruhe/CO2-Runter
personIds: []
organizationIds:
  - stadt-karlsruhe-umwelt
datasetIds:
  - ka-klimadashboard-data
  - ka-umweltdaten
relatedProjectIds:
  - klimawatch
  - klimakonzept
  - stadtplan-heisse-tage
externalLinks:
  - name: 'Legacy Source Code: CO₂-App (GitHub)'
    url: https://github.com/CodeforKarlsruhe/co2app
  - name: 'Legacy Source Code: CO₂-Dashboard (GitHub)'
    url: https://github.com/CodeforKarlsruhe/co2dash
featured: true
---

## Überblick

**CO₂ runter** ist eine gemeinsame Open-Source-Webanwendung von **Stadt Karlsruhe**, **OK Lab Karlsruhe** und **DHBW Karlsruhe** unter der Lizenz `CC0-1.0`. Sie macht sichtbar, wie viel CO₂ sich im Alltag einsparen lässt und wie sich das Ergebnis im eigenen Stadtteil oder in Gruppen auswirkt.

## Funktionen

- **CO₂-Rechner:** Geführte Berechnung in vier Bereichen (**Mobilität**, **Ernährung**, **Wohnen**, **Konsum**) mit optionalen Detailangaben. Als Ausgangsbasis nennt die FAQ rund 10,3 Tonnen CO₂ pro Person und Jahr (Energiebilanz Karlsruhe 2020: 7,4 t, privater Konsum laut UBA: 2,9 t).
- **Dashboard & Stadtteilkarte:** Die Karte stellt abgegebene Fußabdrücke über die 54 Karlsruher Stadtteile nach Kategorie gegenüber; ergänzende Diagramme vergleichen die Werte mit dem Karlsruher Zielwert für 2030 (4,1 Tonnen).
- **Gruppensystem:** Über Einladungslinks oder QR-Codes lassen sich anonyme Gruppen erstellen und mit dem eigenen Umfeld vergleichen.

## Technik, Entstehung & Vorläufer (Legacy)

Die aktuelle Anwendung läuft als Web-Stack mit React (MUI, ECharts, Recharts), Node.js/Express, MySQL und Docker; der Quelltext liegt bei der Stadt Karlsruhe unter [`stadt-karlsruhe/CO2-Runter`](https://github.com/stadt-karlsruhe/CO2-Runter).

Hervorgegangen ist das Projekt aus zwei OK-Lab-Prototypen aus dem Jahr 2022, die bei der _Bunten Nacht der Digitalisierung_ (1. Juli 2022) gestartet und beim _Klimafestival_ (24. September 2022) eingesetzt wurden. Der zugehörige Legacy-Quelltext ist weiterhin auf GitHub dokumentiert:

- **CO₂-App (Legacy):** [`CodeforKarlsruhe/co2app`](https://github.com/CodeforKarlsruhe/co2app)
- **CO₂-Dashboard (Legacy):** [`CodeforKarlsruhe/co2dash`](https://github.com/CodeforKarlsruhe/co2dash)

### Screenshots & Galerie

![CO₂-Emissionen in Karlsruhe pro Stadtteil](/assets/images/projects/klimadashboard/co2runter-stadtteile.webp)
_Kartendiagramm der CO₂-Emissionen in Karlsruhe pro Stadtteil_

![CO₂-Rechner Schritt Mobilität](/assets/images/projects/klimadashboard/co2runter-mobilitaet.webp)
_Berechnung des persönlichen CO₂-Fußabdrucks im Bereich Mobilität_

![CO₂-Rechner Schritt Ernährung](/assets/images/projects/klimadashboard/co2runter-ernaehrung.webp)
_Eingabe von Ernährungsverhalten und regionalen Produkten im CO₂-Rechner_

![Auswertung des persönlichen CO₂-Fußabdrucks](/assets/images/projects/klimadashboard/co2runter-ergebnis.webp)
_Verteilung des berechneten CO₂-Fußabdrucks nach Lebensbereichen_
