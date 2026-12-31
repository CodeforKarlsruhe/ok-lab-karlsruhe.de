---
title: Fragify & MeinAntrag
date: '2023-05-01'
teaser: >-
  Zwei Web-Werkzeuge von Project Insanity: Fragify erzeugt vorausgefüllte
  IFG-Links für FragDenStaat, MeinAntrag erstellt Anfrage-Vorlagen an
  Karlsruher Stadtratsfraktionen.
image: /assets/images/projects/fragify-meinantrag/image.webp
imageAlt: Fragify IFG Link Generator
scope: external
status: active
category: 'Politik & Transparenz'
tags:
  - IFG
  - FragDenStaat
  - Kommunalpolitik
  - Stadtrat
  - Open Government
projectUrl: https://fragify.project-insanity.org/
personIds: []
organizationIds:
  - project-insanity
relatedProjectIds:
  - fragdenstaat
  - kleineanfragen
externalLinks:
  - name: MeinAntrag (Vorlagen an Stadtratsfraktionen)
    url: https://meinantrag.project-insanity.org/
  - name: Fragify Quellcode
    url: https://git.project-insanity.org/onny/fragify
  - name: MeinAntrag Quellcode
    url: https://git.project-insanity.org/onny/MeinAntrag
---

Project Insanity betreibt zwei kleine, selbst gehostete Web-Werkzeuge für Anfragen an Behörden und Kommunalpolitik.

Fragify erzeugt vorausgefüllte Links für Anfragen nach dem Informationsfreiheitsgesetz (IFG) auf `FragDenStaat.de`. Über eine Behördensuche (abgefragt über `/api/publicbodies`), Betreff und Beschreibungstext entsteht ein teilbarer Anfrage-Link, der sich direkt weitergeben lässt. Der Quellcode liegt unter `git.project-insanity.org/onny/fragify`.

MeinAntrag richtet sich an Karlsruher Bürgerinnen und Bürger: Es erstellt Textvorlagen für Anfragen oder Anträge an die Stadtverwaltung und adressiert sie an eine ausgewählte Stadtratsfraktion (SPD, GRÜNEN, CDU, FDP/FW, Volt, DIE LINKE oder KAL). Laut Datenschutzhinweis werden Eingaben nicht dauerhaft auf dem Server gespeichert. Der Quellcode liegt unter `git.project-insanity.org/onny/MeinAntrag`.
