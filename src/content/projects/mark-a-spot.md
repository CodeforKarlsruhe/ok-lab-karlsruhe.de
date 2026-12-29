---
title: Mark-a-Spot (Open311 Mängelmelder)
date: '2026-12-08'
teaser: >-
  Freie, selbst hostbare Open311-Plattform auf Basis von Drupal 11 und Vue 3 /
  Nuxt für kommunale Mängelmelder (GPL-2.0).
image: /assets/images/projects/mark-a-spot/image.webp
imageAlt: >-
  GitHub-Repository civicpatches/mark-a-spot der Open311-Plattform Mark-a-Spot
  (© civicpatches / Mark-a-Spot)
scope: external
status: active
category: Civic Tech
tags:
  - Open Source
  - Verwaltung
  - Bürgerbeteiligung
  - Karte
  - PWA
repoUrl: https://github.com/civicpatches/mark-a-spot
personIds: []
organizationIds: []
datasetIds: []
relatedProjectIds:
  - ris-hub-karlsruhe
  - rostock-datenwerft
externalLinks:
  - name: Projektwebsite mark-a-spot.com
    url: https://www.mark-a-spot.com/
press: []
featured: false
---

## Offener Mängelmelder nach Open311-Standard

**[Mark-a-Spot](https://github.com/civicpatches/mark-a-spot)** (Release `11.9.2`) ist eine freie Open-Source-Plattform für kommunale Anliegen- und Mängelmeldungen. Bürgerinnen und Bürger können Schäden oder Hinweise mit Foto, Beschreibung und Kartenposition einreichen; Verwaltungen steuern Bearbeitung, Routing, Statusverfolgung und Auswertung im eigenen Backend.

### Schnittstellen & Architektur

- **Standards:** **Open311 GeoReport v2 API** sowie Drupal **JSON:API**.
- **Backend:** **Drupal 11** (PHP 8.3+/8.4, MySQL 8 oder MariaDB 10.6+, Search API, Drush).
- **Frontend:** entkoppelte PWA mit **Vue 3 / Nuxt.js**, TypeScript, Tailwind CSS, Pinia und **MapLibre**.
- **Betrieb & Lizenz:** selbst hostbar per Docker Compose / Nginx, mehrsprachig und unter der **GPL-2.0-Lizenz** veröffentlicht.
