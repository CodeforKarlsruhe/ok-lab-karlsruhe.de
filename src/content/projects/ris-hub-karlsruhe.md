---
title: RIS-Hub Karlsruhe
date: '2026-12-22'
teaser: >-
  Übersicht offizieller Schnittstellen, lokaler Community-Werkzeuge,
  überregionaler Open-Source-Referenzen und offener Standardfragen rund um das
  Ratsinformationssystem (RIS) und OParl in Karlsruhe.
image: /assets/images/projects/ris-hub-karlsruhe/image.webp
imageAlt: >-
  Screenshot des offiziellen Ratsinformationssystems der Stadt Karlsruhe
  (sitzungskalender.karlsruhe.de)
scope: idea
status: idea
category: Politik
tags:
  - RIS
  - Ratsinformationssystem
  - OParl
  - Transparenz
  - Hub
  - Open Data
  - Civic Tech
  - Karlsruhe
personIds: []
organizationIds: []
datasetIds:
  - ka-ris
relatedProjectIds:
  - ris-ki
  - gemeinderats-radar
  - desinformationssystem
  - neposoft-ratssuche
  - meinbezirk-karlsruhe
  - ris-transparency-bot
  - verwaltungstracker
  - fragdenstaat
externalLinks:
  - name: Sitzungskalender Karlsruhe (offiziell)
    url: https://sitzungskalender.karlsruhe.de/db/ratsinformation/start
  - name: OParl-API Karlsruhe (web2)
    url: https://web2.karlsruhe.de/ris/oparl/system
  - name: OParl-API Karlsruhe (web1)
    url: https://web1.karlsruhe.de/ris/oparl/system
  - name: GRÜNE/Volt-Antrag zu maschinenlesbaren RIS-Dokumenten (PDF)
    url: https://web1.karlsruhe.de/ris/oparl/bodies/0001/downloadfiles/a/00668231.pdf
  - name: OParl-Spezifikation (Online-Ansicht)
    url: https://oparl.org/spezifikation/online-ansicht/
  - name: riski_munich (Open Source)
    url: https://it-at-m.github.io/riski/
  - name: MeinBezirk Berlin (Vorbild)
    url: https://igorschwarzmann.com/meinbezirk/
press: []
featured: false
---

## Ausgangslage: Öffentliche Ratsdaten, verstreute Zugänge

Vorlagen, Anträge, Tagesordnungen und Niederschriften des Karlsruher Gemeinderats und der Ortschaftsräte sind öffentlich zugänglich. Im amtlichen Sitzungskalender lassen sich Dokumente jedoch nur begrenzt komfortabel durchsuchen, thematisch filtern oder automatisiert weiterverarbeiten.

Gleichzeitig betreibt die Stadt Karlsruhe eine maschinenlesbare Schnittstelle nach dem offenen [OParl-Standard](https://oparl.org/). Auf dieser Basis sind im Umfeld des OK Lab Karlsruhe und darüber hinaus mehrere unabhängige Werkzeuge entstanden – mit sehr unterschiedlichen Schwerpunkten von schlichter Sitzungssuche über semantische KI-Recherche bis hin zu alltagssprachlichen Prototypen.

Dieser Hub bündelt geprüfte offizielle Zugänge, lokale Community-Projekte, überregionale Open-Source-Referenzen sowie offene Standard- und Wartungsfragen an einer Stelle. Alle verlinkten Ressourcen wurden auf Erreichbarkeit geprüft.

## Bestandsaufnahme: Schnittstellen, Projekte und Referenzen

Die folgende Tabelle gibt einen kompakten Einstieg in die wichtigsten Quellen und Werkzeuge rund um Ratsinformationssysteme in Karlsruhe und im deutschsprachigen Raum.

{% table %}

- Angebot
- Kategorie
- Zugang / Link
- Schwerpunkt & Status

---

- Sitzungskalender Karlsruhe
- Offiziell (KA)
- [sitzungskalender.karlsruhe.de](https://sitzungskalender.karlsruhe.de/db/ratsinformation/start)
- Amtliches Ratsinformationssystem der Stadt Karlsruhe

---

- OParl-API Karlsruhe
- Offiziell (KA)
- [web2](https://web2.karlsruhe.de/ris/oparl/system) · [web1](https://web1.karlsruhe.de/ris/oparl/system)
- Maschinenlesbare Schnittstelle nach OParl (beide Endpunkte erreichbar)

---

- [RIS-KI](/projekte/ris-ki)
- Lokal / Community
- [karlsruhe.ris-ki.de](https://karlsruhe.ris-ki.de) · [Demo](https://riski.ok-lab-karlsruhe.de/)
- Aktiv; semantische Suche und domänenspezifischer Wissensgraph

---

- [GemeinderatsRadar](/projekte/gemeinderats-radar)
- Lokal / Community
- [karlsruhe-oparl-viewer](https://maxliesegang.github.io/karlsruhe-oparl-viewer/)
- Aktiv; strukturierte Aufbereitung von Beratungen und Tagesordnungen

---

- [Desinformationssystem](/projekte/desinformationssystem)
- Lokal / Community
- [dis.delphi.tools](https://dis.delphi.tools/) · [GitHub](https://github.com/1612elphi/desinformationssystem)
- Aktiv; Ratsdokumente inkl. MCP-Endpunkt (`dis.delphi.tools/mcp`)

---

- [Neposoft Ratssuche](/projekte/neposoft-ratssuche)
- Lokal / Community
- [neposoft2.de/oklab/ris/start/1](https://neposoft2.de/oklab/ris/start/1)
- Aktiv; kompakte Suche nach Sitzungen, Gremien und Stichworten (mehrstädtefähig)

---

- [MeinBezirk Karlsruhe](/projekte/meinbezirk-karlsruhe)
- Lokal / Community
- [meinbezirk-karlsruhe](https://manuelkoecher-bit.github.io/meinbezirk-karlsruhe/)
- Prototyp (Feb. 2026); Alltagssprache, Filter nach Lebenslage, Stadtteil & Anlass

---

- [Transparenz-Bot](/projekte/ris-transparency-bot)
- Lokal / Idee
- [Projektidee](/projekte/ris-transparency-bot)
- Idee; automatische Benachrichtigungen zu neuen Beschlussvorlagen

---

- Poliscope (Karlsruhe)
- Kommerziell
- [poliscope.de](https://poliscope.de/ratsinformationssystem/karlsruhe-stadtkreis/08212)
- Kommerzielle kommunalpolitische Suchmaschine für Ratsinformationssysteme

---

- riski_munich
- Überregional (OSS)
- [riski.muenchen.de](https://riski.muenchen.de/) · [Doku](https://it-at-m.github.io/riski/)
- Open-Source-Referenz der Landeshauptstadt München (it@M)

---

- MeinBezirk Berlin
- Überregional (OSS)
- [igorschwarzmann.com](https://igorschwarzmann.com/meinbezirk/) · [GitHub](https://github.com/igor/meinbezirk)
- Konzeptionelles Vorbild für bürgernahe Bezirks- und Ratsinformationen

---

- [FragDenStaat](/projekte/fragdenstaat)
- Überregional
- [fragdenstaat.de](https://fragdenstaat.de/)
- Portal für Anfragen nach Informationsfreiheitsgesetzen

---

- Politik bei Uns
- Überregional
- [politik-bei-uns.de](https://politik-bei-uns.de/)
- Historisches Projekt; nicht mehr aktiv gepflegt

{% /table %}

### Offizielle Zugänge & Dokumente (Karlsruhe)

- **[Sitzungskalender der Stadt Karlsruhe](https://sitzungskalender.karlsruhe.de/db/ratsinformation/start):** Das amtliche Ratsinformationssystem mit Sitzungsterminen, Tagesordnungen, öffentlichen Vorlagen, Anlagen, Niederschriften und Livestream-Zugang.
- **OParl-API der Stadt Karlsruhe:** Über zwei erreichbare System-Endpunkte – [`web1.karlsruhe.de/ris/oparl/system`](https://web1.karlsruhe.de/ris/oparl/system) und [`web2.karlsruhe.de/ris/oparl/system`](https://web2.karlsruhe.de/ris/oparl/system) – lassen sich Körperschaften, Gremien, Personen, Sitzungen, Tagesordnungspunkte, Drucksachen und Datei-Links maschinenlesbar abrufen.
- **Antrag „Transparente Kommunalpolitik durch Chatbots und maschinenlesbare Dokumente“:** Öffentlicher Antrag von GRÜNE und Volt im Karlsruher Gemeinderat ([PDF direkt aus dem OParl-System](https://web1.karlsruhe.de/ris/oparl/bodies/0001/downloadfiles/a/00668231.pdf)), der den politischen Handlungsbedarf rund um Maschinenlesbarkeit und niedrigschwelligen Zugang zu Ratsdokumenten beleuchtet.
- **[Leitlinie Öffentlichkeitsbeteiligung Karlsruhe](https://beteiligung.karlsruhe.de/file/69a829fb0bc70aa4e30e7022):** Städtischer Rahmen für Beteiligung und Transparenz bei kommunalen Vorhaben.
- **Nachverarbeiteter Datensatz [`ka-ris`](/daten/ka-ris):** Aufbereitung der Karlsruher OParl-Daten inklusive heruntergeladener PDFs (rund 40.000 Dokumente), Markdown-Konvertierungen, Tabellenextraktionen, Sprachmodell-Zusammenfassungen, Embedding-Vektoren und rekonstruiertem relationalem Datenmodell (ca. 7 GB).

### Lokale & Community-Projekte (Karlsruhe)

- **[RIS-KI](/projekte/ris-ki)** ([karlsruhe.ris-ki.de](https://karlsruhe.ris-ki.de), [OK-Lab-Demo](https://riski.ok-lab-karlsruhe.de/), [GitHub](https://github.com/digital-codes/riski)): Kombiniert semantische Suche mit einem domänenspezifischen Wissensgraphen aus OParl-Daten, bestehenden Vokabularen und KI-gestützt erzeugten Ontologien. Bewusst ressourcensparend und lokal ausführbar.
- **[GemeinderatsRadar](/projekte/gemeinderats-radar)** ([Live-App](https://maxliesegang.github.io/karlsruhe-oparl-viewer/), [GitHub](https://github.com/maxliesegang/karlsruhe-oparl-viewer)): Aufbereitung und strukturierte Darstellung kommunaler Beratungen, Tagesordnungen und Dokumente auf OParl-Basis.
- **[Desinformationssystem](/projekte/desinformationssystem)** ([dis.delphi.tools](https://dis.delphi.tools/), [GitHub](https://github.com/1612elphi/desinformationssystem)): Aufbereitete Suche und Ansicht Karlsruher Ratsdokumente. Zusätzlich stellt das Projekt unter [`https://dis.delphi.tools/mcp`](https://dis.delphi.tools/mcp) einen **MCP-Endpunkt** bereit – Hinweis: Dies ist eine maschinelle Schnittstelle für KI-Clients (Model Context Protocol), keine reguläre HTML-Webseite für den Browser.
- **[Neposoft Ratssuche](/projekte/neposoft-ratssuche)** ([neposoft2.de/oklab/ris/start/1](https://neposoft2.de/oklab/ris/start/1)): Kompakte, mehrstädtefähige Suchoberfläche für OParl-Sitzungsdaten mit Jahrgangs-, Gremien- und Stichwortfilter (u. a. Karlsruhe und Heidelberg aktiv; München und Münster im Aufbau).
- **[MeinBezirk Karlsruhe](/projekte/meinbezirk-karlsruhe)** ([Live-Prototyp](https://manuelkoecher-bit.github.io/meinbezirk-karlsruhe/)): Bürger:innen-Konzept (Stand Februar 2026) mit 3-Schritte-Filterung nach Lebenslage, Stadtteil und Anlass, Kurzfassungen in Alltagssprache, Abstimmungsergebnissen, PDF-Quellenlinks und E-Mail-Abo-Vorschau.
- **[Transparenz-Bot für Gemeinderatsbeschlüsse](/projekte/ris-transparency-bot):** Projektidee für automatisierte Benachrichtigungen (z. B. per Matrix, Mastodon oder E-Mail), sobald neue Vorlagen zu abonnierten Stichworten erscheinen.
- **[VerwaltungsTracker Karlsruhe](/projekte/verwaltungstracker)** ([verwaltungstracker.de](https://verwaltungstracker.de/)): Zivilgesellschaftliches Nachbarprojekt, das über 60 kommunale Vorhaben in Karlsruhe und deren Planungsfortschritt über die reine Dokumentensuche hinaus verfolgt.
- **Poliscope** ([Karlsruhe Stadtkreis](https://poliscope.de/ratsinformationssystem/karlsruhe-stadtkreis/08212), [Produktbeschreibung](https://poliscope.de/leistungen/kommunalpolitische-suchmaschine)): **Kommerzielles** Such- und Monitoring-Angebot für kommunale Ratsinformationssysteme in Deutschland (kein Open-Source-Community-Projekt).

### Überregionale Projekte & Open-Source-Referenzen

- **`riski_munich` (München):** Produktiver KI-Assistent für das Münchner Ratsinformationssystem ([Web-App](https://riski.muenchen.de/), [Projektdokumentation](https://it-at-m.github.io/riski/)) von it@M, auf Basis der [Münchner OParl-1.0-Schnittstelle](https://www.muenchen-transparent.de/oparl/v1.0).
- **MeinBezirk Berlin:** Konzept und Open-Source-Referenz von Igor Schwarzmann ([Projektseite](https://igorschwarzmann.com/meinbezirk/), [GitHub](https://github.com/igor/meinbezirk)), das als direktes Vorbild für [MeinBezirk Karlsruhe](/projekte/meinbezirk-karlsruhe) diente.
- **Stadt Bonn OParl:** Offene Weiterverarbeitung der Bonner OParl-Daten auf Codeberg ([codeberg.org/machdenstaat/stadt-bonn-oparl](https://codeberg.org/machdenstaat/stadt-bonn-oparl)).
- **OParl Münster:** Öffentlicher OParl-Systemendpunkt der Stadt Münster ([oparl.stadt-muenster.de/system](https://oparl.stadt-muenster.de/system)), ebenfalls ein Beispiel für kommunale Schnittstellenpraxis.
- **`oparl-mcp-server`:** Open-Source-Server zur Anbindung von OParl-APIs über das Model Context Protocol ([github.com/jtwolfe/oparl-mcp-server](https://github.com/jtwolfe/oparl-mcp-server)) – interessant als Vergleichsansatz neben dem Karlsruher MCP-Endpunkt des Desinformationssystems.
- **[FragDenStaat](/projekte/fragdenstaat)** ([fragdenstaat.de](https://fragdenstaat.de/)): Plattform für Informationsfreiheitsanfragen – zentral, wenn Informationen nicht bereits proaktiv im RIS veröffentlicht werden.
- **Politik bei Uns** ([politik-bei-uns.de](https://politik-bei-uns.de/)): Bundesweite Ratsdaten-Plattform aus der Open-Knowledge-Community. **Hinweis:** Das Angebot wird aufgrund fehlender ehrenamtlicher Kapazitäten nicht mehr aktiv gepflegt, bleibt aber als historischer Referenzpunkt relevant.
- **Bundestag DIP** ([dip.bundestag.de](https://dip.bundestag.de/)): Dokumentations- und Informationssystem des Deutschen Bundestages als Vergleichsmaßstab für parlamentarische Metadaten und Volltextrecherche auf Bundesebene.
- **ALLRIS** ([cc-egov.de](https://www.cc-egov.de/)): Weit verbreitete kommerzielle Ratsinformationssoftware in deutschen Kommunen – hilfreich zum Verständnis verbreiteter Backend-Strukturen und Exportgrenzen.

### OParl-Standard & fachlicher Hintergrund

- **[OParl-Spezifikation (Online-Ansicht)](https://oparl.org/spezifikation/online-ansicht/):** Verbindliche Referenz für Datenmodell, Objektbeziehungen (`Body`, `Organization`, `Meeting`, `AgendaItem`, `Paper`, `Consultation`, `File`, `Person`) und Paginierung.
- **[OParl auf GitHub](https://github.com/OParl):** Öffentliche Repositories rund um Spezifikation, Validatoren und Werkzeuge.
- **[OKF Deutschland: Projekt OParl](https://okfn.de/projekte/oparl/):** Hintergrund zur Entstehung und zivilgesellschaftlichen Förderung des Standards.
- **[Blogbeitrag „Warum wir auch 2026 noch über Parlamentsdaten reden müssen“ (OKF, Juli 2026)](https://okfn.de/blog/2026/07/warum-wir-auch-2026-noch-%C3%BCber-parlamentsdaten-reden-m%C3%BCssen/):** Einordnung anhaltender Qualitäts-, Standardisierungs- und Betriebsfragen rund um offene Parlaments- und Ratsdaten.

## Vergleich: Welches Karlsruher Werkzeug wofür?

Die Karlsruher Community-Projekte lösen unterschiedliche Aufgaben und schließen sich nicht gegenseitig aus:

{% table %}

- Bedürfnis
- Passendes Werkzeug
- Stärke / Besonderheit

---

- Schnell nach Sitzungen, Gremien und Jahren blättern
- [Neposoft Ratssuche](/projekte/neposoft-ratssuche)
- Schlanke Oberfläche ohne KI, mehrstädtefähig (KA, HD u. a.)

---

- Themen und Zusammenhänge semantisch recherchieren
- [RIS-KI](/projekte/ris-ki)
- Wissensgraph + Ontologien + lokale Ausführbarkeit

---

- Strukturierte Beratungen und Tagesordnungen sichten
- [GemeinderatsRadar](/projekte/gemeinderats-radar)
- Klarer Viewer auf direkter OParl-Basis

---

- Dokumente lesen oder per KI-Client (MCP) anbinden
- [Desinformationssystem](/projekte/desinformationssystem)
- Websuche plus maschinenlesbarer MCP-Endpunkt

---

- Alltagssprachlicher Einstieg nach Lebenslage & Stadtteil
- [MeinBezirk Karlsruhe](/projekte/meinbezirk-karlsruhe)
- Zeigt UX-Potenzial mit Abstimmungsergebnissen & Abo-Vorschau

---

- Automatisch über neue Vorlagen informiert werden
- [Transparenz-Bot](/projekte/ris-transparency-bot)
- Geplante Idee für Matrix, Mastodon oder E-Mail

---

- Eigene Auswertungen, RAG-Prototypen oder Analysen bauen
- [Datensatz `ka-ris`](/daten/ka-ris)
- Volltexte (Markdown), Zusammenfassungen, Embeddings & SQL

{% /table %}

## Offene Standard-Lücken & Wartungsfragen

Aus dem praktischen Einsatz in Karlsruhe und anderen OParl-Kommunen zeigen sich wiederkehrende technische und organisatorische Herausforderungen, die sich kaum durch eine einzelne App allein lösen lassen:

- **Abstimmungsergebnisse im OParl-Standard:** Strukturierte Abstimmungsdaten (namentlich oder nach Fraktionen, Ja/Nein/Enthaltung) sind im Standard und in vielen kommunalen Ausspielungen nur lückenhaft abgebildet – oft stecken sie allein im Fließtext der Niederschrift.
- **Standardisierte Geodaten für Vorhaben und Bebauungspläne:** Kartenbasierte Zugänge (z. B. nach Stadtteil oder betroffenem Straßenzug) scheitern häufig daran, dass Vorlagen keine einheitlichen Geometrien oder Adressreferenzen mitliefern.
- **Anhang-Klassifikation & PDF-Qualität:** Vorlagen enthalten oft dutzende Anlagen mit uneinheitlichen Bezeichnungen, gescannten Tabellen oder grafischen Plänen. Eine saubere Einordnung (Beschlusstext, Gutachten, Finanzübersicht, Karte, Stellungnahme) erfordert bislang Heuristiken oder Nachverarbeitung.
- **Nachhaltige Wartung & Modularität:** Ehrenamtliche Projekte leben und sterben mit verfügbarer Zeit – das zeigt unter anderem das Auslaufen der aktiven Pflege von _Politik bei Uns_. Wiederverwendbare Bausteine (Importer, Parser, MCP-Server, Validatoren) und klare Schnittstellen senken den Betriebsaufwand für alle.
- **Zielgruppen & Nutzungsmetriken:** Ratsdaten sprechen sehr unterschiedliche Gruppen an – von Gemeinderatsmitgliedern über Lokaljournalismus und Bürgerinitiativen bis hin zu gelegentlich Interessierten. Offene Projekte profitieren davon, früh zu klären, welches Problem für welche Zielgruppe gelöst wird und wie Erfolg sinnvoll (datensparsam) gemessen werden kann.

## Mitmachen & Ansprechpersonen

Der RIS-Hub lebt von Austausch statt Doppelarbeit. Ob du Parser schreibst, UX-Konzepte testest, kommunale Vorlagen journalistisch auswertest oder einfach einen konkreten Anwendungsfall mitbringst – es gibt mehrere öffentliche Wege einzusteigen:

- **OK Lab Karlsruhe:** Komm zu einem der regelmäßigen [OK Lab Treffen](/events) oder schreib uns an [info@ok-lab-karlsruhe.de](mailto:info@ok-lab-karlsruhe.de), wenn du weitere Werkzeuge, Erfahrungswerte zur Karlsruher OParl-API oder Korrekturen für diese Übersicht beisteuern möchtest.
- **Direkt im Code mitwirken:** Viele beteiligte Projekte pflegen ihre Issues und Pull Requests offen auf GitHub – u. a. [RIS-KI](https://github.com/digital-codes/riski), [GemeinderatsRadar](https://github.com/maxliesegang/karlsruhe-oparl-viewer) und das [Desinformationssystem](https://github.com/1612elphi/desinformationssystem).
- **Interne Arbeitsnotizen:** Weiterführende Link- und Diskussionssammlungen des OK Lab liegen teamintern in der Nextcloud (öffentlich relevante Ergebnisse werden schrittweise hier im Hub und in den jeweiligen Projektseiten gepflegt).
- **Datenbasis nutzen:** Für eigene Experimente steht der aufbereitete Karlsruher Datensatz unter [`/daten/ka-ris`](/daten/ka-ris) bereit.
