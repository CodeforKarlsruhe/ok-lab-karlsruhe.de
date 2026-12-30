---
title: Hat eigentlich jemand mal die Platanen gefragt?
date: '2025-11-14'
teaser: >-
  Wie man mit einem Umwelt-Chatbot und KI über Stadtgrün und Politik sprechen
  kann.
image: /assets/images/projects/platachat/image.webp
imageAlt: 'Projektgrafik „Hat eigentlich jemand mal die Platanen gefragt?“ (© OK Lab Karlsruhe)'
scope: internal
status: completed
category: Umwelt & Klima
tags:
  - KI
  - Chatbot
  - Stadtgrün
  - ZKM
  - Useum
  - Umweltschutz
projectUrl: https://llama.ok-lab-karlsruhe.de/platane/
repoUrl: https://github.com/digital-codes/platanapp
personIds:
  - martin-weis
  - andreas-kugel
organizationIds:
  - ok-lab-karlsruhe
  - ki-ideenwerkstatt
  - klimabuendnis-karlsruhe
  - klima-aktion-karlsruhe
datasetIds:
  - ka-baumkataster-data
  - zkm-besucherpfade
relatedProjectIds:
  - baumkataster
  - auenlaend
  - watering
externalLinks:
  - name: Frag die Platane (RAG Sprach-Interface)
    url: https://llama.ok-lab-karlsruhe.de/ragdemo/
  - name: Platanen-Timeline
    url: https://llama.ok-lab-karlsruhe.de/platane/#timeline
  - name: Quellcode RAG-Demonstrator (GitHub)
    url: https://github.com/digital-codes/rag_demo/
  - name: 'Vorbild: Sprechende Platane Berlin (kiwilab)'
    url: https://kiwilab.de/platane.html
  - name: KI-Ideenwerkstatt für Umweltschutz (ZUG)
    url: >-
      https://www.z-u-g.org/strategische-aufgaben/ki-ideenwerkstatt-umweltschutz/
press:
  - title: Hat eigentlich jemand mal die Platanen gefragt?
    outlet: ZKM | Zentrum für Kunst und Medien
    date: 14.11.2025
    teaser: >-
      Die „plaudernde Platane“ ist ein Projekt, das zeigt, wie Künstliche
      Intelligenz zur Erforschung und Interaktion mit der Umwelt eingesetzt
      werden kann.
    url: https://zkm.de/de/2025/11/hat-eigentlich-jemand-mal-die-platanen-gefragt
featured: true
---

## Die „plaudernde Platane“ – Ein Umwelt-Chatbot für gesellschaftliche Debatten

> "Kann ein Baum-Chatbot überhaupt Interessen vertreten – und falls ja, wessen?"

Wie man mit einem Umwelt-Chatbot und KI über Stadtgrün und Politik sprechen kann.

### Ziele & Hintergrund

- Habt ihr schon mal mit einem Baum gesprochen? Die „plaudernde Platane“ ist ein Projekt, das zeigt, wie Künstliche Intelligenz zur Erforschung und Interaktion mit der Umwelt eingesetzt werden kann.
- Im Gespräch mit dem Umwelt-Chatbot zeigen sich bekannte, aber auch überraschende Sichtweisen auf den Umwelt- und Klimaschutz. Mit einem Augenzwinkern beantworten wir dabei die Frage, wie nicht-menschliche Akteure an gesellschaftlichen oder politischen Debatten beteiligt werden können.
- Im Workshop im ZKM Useum entwickelten wir gemeinsam System-Prompts für eine „plaudernde Platane“ und experimentierten live mit verschiedenen Rollenklischees – vom humorvollen Stadtbaum über die nüchterne Urbanistin bis hin zum wütenden Umweltaktivisten.
- Anschließend wurde über Stadtgrün in Karlsruhe und die Frage diskutiert, wie ein Platanen-Chatbot konstruktiv in politische Debatten eingebracht werden kann.

### Kernfunktionen & Eigenschaften

- **Umwelt-KI:** Prompt-Design und Rollenmodellierung für non-humane Stakeholder.
- **Bürgerdialog:** Konstruktive Einbindung in kommunale Debatten über Stadtgrün.

### Technik & BfN-Tagung 2026

Die lokale Sprach-Pipeline wandelt gesprochene Fragen per Whisper in Text um, reichert den Prompt mit aktuellen Wetterdaten des Deutschen Wetterdienstes (inklusive Wochen- und Monatsmitteln) an, lässt das Sprachmodell `granite4.1` auf einem kleinen CPU-Server antworten und gibt die Antwort per PiperTTS wieder aus. Im Workshop ergänzt ein RAG-Demonstrator das Modell gezielt um kurzes Fachwissen.

![Architektur des RAG-Demonstrators für die sprechende Platane (© Martin Weis / OK Lab Karlsruhe)](/assets/images/projects/platachat/rag-konzept.webp)

![Martin Weis vor dem Poster „Dialog mit einer Platane“ auf der BfN-Tagung 2026 (© OK Lab Karlsruhe)](/assets/images/projects/platachat/bfn-poster.webp)

Ein ausführlicher Erfahrungs- und Werkstattbericht lief auf der [BfN-Tagung „Generative KI im Naturschutz“](/events/bfn-ki-naturschutz-2026) auf der Insel Vilm. Der Quellcode der Anwendung ([platanapp](https://github.com/digital-codes/platanapp)) und des [RAG-Demonstrators](https://github.com/digital-codes/rag_demo/) liegt offen auf GitHub; den Projektverlauf dokumentiert die [Platanen-Timeline](https://llama.ok-lab-karlsruhe.de/platane/#timeline). Als frühes Vorbild diente die [sprechende Platane des kiwilab in Berlin](https://kiwilab.de/platane.html).
