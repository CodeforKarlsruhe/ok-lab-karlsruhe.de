---
title: Traffic Sign Recognition (Rostock)
date: '2026-05-12'
teaser: >-
  Open-Source-Pipeline der Stadt Rostock zur KI-gestützten Erkennung von
  Verkehrszeichen aus 360°-Straßenaufnahmen (AGPL-3.0).
image: /assets/images/projects/rostock-trafficsign-recognition/image.webp
imageAlt: >-
  GitHub-Repository rostock/TrafficSignRecognition zur automatisierten
  Verkehrszeichenerkennung (© Stadt Rostock)
scope: external
status: active
category: Urban Data
tags:
  - Bildverarbeitung
  - KI
  - Verkehr
  - Open Source
  - Python
repoUrl: https://github.com/rostock/TrafficSignRecognition
personIds:
  - alexander-melde
organizationIds: []
datasetIds: []
relatedProjectIds:
  - rostock-datenwerft
  - panoramax
  - opentrafficcam
externalLinks:
  - name: Annotations-Doku für Verkehrszeichen
    url: >-
      https://github.com/rostock/TrafficSignRecognition/blob/main/annotation/all_traffic_signs/Readme.md
press: []
featured: false
---

## Verkehrszeichen aus Straßenbildern mit dem Kataster abgleichen

Das Work-in-Progress-Repository **[rostock/TrafficSignRecognition](https://github.com/rostock/TrafficSignRecognition)** der Stadt Rostock (unter Mitwirkung von Alexander Melde) entwickelt eine Pipeline, um Verkehrszeichen aus 360°-Befahrungsbildern automatisch zu erkennen und mit dem städtischen Verkehrszeichenkataster abzugleichen.

### Ablauf & Werkzeuge

- Vorverarbeitung und Filterung der Ausgangsbilder.
- Manuelle Annotation über **CVAT** mit Export im **YOLOv8 Segmentation 1.0**-Format.
- Aufbereitungs- und Statistikskripte für Trainingsdatensätze sowie Fine-Tuning vortrainierter **YOLO**-Modelle und Inferenz.

Der Code besteht vor allem aus **Python** und Shell-Skripten (Docker / Docker Compose) und steht unter der **AGPL-3.0-Lizenz**. Im Zusammenspiel mit freien Straßenbildern wie [Panoramax](/projekte/panoramax) bietet der Ansatz eine Blaupause für kommunale Bestandsprüfungen.
