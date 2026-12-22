---
title: KVV & Bahn Hub Karlsruhe
date: '2026-12-22'
teaser: >-
  Übersicht über offene ÖPNV-Datenquellen, technische Standards wie GTFS und
  TRIAS sowie Community-Projekte rund um KVV und Bahn in Karlsruhe.
image: /assets/images/projects/kvv-bahn-hub-karlsruhe/image.webp
imageAlt: >-
  Screenshot des offenen Mobilitätsdatenportals MobiData BW (© MobiData BW /
  NVBW)
scope: idea
status: idea
category: Urban Data
tags:
  - ÖPNV
  - Mobilität
  - GTFS
  - KVV
  - Echtzeitdaten
  - Open Data
  - Hub
personIds: []
organizationIds: []
datasetIds:
  - ka-mobilitaet
relatedProjectIds:
  - karla-kvv
  - kvv-ausfaelle
  - faecherklang
  - fart-kvv
  - strabfahrt
  - travic
  - ka-laufweite
  - ka-accessmap
  - rollirad24
externalLinks:
  - name: MobiData BW (NVBW)
    url: https://mobidata-bw.de/
  - name: KVV GTFS-Feed (CC0-1.0, ZIP)
    url: https://projekte.kvv-efa.de/GTFS/google_transit.zip
  - name: Karlsruher Verkehrsverbund (KVV)
    url: https://www.kvv.de/
  - name: Mobilithek (Bundesportal)
    url: https://mobilithek.info/
  - name: bwegt (Nahverkehr BW)
    url: https://www.bwegt.de/
  - name: bahn.expert
    url: https://bahn.expert/
  - name: Zugfinder
    url: https://www.zugfinder.net/en/start
  - name: OpenRailwayMap
    url: https://www.openrailwaymap.org/
  - name: ÖPNVKarte
    url: https://xn--pnvkarte-m4a.de/
  - name: Mobility Database
    url: https://mobilitydatabase.org/
  - name: OpenStreetMap Karlsruhe Wiki
    url: https://wiki.openstreetmap.org/wiki/Karlsruhe
  - name: public-transport-enabler (GitHub)
    url: https://github.com/schildbach/public-transport-enabler
  - name: kvv-departure-board (GitHub)
    url: https://github.com/spydr06/kvv-departure-board
  - name: kvv_homeassistant (GitHub)
    url: https://github.com/Taglar/kvv_homeassistant
press: []
featured: false
---

## Ausgangslage

Rund um Bus, Bahn und Straßenbahn in Karlsruhe existieren bemerkenswert viele offene Datenquellen, Referenzkarten und unabhängige Community-Projekte. Sie verteilen sich allerdings auf landes- und bundesweite Plattformen, sprechen unterschiedliche Protokolle (GTFS, TRIAS, EFA-BW, GBFS) und sind für neue Mitwirkende schwer zu überblicken.

Dieser Hub bündelt geprüfte Einstiegspunkte, technische Standards und konkrete Projekte rund um KVV und Regionalverkehr als Arbeitsgrundlage für Hackdays, Auswertungen und neue Civic-Tech-Anwendungen.

## Technische Standards & Lizenzkompatibilität

Für ÖPNV-Projekte in Karlsruhe entscheidet die richtige Kombination aus Datenformat, Aktualisierungsrate und Lizenz darüber, ob sich eine App nachhaltig betreiben und weiterverwenden lässt:

{% table %}

- Standard / Quelle
- Einsatzzweck
- Typische Bereitstellung & Lizenzhinweis

---

- **GTFS (statisch)**
- Soll-Fahrpläne, Haltestellen, Linien, Umsteigezeiten und Kalender als ZIP-Archiv
- Direkt beim KVV abrufbar ([`google_transit.zip`](https://projekte.kvv-efa.de/GTFS/google_transit.zip), **CC0-1.0**); ideal für Analysen, Erreichbarkeit und Visualisierungen

---

- **GTFS-RT (Realtime)**
- Echtzeit-Meldungen, Verspätungen, Ausfälle und teils Fahrzeugpositionen (Protobuf)
- Ergänzt statische GTFS-Feeds um Betriebszustand; Verfügbarkeit und Nutzungsbedingungen je Herausgeber (z. B. MobiData BW / Mobilithek) prüfen

---

- **TRIAS (VDV 431-2)**
- XML-Schnittstelle für Fahrplanauskunft, Abfahrtstafeln und Störungsmeldungen
- Im landesweiten Kontext über **MobiData BW** / NVBW verbreitet; gut für Live-Tafeln und Routing-Abfragen

---

- **EFA-BW**
- Elektronische Fahrplanauskunft für Baden-Württemberg (Basis vieler regionaler Auskunftssysteme)
- Hinter den Auskunftsdiensten von BW-Verbünden im Einsatz; vor Produktiveinsatz Rate-Limits und offizielle Freigaben beachten

---

- **GBFS**
- Standard für Sharing-Mobilität (Leihräder, E-Scooter, Carsharing)
- Stationen, freie Fahrzeuge und Ladezustände als JSON-Feeds; u. a. über MobiData BW für multimodale Routen verknüpfbar

---

- **OpenStreetMap (OSM)**
- Gleisnetz, Fußwege, Bahnsteige, Aufzüge, Fahrradabstellplätze und Barrierefreiheit
- Lizenz **ODbL** (Namensnennung & Share-Alike bei abgeleiteten Datenbanken); sauber von CC0-Fahrplandaten trennen

{% /table %}

**Praxishinweis zur Lizenzkompatibilität:** CC0-1.0-Fahrplandaten (wie der statische KVV-GTFS-Feed) lassen sich technisch und rechtlich problemlos mit ODbL-Geodaten aus OpenStreetMap kombinieren, solange die finale Veröffentlichung die OSM-Attribution führt und die jeweiligen Datengrundlagen getrennt nachvollziehbar bleiben.

## Datenquellen, Portale & Referenzkarten

{% table %}

- Quelle / Werkzeug
- Schwerpunkt
- Einordnung

---

- [MobiData BW](https://mobidata-bw.de/)
- Zentrale Mobilitätsdatenplattform des Landes Baden-Württemberg (NVBW) für ÖPNV, Sharing, Parken und Baustellen
- Wichtigster regionaler Einstieg; Teilmengen sind im Datensatz [Mobilität](/daten/ka-mobilitaet) dokumentiert

---

- [KVV GTFS-Feed](https://projekte.kvv-efa.de/GTFS/google_transit.zip)
- Statische KVV-Fahrplandaten im GTFS-Format (`google_transit.zip`)
- Direktes ZIP-Archiv unter **CC0-1.0**; idealer Ausgangspunkt für eigene Auswertungen und Prototypen

---

- [Karlsruher Verkehrsverbund (KVV)](https://www.kvv.de/)
- Offizieller Verbund mit Liniennetz, Tarifinfos und aktuellen Verkehrsmeldungen
- Anlaufstelle für Fahrgastinfos und organisatorische Rückfragen zu offenen Schnittstellen

---

- [Mobilithek](https://mobilithek.info/)
- Bundesweite Mobilitätsdatenplattform des Bundes für ÖPNV, Straßenverkehr und Echtzeitdaten
- Ergänzt regionale Quellen um länderübergreifende Feeds und Bahn-Anbindungen

---

- [bwegt](https://www.bwegt.de/)
- Landesmarke für den öffentlichen Nahverkehr in Baden-Württemberg
- Kontext für den regionalen Schienenverkehr rund um Karlsruhe (RE, RB, MEX)

---

- [Mobility Database](https://mobilitydatabase.org/)
- Internationaler Katalog von GTFS-, GTFS-RT- und GBFS-Feeds
- Praktisch zum Vergleichen bestehender Feed-URLs und Metadaten außerhalb Deutschlands

---

- [bahn.expert](https://bahn.expert/)
- Detaillierte Live-Ansicht zu Zügen, Wagenreihungen, Gleisen und Verspätungen
- Im Community-Umfeld beliebt für schnelle Gegenprüfungen (z. B. beim KVV Ausfälle Viewer)

---

- [Zugfinder](https://www.zugfinder.net/en/start)
- Historische Pünktlichkeitsdaten und Zugverläufe
- Hilfreich für Einordnungen einzelner Fern- und Regionalverkehrslinien über längere Zeiträume

---

- [OpenRailwayMap](https://www.openrailwaymap.org/)
- Detailkarte der Eisenbahn-Infrastruktur auf Basis von OpenStreetMap (Gleise, Signale, Geschwindigkeiten)
- Sehr nützlich für Analysen an Verknüpfungspunkten zwischen Stadtbahn- und Eisenbahnnetz

---

- [ÖPNVKarte](https://xn--pnvkarte-m4a.de/)
- Weltweite ÖPNV-Linienkarte auf OpenStreetMap-Basis
- Schnelle visuelle Kontrolle, ob Linien, Haltestellen und Bussteige in OSM sauber gepflegt sind

---

- [OpenStreetMap Karlsruhe Wiki](https://wiki.openstreetmap.org/wiki/Karlsruhe)
- Lokale Mapping-Konventionen, Community-Hinweise und Ansprechstellen in Karlsruhe
- Einstieg für Korrekturen an Bahnsteigen, Zugängen, Aufzügen und Fußwegen

{% /table %}

## Bestehende Projekte & Demos

Rund um Karlsruhe und die Region gibt es bereits neun im Projektverzeichnis dokumentierte Anwendungen – von Live-Abfahrtstafeln über Ausfall-Analysen bis zu Barrierefreiheit und Datenkunst:

{% table %}

- Projekt
- Fokus
- Einordnung

---

- [KARLA (KVV Live-Abfahrten)](/projekte/karla-kvv)
- Schlanke Abfahrtsanzeige mit Schnellauswahl, `Linien`, `Experimente` und Einstellungen
- Externes Community-Projekt von Max Liesegang

---

- [KVV Ausfälle Viewer](/projekte/kvv-ausfaelle)
- Dashboard für gemeldete Ausfälle mit 14 Ursachenkategorien und Gegenprüfung via `bahn.expert` / `transitous`
- Externes Community-Projekt von Max Liesegang

---

- [Fächerklang](/projekte/faecherklang)
- Sonifikation eines statischen KVV-Fahrplantags als interaktive Netzkarte
- Externes Community-Projekt von Max Liesegang

---

- [F.A.R.T. (Finally A Reliable Timetable)](/projekte/fart-kvv)
- Kompakte Abfahrtstafel nach Gleisen mit Linien-Badges, Verspätungsstatus und Countdown
- Externes Open-Source-Projekt (`demartinomarco/F.A.R.T.`)

---

- [STRABFAHRT](/projekte/strabfahrt)
- Dunkle OSM/Leaflet-Live-Karte für das KVV-Netz mit Fahrzeugpunkten, Routenplaner und Linienfilter
- Externes Open-Source-Projekt (`LacoticomoHD/Strabfahrt`)

---

- [TRAVIC Transit Live-Visualisierung](/projekte/travic)
- Weltweite Live-Karte für den öffentlichen Nahverkehr auf Basis von GTFS und Echtzeitdaten
- Externes Projekt (Universität Freiburg / geOps)

---

- [KA Laufweite](/projekte/ka-laufweite)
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

{% /table %}

## Bibliotheken & Open-Source-Bausteine

Für eigene Prototypen, Displays oder Smart-Home-Integrationen lohnt sich ein Blick auf erprobte Open-Source-Codebasen:

- **[public-transport-enabler](https://github.com/schildbach/public-transport-enabler):** Verbreitete Java-Bibliothek zur Anbindung zahlreicher ÖPNV-Schnittstellen (u. a. HAFAS- und EFA-basierte Verbünde) in Apps wie Öffi.
- **[kvv-departure-board](https://github.com/spydr06/kvv-departure-board):** Schlankes Open-Source-Projekt für eine eigene KVV-Abfahrtsanzeige (z. B. als Grundlage für lokale Displays).
- **[kvv_homeassistant](https://github.com/Taglar/kvv_homeassistant):** Community-Integration für KVV-Abfahrtszeiten in Home Assistant.

## Offene Datenlücken & Projektideen

Für künftige Hackdays, Recherchen und Open-Data-Arbeiten rund um Karlsruhe sind unter anderem diese Fragen offen:

- **Historische Pünktlichkeit & Ausfälle:** Statt einzelner Momentaufnahmen ließen sich Soll-Fahrpläne (CC0-GTFS) systematisch mit tatsächlich gefahrenen Fahrten und Störungsmeldungen über Monate hinweg vergleichen.
- **Haltestellen-Barrierefreiheit aktuell halten:** Abgleich zwischen OSM-Attributen (Bahnsteighöhe, taktile Leitstreifen, Aufzüge), realen Baustellen und bestehenden Projekten wie [Access Map](/projekte/ka-accessmap).
- **Multimodale Umstiege (ÖPNV + Sharing):** Verknüpfung von KVV-GTFS-Daten mit GBFS-Sharing-Feeds über MobiData BW, um Umsteigezeiten zwischen Tram, Leihrad und Fußweg realitätsnah abzubilden.
- **Offizielle Echtzeit-Doku bündeln:** Nachvollziehbar dokumentieren, welche stabilen, öffentlich nutzbaren Echtzeit-Endpunkte (GTFS-RT / TRIAS) für Karlsruhe dauerhaft ohne Sonderfreigabe abrufbar sind.
- **Lokale Verlässlichkeit für kleine Displays:** Wartbare Abfahrtstafeln für Vereinsräume, Kulturorte, Schulen oder Wohnprojekte auf Basis von [KARLA](/projekte/karla-kvv), [F.A.R.T.](/projekte/fart-kvv) oder `kvv-departure-board`.

## Mitmachen

Du arbeitest mit GTFS, TRIAS, OpenStreetMap oder Echtzeitdaten – oder möchtest ein eigenes Tool rund um den Karlsruher Nahverkehr vorstellen? Schreib an [info@ok-lab-karlsruhe.de](mailto:info@ok-lab-karlsruhe.de) oder komm zu einem der nächsten [OK Lab Treffen](/events).
