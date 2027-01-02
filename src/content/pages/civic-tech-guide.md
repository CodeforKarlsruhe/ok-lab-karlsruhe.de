---
title: Leitfaden für gute Civic-Tech-Projekte
description: Praktischer Leitfaden, wie aus einer Idee in Karlsruhe ein nachhaltiges, offenes und gut dokumentiertes Civic-Tech-Projekt entsteht.
lastUpdated: Januar 2027
---

Du hast eine Idee für Karlsruhe, möchtest offene Daten verständlich machen oder ein bestehendes Werkzeug verbessern? Dieser Leitfaden fasst zusammen, was sich in unseren Treffen und Projekten bewährt hat — egal ob du gerade anfängst oder schon ein laufendes Repository mitbringst.

## 1. Klein starten, konkretes Problem lösen

Gute Civic-Tech-Projekte beginnen selten mit der großen Plattform, sondern mit einer klaren Alltagsfrage: _Wo fehlen Fahrradabstellplätze? Welche Haltestellen sind barrierefrei erreichbar? Was wurde im Gemeinderat zum Thema Hitze beschlossen?_

- **Zielgruppe benennen:** Wer soll das Ergebnis konkret nutzen (Bürgerinnen und Bürger, Initiativen, Journalismus, Verwaltung)?
- **Kleinsten nützlichen Schritt bauen:** Ein sauberer Prototyp oder eine gut filterbare Karte mit echten Daten bringt mehr als ein unfertiges Großprojekt.
- **Bestehendes prüfen:** Schau zuerst in unserem [Projektverzeichnis](/projekte) und bei den [Ideen-Hubs](/projekte#ideen) nach, ob jemand schon an einer ähnlichen Lösung arbeitet. Kooperation schlägt Doppelarbeit.

## 2. Offene Daten finden und Lizenzen sauber klären

Ohne verlässliche Datenquelle ist ein Projekt schwer zu pflegen.

- **Quellen sichten:** Unsere Sammlung unter [Offene Daten & Portale](/daten) bündelt Datensätze und Portale für Karlsruhe, Baden-Württemberg und Deutschland.
- **Lizenz prüfen:** Dokumentiere für jede Datenquelle die genaue Lizenz (zum Beispiel `CC0-1.0`, `CC BY 4.0`, `dl-de/by-2-0` oder `ODbL` bei OpenStreetMap) und halte nötige Quellenangaben direkt auf der Website oder in der App sichtbar.
- **Schnittstellen & Grenzen notieren:** API-Limits, fehlende stabile IDs oder manuelle Zwischenschritte gehören offen in die Dokumentation — das spart anderen später Stunden an Fehlersuche.
- **Wenn Daten fehlen:** Öffentliche Daten können nach dem Landesinformationsfreiheitsgesetz (LIFG BW) angefragt werden, etwa über [FragDenStaat](https://fragdenstaat.de/). Komm damit gerne zu einem unserer Treffen.

## 3. Offen, datensparsam und barrierefrei bauen

Damit andere mithelfen, das Projekt nachnutzen oder später übernehmen können, helfen ein paar einfache Grundregeln:

- **Freie Lizenz wählen:** Veröffentliche den Quellcode unter einer anerkannten Open-Source-Lizenz (etwa `MIT`, `Apache-2.0`, `EUPL-1.2` oder `GPL-3.0`) und Inhalte möglichst unter `CC BY 4.0`. Der Standard [REUSE](https://reuse.software/) hilft dabei, Lizenz- und Urheberrechtsangaben direkt pro Datei maschinenlesbar zu hinterlegen. Für öffentlich finanzierte Software formuliert die Kampagne [Public Money? Public Code!](https://publiccode.eu/de/) das zugrundeliegende Prinzip.
- **Verständliches README:** Erkläre in wenigen Absätzen, was das Projekt tut, welche Daten es nutzt, wie man es lokal startet und wen man bei Fragen erreicht. Ein aktueller Screenshot erleichtert den Einstieg sofort.
- **Datenschutz & kein Tracking:** Baue datensparsam. Verzichte möglichst auf Cookies, Analyse-Skripte, Login-Zwang und unnötige externe Einbettungen. Schriftarten und Medien lassen sich meist problemlos lokal ausliefern.
- **Barrierefreiheit mitdenken:** Aussagekräftige Alternativtexte für Bilder, guter Kontrast, Tastaturbedienbarkeit und verständliche Sprache helfen allen Besuchenden.
- **Keine Geheimnisse im Code:** Passwörter, API-Keys und private Zugänge gehören nie in ein öffentliches Repository.

## 4. Feedback holen, sichtbar machen und langfristig denken

Civic Tech lebt vom Austausch vor Ort und von klaren Erwartungen beim Betrieb.

- **Früh zeigen:** Bring auch unfertige Skizzen oder erste Auswertungen zum offenen [Lab-Treffen](/about#treffen), zu _OK Lab HACKT@Entropia_ oder zu den jährlichen [Open Data HackDays](/events).
- **Realistischen Status setzen:** Projekte dürfen klein bleiben oder nach einer Pilotphase enden. Dokumentiere ehrlich, ob etwas **aktiv**, **abgeschlossen**, eine **Idee** oder **archiviert** ist — ein ehrlicher Archiv-Hinweis ist wertvoller als eine kommentarlos abgeschaltete Seite.
- **Übergabe erleichtern:** Hinterlege den Quellcode an einem auffindbaren Ort (z. B. GitHub oder Codeberg) und trenne nach Möglichkeit Zugänge von Einzelpersonen.
- **Verantwortung transparent machen:** Kennzeichne klar, wer das Projekt pflegt und unter welcher Stelle Fragen oder Fehler gemeldet werden können.

## 5. Einstiegswissen & freie Werkzeuge

Wer sich tiefer einarbeiten oder Daten direkt praktisch ausprobieren möchte, findet hier bewährte offene Anlaufstellen und Werkzeuge:

### Einstiegs- & Verwaltungswissen

- **[OKFN Open Data Knowledge Hub](https://opendata.okfn.de/)** und **[GitHub-Organisation der OKF Deutschland](https://github.com/okfde):** Grundlagen, Projekte und Quellcode der Open Knowledge Foundation Deutschland.
- **[The Open Data Handbook](https://opendatahandbook.org/):** Internationales Einführungswerk der Open Knowledge Foundation zu Konzept, Recht und Praxis offener Daten.
- **[ABC der Offenheit (PDF, 2019, CC BY-SA 4.0)](https://upload.wikimedia.org/wikipedia/commons/a/a9/ABC_der_Offenheit_-_Brosch%C3%BCre_%282019%29.pdf):** Kompakte Broschüre von Wikimedia Deutschland und OKF Deutschland zu Begriffen rund um Open Data, Open Source und freies Wissen.
- **[CorrelAid Bildungsressourcen](https://correlaid.org/bildung):** Praxisnahe Lernmaterialien zu Datenanalyse, R, Python und gemeinwohlorientierten Datenprojekten.
- **Verwaltung & Standards:** [BVA / CCOD Wissensbibliothek Open Data](https://www.bva.bund.de/DE/Services/Behoerden/Beratung/OpenData/Wissensbibliothek/vorlagen-hilfsmittel_node.html) (Vorlagen und Hilfsmittel), das [openCode Open-Data-Forum](https://discourse.opencode.de/c/opendata/755) und der Metadatenstandard [DCAT-AP.de](https://www.dcat-ap.de/).

### Freie Daten- & Geodaten-Werkzeuge

- **Geodaten & Karten:** [uMap](https://umap.openstreetmap.de/) für interaktive Webkarten ohne Programmierung, [Overpass Turbo](https://overpass-turbo.eu/) für gezielte OpenStreetMap-Abfragen, [OSM Apps](https://osm-apps.org/) als Übersicht sowie QGIS, QField und PostGIS.
- **Prüfung, Analyse & Visualisierung:** [Open Data Editor](https://opendataeditor.okfn.org/documentation/welcome) zum Prüfen tabellarischer Daten, [Orange Data Mining](https://orangedatamining.com/), [KNIME](https://www.knime.com/platform) und das [Data Viz Project](https://100.datavizproject.com/) als Nachschlagewerk für Diagrammtypen.

## 6. Dein Projekt ins regionale Verzeichnis aufnehmen

Du betreust ein offenes Civic-Tech-Projekt rund um Karlsruhe (oder kennst eines, das noch fehlt)? Wir sammeln sowohl eigene Projekte aus dem Lab als auch empfehlenswerte externe Projekte unter [/projekte](/projekte#verwandte).

Schreib uns einfach an [info@ok-lab-karlsruhe.de](mailto:info@ok-lab-karlsruhe.de) mit folgenden Angaben:

- Projektname und Kurzbeschreibung (2–3 Sätze: Ziel, Nutzen, Zielgruppe)
- Link zur Live-Anwendung / Demo und (falls vorhanden) zum Quellcode
- Datenquellen und Lizenzen (Code und Daten)
- Aktueller Status (`aktiv`, `abgeschlossen`, `Idee` oder `archiviert`)
- Wer dahintersteht (Name/Team/Organisation) und ob wir einen Screenshot nutzen dürfen

Die Kurzfassung für unsere eigenen Redaktions- und PR-Abläufe findest du in den [Beitragsrichtlinien auf GitHub](https://github.com/CodeforKarlsruhe/ok-lab-karlsruhe.de/blob/main/CONTRIBUTING.md).
