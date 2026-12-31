---
title: Kommunale Haushalte Baden-Württemberg
date: '2017-04-28'
teaser: Maschinenlesbare Haushaltspläne für Baden-Württemberg.
image: /assets/images/projects/ka-kommunale-haushalte-bw/image.webp
imageAlt: 'Vorschaubild zum Projekt Kommunale Haushalte Baden-Württemberg (© OK Lab Karlsruhe)'
scope: internal
status: completed
category: 'Politik & Transparenz'
tags:
  - Haushalt
  - BW
repoUrl: https://github.com/CodeforKarlsruhe/kommunale-haushalte-bw
personIds:
  - torf
  - josef-attmann
organizationIds: []
datasetIds: []
relatedProjectIds:
  - rogl
  - verwaltungstracker
  - opendata-karlsruhe
externalLinks:
  - name: Städtevergleich Haushaltspläne (Tableau Public, Josef Attmann)
    url: >-
      https://public.tableau.com/app/profile/josef.attmann/viz/KommunaleHaushaltsplne/Main?publish=yes
press: []
featured: false
---

## Kommunale Finanzen transparent gemacht

Maschinenlesbare Haushaltspläne für Baden-Württemberg.

### Ziele & Hintergrund

Kommunale Haushaltspläne folgen in Baden-Württemberg einer festen Struktur aus dem Neuen Kommunalen Haushalts- und Rechnungswesen (NKHR). Damit Entwickler:innen, Verwaltungen und Interessierte nicht erst PDF-Dokumente zerlegen müssen, stellt das Repository die folgenden Grundlagen maschinenlesbar bereit:

- Kommunaler Produktplan Baden-Württemberg
- Verwaltungsvorschrift Produkt- und Kontenrahmen

Die Daten liegen als JSON, CSV und ODS vor und erleichtern Vergleiche, Auswertungen und eigene Visualisierungen über einzelne Kommunen hinweg.

### Weiterführende Arbeiten im OK Lab

Aufbauend auf derselben Fragestellung entstand im Lab später eine separate Aufbereitung des Karlsruher Doppelhaushalts 2019/2020 (Ergebnis- und Finanzrechnung `ikvs_ergrech`/`ikvs_finrech`, Teilhaushalte und Dezernatsverteilungsplan) als Power-BI-Anwendung samt erklärender Unterlagen. Ziel war es, Haushaltsdaten auch ohne Programmierkenntnisse auswertbar zu machen. Die Erfahrungen daraus wurden beim [rC3-Vortrag „Offene Daten für Viele zugänglich machen“ (2020)](https://media.ccc.de/v/rc3-2020-157-offene-daten-fr-viele-nutzbar-machen) vorgestellt. Ergänzend dazu vergleicht ein öffentliches [Tableau-Dashboard von Josef Attmann](https://public.tableau.com/app/profile/josef.attmann/viz/KommunaleHaushaltsplne/Main?publish=yes) kommunale Haushaltspläne über mehrere Städte hinweg (u. a. Karlsruhe, Münster und Potsdam).

### Screenshots

{% table %}
---

- ![Auszug der Verwaltungsvorschrift zum kommunalen Produkt- und Kontenrahmen Baden-Württemberg](/assets/images/projects/ka-kommunale-haushalte-bw/verwaltungsvorschrift.webp)
- ![GitHub-Repository CodeforKarlsruhe/kommunale-haushalte-bw](/assets/images/projects/ka-kommunale-haushalte-bw/repo.webp)
{% /table %}
