---
title: SensorCity Explorer
date: '2023-09-01'
teaser: >-
  Community-Erkundungstool von Max Liesegang für das städtische
  SensorCity-Messnetz in Karlsruhe (Filter, Kartenansicht und Stationsdetails).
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
  - sensorcity-dashboard
  - sensor-community
  - ka-open-sense
  - umweltsensor-das-fest-2024
externalLinks:
  - name: Offizielles SensorCity Dashboard (Geoportal)
    url: https://geoportal.karlsruhe.de/sensorcity/Dashboard/
---

Der von Max Liesegang entwickelte **[KA SensorCity Explorer](https://maxliesegang.github.io/ka-sensorcity-explorer/)** (erstellt mit KERN UX) ist ein eigenständiges Community-Werkzeug, das die Daten des städtischen SensorCity-Netzwerks übersichtlich und filterbar aufbereitet. Dazu gehören rund **206 Live-Sensoren** für Wetter/Lufttemperatur (98), Bodensensoren (96), Regenschreiber (2) und Wasserstände (3).

Das offizielle Angebot der Stadt Karlsruhe ist getrennt als eigenes Projekt unter [SensorCity Dashboard (Stadt Karlsruhe)](/projekte/sensorcity-dashboard) beschrieben.

![KA SensorCity Explorer Dashboard](/assets/images/projects/sensorcity/explorer.webp)

### Technische Hintergründe & Datenquellen

Die SensorCity-Infrastruktur basiert auf einem Zenner Element IoT Backend zur Zeitreihenspeicherung. Ergänzend zum offiziellen Geoportal-Dashboard existiert ein bislang nicht aktiv beworbenes [Datenraum-Dashboard](https://usecases.datenraum-dev.karlsruhe.de/sensorikdashboard) auf Basis von Apache Superset, das manuelle Downloads und Exporte erlaubt.

In der Arbeit des OK Lab zeigen sich typische Hürden der bisherigen Schnittstellen. Die Element-IoT-API liefert durch Paginierung standardmäßig nur 10 Geräte pro Aufruf ohne expliziten `limit`-Parameter; zum Testen pflegt ein Lab-Mitglied eine [Bruno-Testkonfiguration](https://codeberg.org/MarWe/elementiot). Die inoffizielle Geodatenschnittstelle des Dashboards vergibt wechselnde `device_id`s, die nicht den Element-IDs entsprechen, sodass sich zeitliche Zusammenhänge zwischen Messreihen schwer nachvollziehen lassen; außerhalb von `_update`-Endpunkten fehlen zudem oft direkte Geometrien und Koordinaten liegen teils nur als `lat`/`lon`-Attribute vor. Eine frühere eigene Heatmap-Weboberfläche wurde eingestellt, nachdem der KA SensorCity Explorer den Großteil der Funktionen abdeckte. Statt einzelner Basis-Zeitreihen stehen eher Auswertungen über längere Zeiträume im Vordergrund.

### Diskussion um Standards & offene Lizenzen

Aus den Erfahrungen mit SensorCity leitet das OK Lab Anforderungen an eine langfristig nutzbare öffentliche Schnittstelle ab. Statt individueller Dashboard-Endpunkte kommen offene Geodaten- und IoT-Standards infrage, etwa WFS wie bei den DWD-Geodatendiensten oder die [OGC SensorThings API](https://www.ogc.org/standards/sensorthings/) (JSON, ggf. mit der STA+-Erweiterung für Citizen-Science-Netze). Als Beispiel dient die Hamburger IoT-Registry auf Basis des [FROST-Servers](https://suche.transparenz.hamburg.de/dataset/iot-registry-hamburg16); für Live-Streams wären ergänzend MQTT und für effiziente Massenexporte Formate wie GeoParquet denkbar.

Wie eine gemeinsame Plattform für amtliche und zivilgesellschaftliche Sensoren aussehen kann, zeigt das niederländische [samenmeten.nl-Datenportal](https://samenmeten.rivm.nl/dataportaal/), das unter anderem Daten von Sensor.Community zusammenführt. Bei der Lizenzierung steht neben der standardmäßig genutzten Datenlizenz Deutschland (Namensnennung, DL-DE-BY-2.0) auch eine lizenzfreie Alternative wie CC0 beziehungsweise DL-DE-ZERO-2.0 zur Debatte. Da reine Rohmessdaten in der Regel keine urheberrechtliche Schöpfungshöhe erreichen, erleichtert CC0 die automatische Weiterverarbeitung und Kombination mit anderen Datensätzen. Die rechtliche Zulässigkeit offener CC-Lizenzen für Behörden beleuchtet ein [Rechtsgutachten von Taylor Wessing im Auftrag von Wikimedia Deutschland (2024, PDF)](https://blog.wikimedia.de/wp-content/uploads/sites/9/Nutzung-von-Open-Data-Lizenzen-durch-die-oeffentliche-Hand-2.pdf).
