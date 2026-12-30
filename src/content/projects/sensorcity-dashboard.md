---
title: SensorCity Dashboard (Stadt Karlsruhe)
date: '2026-01-01'
teaser: >-
  Offizielles Geoportal-Dashboard der Stadt Karlsruhe für über 200 städtische
  und angebundene Umwelt- und Klimasensoren (Temperatur, Wind, Niederschlag,
  Bodenfeuchte und Pegel).
image: /assets/images/projects/sensorcity-dashboard/image.webp
imageAlt: >-
  Startansicht „Gesamt“ des offiziellen SensorCity Dashboards im Geoportal
  Karlsruhe mit Karte, Sensortypen-Diagramm, Stadtteilverteilung und
  Live-Sensor-Aktivität (© Stadt Karlsruhe / Geoportal Karlsruhe)
scope: external
status: active
category: Umwelt & Klima
tags:
  - Sensoren
  - SensorCity
  - Stadtklima
  - IoT
  - LoRaWAN
  - Open Data
  - Karlsruhe
projectUrl: https://geoportal.karlsruhe.de/sensorcity/Dashboard/
personIds: []
organizationIds:
  - stadt-karlsruhe-liegenschaftsamt
datasetIds:
  - ka-umweltdaten
relatedProjectIds:
  - sensorcity
  - sensor-community
  - ka-open-sense
  - umweltsensor-das-fest-2024
  - stadtpuls
  - kiezbox-2
externalLinks:
  - name: Hinweise für die Datennutzung (PDF)
    url: https://geoportal.karlsruhe.de/sensorcity/Datennutzung/Klimasensoren_Hinweise_zur_Datennutzung.pdf
  - name: Datenraum-Sensorikdashboard (Superset)
    url: https://usecases.datenraum-dev.karlsruhe.de/sensorikdashboard
  - name: Lizenz (dl-de/by-2-0)
    url: https://www.govdata.de/dl-de/by-2-0
press: []
featured: false
---

Das **SensorCity Dashboard** im Geoportal Karlsruhe ist das offizielle Web-Dashboard der **Stadt Karlsruhe** für das kommunale Sensornetzwerk. Es bündelt eigene IoT-Sensoren (unter anderem per LoRaWAN übertragen) sowie angebundene externe Messstellen und macht sie über sechs Themenreiter live zugänglich.

Für eine schnellere Durchsuchbarkeit, Filterung und Kartenansicht auf Basis derselben Messdaten existiert als eigenständiges Community-Projekt der [SensorCity Explorer](/projekte/sensorcity) von Max Liesegang.

## Themenbereiche & Inhalte

Beim Aufruf der Gesamtansicht zeigt das Dashboard rund **206 aktive Sensoren** verteilt über 28 Karlsruher Stadtteile (die meisten unter anderem in Durlach, Neureut und der Oststadt):

- **Gesamt:** Interaktive Esri-2D-Karte mit geclusterten Standorten, Kreisdiagramm nach Sensortyp (`Temperatur-Sensor`, `Boden-Sensor`, `Wind-Sensor`, `Regenschreiber`, `Wasserpegel-Sensor`), Balkendiagramm nach Stadtteil sowie die Echtzeit-Leiste _Sensor-Aktivität_.
- **Temperatur:** Stationsliste mit Blättern-Navigation, Farbskala auf der Karte, Durchschnittswert sowie Minimal- und Maximalwert einzelner Stationen inklusive Zeitreihen-Diagramm (`Durchschnittstemperatur` und `Einzelsensor`).
- **Wind:** Sieben Messstationen mit Durchschnitts- und Einzelwerten zur Windgeschwindigkeit im Zeitverlauf.
- **Niederschlag:** Zeitreihen- und Tagesübersicht der angebundenen Regenschreiber (`Aktueller Durchschnittsniederschlag`, `Min heute`, `Max heute`).
- **Bodenfeuchte:** Eigener Reiter mit Karte und Suchfunktion (laut Dashboard-Hinweis derzeit noch in Entwicklung).
- **Pegel:** Aktuelle Wasserstände an drei Hochwassermelde-Messstellen (`Ettlingen / Alb`, `Berghausen / Pfinz` und `Maxau / Rhein`, über HVZ / RP Karlsruhe bzw. WSA Oberrhein).

## Technik, Lizenz & Datennutzung

Technisch läuft die Oberfläche als **ArcGIS Experience Builder**-Anwendung im Geoportal Karlsruhe mit eingebetteten ECharts-Zeitreihen und einem Zenner Element IoT Backend zur Zeitreihenspeicherung. Ergänzend verweist die Stadt im Dashboard auf die [Hinweise für die Datennutzung (PDF)](https://geoportal.karlsruhe.de/sensorcity/Datennutzung/Klimasensoren_Hinweise_zur_Datennutzung.pdf).

Die Daten der _Klimasensoren_ stehen unter der **Datenlizenz Deutschland – Namensnennung – Version 2.0 (`dl-de/by-2-0`)** bereit. Die Rohmesswerte werden automatisiert ohne manuelle Einzelprüfung veröffentlicht; direkte CSV- oder JSON-Export-Buttons bietet das Geoportal-Dashboard derzeit nicht. Als ergänzender Zugang mit Export-Ansatz existiert das Apache-Superset-basierte [Sensorikdashboard im Daten:Raum:Karlsruhe](https://usecases.datenraum-dev.karlsruhe.de/sensorikdashboard).

## Einordnung & verwandte Projekte

Das offizielle Dashboard eignet sich für einen schnellen Überblick nach Stadtteil oder Messkategorie. Wer einzelne Stationen gezielter filtern oder die zugrundeliegende Schnittstellendiskussion (u. a. Element-IoT-Paginierung, stabile `device_id`s, OGC SensorThings API und CC0-Lizenzierung) nachlesen möchte, findet diese gebündelt beim [SensorCity Explorer](/projekte/sensorcity).
