---
title: openSenseMap
date: '2026-12-30'
teaser: >-
  Offene Citizen-Science-Plattform und interaktive Weltkarte für frei
  zugängliche Umweltsensordaten der senseBox-Community und kompatibler
  Messstationen.
image: /assets/images/projects/opensensemap/image.webp
imageAlt: >-
  Interaktive Weltkarte der openSenseMap mit über 5.000 registrierten
  Umweltsensoren (© openSenseLab gGmbH, Karte © OpenStreetMap / OpenFreeMap)
scope: external
status: active
category: Umwelt & Klima
tags:
  - Sensoren
  - Open Data
  - Citizen Science
  - Feinstaub
  - Umwelt
projectUrl: https://opensensemap.org
repoUrl: https://github.com/sensebox/openSenseMap
personIds: []
organizationIds: []
datasetIds:
  - ka-umweltdaten
relatedProjectIds:
  - ka-open-sense
  - sensor-community
  - nachbarschafts-sensor
  - umweltsensor-das-fest-2024
externalLinks:
  - name: Dokumentation (docs.opensensemap.org)
    url: https://docs.opensensemap.org
press: []
featured: false
---

## Überblick

Die **openSenseMap** ist eine offene Citizen-Science-Plattform zur Sammlung, Darstellung und freien Weiterverwendung von Umweltsensordaten. Betrieben wird sie von der openSenseLab gGmbH aus Münster im Umfeld des _senseBox_-Projekts. Auf der interaktiven Weltkarte (MapLibre GL mit OpenFreeMap/OpenStreetMap) sind über 5.000 Messgeräte mit mehreren Milliarden gespeicherten Messwerten verzeichnet – darunter Temperatur, Luftfeuchtigkeit, Luftdruck, Helligkeit, UV-Strahlung und Feinstaub.

## Daten, Schnittstellen & Hardware

Alle Messdaten stehen offen unter der **ODbL-Lizenz** bereit. Neben _senseBox_-Stationen bindet die Plattform auch kompatible Systeme wie [Sensor.Community](/projekte/sensor-community), _hackAIR_ sowie eigene Aufbauten über HTTP-REST-API, MQTT und LoRaWAN (TTN v3) ein. In der Kartenansicht lassen sich Stationen nach Standorttyp (drinnen, draußen, mobil), Status, Tags und Zeitraum filtern und direkt herunterladen. Der Quellcode von Frontend und Backend ist frei auf GitHub verfügbar.

## Bezug zu Karlsruhe

Auch Messstationen aus Karlsruhe und Umgebung speisen Daten in die openSenseMap ein. Auf Basis der offenen Schnittstelle entstand im OK Lab Karlsruhe die Android-Widget-App [Open Sense](/projekte/ka-open-sense). Im Bereich selbst gebauter Umweltmessstationen ergänzt die Plattform lokale Projekte wie [Sensor.Community](/projekte/sensor-community), den [Nachbarschafts-Sensor](/projekte/nachbarschafts-sensor) und den [Umweltsensor beim „Das Fest“ 2024](/projekte/umweltsensor-das-fest-2024).
