---
title: Ein gemeinsamer Kalender für Karlsruhe
date: '2026-12-16'
teaser: >-
  Idee für eine offene Datendrehscheibe und Meta-Übersicht, die Karlsruhes
  verstreute Veranstaltungskalender über Standards wie iCal, RSS, ActivityPub
  und MCP zusammenführt.
image: /assets/images/projects/karlsruhe-event-kalender/image.webp
imageAlt: Screenshot des offiziellen Veranstaltungskalenders der Stadt Karlsruhe (kalender.karlsruhe.de)
scope: idea
status: idea
category: Open Data
tags:
  - Kalender
  - Events
  - Open Data
  - Fediverse
  - Civic Tech
  - Karlsruhe
personIds: []
organizationIds: []
datasetIds: []
relatedProjectIds:
  - faecher-app
  - lokal-app
  - keep-karlsruhe-boring
  - events-karlsruhe-social
  - karlsunruh
externalLinks:
  - name: Veranstaltungskalender der Stadt Karlsruhe
    url: https://kalender.karlsruhe.de/db/termine
  - name: RSS-Feed Stadtkalender Karlsruhe
    url: https://kalender.karlsruhe.de/db/termine/rss
  - name: Open-Data-Datensatz Veranstaltungskalender (Transparenzportal)
    url: https://transparenz.karlsruhe.de/dataset/veranstaltungskalender-stadt-karlsruhe
  - name: KIT Veranstaltungskalender
    url: https://www.kit.edu/kit/veranstaltungen.php
  - name: ZKM Veranstaltungskalender
    url: https://zkm.de/de/kalender
  - name: Boudicca.Events (Open-Source-Vorbild)
    url: https://boudicca.events/search
press: []
featured: false
---

## Ausgangslage: Viele Kalender, kein vollständiger Überblick

In Karlsruhe gibt es eine lebendige Veranstaltungslandschaft – doch Termine sind über dutzende Portale, Institutionswebsites, unabhängige Community-Kalender, Location-Seiten und Instagram-Kanäle verstreut. Veranstaltende müssen ihre Termine oft an mehreren Stellen doppelt eintragen, während Bürgerinnen und Bürger je nach genutzter Plattform ganze Szenen oder Formate verpassen. Auch städtische oder Community-Apps wie die [Karlsruhe.App](/projekte/karlsruhe-app) und [Karlsruhe Kompass](/projekte/ka-kompass) bilden jeweils nur Teilbereiche des Angebots ab.

## Bestandsaufnahme: Karlsruher Veranstaltungskalender

Die folgende Übersicht bündelt zentrale offizielle, akademische, subkulturelle und redaktionelle Kalender in Karlsruhe sowie deren geprüfte Links und technische Offenheit.

{% table %}

- Kalender
- Fokus
- Offene Schnittstellen / Technik

---

- [Fächer App (Events Karlsruhe)](/projekte/faecher-app)
- Breiter Event-Mix inkl. Clubs, Flohmärkte & Instagram-Kollektiven
- PWA / iOS-App, KI-Extraktion, Einzel-`.ics` (kein globaler Feed)

---

- [LOKAL (Karlsruhe)](/projekte/lokal-app)
- Konzerte, Märkte, Partys, Workshops & Meetups
- Web, iOS & Android; MCP-Endpunkt (`lokalapp.co/mcp`)

---

- [Keep Karlsruhe Boring](/projekte/keep-karlsruhe-boring)
- Autonome Kultur- & Polit-Agenda, Subkultur, Vorträge
- Gancio (Open Source), ActivityPub, `/feed/rss`, `/feed/ics`

---

- [Events Karlsruhe Social](/projekte/events-karlsruhe-social)
- Unabhängiger Community-Kalender für die Region Karlsruhe
- Gancio (Open Source), ActivityPub, `/feed/rss`, `/feed/ics`

---

- [KarlsUNRUH](/projekte/karlsunruh)
- Linke Politik, Subkultur & Konzerte
- LAUTI (AGPL-3.0), `/rss`, `/ical`, Importer auf Codeberg

---

- [Flux Events (Mobilizon)](https://events.flux-ka.de/events/calendar)
- Hochschulgruppen, neurodivergente & offene Community-Events
- Mobilizon (Open Source), ActivityPub, RSS/Atom, ICS/WebCal

---

- [Stadt Karlsruhe Kalender](https://kalender.karlsruhe.de/db/termine)
- Offizieller Stadtkalender (Kultur, Sport, Stadtleben, Märkte)
- RSS-Feed (`/db/termine/rss`) & Einzel-iCal; im Transparenzportal gelistet

---

- [KIT Veranstaltungskalender](https://www.kit.edu/kit/veranstaltungen.php)
- Öffentliche Vorträge, Tagungen & Campus-Events
- Web-Kalender (zzgl. WebCal im Campus-Portal für Studierende)

---

- [ZKM Veranstaltungskalender](https://zkm.de/de/kalender)
- Medienkunst, Ausstellungen, Performances, Konferenzen
- Web-Kalender des ZKM

---

- [Konzerte in Karlsruhe](https://konzerte-in-karlsruhe.de/)
- Konzerte von Studierenden- & Kulturvereinen (ohne `www.` aufrufen; aktuell 0 Einträge, kein Impressum)
- Web-App mit `calendar.ics` und `/api/concerts`

{% /table %}

### Community-, Civic-Tech- & Fediverse-Kalender

- **[Fächer App (Events Karlsruhe)](/projekte/faecher-app)** (`faecherapp.de/karlsruhe`): Privates, werbefreies Projekt, das neben dem Stadtkalender und Spielstätten insbesondere Events aus Instagram-Kanälen lokaler Kollektive und Pop-ups per KI ausliest (PWA, iOS-App, Einzel-`.ics`).
- **[LOKAL (Karlsruhe)](/projekte/lokal-app)** (`lokalapp.co/karlsruhe`): Kostenlose, werbefreie Event-App aus Karlsruhe (Web, iOS & Android) mit automatischer Event-Aggregation, kostenloser Selbsteintragung und eigenem MCP-Endpunkt (`https://lokalapp.co/mcp`).
- **[Keep Karlsruhe Boring](/projekte/keep-karlsruhe-boring)** (`keepkarlsruheboring.org`): Spendenfinanzierte, autonome Kultur- und Polit-Agenda auf Basis der Open-Source-Software Gancio – mit Fediverse-Anbindung (`@relay@keepkarlsruheboring.org`), `/feed/rss` und `/feed/ics`.
- **[Events Karlsruhe Social](/projekte/events-karlsruhe-social)** (`events.karlsruhe-social.de`): Datenschutzfreundlicher Community-Kalender für die Region auf Gancio-Basis (ActivityPub, `/feed/rss`, `/feed/ics`), der Einträge automatisch mit Keep Karlsruhe Boring synchronisiert.
- **[KarlsUNRUH](/projekte/karlsunruh)** (`karlsunruh.org`): Unkommerzieller Kalender von Aktivistinnen und Aktivisten für Subkultur, Konzerte und emanzipatorische Politik auf der Open-Source-Software LAUTI (`/rss`, `/ical` und Open-Source-Importer auf Codeberg).
- **[Flux Events (Mobilizon)](https://events.flux-ka.de/events/calendar)**: Offene, föderierte Mobilizon-Instanz der KIT-Hochschulgruppe _Flux_ für studentische und offene Gruppen in Karlsruhe (ActivityPub, RSS/Atom, ICS/WebCal).

### Offizielle städtische Kalender, Kultur, Messe & Region

- **[Veranstaltungskalender der Stadt Karlsruhe](https://kalender.karlsruhe.de/db/termine)**: Der zentrale städtische Kalender mit breitem Spektrum von Stadtleben bis Sport. Im [Transparenzportal Karlsruhe](https://transparenz.karlsruhe.de/dataset/veranstaltungskalender-stadt-karlsruhe) ist der Datensatz gelistet; bereitgestellt werden ein globaler [RSS-Feed](https://kalender.karlsruhe.de/db/termine/rss) sowie Einzel-iCal-Downloads je Termin, jedoch bislang keine moderne JSON- oder globale iCal-API.
- **[Karlsruhe Erleben (KTG)](https://www.karlsruhe-erleben.de/veranstaltungen/kalender)**: Offizielles Tourismus- und Freizeitportal der Karlsruhe Tourismus GmbH für Highlights, Stadtführungen und Großveranstaltungen.
- **[Kultur in Karlsruhe](https://www.kulturinkarlsruhe.de/aktuelles)**: Kulturelles Portal ([Startseite](https://www.kulturinkarlsruhe.de/)) rund um Museen, Theater, Festivals, die UNESCO City of Media Arts und die Freie Szene.
- **[Tourismus Landkreis Karlsruhe](https://tourismus.landkreis-karlsruhe.de/element/events)**: Regionaler Veranstaltungskalender für die Gemeinden im Landkreis Karlsruhe.
- **[Messe Karlsruhe](https://www.messe-karlsruhe.de/de/veranstaltungen/)**: Messekalender für Fachmessen, Publikumsmessen, Kongresse und Großkonzerte in der Messe und dm-arena.
- **[Stadtbibliothek Karlsruhe](https://stadtbibliothek.karlsruhe.de/termine)**: Lesungen, Workshops, Technik-Sprechstunden und Kinderangebote in der Zentralbibliothek und den Zweigstellen.

### Wissenschaft, Hochschulen & Medienkunst

- **[Hochschule für Musik Karlsruhe (HfM)](https://hfm-karlsruhe.de/veranstaltungen)**: Umfangreicher Konzertkalender mit öffentlichen Hochschulkonzerten, Kammermusik, Oper und Wettbewerben im Schloss Gottesaue.
- **[KIT Veranstaltungskalender](https://www.kit.edu/kit/veranstaltungen.php)**: Öffentliche Vorträge, Science Slams, Ausstellungen und Kongresse am Karlsruher Institut für Technologie; ergänzt durch den [TRIANGEL Open Space](https://www.triangel.space/events/) am Kronenplatz und das Reallabor [Quartier Zukunft](https://www.quartierzukunft.de/veranstaltungen.php).
- **[ZKM Veranstaltungskalender](https://zkm.de/de/kalender)**: Ausstellungen, Performances, Workshops, Künstlergespräche und internationale Konferenzen am Zentrum für Kunst und Medien.
- **[Hochschule Karlsruhe (HKA)](https://www.h-ka.de/terminkalender)** & **[HfG Karlsruhe](https://hfg-karlsruhe.de/)**: Öffentliche Ringvorlesungen, Campustage, Werkschauen sowie Filmreihen wie das _Kino im Blauen Salon_ (aktuelle Termine der HfG stehen direkt auf der Startseite).

### Themen-, Wirtschafts-, Nachbarschafts- & Community-Kalender

- **Digital, Tech & Maker**: [karlsruhe.digital](https://karlsruhe.digital/events/) (_InnovationFestival_, _Bunte Nacht der Digitalisierung_), [Entropia e.V. (CCC Karlsruhe)](https://entropia.de/), [Impact Hub Karlsruhe](https://karlsruhe.impacthub.net/veranstaltungen), lokale Meetup-Gruppen (u. a. karlsruhe.ai, GDG Karlsruhe, WebTechNight, UX-KA) sowie die [Termine des OK Lab Karlsruhe](/events).
- **Wirtschaft & Handwerk**: [IHK Karlsruhe](https://www.ihk.de/karlsruhe/veranstaltungssuche/suche-sweap/7048694?actionId=SEARCH) und [Handwerkskammer Karlsruhe](https://www.hwk-karlsruhe.de/artikel/veranstaltungsuebersicht-63,0,58.html) für Info-Veranstaltungen, Sprechtage, Prüfungen und Netzwerktreffen.
- **Klima & Nachhaltigkeit**: [Klimabündnis Karlsruhe](https://www.klimabuendnis-karlsruhe.de/veranstaltungen/), [Klima-Aktion Karlsruhe e.V.](https://klima-aktion-ka.de/), [Agenda 21 Karlsruhe e.V.](https://www.agenda21-karlsruhe.de/arbeitskreise/veranstaltungen-der-agenda-21-arbeitskreise) sowie landesweit [KLIMA.LÄND](https://www.klimalaend.de/klimalaendtage).
- **Familien & Nachbarschaft**: [Karlsruher Kind](https://www.karlsruher-kind.de/veranstaltungen/) bündelt Kindertheater, Workshops, Kurse und Flohmärkte in der Region. Über [nebenan.de](https://nebenan.de/) organisieren sich lokale Nachbarschafts-Events, Hofflohmärkte und Treffs (Inhalte sind allerdings hinter einem Login geschlossen).
- **[Stadtwiki Karlsruhe](https://ka.stadtwiki.net/Portal:Veranstaltungen)**: Community-gepflegtes _Portal:Veranstaltungen_ für wiederkehrende Feste, Märkte und Veranstaltungsreihen.

### Redaktionelle Magazine, Aggregatoren & Ticketing

- **[INKA Magazin](https://www.inka-magazin.de/veranstaltungskalender.html)**: Etabliertes Karlsruher Kultur- und Regiomagazin (Print & Online) mit breitem Club-, Konzert- und Kunstkalender.
- **[Rausgegangen Karlsruhe](https://rausgegangen.de/karlsruhe/)**, **[REGIOACTIVE Karlsruhe](https://www.regioactive.de/events/19107/karlsruhe/veranstaltungen-party-konzerte)** & **[Planomato Karlsruhe](https://www.planomato.com/de/karlsruhe)**: Überregionale Event-Plattformen und Aggregatoren für Konzerte, Partys, Theater und Freizeittipps.
- **[Karlsruhe.One](https://www.karlsruhe.one/kategorie/events/)** & **[KA-Insider](https://www.karlsruhe-insider.de/veranstaltungen)**: Regionale Online-Portale mit Event-Rubriken rund um Karlsruhe.
- **[Szene-Radar Karlsruhe](https://karlsruhe.szene-radar.de/)** & **[Konzerte in Karlsruhe](https://konzerte-in-karlsruhe.de/)**: Live-Musik, Clubs und Subkultur (`konzerte-in-karlsruhe.de` ist nur ohne `www.` erreichbar, bietet `/calendar.ics` und `/api/concerts`, zeigte beim Check jedoch 0 Einträge und kein Impressum).
- **[Karlsruhepuls](https://karlsruhepuls.de/events/)**, **[meinKA / ka-news](https://meinka.de/veranstaltungen-karlsruhe/)** & **[BNN](https://bnn.de/)**: Redaktionelle Event-Tipps und lokale Nachrichtenportale (BNN nutzt starken Bot-Schutz/HTTP 403 gegen automatisierte Abrufe).
- **Ticketing-Plattformen**: Kommerzielle Ticketanbieter wie [Eventim](https://www.eventim.de/) und [Reservix](https://www.reservix.de/) listen ebenfalls einen Großteil der kostenpflichtigen Konzerte, Shows und Hallen-Events in Karlsruhe.

### Instagram-Kanäle für Wochenend- & Eventtipps

Ein erheblicher Teil der jüngeren Event-Kommunikation läuft in Karlsruhe direkt über Instagram-Reels, Stories und Wochenendlisten:

- **[@leoundlin](https://www.instagram.com/leoundlin/)** ([Taplink](https://taplink.cc/leoundlin), [Impressum](https://leoundlin.de/impressum/)): Regelmäßige Reels „Was geht am Wochenende in Karlsruhe“ mit kuratierten Wochenend- und Ausgehtipps.
- **[@bockaufkarlsruhe](https://www.instagram.com/bockaufkarlsruhe/)** ([Website](https://www.bockaufkarlsruhe.de/)): Junges Online-Stadtmagazin für Events, Gastro-Tipps und Stadtleben.
- **[@karlsruhepuls](https://www.instagram.com/karlsruhepuls/)** ([Events](https://karlsruhepuls.de/events/)): Digitales Stadtmagazin mit tagesaktuellen Hinweisen auf Partys, Märkte und Kultur.
- **[@campusradio_ka](https://www.instagram.com/campusradio_ka/)** ([Ticket to Karlsruhe](https://www.campusradio-karlsruhe.de/category/ticket-to-karlsruhe/)): Hochschulradio am KIT mit Konzert- und Veranstaltungsempfehlungen.
- **[@dasding.karlsruhe](https://www.instagram.com/dasding.karlsruhe/)**: Lokaler Instagram-Kanal von DASDING (SWR) für junge Events, Konzerte und Stadtleben.
- **[@trinksate](https://www.instagram.com/trinksate/)** ([Website](https://www.trinksate.de/)): Beliebte Wochenend-Eventliste für Nightlife, Partys, Raves und Subkultur in Karlsruhe.

### Direkte Veranstaltungslisten einzelner Locations

Viele Spielstätten pflegen ihr Programm primär auf der eigenen Website – für einen Event-Hub wären strukturierte Parser oder direkte Kooperationen mit diesen Häusern besonders wertvoll:

- **[P8](https://p-acht.org/)**: Selbstverwaltetes Kulturzentrum für Konzerte, Punk, Hardcore, Indie und Subkultur.
- **[Substage](https://substage.de/programm/)**: Musikclub auf dem Alten Schlachthof für Konzerte und Partys.
- **[Tollhaus](https://www.tollhaus.de/)** ([Programm & Tickets](https://tickets.tollhaus.de/home)): Kulturzentrum für Weltmusik, Kabarett, Neuen Zirkus und das Zeltival.
- **[Alte Hackerei](https://altehackerei.de/program)**: Kult-Konzertbar am Alten Schlachthof (Punk, Rock, Konzerte).
- **[Die Stadtmitte](https://die-stadtmitte.de/programm.php)**: Club, Bar und Konzertlocation in der Innenstadt.
- **[Jubez](https://www.jubez.de/veranstaltungskalender/)**: Jugendkulturzentrum am Kronenplatz mit Konzerten, Workshops und politischer Bildung.
- **[KOHI Kulturraum](https://kohi.de/#events)**: Kulturraum für Indie-Konzerte, Kunst und Literatur in der Südstadt.
- **[Kinemathek Karlsruhe](https://kinemathek-karlsruhe.de/)**: Gemeinnütziges Programmkino in der Kaiserpassage mit Filmreihen und Specials.
- **[Schauburg](https://www.schauburg.de/spielplan)**: Ausgezeichnetes Programmkino mit Spielplan, Filmreihen und OV/OmU-Vorstellungen.
- **[Jazzclub Karlsruhe](https://www.jazzclub.de/programm/)**: Traditionsverein für Jazzkonzerte und Sessions in Karlsruhe.
- **[Gotec Club](https://gotec-club.com/#programm)**: Club für elektronische Musik und Techno-Veranstaltungen.

## Wer steckt dahinter? (Ansprechpersonen für Hackdays)

Um Doppelarbeit zu vermeiden und offene Standards gemeinsam voranzubringen, lohnt sich die direkte Einladung der jeweiligen Macherinnen und Macher zu den Karlsruher Hackdays / zum Open Data Day:

{% table %}

- Projekt / Kanal
- Betreiber / Organisation
- Ansprechperson & Kontakt

---

- [Fächer App](/projekte/faecher-app)
- Privatprojekt (Karlsruhe)
- Philipp Michalik (`kontakt@faecherapp.de`)

---

- [LOKAL](/projekte/lokal-app)
- Kleines Team aus Karlsruhe
- Tobias Dierich (`hallo@lokalapp.co`)

---

- [Keep Karlsruhe Boring](/projekte/keep-karlsruhe-boring)
- Autonome Freiwilligen-Initiative (Gancio / Uberspace)
- Víctor Fancelli Capdevila & Moderationsteam (`info@keepkarlsruheboring.org`)

---

- [Events Karlsruhe Social](/projekte/events-karlsruhe-social)
- Spendenfinanzierte Community-Instanz (Gancio)
- Admin-Team (`events@karlsruhe-social.de`, `@isAutonomous@karlsruhe-social.de`)

---

- [KarlsUNRUH](/projekte/karlsunruh)
- Aktivistisches Kollektiv (LAUTI / Uberspace)
- Redaktion (`karlsunruh@systemli.org`)

---

- Flux Events (Mobilizon)
- Hochschulgruppe Flux am KIT
- IT- & Orga-Team (`it@flux-ka.de`)

---

- [Karlsruhe Kompass](/projekte/ka-kompass)
- Community-Projekt
- Moritz Glantz

---

- Stadtkalender & [Karlsruhe.App](/projekte/karlsruhe-app)
- Stadt Karlsruhe (IT-Amt, Presse-/Kulturamt; Technik: ressourcenmangel / werkraum)
- Behördenkontakt (`0721 115`) / Open-Data-Team Transparenzportal

---

- `@leoundlin`
- leoundlin Marketing GbR (Karlsruhe)
- Leonie Noe & Aylin Genc (`Leonie-Aylin@gmx.de`, [Impressum](https://leoundlin.de/impressum/))

---

- BOCK auf Karlsruhe (`@bockaufkarlsruhe`)
- Agentur Q Produktionen
- Tanja Mori Monteiro (Content), Caroline Klein (Partner), `info@bockaufkarlsruhe.de`

---

- Karlsruhepuls (`@karlsruhepuls`)
- Karlsruhepuls Verlag / Comjour
- Nina Setzler (`info@karlsruhepuls.de`)

---

- Campusradio Karlsruhe (`@campusradio_ka`)
- KIT / FORUM (Studium Generale)
- Dr. Nils Drixler (Redaktionsleitung), Jens Görisch (GF FORUM)

---

- `@dasding.karlsruhe`
- Südwestrundfunk (SWR)
- Redaktion DASDING / Instagram `@dasding.karlsruhe`

---

- trinksate (`@trinksate`)
- SATE UG (haftungsbeschränkt), Karlsruhe
- u. a. Mark Sebastian Reimer (`trinksate.de`)

---

- Karlsruhe.One
- Klartext Media & Promotion UG (Rheinstetten)
- Andreas Gräber (`info@klartextmedia.de`)

---

- Planomato
- Saluca Web SLU (La Coruña, Spanien)
- `hola@planomato.com`

---

- INKA Magazin
- INKA Verlag, Karlsruhe
- Roger Waltz (`redaktion@inka-magazin.de`)

---

- Karlsruher Kind
- GROSSE Verlag, Karlsruhe
- Ida Grosse (`info@karlsruher-kind.de`)

---

- Szene-Radar Karlsruhe
- Szene-Radar (Freiburg)
- Andreas Baberowski-Adelmann

---

- Konzerte in Karlsruhe
- Unabhängige Web-App (Studierenden-/Kulturvereine)
- Kein Impressum oder Kontakt auf der Website hinterlegt

---

- nebenan.de
- Good Hood GmbH (Berlin)
- Überregionale Plattform (GF: Philipp Witzmann, Benita Krahforst)

---

- Boudicca.Events (Open-Source-Vorbild)
- Open-Source-Projekt (Österreich)
- Matthias Ableidinger (`team@boudicca.events`)

{% /table %}

## Die Idee: Ein gemeinsamer, offener Event-Hub

Ziel ist kein weiteres geschlossenes Portal, das manuelle Doppelpflege verlangt, sondern eine **offene Datendrehscheibe** für Karlsruhe. Dabei stehen zwei zentrale konzeptionelle Fragen im Raum:

- **Findet man ein föderiertes System für lokale Veranstaltungskalender?** Also ein offenes Netz, bei dem bestehende Instanzen (wie Gancio, Mobilizon oder eigene Kommunal-Feeds) autonom bleiben, Termine aber standardisiert austauschen können.
- **Gibt es eine offene Lösung wie iCal/ICS – aber mit Bildern?** Klassisches iCalendar (`.ics`) kennt weder standardisierte Vorschaubilder noch einheitliche Kategorien oder Barrierefreiheits-Metadaten, weshalb moderne Event-Apps oft wieder eigene proprietäre APIs oder Scraper bauen.

### Interessante Ansätze & Vorbilder

- **[Boudicca.Events](https://boudicca.events/search)** ([GitHub, GPL-3.0](https://github.com/boudicca-events/boudicca.events)): Ein freier Open-Source-Event-Aggregator aus Österreich, der über modulare _EventCollectors_ mehr als 40 Quellen (darunter Kulturorte, OpenStreetMap und CCC-Kalender) einsammelt, mit **Bildern** und **Barrierefreiheits-Informationen** anreichert und über ein offenes Key-Value-Datenmodell sowie dokumentierte REST-APIs ausspielt.

### Technische Bausteine für Karlsruhe

- **Offene Schnittstellen anzapfen**: Automatischer Abruf bestehender offener Feeds – RSS (z. B. Stadtkalender), iCal/ICS (Gancio, LAUTI, Mobilizon, Vereine), ActivityPub/Fediverse, strukturierte Web-Daten (Schema.org `Event` JSON-LD), MCP (z. B. LOKAL) sowie Austausch mit bestehenden Initiativen wie der Fächer App.
- **Einheitliches Datenmodell & Deduplizierung**: Normalisierung von Zeit, Ort (inkl. Koordinaten), Bildern, Kategorien, Eintritt und Barrierefreiheit (z. B. angelehnt an die semantischen Konventionen von Boudicca) sowie automatisches Zusammenführen von Dubletten – immer mit sauberem Link zur Originalquelle.
- **Offene Ausspielung**: Filterbare iCal-Abonnements, eine offene JSON-/REST-API samt Bild- und Metadaten-Bereitstellung für lokale Apps und Websites sowie ein Impuls für bessere Maschinenlesbarkeit im städtischen Transparenzportal.

## Gesuchte Mitstreiter & Mitmachen

Für die Konzeption und einen ersten Prototyp suchen wir Interessierte mit Lust auf:

- Föderierte Event-Protokolle & Datenstandards (iCal, RSS, ActivityPub, Schema.org, MCP, Boudicca-Datenmodell)
- Aggregation, Bild-/Metadaten-Anreicherung und Deduplizierung (z. B. in Python, Kotlin oder TypeScript)
- Austausch mit Kalender-Betreibenden, Locations, Kulturinitiativen und der Stadtverwaltung

Du möchtest mitmachen oder kennst weitere Karlsruher Kalender und offene Feeds? Schreib uns an [info@ok-lab-karlsruhe.de](mailto:info@ok-lab-karlsruhe.de) oder komm zu einem der nächsten [OK Lab Treffen](/events).
