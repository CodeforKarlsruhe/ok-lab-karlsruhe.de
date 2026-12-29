---
title: 'BfN-Tagung: Generative KI im Naturschutz (Insel Vilm)'
teaser: >-
  Beitrag des OK Lab Karlsruhe zur „sprechenden Platane“ und dem
  RAG-Demonstrator auf der BfN-Tagung.
category: Vortrag
tags:
  - KI
  - Naturschutz
  - RAG
  - Umweltschutz
  - Gastauftritt
dates:
  - '2026-11-02'
  - '2026-11-03'
  - '2026-11-04'
  - '2026-11-05'
startTime: '18:00'
endTime: '09:00'
location: Internationale Naturschutzakademie Insel Vilm
image: /assets/images/events/bfn-ki-naturschutz-2026/image.webp
imageAlt: >-
  Martin Weis im Gespräch vor dem Poster „Dialog mit einer Platane: Wie man
  einen Baum zum Sprechen bringt“ auf der BfN-Tagung (© OK Lab Karlsruhe)
registrationOpen: false
personIds:
  - martin-weis
  - andreas-kugel
organizationIds:
  - bfn
projectIds:
  - platachat
externalLinks:
  - name: BfN-Tagungsseite
    url: https://www.bfn.de/veranstaltungen-ina/generative-kuenstliche-intelligenz-im-naturschutz-perspektiven-aus-forschung
  - name: Sprechende Platane (Live-Demo)
    url: https://llama.ok-lab-karlsruhe.de/platane/
  - name: RAG-Demonstrator (Live-Demo)
    url: https://llama.ok-lab-karlsruhe.de/ragdemo/
galleryImages:
  - image: /assets/images/events/bfn-ki-naturschutz-2026/poster-foto.webp
  - image: /assets/images/events/bfn-ki-naturschutz-2026/rag-konzept.webp
---

Auf der Tagung „Generative Künstliche Intelligenz im Naturschutz: Perspektiven aus Forschung und Praxis“ des Bundesamts für Naturschutz (BfN) auf der Insel Vilm stellte Martin Weis für das OK Lab Karlsruhe das Projekt der „sprechenden Platane“ vor. Das begleitende Poster entstand gemeinsam mit Andreas Kugel.

Die folgende Übersicht gibt den Inhalt des Tagungsposters und der zugehörigen Workshop-Notizen wieder. Das vollständige Foto des Posters und das Schema des RAG-Demonstrators finden sich in der Galerie unten.

## Poster: „Dialog mit einer Platane: Wie man einen Baum zum Sprechen bringt“

_Martin Weis (OK Lab Karlsruhe), Andreas Kugel (OK Lab Karlsruhe)_

### Eine sprechende Platane kommt nach Karlsruhe

In Karlsruhe entstanden Prototypen für eine sprechende Platane auf Basis generativer KI und Retrieval Augmented Generation (RAG). Erste Ideen und Umsetzungen gab es zuvor durch die KI-Ideenwerkstatt und auf der re:publica Berlin 2025, wo bereits mit einer Platane gesprochen werden konnte.

Weil sich Bürgerinnen und Bürger gegen die geplante Fällung alter Platanen in der Karlsruher Innenstadt engagiert hatten, passte die sprechende Platane als Anknüpfungspunkt in die lokale Debatte. Bestehende Ansätze wurden im OK Lab Karlsruhe als Prototyp umgesetzt und erweitert. In begleitenden Workshops mit Klimabündnis Karlsruhe, ZKM, UBA und BMUV erhielten Teilnehmende Einblicke in den Maschinenraum von Sprachmodellen, konnten mit Prompting, Kontext und zusätzlichen Datenquellen experimentieren und ihre Erfahrungen diskutieren.

### Technik

- Spracheingaben werden über Whisper (Speech-to-Text) in Text umgewandelt.
- Aktuelle Wetterdaten des Deutschen Wetterdienstes (Temperatur, Luftfeuchte, Niederschlag sowie Wochen- und Monatsmittel) werden regelmäßig abgerufen und dem Prompt mitgegeben.
- Das Sprachmodell `granite4.1` läuft auf einem kleinen VPS ohne GPU (reiner CPU-Betrieb).
- Antworten werden als Text und per PiperTTS als Sprache ausgegeben. Da die Umwandlung zwischen Sprache und Text derzeit nicht streamingfähig läuft, dauert jede Runde einen Moment.

### Workshop mit RAG-Demonstrator und Erkenntnisse

Im Hands-on-Workshop zeigten wir den Aufbau eines RAG-Systems Schritt für Schritt: Teilnehmende wählten vorgefertigte Personas und Avatare über System-Prompts aus, passten Prompts an, ließen passende Passagen aus kurzen vorgegebenen Dokumenten heraussuchen und übergaben Frage plus Kontext an das Sprachmodell.

Das direkte Ausprobieren kam auch bei technikfernen Menschen gut an und half, die Funktionsweise von Sprachmodellen besser einzuordnen. Neben vielen konkreten Rückfragen zur Technik entstanden Ideen für weitere Einsätze: in Museen (etwa im Naturkundemuseum), als interaktive Installation im Freien, für andere Themen der Umweltbildung (zum Beispiel Spinnen) sowie als Agentenwerkzeuge für Fachleute, etwa rund um das Baumkataster.

### Quellcode, Live-Anwendungen und Dank

Der entwickelte Quellcode darf für weitere Projekte genutzt und angepasst werden. Beide Anwendungen laufen online:

- [Sprechende Platane](https://llama.ok-lab-karlsruhe.de/platane/)
- [RAG-Demonstrator](https://llama.ok-lab-karlsruhe.de/ragdemo/)

Unser Dank für die Unterstützung gilt der KI-Ideenwerkstatt des Bundesministeriums für Umwelt, Klimaschutz, Naturschutz und nukleare Sicherheit (BMUKN), dem Klimabündnis Karlsruhe und dem ZKM.
