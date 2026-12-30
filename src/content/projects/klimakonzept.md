---
title: Klimakonzept Karlsruhe
date: '2020-01-21'
teaser: Begleitung des Klimaschutzkonzepts 2030 der Stadt Karlsruhe.
image: /assets/images/projects/klimakonzept/image.webp
imageAlt: 'Visualisierung zum Projekt Klimakonzept Karlsruhe (© OK Lab Karlsruhe)'
scope: internal
status: completed
category: Umwelt & Klima
tags:
  - Klimaschutz
  - Konzept
  - Karlsruhe
projectUrl: >-
  https://presse.karlsruhe.de/db/stadtzeitung/jahr2019/woche30/klimaschutzkonzept_2030_gehandelt_wird_bereits_jetzt.html
personIds:
  - johannes-eickhold
  - andreas-kugel
  - sebastian-richter
  - martin-weis
organizationIds: []
datasetIds:
  - ka-klimadashboard-data
  - zeozweifrei-publikationen
relatedProjectIds:
  - klimadashboard
  - klimawatch
  - stadtplan-heisse-tage
externalLinks: []
---

## Gemeinsam für das Klima 2030

Begleitung des Klimaschutzkonzepts 2030 der Stadt Karlsruhe.

### Ziele & Hintergrund

Die Stadt Karlsruhe hat den Entwurf des Klimaschutzkonzepts 2030 in einem [Beteiligungsverfahren](https://beteiligung.karlsruhe.de/content/bbv/details/90/) der Bevölkerung vorgelegt. Das OK Lab Karlsruhe begleitete die zugehörigen Berechnungsmodelle und den Maßnahmenfortschritt in einem offenen Prozess – unter anderem im Programmpunkt _„Klimadaten und Klimakonzept“_ beim Open Data Day 2020 im ZKM.

### Aufbereitete Unterlagen & Prototyp

Für die Gemeinderatssitzung vom 28. April 2020 (Vorlage `2020_0296` samt Anlagen zu Potenzialen/Szenarien, Bürgerbeteiligung, Maßnahmenkatalog, Monitoring, Ressourcenbedarf sowie den Änderungsanträgen `2020_0461` und `2020_0488`) hat das Lab die Tabelle aus Anlage 5 in maschinenlesbare Formate (CSV/ODS) überführt. Sie umfasst 75 Maßnahmen in fünf Handlungsfeldern:

- **A:** Energieversorgung, Fernwärme, Tiefengeothermie, dezentrale Wärme und Solarenergie
- **B:** Städtische Planung, Politik und Sanierungsoffensive
- **C:** Klimaallianz, Netzwerk und Erfahrungsaustausch
- **D:** Mobilität, ÖPNV, Elektromobilität sowie Fuß- und Radverkehr
- **E:** Klimaneutrale Stadtverwaltung 2040, Förderung/Beratung und Öffentlichkeitsarbeit

Auf dieser Basis entstand im Mai 2020 ein erster ETL-Prototyp mit Pentaho Kettle, um die Handlungsfelder und den Maßnahmenkatalog automatisiert einzulesen. Die daraus hervorgegangenen Datengrundlagen fließen in den verknüpften Datensatz _Klimaschutzkonzept & Daten für Klima-Dashboard_ sowie in Folgeprojekte wie das Klimadashboard Karlsruhe ein.
