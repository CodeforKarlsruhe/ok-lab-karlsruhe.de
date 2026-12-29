---
title: OpenTrafficCam (OTCamera)
date: '2025-12-17'
teaser: >-
  Freies, datenschutzfreundliches DIY-Kamerasystem zur mobilen Verkehrszählung
  und Trajektorienanalyse (GPL-3.0).
image: /assets/images/projects/opentrafficcam/image.webp
imageAlt: >-
  Dokumentationsseite von OpenTrafficCam / OTCamera mit Hardware- und
  Funktionsübersicht (© OpenTrafficCam Contributors)
scope: external
status: active
category: Urban Data
tags:
  - Verkehr
  - Open Hardware
  - Open Source
  - Bildverarbeitung
  - Mobilität
projectUrl: https://opentrafficcam.org/OTCamera/
repoUrl: https://github.com/OpenTrafficCam/OTCamera
personIds: []
organizationIds: []
datasetIds: []
relatedProjectIds:
  - opentrafficmap
  - openbikesensor
  - cyclesense
externalLinks:
  - name: mFUND-Projektseite (BMV)
    url: >-
      https://www.bmv.de/SharedDocs/DE/Artikel/DG/mfund-projekte/opentrafficcam-live.html
  - name: GitHub-Organisation OpenTrafficCam
    url: https://github.com/OpenTrafficCam/
press: []
featured: false
---

## Offene Verkehrszählung per Kamera

**[OpenTrafficCam](https://opentrafficcam.org/OTCamera/)** entwickelt eine frei verfügbare Werkzeugkette für mobile, datenschutzfreundliche Verkehrserhebungen. Herzstück für die Aufnahme vor Ort ist **OTCamera**, ein wetterfestes Kamerasystem auf Basis günstiger Standardhardware.

### Bausteine der Pipeline

- **`OTCamera`:** Aufnahme per Knopf oder Weboberfläche, mit externem Akku laut Dokumentation bis zu eine Woche Dauerbetrieb. Eine überarbeitete Hardware-Revision ergänzt GPS, LTE, robuste Stromversorgung und Sabotageerkennung.
- **`OTVision`:** Objekterkennung und Trajektorien aus dem Videomaterial.
- **`OTAnalytics`:** Zählwerte, Abbiegeströme und Verkehrsanalysen.
- **`OTLabels`:** annotierte Trainingsdaten für eigene Auswertungen.

### Technik & Lizenz

OTCamera setzt auf **Raspberry Pi Zero W** (Übergang zu Zero 2W), Raspberry Pi OS und **Python**. Große Teile von Hard- und Software stehen unter der **GNU General Public License v3.0 (GPL-3.0)** bereit. Ergänzend informiert die [mFUND-Projektseite des BMV](https://www.bmv.de/SharedDocs/DE/Artikel/DG/mfund-projekte/opentrafficcam-live.html) über den Förderhintergrund.
