---
title: OpenTrafficMap
date: '2026-10-13'
teaser: >-
  Offene Live-Karte für unverschlüsselte C-ITS-/V2X-Funksignale von Ampeln,
  Straßenbahnen, Bussen und Fahrzeugen über eigene Community-Empfänger.
image: /assets/images/projects/opentrafficmap/image.webp
imageAlt: >-
  Live-Kartenansicht von OpenTrafficMap mit C-ITS-Verkehrsobjekten und
  Ampelsignalen (© OpenTrafficMap / OpenStreetMap)
scope: external
status: active
category: Urban Data
tags:
  - Verkehr
  - Echtzeitdaten
  - Live-Karte
  - Open Hardware
  - OpenStreetMap
  - IoT
projectUrl: https://opentrafficmap.org/
repoUrl: https://codeberg.org/opentrafficmap
personIds: []
organizationIds: []
datasetIds: []
relatedProjectIds:
  - ampelphasen-wlan
  - opentrafficcam
  - sensor-community
externalLinks:
  - name: Wiki & Bauanleitung
    url: https://wiki.opentrafficmap.org/
  - name: Firmware (ITS-G5 Receiver)
    url: https://codeberg.org/opentrafficmap/its-g5-receiver-firmware
press: []
featured: false
---

## Live-Karte für lokale C-ITS-Verkehrsfunkdaten

**[OpenTrafficMap](https://opentrafficmap.org/)** wird vom österreichischen Verein „OpenTrafficMap – Verein für intelligente Verkehrssysteme“ (Graz) betrieben. Die Webkarte zeigt unverschlüsselte C-ITS-/V2X-Nachrichten (802.11p / ITS-G5) in Echtzeit an, die von lokalen Community-Empfängern empfangen und per MQTT eingespielt werden.

### Was auf der Karte erscheint

Zu sehen sind unter anderem Ampelanlagen (`SPATEM`/`MAPEM`), Straßenbahnen, Busse, Pkw, Lkw, Einsatzfahrzeuge, Fahrräder, Baustellenanhänger sowie Gefahrenmeldungen (`DENM`). Anzeigedauer und Timeouts lassen sich direkt in der Oberfläche steuern.

### Eigene Empfänger & Quellcode

Für eigene Empfangsstationen dokumentiert das [Wiki](https://wiki.opentrafficmap.org/) günstige Aufbauten auf Basis eines **ESP32-C5** mit SPI-Ethernet (W5500/ENC28J60, PoE) und 3D-gedrucktem Außengehäuse sowie Alternativen mit FritzBox 3390, OpenWrt oder ESPHome. Firmware und Hardware-Unterlagen liegen auf [Codeberg](https://codeberg.org/opentrafficmap); Inhalte des Wikis stehen unter `CC BY-SA 4.0`.
