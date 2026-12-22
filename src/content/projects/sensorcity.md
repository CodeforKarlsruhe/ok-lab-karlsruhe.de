---
title: SensorCity Explorer
date: '2023-09-01'
teaser: >-
  Erkundungstool für Umwelt- und Feinstaub-Sensoren im Stadtgebiet Karlsruhe
  sowie offizielles Dashboard für städtische Sensoren.
image: /assets/images/projects/sensorcity/image.webp
imageAlt: SensorCity Explorer Karlsruhe Live Demo
scope: external
status: active
category: Umwelt & Klima
tags:
  - Sensoren
  - Feinstaub
  - SensorCity
  - Open Data
  - Karlsruhe
projectUrl: https://maxliesegang.github.io/ka-sensorcity-explorer/
repoUrl: https://github.com/maxliesegang/ka-sensorcity-explorer
personIds:
  - max-liesegang
organizationIds:
  - stadt-karlsruhe-liegenschaftsamt
datasetIds:
  - ka-umweltdaten
relatedProjectIds:
  - sensor-community
  - ka-open-sense
  - umweltsensor-das-fest-2024
externalLinks:
  - name: Offizielles SensorCity Dashboard (Geoportal)
    url: https://geoportal.karlsruhe.de/sensorcity/Dashboard/
---

Erkundungstool für Umwelt- und Feinstaub-Sensoren im Stadtgebiet Karlsruhe. Der von Max Liesegang entwickelte [KA SensorCity Explorer](https://maxliesegang.github.io/ka-sensorcity-explorer/) macht Daten aus dem städtischen SensorCity-Netzwerk interaktiv durchsuchbar – darunter rund 200 Live-Sensoren für Lufttemperatur, Pegelstände an Pfinz, Alb und Maxau, Regenschreiber, Bodensensoren und Wasserstände.

![KA SensorCity Explorer Dashboard](/assets/images/projects/sensorcity/explorer.webp)

### Technische Hintergründe & Datenquellen

Die SensorCity-Infrastruktur basiert auf einem Zenner Element IoT Backend zur Zeitreihenspeicherung. Ergänzend zum offiziellen Geoportal-Dashboard existiert ein noch nicht aktiv beworbenes [Datenraum-Dashboard](https://usecases.datenraum-dev.karlsruhe.de/sensorikdashboard) auf Basis von Apache Superset, das manuelle Downloads und Exporte erlaubt.

In der praktischen Nutzung durch das OK Lab zeigen sich typische Hürden der bisherigen Schnittstellen:

- **Element-IoT-API:** Standardmäßig liefert die Abfrage durch Paginierung nur 10 Geräte pro Aufruf (ohne expliziten `limit`-Parameter). Zum Testen der Schnittstelle pflegt ein Lab-Mitglied eine [Bruno-Testkonfiguration](https://codeberg.org/MarWe/elementiot).
- **Inoffizielle Geodatenschnittstelle:** Die vom Dashboard genutzte Schnittstelle vergibt wechselnde `device_id`s, die nicht den Element-IDs entsprechen. Dadurch lässt sich schwer nachvollziehen, welche Messreihen zeitlich zusammengehören. Zudem fehlen außerhalb von `_update`-Endpunkten oft direkte Geometrien; Koordinaten stehen teils nur als `lat`/`lon`-Attribute bereit.
- **Frühere Prototypen:** Eine eigene Heatmap-Weboberfläche wurde eingestellt, nachdem der KA SensorCity Explorer den Großteil der gewünschten Funktionen abdeckte. Geplant ist eher ein Fokus auf Auswertungen über längere Zeiträume statt nur einzelner Basis-Zeitreihen.

### Diskussion um Standards & offene Lizenzen

Aus den Erfahrungen mit SensorCity leitet das OK Lab Anforderungen an eine langfristig nutzbare öffentliche Schnittstelle ab:

- **Standardisierte APIs:** Statt individueller Dashboard-Endpunkte werden offene Geodaten- und IoT-Standards diskutiert – etwa WFS (wie bei den DWD-Geodatendiensten) oder die [OGC SensorThings API](https://www.ogc.org/standards/sensorthings/) (JSON, ggf. mit der STA+-Erweiterung für Citizen-Science-Netze). Als Praxisbeispiel dient die Hamburger IoT-Registry auf Basis des [FROST-Servers](https://suche.transparenz.hamburg.de/dataset/iot-registry-hamburg16). Für Live-Streams wären ergänzend MQTT und für effiziente Massenexporte Formate wie GeoParquet denkbar.
- **Einbindung von Bürgermessnetzen:** Wie eine gemeinsame Plattform für amtliche und zivilgesellschaftliche Sensoren aussehen kann, zeigt das niederländische [samenmeten.nl-Datenportal](https://samenmeten.rivm.nl/dataportaal/), das unter anderem Daten von Sensor.Community zusammenführt.
- **Lizenzierung:** Im Austausch über das Transparenzportal wird abgewogen zwischen der standardmäßig genutzten Datenlizenz Deutschland – Namensnennung (DL-DE-BY-2.0) und lizenzfreien Alternativen wie CC0 (bzw. DL-DE-ZERO-2.0). Da reine Rohmessdaten in der Regel keine urheberrechtliche Schöpfungshöhe erreichen, erleichtert CC0 die automatische Weiterverarbeitung und Kombination mit anderen Datensätzen deutlich.
