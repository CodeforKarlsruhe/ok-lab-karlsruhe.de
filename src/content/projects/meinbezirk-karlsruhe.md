---
title: MeinBezirk Karlsruhe
date: '2026-02-01'
teaser: >-
  Prototyp für eine bürgernahe Aufbereitung von Karlsruher
  Gemeinderatsentscheidungen – filterbar nach Lebenslage, Stadtteil und Anlass
  in Alltagssprache.
image: /assets/images/projects/meinbezirk-karlsruhe/image.webp
imageAlt: >-
  Screenshot der Startseite des Prototyps MeinBezirk Karlsruhe (© Manuel Köcher)
scope: external
status: active
category: Politik
tags:
  - RIS
  - Ratsinformationssystem
  - Transparenz
  - Kommunalpolitik
projectUrl: https://manuelkoecher-bit.github.io/meinbezirk-karlsruhe/
personIds: []
organizationIds: []
datasetIds:
  - ka-ris
relatedProjectIds:
  - ris-ki
  - gemeinderats-radar
  - desinformationssystem
  - neposoft-ratssuche
  - ris-hub-karlsruhe
externalLinks:
  - name: MeinBezirk Berlin (Vorbild von Igor Schwarzmann)
    url: https://igorschwarzmann.com/meinbezirk/
  - name: MeinBezirk Berlin auf GitHub
    url: https://github.com/igor/meinbezirk
  - name: Sitzungskalender Karlsruhe (offiziell)
    url: https://sitzungskalender.karlsruhe.de/db/ratsinformation/start
press: []
featured: false
---

## Überblick

**MeinBezirk Karlsruhe** ist ein unabhängiger Prototyp (Stand: Februar 2026), der zeigt, wie Entscheidungen des Karlsruher Gemeinderats statt in langen PDF-Protokollen direkt nach persönlicher Relevanz aufbereitet werden könnten. Der Leitgedanke der Startseite fasst das Problem knapp zusammen:

> „Jeden Monat tagt der Gemeinderat und entscheidet über Kitas, Radwege, Schulen, Mieten, Parks. Die Protokolle sind öffentlich — aber wer liest sie schon? MeinBezirk bringt diese Entscheidungen zu den Menschen, für die sie gemacht wurden.“

Die Seite ist ausdrücklich als **„Prototyp, kein offizielles Angebot“** gekennzeichnet (_Ein Bürger:innen-Konzept · 2026_) und versteht sich als anschauliche Demo dafür, wie verständliche Kommunalpolitik ohne Amtsdeutsch funktionieren kann.

## Konzept: In 3 Schritten zu relevanten Beschlüssen

Statt einer klassischen Dokumenten- oder Aktensuche folgt der Prototyp einem einfachen **3-Schritte-Prinzip**, bei dem Nutzerinnen und Nutzer zuerst auswählen, was sie im Alltag betrifft, dann nach Stadtteil oder Anlass eingrenzen und schließlich kompakte Zusammenfassungen samt Quellenlink erhalten.

## Filteroptionen im Prototyp

Die Oberfläche bietet drei kombinierbare Filterdimensionen:

{% table %}

- Filterdimension
- Verfügbare Kategorien

---

- **Lebenslage**
- `Eltern / Kita`, `Eltern / Schule`, `Mieter:in`, `Eigentümer:in`, `Radfahrer:in`, `Gewerbetreibende`, `Senior:in`, `Alle`

---

- **Stadtteil**
- `Innenstadt`, `Südstadt`, `Durlach`, `Mühlburg`, `Neureut`, `Oberreut`, `Grötzingen`, `Stadtweit`

---

- **Anlass**
- `Kita-Anmeldung`, `Schulanmeldung`, `Bauvorhaben`, `Radverkehr`, `Wohnen`, `Haushalt`

{% /table %}

## Inhalte & Funktionen der Demo

- **18 aufbereitete Meldungen:** Jede Karte zeigt Status und Datum des jeweiligen Vorgangs sowie eine kurze Zusammenfassung in Alltagssprache.
- **Abstimmungsergebnisse auf einen Blick:** Zu Beschlüssen werden die Ergebnisse nach _Ja_, _Nein_ und _Enthaltung_ kompakt ausgewiesen.
- **Direkte Quellenbindung:** PDF-Links verweisen zurück auf die Originalunterlagen im offiziellen [Sitzungskalender der Stadt Karlsruhe](https://sitzungskalender.karlsruhe.de/db/ratsinformation/start).
- **E-Mail-Abo-Vorschau:** Ein Vorschau-Bereich skizziert, wie Bürgerinnen und Bürger künftig gezielt Benachrichtigungen für ihre gewählten Themen und Stadtteile abonnieren könnten.

## Vorbild & verwandte Projekte

Konzeptionell ist MeinBezirk Karlsruhe inspiriert von [MeinBezirk Berlin](https://igorschwarzmann.com/meinbezirk/) von Igor Schwarzmann (Quellcode unter [github.com/igor/meinbezirk](https://github.com/igor/meinbezirk)).

Während sich MeinBezirk auf die bürgernahe **Filterung und Lesbarkeit** konzentriert, decken andere Projekte rund um den Karlsruher Datensatz [ka-ris](/daten/ka-ris) Suche, Analyse und technische Schnittstellen ab – darunter [RIS-KI](/projekte/ris-ki), [GemeinderatsRadar](/projekte/gemeinderats-radar), das [Desinformationssystem](/projekte/desinformationssystem) und die [Neposoft Ratssuche](/projekte/neposoft-ratssuche). Alle Zugänge und Standards bündelt der [RIS-Hub Karlsruhe](/projekte/ris-hub-karlsruhe).
