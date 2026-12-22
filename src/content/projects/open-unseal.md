---
title: OpenUnseal – Entsiegelungskarte
date: '2026-11-30'
teaser: >-
  Gemeinschaftliche Open-Source-Entsiegelungskarte (PPGIS) für Deutschland zum
  Kartieren, Bewerten und Exportieren möglicher Entsiegelungsflächen.
image: /assets/images/projects/open-unseal/image.webp
imageAlt: >-
  Kartenansicht von OpenUnseal mit vorgeschlagenen Entsiegelungsflächen,
  Filtern und Legende (OpenFreeMap / OpenStreetMap / BKG VG250, © Severin
  Brochhagen)
scope: external
status: active
category: Umwelt & Klima
tags:
  - Entsiegelung
  - Klimaanpassung
  - PPGIS
  - GeoJSON
  - Open Source
projectUrl: https://app.open-unseal.de/
repoUrl: https://github.com/severinbro/Unseal
personIds:
  - severin-brochhagen
organizationIds: []
datasetIds: []
relatedProjectIds:
  - stadtplan-heisse-tage
  - watering
  - klimakonzept
externalLinks:
  - name: GeoJSON-Export aller Flächen (ODbL 1.0)
    url: https://app.open-unseal.de/api/v1/polygons/export.geojson
press: []
featured: false
---

OpenUnseal ist ein freies Partizipations-GIS (PPGIS) als installierbare Web-App (PWA, Deutsch und Englisch) von Severin Brochhagen (Hochschule Mainz). Auf der bundesweiten Karte können Bürgerinnen und Bürger versiegelte Flächen wie Asphalt, Beton oder Pflaster vorschlagen, die sich für eine Entsiegelung eignen. Auch erste Einträge aus Karlsruhe sind bereits enthalten, weshalb das Projekt als Impuls für die Open Data HackDays 2027 dient.

### Funktionen

Neue Vorschläge entstehen in einem zweistufigen Dialog: Zuerst wird ein Umriss zwischen 2 und 20.000 m² eingezeichnet, anschließend folgen Oberflächenart, Notizen und optionale Vor-Ort-Fotos. Beim Hochladen entfernt der Server alle EXIF-, XMP- und IPTC-Metadaten, konvertiert das Bild nach WebP und prüft vorher nur im Speicher (mit 3 m Toleranz), ob die GPS-Position im Polygon liegt. Community-Bewertungen (`Echt`/`Fake`) helfen zusätzlich bei der Einordnung.

Abstimmungen (`+1`/`−1`) werden je Gemeinde über die BKG-VG250-Grenzen normalisiert, damit kleinere Kommunen nicht neben Großstädten untergehen. Filter trennen unter anderem `Neu (7 Tage)`, `Etabliert`, `Prüfen`, `Wird entsiegelt`, `Entsiegelt` und `Hilfe gesucht` für zeitlich befristete Aufrufe auf Privatflächen. Neben der Kartenansicht mit zuschaltbaren DOP20-Luftbildern aller 16 Bundesländer gibt es einen Feed sowie optionale pseudonyme Direktnachrichten (ohne öffentliche E-Mail-Adressen). Alle Flächen stehen direkt als RFC-7946-GeoJSON für QGIS oder eigene GIS-Analysen zum Abruf bereit.

### Lizenzen & Datenquellen

Der Quellcode ist getrennt lizenziert: Backend und Repository-Wurzel stehen unter `AGPL-3.0-or-later`, die PWA (`apps/mobile`) und die gemeinsamen Pakete (`packages/shared`) unter `MPL-2.0`. Für Inhalte gelten offene Datenlizenzen: `CC0 1.0` für eigene Polygongeometrien und Notizen, `ODbL 1.0` für den gesammelten GeoJSON-Export und `CC BY 4.0` für Fotos und Kommentare.

Die Karte nutzt OpenFreeMap/OpenStreetMap, Verwaltungsgrenzen des BKG (`VG250`, `dl-de/by-2-0`), Natural Earth sowie amtliche DOP20-Luftbilddienste der Bundesländer. OpenUnseal ist ein eigenständiges Open-Source-Projekt und steht in keiner Verbindung zum europäischen Forschungsverbund `unseal.eu`.
