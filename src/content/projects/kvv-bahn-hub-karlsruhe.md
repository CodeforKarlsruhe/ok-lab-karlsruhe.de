---
title: KVV & Bahn Hub Karlsruhe
date: '2026-12-22'
teaser: >-
  Übersicht über offene ÖPNV-Datenquellen, GTFS-Schnittstellen und
  Community-Projekte rund um KVV und Bahn in Karlsruhe.
scope: idea
status: active
category: Urban Data
tags:
  - ÖPNV
  - Mobilität
  - GTFS
  - KVV
  - Hub
personIds: []
organizationIds: []
datasetIds:
  - ka-mobilitaet
relatedProjectIds:
  - travic
  - ka-laufweite
  - ka-accessmap
  - rollirad24
externalLinks:
  - name: MobiData BW (NVBW)
    url: https://mobidata-bw.de/
  - name: Karlsruher Verkehrsverbund (KVV)
    url: https://www.kvv.de/
  - name: OpenStreetMap Karlsruhe Wiki
    url: https://wiki.openstreetmap.org/wiki/Karlsruhe
  - name: KARLA – KVV Echtzeit-Abfahrten
    url: https://maxliesegang.github.io/karla/
  - name: KVV Ausfälle Viewer
    url: https://maxliesegang.github.io/kvv-ausfaelle-viewer/
  - name: Fächerklang (GTFS-Sonifikation)
    url: https://maxliesegang.github.io/faecherklang/
  - name: KA Laufweite (Live-Demo)
    url: https://maxliesegang.github.io/ka-laufweite/
press: []
featured: false
---

## Ausgangslage

Rund um Bus, Bahn und Straßenbahn in Karlsruhe gibt es mehrere offene Datenangebote und kleinere Community-Tools. Sie liegen allerdings auf verschiedenen Plattformen, folgen unterschiedlichen Standards und sind für Einsteigerinnen und Einsteiger nicht leicht auffindbar. Dieser Hub sammelt geprüfte Anlaufstellen und bestehende Projekte als Arbeitsgrundlage für Hackdays und weitere Auswertungen.

## Datenquellen & Plattformen

{% table %}

- Quelle
- Inhalte / Standards
- Hinweis

---

- [MobiData BW](https://mobidata-bw.de/)
- Landesweite Mobilitätsdaten der NVBW (u. a. GTFS, TRIAS, EFA-BW)
- Zentraler Einstieg für Baden-Württemberg; Teilmengen sind auch im Datensatz [Mobilität](/daten/ka-mobilitaet) erfasst

---

- [Karlsruher Verkehrsverbund (KVV)](https://www.kvv.de/)
- Fahrpläne, Liniennetz und Verkehrsinformationen im Verbundgebiet
- Die früher bekannte Open-Data-Unterseite war bei der letzten Prüfung nicht mehr erreichbar; aktueller Direktlink ist noch offen

---

- [OpenStreetMap Karlsruhe Wiki](https://wiki.openstreetmap.org/wiki/Karlsruhe)
- Lokale Mapping-Hinweise, Community-Treffen und Geodaten zu Haltestellen und Wegen
- Gute Ergänzung zu Fahrplandaten, etwa für Fußwege, Bahnsteige und Barrierefreiheit

{% /table %}

Weitere bundesweite Quellen wie DB Open Data und Mobilithek stehen noch auf der Rechercheliste. Konkrete Endpunkte, Lizenzen und Echtzeit-Bedingungen werden hier erst verlinkt, sobald sie geprüft sind.

## Bestehende Projekte & Demos

In Karlsruhe und der Region existieren bereits mehrere Anwendungen, die auf ÖPNV-, Geodaten oder Barrierefreiheits-Informationen aufbauen:

{% table %}

- Projekt
- Fokus
- Einordnung

---

- [TRAVIC Transit Live-Visualisierung](/projekte/travic)
- Weltweite Live-Karte für den öffentlichen Nahverkehr auf Basis von GTFS und Echtzeitdaten
- Externes Projekt (Universität Freiburg / geOps)

---

- [KA Laufweite](/projekte/ka-laufweite) ([Live-Demo](https://maxliesegang.github.io/ka-laufweite/))
- Berechnung der fußläufigen Erreichbarkeit von ÖPNV-Haltestellen in Karlsruhe
- Externes Community-Projekt von Max Liesegang

---

- [Access Map](/projekte/ka-accessmap)
- Visualisierung barrierefreier Haltestellen im KVV-Gebiet per Vergleichs-Slider
- OK-Lab-Karlsruhe-Projekt

---

- [RolliRad](/projekte/rollirad24)
- Leichter Open-Source-Rollstuhlantrieb zum Selbstbau
- Ergänzendes Hardware-Projekt rund um selbstbestimmte Mobilität

---

- [KARLA](https://maxliesegang.github.io/karla/)
- Echtzeit-Abfahrtsanzeige für den KVV
- Externes Community-Projekt von Max Liesegang

---

- [KVV Ausfälle Viewer](https://maxliesegang.github.io/kvv-ausfaelle-viewer/)
- Übersicht und Auswertung von Zugausfällen im KVV-Netz
- Externes Community-Projekt von Max Liesegang

---

- [Fächerklang](https://maxliesegang.github.io/faecherklang/)
- Sonifikation von GTFS-Fahrplandaten aus Karlsruhe
- Experimentelles Projekt von Max Liesegang

{% /table %}

## Offene Fragen & nächste Schritte

- **KVV-Direktzugang klären:** Wo veröffentlicht der KVV aktuell seine offenen Fahrplan- und Echtzeitdaten und unter welcher Lizenz?
- **Bundesweite Schnittstellen prüfen:** Welche Datensätze aus DB Open Data und der Mobilithek liefern für Karlsruhe und den Regionalverkehr echten Mehrwert gegenüber MobiData BW?
- **Verzeichnis ergänzen:** Prüfen, ob KARLA, der KVV Ausfälle Viewer und Fächerklang als eigene externe Einträge im Projektverzeichnis aufgenommen werden sollten.
- **Qualität vergleichen:** Soll-Fahrpläne (GTFS) und tatsächliche Abweichungen/Ausfälle systematisch dokumentieren, statt nur einzelne Tage anzusehen.

## Mitmachen

Du arbeitest mit GTFS, TRIAS, OpenStreetMap oder Echtzeitdaten – oder hast eine konkrete Frage an den Karlsruher Nahverkehr? Schreib an [info@ok-lab-karlsruhe.de](mailto:info@ok-lab-karlsruhe.de) oder komm zu einem der nächsten [OK Lab Treffen](/events).
