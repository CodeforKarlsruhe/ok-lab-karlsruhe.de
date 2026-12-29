---
title: QGIS Deepness (Model ZOO)
date: '2025-10-28'
teaser: >-
  Apache-2.0-lizenziertes QGIS-Plugin mit vortrainierten ONNX-KI-Modellen für
  Fernerkundung, Gebäudeschutz, PV-Erkennung und Baumkronen.
image: /assets/images/projects/qgis-deepness/image.webp
imageAlt: >-
  Dokumentation des Deepness Model ZOO für das QGIS-Plugin Deepness (©
  Przemysław Aszkowski & Bartosz Ptak, Apache 2.0)
scope: external
status: active
category: Open Data
tags:
  - QGIS
  - KI
  - Geodaten
  - Bildverarbeitung
  - Open Source
  - Solar
projectUrl: >-
  https://qgis-plugin-deepness.readthedocs.io/en/latest/main/main_model_zoo.html
personIds: []
organizationIds: []
datasetIds: []
relatedProjectIds:
  - openpv
  - rostock-trafficsign-recognition
externalLinks: []
press: []
featured: false
---

## Vortrainierte KI-Modelle direkt in QGIS ausführen

Das **[QGIS-Plugin Deepness](https://qgis-plugin-deepness.readthedocs.io/en/latest/main/main_model_zoo.html)** (entwickelt von Przemysław Aszkowski und Bartosz Ptak, PUT Vision) bringt Deep-Learning-Modelle im **ONNX-Format** direkt in QGIS, ohne dass eigene Trainingspipelines nötig sind.

### Kategorien im Model ZOO

- **Segmentierung:** u. a. Solar-PV-Anlagen, Gebäude, Straßen, Landbedeckung (inkl. Sentinel-2), Lärmschutzwände und Waldbrandrisiko.
- **Objekterkennung:** Baumkronen (_Tree-Tops Detection_), Fahrzeuge, Flugzeuge, Öltanks und Abfallflächen.
- **Super-Resolution & Regression:** Bildvergrößerung (RDN, HAT X2/X3/X4) sowie weitere Auswertungsmodelle auf Basis von UNet++, DeepLabV3+, ConvNeXt und YOLOv5–v9.

Das Plugin steht unter der **Apache License 2.0**.
