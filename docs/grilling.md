# Grilling-Protokoll

Interview nach Matt Pococks Skill `grill-with-docs`: Entscheidungen werden in Runden geklärt. Die erste Version der Website ist mit den **Empfehlungen** gebaut; was noch nicht bestätigt ist, steht unten als „offen“.

## Runde 1

| # | Frage | Empfehlung (umgesetzt) | Status |
|---|---|---|---|
| Q1 | Namen, Datum, Orte, Programmpunkte, Gästezahl | Platzhalter in `public/inhalt.js` | **offen – Angaben nötig** |
| Q2 | Rückmeldung pro Einladung oder pro Person? | Pro **Einladung**, jeder **Gast** einzeln | ✅ bestätigt |
| Q3 | Gemeinsames Passwort oder Code pro Einladung? | Gemeinsames, **festes Gästepasswort** vom Brautpaar, wird nie geändert (ADR 0001); **Bearbeitungslink** ja | ✅ bestätigt |
| Q4 | Technik / Speicher | Cloudflare Pages + Google-Tabelle via Apps Script (ADR 0002); vorhandene Gästeliste im Google Workspace wird nach dem Grilling angebunden | ✅ bestätigt |
| Q5 | Eigene Domain? | `hochzeit-zimmermann.de` (Verfügbarkeit noch prüfen) | ✅ bestätigt |
| Q6 | Inhalte | Ablauf, Orte & Anfahrt, Hotels, Dresscode, Geschenke, FAQ, Trauzeugen-Kontakt, Rückmeldung, **Fotos** (Link zu geteiltem Google-Album, aktiv ab dem Hochzeitstag) | ✅ bestätigt |
| Q7 | Sprachen | **Deutsch, Rumänisch, Englisch** (Umschalter, korrekte Umlaute/Diakritika) | ✅ bestätigt |
| Q8 | Look | Cremeweiß + Gold mit dunkelgrünen Akzenten; noch keine Einladungskarte, es gibt ein Save-the-Date-Video | ✅ bestätigt |
| Q9 | OAuth-Datei im Repo | Datei entfernt; Schlüssel in Google Cloud Console löschen/erneuern | ✅ erledigt (Schlüssel erneuern: Brautpaar) |

| F1 | Fristen | **Eine Frist** für Rückmeldung und Änderungen; danach Formular gesperrt (auch für Nachzügler), wegen Abstimmung mit dem Caterer | ✅ bestätigt |

## Runde 2

| # | Frage | Entscheidung | Status |
|---|---|---|---|
| R2.1 | Kinder? | Ja, eingeladen; **Altersgruppe** pro Gast (erwachsen ab 11, Kind 3–10, Kleinkind 0–2; Grenze 10 Jahre, weil der Caterer Kinder bis 10 kostenfrei übernimmt) | ✅ |
| R2.2 | Begleitung, die nicht auf der Einladung steht? | Nein, nur Eingeladene (FAQ-Hinweis) | ✅ |
| R2.3 | Menüwahl? | Ja: **Hauptgang** pro Gast + Unverträglichkeiten (werden mit Caterer geklärt); Ernährungsform entfällt | ✅ (Gerichte folgen) |
| R2.4 | Zusatzfragen | Musikwunsch, Programmbeitrag; kein Hotel/Shuttle im Formular. **Programmbeitrag später gestrichen – läuft direkt über die Trauzeugen** | ✅ |
| R2.5 | Getrennte Zusage je Programmpunkt? | Nein, eine Zusage für den ganzen Tag | ✅ |
| R2.6 | Mail-Benachrichtigungen | Nur an das Brautpaar (`NOTIFY_EMAIL` = gemeinsames Google-Konto `juvizimmermann@gmail.com`) | ✅ |
| R2.7 | Save-the-Date-Video | Als Option: `video.anzeigen` in `inhalt.js`; Vorschau beider Varianten mit `?video=1` / `?video=0`, Entscheidung danach | ✅ (Videodatei folgt) |
| R2.8 | Passwort zu den Gästen | Adresse + Passwort auf der Karte, dazu QR-Code (`docs/qr/`); Passwort nur in Cloudflare, nie im Repo | ✅ |

Google: Tabelle und Apps Script gehören dem gemeinsamen Konto `juvizimmermann@gmail.com` (normales Gmail, kein Workspace-Admin nötig).

## Runde 3

| # | Frage | Entscheidung | Status |
|---|---|---|---|
| R3.1 | Verbindung zur bestehenden Gästeliste | Apps Script hängt an der bestehenden Tabelle (Reiter „Hochzeit“, Spalte „Antwort“); eigene Blätter für Rückmeldungen | ✅ |
| R3.2 | Quelle der Inhalte | Aus dem Google-Konto `juvizimmermann@gmail.com` übernehmen | ✅ (wartet auf Zugriff) |
| R3.3 | Rückmeldefrist | ~~12.04.2027~~ → **12.03.2027** (vorverlegt am 05.12.2026, siehe R13.17) | ✅ |
| R3.4 | Hauptgänge | Platzhalter bis Absprache mit Caterer | ✅ |
| R3.5 | Zuordnung Rückmeldung → Gästeliste | Automatischer **Namensabgleich**; eindeutige Treffer füllen „Antwort“, Rest landet in „Bitte zuordnen“ | ✅ |
| R3.6 | Zugriff | Drive-Connector ist mit einem anderen Konto verbunden → Dateien für dieses Konto freigeben (oder Connector umstellen + neue Sitzung) | ⏳ Brautpaar |

## Runde 4 – Bereitstellung

| # | Frage | Entscheidung | Status |
|---|---|---|---|
| R4.1 | Wer bringt die Seite online? | Brautpaar selbst mit Anleitung (README); Geheimnisse nie im Chat | ✅ |
| R4.2 | Domain | `hochzeit-zimmermann.de` bei **Hetzner**, DNS bleibt bei Hetzner → Website unter **www** (ADR 0004) | ✅ |
| R4.3 | Ab wann online? | Mit Versand der Einladungen; bis dahin Vorschau-Passwort + Entwurf-Hinweis | ✅ |
| R4.4 | Datenschutz | Kurzer Hinweis im Formular + eigene Datenschutz-Seite (DE/RO/EN) | ✅ |

## Runde 5 – Gästeliste & Fakten

| # | Frage | Entscheidung | Status |
|---|---|---|---|
| R5.1 | Datum, Namen | **Samstag, 12.06.2027**, Julia & Viktor (Zimmermann), Moarhof Samerberg | ✅ |
| R5.2 | Schreiben in die Gästeliste? | **Nein.** Die Gästeliste bleibt unverändert; das Script baut eine parallele, gleich aufgebaute „Gästeliste (Rückmeldungen)“ | ✅ |
| R5.3 | Ernährungswünsche | Automatisch in der parallelen Liste (Keine Wünsche / Vegetarisch / Vegan / Allergie) | ✅ |

## Runde 6 – Inhalte

| # | Frage | Entscheidung | Status |
|---|---|---|---|
| R6.1 | Übernachtung im Moarhof | Auf der Website **nicht erwähnen**; nur externe Hotels | ✅ |
| R6.2 | Dresscode | Sommerlich-festlich, Hinweis auf Trauung im Freien; **keine Farbvorgabe** (auch dunkle Lieblingsfarben willkommen) | ✅ |
| R6.3 | Geschenke | Beitrag zur Hochzeitsreise | ✅ |
| R6.4 | Trauzeugen-Kontakt | Keine Präferenz → nur Vornamen, „Kontaktdaten folgen“ | ✅ |

## Runde 7 – Erster Eindruck

| # | Frage | Entscheidung | Status |
|---|---|---|---|
| R7.1 | Intro | Briefumschlag mit Wachssiegel „J & V“; Siegel antippen → Siegel bricht, Lasche klappt auf, Karte gleitet heraus | ✅ |
| R7.2 | Wo? | **Der Umschlag ist die Login-Seite**: auf der Karte steht das Passwortfeld | ✅ |
| R7.3 | Wie oft? | Bei jedem neuen Besuch (bis zum Login), mit „Überspringen“; reduzierte Bewegung respektieren | ✅ |
| R7.4 | Designrichtung | **Variante A „Klassisch-elegant“**, aber heller: Cremeweiß als Grundton, Grün nur als grün-goldener Akzent (nicht als Hauptfarbe) | ✅ (helle Fassung in Arbeit) |

## Runde 8 – Betrieb

| # | Frage | Entscheidung | Status |
|---|---|---|---|
| R8.1 | Domain | `hochzeit-zimmermann.de` bei Hetzner registriert (Inhaber Viktor), DNS-Zone in der Hetzner Console, A-Eintrag @ → Coolify-Server | ✅ |
| R8.2 | Konten | Technische Konten (Cloudflare, GitHub, Hetzner) laufen über das **technische Konto des Bräutigams**, nicht über das gemeinsame Hochzeits-Gmail; Gästeliste/Apps Script bleiben im gemeinsamen Konto | ✅ |
| R8.3 | Repository | Eigenes privates Repo `hochzeit-website` (ohne alten Schlüssel-Commit); `main` wird von Cloudflare veröffentlicht | ✅ |
| R8.4 | Fotos | Fotos vom Standesamt (Fotograf, Picdrop) kommen auf die Seite: Hauptbild, Bildbänder, Galerie; Übergabe per freigegebenem Drive-Ordner | ⏳ Fotos |

## Runde 9 – Feedback zum Design (Branch `design-v2`)

| # | Frage | Entscheidung | Status |
|---|---|---|---|
| R9.1 | Hauptbild | Steg-Foto bleibt, Ausschnitt so, dass Viktor, Julia und Hund mittig im Bogen stehen (`zoom` + `ausschnitt`); Alternative Kuss am See per `?hauptbild=kuss-see` zum Vergleich | ⏳ Paar wählt |
| R9.2 | „Weiß auf weiß“ | Durchgehende Komposition: Papierstruktur, Abschnitte abwechselnd Elfenbein/Salbei/Creme mit geschwungenen Kanten, botanische Zweige, Karten nur bei Hotels/Formular | ✅ |
| R9.3 | Schriftfarbe | Dunkelgrün statt bläulichem Grau (Überschriften `#2f4a3a`, Text `#33433a`) | ✅ |
| R9.4 | Save-the-Date-Video | Ganz nach unten (letzter Abschnitt vor der Fußzeile) | ✅ |
| R9.5 | Ablauf | Zeitleiste mit Icon-Medaillon je Programmpunkt; **hartes Ende 02:00** („open end“ gestrichen) | ✅ |
| R9.6 | Anfahrt | Auto/Bahn/Parken entfällt, Abschnitt heißt „Ort“; Route planen + Adresse kopieren; Fotos vom Moarhof (Freigabe liegt vor) | ✅ |
| R9.7 | Hotels | 5 Hotels aus der Gästeliste (ohne „Hotel zur Post“), nur bekannte Angaben | ✅ |
| R9.8 | Trauzeugen | Volle Namen: Philipp Ghiță, Verena Reitzle, Elena Keller, Sarah Frick | ✅ |
| R9.9 | Fotos während der Trauung | Fotograf ist vor Ort; Gäste dürfen fotografieren, während der Trauung nur vom Platz aus | ✅ |

## Runde 10 – Aufbau & Bewegung

| # | Frage | Entscheidung | Status |
|---|---|---|---|
| R10.1 | „Zu linear“ – welcher Aufbau? | **Konzept 4 „Mischung“**: Startbereich mit Kachel-Menü + animierte Kapitel (Demo `docs/konzept/`, ADR 0005) | ✅ |
| R10.2 | Wie viel Bewegung? | **Dezent** (sanftes Einblenden, leichte Parallax, Ornamente zeichnen sich, waagrechte Zeitleiste) | ✅ |
| R10.3 | Programmbeitrag im Formular | Gestrichen – läuft direkt über die Trauzeugen | ✅ |
| R10.4 | Titelbild Steg vs. Kuss am See | Vergleichsbilder geschickt | ⏳ Paar wählt |
| R10.5 | Wasserzeichen „Copyright Rainer Nitzsche“ im Samerberg-Landschaftsfoto (stark aufgehellt, im Nachweis genannt) | Behalten oder gegen Abendpanorama tauschen | ⏳ Paar |
| R10.6 | FAQ „Wie kommen wir zum Moarhof?“ (enthält noch Auto/Bahn) | Kürzen oder ganz streichen | ⏳ Paar |

## Runde 11 – Details vor der Umsetzung von Konzept 4

Vorschau zu dieser Runde: `docs/konzept/ideen-runde-11.html` (im Browser öffnen).

| # | Frage | Entscheidung | Status |
|---|---|---|---|
| R11.1 | Startbereich dunkelgrün (Demo) oder hell (R7.4)? | **Hell**: cremeweißes Papier, Namen dunkelgrün, Monogramm und Linien in Gold. Dunkelgrün bleibt der Rückmelde-Kachel und dem Rückmelde-Kapitel vorbehalten | ✅ |
| R11.2 | Anspruch an Animationen | **Realistisch statt symbolisch**: eigens gezeichnete und animierte Motive, z. B. ein Blumenrahmen, aus dem wirklich Zweige, Blätter und Blüten herauswachsen (keine Strichsymbole). Weiter ohne Bibliothek, nur `transform`/`opacity`, `prefers-reduced-motion` beachten. **Stil der Vorschau bestätigt**; er gilt für alle Motive der Seite (Kranz am Monogramm, Ranken an den Kapitelüberschriften, Rahmen im Rückmelde-Kapitel) | ✅ |
| R11.3 | Hauptnavigation + Kapitel-Leiste | **Eine einzige klebende Leiste**: links Monogramm (führt nach oben), Mitte Kapitel-Chips (am Handy seitlich wischbar), rechts DE/RO/EN | ✅ |
| R11.4 | Fotos in der Zeitleiste | **Alle Stationen mit Foto.** Vorhanden: Moarhof-Bilder für Ankunft, Trauung, Sektempfang, Platz nehmen, Abendessen, Ausklang | ⏳ Paar liefert Fotos für Torte und Eröffnungstanz |
| R11.5 | Kalender-Knopf „Termin speichern“ (.ics, lokal erzeugt) | Wird umgesetzt | ✅ |
| R11.6 | Status der Rückmeldung auf Kachel und Pille (nur im eigenen Browser gemerkt) | Wird umgesetzt | ✅ |
| R11.7 | Countdown am und nach dem Hochzeitstag | Wird umgesetzt: am Tag „Heute ist es so weit“, danach „Verheiratet seit … Tagen“, Fotos-Kachel rückt nach vorn | ✅ |
| R11.8 | Kapitel „Unsere Geschichte“ | Ja, als **Wisch-Karten** (links/rechts wie bei einer Dating-App, weil sich das Paar in der Corona-Zeit auf Tinder kennengelernt hat): Gäste wischen sich durch die Stationen, „gefällt mir / gefällt mir nicht“ ist ein reiner Gag und wird nicht gespeichert. Eigene Gestaltung, kein fremdes Logo oder Markenbild. **Bestätigt**, mit drei Ergänzungen: kurzer Wisch genügt (nicht weit schieben), Karten detaillierter (Zähler, Fortschrittspunkte), dazu ein Knopf „Lieber als Liste lesen“ für alle, die nicht wischen möchten. **Platz: direkt nach dem Start**, vor dem Tagesablauf | ✅ (Stationen, Texte, Fotos vom Paar) |
| R11.9 | Essenswahl als Wisch-Karten? | **Nein, verworfen.** Normale Auswahl mit Gericht-Karten und einer kleinen Animation beim Antippen; pro Gast genau ein Hauptgang; nur im Rückmeldeformular, nirgends sonst auf der Seite. Datenmodell und API unverändert | ✅ |
| R11.10 | Einstieg | Der **Umschlag mit Siegel bleibt der Anfang** (Login-Seite, unverändert, R7.1–R7.3). Nach dem Öffnen blendet die Seite ein und die Startanimationen (Kranz wächst, Countdown zählt hoch) beginnen erst dann. Die Ideen-Vorschau zeigt den Umschlag vorn; das Passwort wird dort nicht geprüft | ✅ |
| R11.11 | Umfang „Unsere Geschichte“ | Fünf bis sechs Stationen | ✅ (Inhalte vom Paar) |
| R11.12 | Hauptbild im Startbereich | Ausschnitt so, dass Viktor, Julia und Hund mittig stehen (Bogenform, Foto 1,45-fach, Mittelpunkt bei 36 % / 57 %); vorher war das Foto mittig, nicht das Motiv | ✅ |
| R11.13 | Zeitleiste 18:30 Abendessen | Gegessen wird **oben in der Tenne**, nicht in der Stubn. Bild: dieselbe Tenne am Abend aus anderer Perspektive (`moarhof-tenne-abend`, von moarhof-samerberg.de). Für 16:00 als Vorschlag ein Tortenbild von dort (`moarhof-torte`) | ✅ (Torte: Paar bestätigt oder liefert eigenes) |
| R11.14 | Hauptgänge | **Fleisch, Vegetarisch, Vegan** (kein Fisch), dazu Kindermenü. `public/einstellungen.js` angepasst; genaue Gerichte folgen | ✅ |
| R11.15 | Rückmeldung | **Formular wie bisher, Person für Person** (R11.9 ergänzt): Knopf öffnet das Formular, Einladung + Personen (Dabei, Alter, Hauptgang, Unverträglichkeiten) + Musikwunsch/Nachricht, abschicken. Beim nächsten Besuch sind die Angaben wieder da und lassen sich bis zur Frist ändern und neu speichern. Hauptgang als Gericht-Karten mit kleiner Animation | ✅ |
| R11.16 | Anmutung der Flächen | **Glas-Look** statt flacher Farbbänder („zu sehr PowerPoint“): Leiste, Kacheln, Karten, Stationen und Formular als mattes Glas mit Lichtkante über weichem Licht in Salbei, Champagner und Rosé; Rückmelde-Kapitel bleibt dunkelgrün mit Glasflächen. Ersetzt die abwechselnden Elfenbein-/Salbei-Bänder aus R9.2. Weiter kein Dunkelmodus, Farben und Schrift unverändert | ✅ bestätigt (30.11.) |
| R11.17 | Stationen „Unsere Geschichte“ | Sechs Stationen, jede mit eigenem Foto: Wisch nach rechts (Corona-Zeit) · Das erste Treffen · Die erste gemeinsame Wohnung · Zu dritt mit Mala · Die eine Frage (Portofino) · Ja gesagt (Standesamt). Fotos legt das Paar im Drive-Ordner „Website-Fotos / Unsere Geschichte“ ab, Dateinamen `1-match`, `2-erstes-treffen`, `3-wohnung`, `4-mala`, `5-portofino`, `6-standesamt` (optional `tanz`, `nacht`); Anleitung liegt im Ordner | ⏳ Fotos und Texte vom Paar |
| R11.18 | Zeitleiste, letzte Station (Ende 02:00) | Kein Sonnenuntergang mehr: gezeichnete Nachtszene (Sternenhimmel, Mond, erleuchteter Hof), bis es ein echtes Nachtfoto gibt | ✅ |
| R11.19 | Hauptgang-Bilder | Gemalte Teller im Stil der Blumen statt Strichsymbolen (Fleisch, Vegetarisch, Vegan); werden an die echten Gerichte angepasst, sobald der Caterer sie nennt | ✅ |
| R11.20 | Tagesablauf | Blütenblätter der Rose aus der Kapitel-Ranke wehen ober- und unterhalb der Zeitleiste mit, wenn man wischt oder scrollt (Richtung und Tempo folgen der Bewegung, kommen dann zur Ruhe); bei reduzierter Bewegung stehen sie still | ✅ |
| R11.21 | Reihenfolge „Unsere Geschichte“ | Wisch nach rechts · Erstes Date (Schloss Nymphenburg) · **Mala** · Zusammenziehen · Antrag (Portofino) · Standesamt. Dateinamen im Drive-Ordner entsprechend: `1-match`, `2-erstes-date`, `3-mala`, `4-wohnung`, `5-antrag`, `6-standesamt` (ersetzt die Namen aus R11.17) | ✅ |
| R11.22 | Fotos vom Paar (30.11.) | Tagesablauf: Sektempfang (Gläser im Garten), Platz nehmen (Tafel in der Tenne), Abendessen (Tisch bei Kerzenschein). Geschichte: Selfie vor Schloss Nymphenburg für das erste Date. Die Tagesablauf-Bilder stammen offenbar aus Instagram: Fotograf bzw. Freigabe noch klären und im Nachweis nennen | ✅ eingebaut, ⏳ Nachweis |
| R11.22b | Foto Antrag | Ringfoto am Meer eingebaut (`geschichte-5-antrag`), mit Funkeln auf dem Stein; Mala-Welpenfoto eingebaut (`geschichte-3-mala`) | ✅ |
| R11.23 | Karte „Der Wisch nach rechts“ | Wunsch: Tinder-Logo. Umgesetzt als eigene bewegte Match-Szene (Handy, zwei Profilkreise J und V finden zueinander, „Es ist ein Match!“) in den Farben der Seite; das Original-Logo ist eine geschützte Marke und wird nicht nachgebaut (bleibt bei R11.8). Alternative: eigenes Bildschirmfoto des Paars als `1-match` | ✅ bestätigt |
| R11.24 | Karte „Die erste gemeinsame Wohnung“ | Statt Foto eine gezeichnete, in Schleife bewegte Szene: Umzugskartons, Pflanze, schwingende Lampe, Schlüsselbund, wehender Vorhang, Malas Napf | ✅ bestätigt |
| R11.25 | Bewegung in Fotos | Beispiel in der Vorschau (schaltbar): langsames Heranfahren, leichtes Verschieben beim Ziehen der Karte, funkelnde Lichter über dem Abendessen-Bild, Glanzpunkte auf den Gläsern beim Sektempfang. Der Bildinhalt selbst wird nicht verändert; bei reduzierter Bewegung aus | ✅ bestätigt |

## Runde 12 – Umsetzung von Konzept 4 in der echten Website (05.12.2026)

Auftrag des Paars: Entwicklung mit allen vorhandenen Informationen abschließen, ohne vom Plan abzuweichen; fehlende Bereiche (Ort, Hotels, Gut zu wissen, Trauzeugen) gehören dazu, Hotels vorerst mit Platzhaltern.

| # | Punkt | Umsetzung | Status |
|---|---|---|---|
| R12.1 | Aufbau | `public/index.html`, `app.js`, `inhalt.js`, `texte.js` umgebaut; neu `public/k4.js` (Kranz, Kacheln, Geschichte, Zeitleiste, Teller, Pille, Kalender) und `public/k4.css` (Glas-Look). Server, Login, API, Datenmodell unverändert | ✅ |
| R12.2 | Reihenfolge der Kapitel | Start · Begrüßung · Kachel-Menü · Unsere Geschichte · Tagesablauf · Der Ort · Übernachten · Gut zu wissen (mit FAQ) · Trauzeugen & Kontakt · Fotos (Polaroids + Album) · Rückmeldung · Video · Fußzeile | ✅ |
| R12.3 | Kacheln | Jede Kachel führt zu ihrem Kapitel (vorher landeten Ort, Übernachten, Gut zu wissen und Trauzeugen in der Vorschau am Start, weil es die Kapitel dort nicht gab) | ✅ |
| R12.4 | Tagesablauf | Alle neun Stationen aus `inhalt.js` (bis „02:00 Ende der Feier“). Desktop: Leiste bleibt stehen und läuft beim Scrollen seitwärts, mit Fortschrittslinie; Handy: Wischen mit Punkten und Pfeilen. Eröffnungstanz zeigt vorerst die Tenne am Abend, Mitternachtssnack eine Zeichnung, Ende die Nachtszene | ✅ (Fotos Tanz/Nacht optional) |
| R12.5 | Rückmeldung | Knopf „Rückmeldung geben“ öffnet das bestehende Formular; nach dem Absenden und beim Wiederkommen heißt er „Rückmeldung ansehen oder ändern“, Kachel und Pille zeigen „Eure Rückmeldung ist da“ | ✅ |
| R12.6 | Texte „Unsere Geschichte“ | Kurze Texte in DE/RO/EN nur aus bekannten Fakten (Match in der Corona-Zeit, erstes Date am Schloss Nymphenburg, Mala, Zusammenziehen, Antrag in Portofino, Standesamt am See). Das Paar kann sie in `inhalt.js` → `geschichte` jederzeit ersetzen | ✅ (Feinschliff Paar) |
| R12.7 | Übernachten | Fünf Hotels mit Adresse und Route; Preise, Stichwort und Buchungsfrist erscheinen automatisch, sobald sie in `inhalt.js` → `hotels` eingetragen sind. Hinweis „Zimmerkontingente sind angefragt“ bleibt bis dahin | ⏳ Angaben vom Paar |
| R12.8 | Countdown danach | „Verheiratet seit … Tagen“ in drei Sprachen mit richtiger Mehrzahl | ✅ |
| R12.9 | Alte Vorschau-Adresse `/vorschau/` | Leitet auf die Startseite weiter (der Link, den Julia hat, funktioniert weiter) | ✅ |

## Runde 13 – Rückmeldung des Paars zur fertigen Seite (05.12.2026)

| # | Punkt | Entscheidung / Umsetzung | Status |
|---|---|---|---|
| R13.1 | Sprachwahl im Vollbild | Gewählte Sprache füllt ihr Feld jetzt vollständig (Innenabstand aus dem alten Layout entfernt, auch in Rumänisch). Geprüft bei 1366 und 1920 px in DE/RO/EN | ✅ |
| R13.2 | Tagesablauf | Kein Festhalten der Leiste beim Scrollen mehr. Auf allen Bildschirmen: seitlich wischen, mit der Maus ziehen, Pfeile oder Pfeiltasten; senkrechtes Scrollen läuft normal weiter. Ersetzt R12.4 (Desktop gepinnt) | ✅ |
| R13.3 | Bild Trausaal unter dem Tagesablauf | Entfernt (`bilder.zwischen`) | ✅ |
| R13.4 | Bild über „Unser Standesamt“ (Seeufer mit Hut) | Entfernt; die Stelle bleibt leer (Entscheidung Paar) | ✅ |
| R13.5 | Ort-Bild | Ausschnitt so gesetzt, dass Kirche und Moarhof sichtbar sind; Überschrift überdeckt den Hof nicht mehr (Handy: Überschrift unter dem Bild) | ✅ |
| R13.6 | Hotels | Holiday Inn Express und TRYP by Wyndham entfernt. My Home My Hotel Rosenheim steht vorn mit „35 Zimmer für unsere Gäste reserviert“, Adresse (Am Oberfeld 25, 83026 Rosenheim), Telefon, Website, Route. Adresse und Telefon mit der Kontaktseite des Hotels (myhome-myhotel.com/rosenheim/kontakt) abgeglichen. Buchungsformular des Hotels fehlt noch (`formularUrl`) | ⏳ Formular vom Paar |
| R13.7 | Trauzeugen | Runde Porträts; bis die Fotos da sind, stehen die Anfangsbuchstaben im Kreis (`kontakte[].bild`). Telefon/E-Mail erst nach Absprache mit den Trauzeugen | ⏳ Fotos, Kontaktdaten |
| R13.8 | Unsere Geschichte | Aufbau bleibt. Station „Zusammengezogen“: neues Bild und neuer Text vom Paar; Textvorschläge im Chat | ⏳ Paar |
| R13.9 | Texte Tagesablauf | Werden noch angepasst | ⏳ Paar |
| R13.10 | Gut zu wissen, FAQ | Passen so | ✅ |
| R13.12 | Buchungsformular My Home My Hotel | Aus der Mail des Hotels vom 01.12.2026: Abrufkontingent über **35 Zimmer** (erste Mail 25, Erhöhung auf 35 vom Hotel am 01.12.2026 um 20:40 Uhr bestätigt), dazu 8 Zimmer im Hotel Hofwirt, 142 € Doppel-/128 € Einzelnutzung, 11.–13.06.2027, gültig bis 01.04.2027. Formular liegt unter `public/media/myhotel-rosenheim-buchungsformular.docx`, Knopf auf der Hotelkarte; der Zahlungstipp wurde auf Wunsch des Paars wieder entfernt | ✅ |
| R13.13 | Hotel Hofwirt | Aus der Mail des Hotels vom 17.11.2026 (optionale Reservierung): 8 Doppelzimmer 11.–13.06.2027, 260–288 € für beide Nächte, Zahlung vor Ort, Check-in 15 Uhr, Check-out 10 Uhr. Karte wie beim My Home My Hotel aufgebaut. Fälligkeitsdatum der Option steht nur im Gäste-Account des Paars | ⏳ Buchungsfrist, Buchungsweg bestätigen |
| R13.14 | Hotelfotos | Karten können Fotos zeigen (`hotels[].bilder`). Fotos aus dem Internet nur mit Erlaubnis des Hotels; Dateien liegen dann lokal in `public/bilder/` (keine fremden Server, DSGVO) | ⏳ Erlaubnis/Fotos |
| R13.15 | Fotos vom Paar (05.12.) | „Zusammengezogen“ zeigt das Umzugsfoto statt der gezeichneten Wohnung, neuer Text dazu. Mitternachtssnack zeigt das Brezen-Foto. Match-Szene: Profilfotos statt „J“ und „V“ (Julia gespiegelt, beide sehen sich an; `bilder.match`) | ✅ (Quelle Brezen-Foto klären) |
| R13.16 | Texte vom Paar (05.12.) | Einleitung und alle Stationstexte von „Unsere Geschichte“, alle Beschreibungen im Tagesablauf (Mitternachtssnack jetzt 00:00 Uhr) und der Ort-Text nach Vorgabe des Paars, RO/EN übersetzt. Ergebnis nach dem Wischen: alle rechts = „Es ist ein Match!“, teils links = „Fast ein Match!“ mit Verweis auf die Hochzeit, alle links = „Ganz schön wählerisch.“ (unverändert). Erledigt R13.8 und R13.9 | ✅ |
| R13.17 | Rückmeldefrist | Auf den **12.03.2027** vorverlegt (eine Frist für alles: Rückmelden und Ändern). `einstellungen.js` und FAQ-Antwort angepasst. Die Buchungsfrist des My Home My Hotel (01.04.2027) bleibt davon unberührt | ✅ |
| R13.18 | Foto „Ende der Feier“ | Schwarz-Weiß-Foto der Tafel unter Lichterketten ersetzt die gezeichnete Nachtszene (Quelle des Fotos klären). Auf Wunsch des Paars wird erst wieder hochgeladen, wenn die nächste Runde besprochen ist | ✅ (noch nicht hochgeladen) |
| R13.19 | Hofwirt Frühstück | Laut Mail des Hotels vom 05.12.2026 nicht im Preis: kleines Frühstück 9 €, großes 18 € pro Person oder à la carte. Steht auf der Hotelkarte. „Buchen bis“ gewünscht, Datum fehlt noch | ⏳ Datum vom Paar |
| R13.20 | Kachel „Rückmeldung“ | Gleich groß wie die anderen sieben Kacheln, als achte Kachel (vier pro Reihe, Handy zwei); grüne Farbe bleibt | ✅ |
| R13.21 | Porträts der Trauzeugen | Ausschnitte aus drei Fotos vom Standesamt (Philipp, Verena, Elena, Sarah), quadratisch, Kopfgröße bei allen gleich (Kopf ≈ drei Viertel der Bildhöhe, mittig; bei Philipp so eng, dass Viktor nicht im Bild ist) | ✅ |
| R13.22 | Hofwirt „Buchen bis“ | 11. Februar 2027 | ✅ |
| R13.24 | Telefonnummern der Trauzeugen | Philipp +49 176 21542228, Verena +49 159 04665453, Elena +49 176 84703238, Sarah +49 159 02161984 | ✅ |
| R13.23 | Nachname des Trauzeugen | „Philipp Ghiță“ ist richtig („Dietze“ war ein Diktierfehler) | ✅ |
| R13.25 | Essensauswahl | „Gericht folgt“ bei Fleisch, Vegetarisch und Vegan entfernt – es zählt nur die Variante, kein Bild vom Gericht | ✅ |
| R13.26 | Band „Entwurf – Inhalte folgen“ | Abgeschaltet (`entwurf: false`) | ✅ |
| R13.27 | Save-the-Date-Video | Datei eingebaut (Hochformat 5:9, letzter Abschnitt). Startet stumm von allein, sobald es im Bild ist, und pausiert beim Wegscrollen; Ton per Knopf „Ton einschalten“ (Browser erlauben Selbststart nur ohne Ton). Blumenkranz wächst unten aus der Mitte an beiden Rändern nach oben. Ersetzt „nur per Klick“ aus R2.7 | ✅ |
| R13.11 | Rückmeldung | Kommt als nächste Runde | ⏳ |

## Noch offen

- Stationen und Texte für „Unsere Geschichte“ (Kennenlernen, erstes Treffen, Antrag, Standesamt …) und passende Fotos.
- Foto für die Zeitleiste: Eröffnungstanz (Torte: Vorschlag vom Moarhof liegt vor).

- Welche Hauptgänge gibt es (nach Absprache mit Caterer)?
- Kontaktdaten der Trauzeugen.
- Hotel Hofwirt: Buchungsfrist (Fälligkeitsdatum der Option) und Buchungsweg bestätigen.
- Hotel Ariadne: Angebot wird in der Woche ab 07.12.2026 erwartet; bis dahin Hinweis „Kontingent angefragt“.
- Hotelfotos: Erlaubnis und Bilder von beiden Hotels.
- Porträtfotos der Trauzeugen; Bild und Text für „Zusammengezogen“.
- Save-the-Date-Video als Datei (liegt nicht im Google Drive) → dann Entscheidung mit/ohne Video.
- Google-OAuth-Schlüssel in der Google Cloud Console löschen (Projekt hochzeit-488212).
