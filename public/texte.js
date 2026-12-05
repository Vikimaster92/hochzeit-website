/*
 * Feste Oberflächentexte der Website (Navigation, Formular, Meldungen) in drei Sprachen.
 * Das Brautpaar muss hier normalerweise nichts ändern – eure Inhalte stehen in inhalt.js,
 * Fristen, Hauptgänge und Altersgruppen in einstellungen.js.
 *
 * Platzhalter in {geschweiften Klammern} werden automatisch ersetzt.
 * Alle drei Sprachen müssen dieselben Schlüssel haben (wird im Test geprüft).
 * Mengenangaben ({ one, few, other }) richten sich nach den Pluralregeln der Sprache
 * (Rumänisch: one = 1, few = 0 und 2–19, other = ab 20 mit „de“).
 */
window.TEXTE = {
  de: {
    meta: {
      titel: "{paar} – Hochzeit",
      sprache: "Sprache"
    },
    allgemein: {
      skip: "Zum Inhalt springen",
      entwurf: "Entwurf – Inhalte folgen",
      und: "und",
      menue: "Menü",
      zumAnfang: "Zum Seitenanfang",
      neuerTab: " (öffnet in neuem Tab)",
      uhrzeit: "{zeit} Uhr",
      abmelden: "Abmelden",
      datenschutz: "Datenschutz",
      zurWebsite: "Zurück zur Website"
    },
    nav: {
      label: "Hauptnavigation",
      start: "Start", galerie: "Fotos", geschichte: "Unsere Geschichte", ablauf: "Tagesablauf", orte: "Der Ort", hotels: "Übernachten", infos: "Gut zu wissen",
      faq: "FAQ", fotos: "Fotos", kontakt: "Trauzeugen", video: "Video", rueckmeldung: "Rückmeldung"
    },
    k4: {
      menueVor: "Alles auf einen Blick", menue: "Wohin möchtet ihr?",
      kachelGeschichte: "Zum Durchwischen", kachelAblauf: "{n} Stationen", kachelHotels: "{n} Hotels",
      kachelInfos: "Dresscode & Geschenke", kachelKontakt: "Eure Ansprechpartner", kachelFotos: "Lieblingsbilder", kachelFotosDa: "Das Album ist da",
      kachelRsvp: "bis {datum}", kachelRsvpDa: "Eure Rückmeldung ist da", kachelRsvpDaSub: "Ansehen oder ändern bis {datum}",
      pille: "Zurückmelden", pilleDa: "Rückmeldung ändern",
      rsvpAuf: "Rückmeldung geben", rsvpAufDa: "Rückmeldung ansehen oder ändern",
      kalender: "Termin speichern", kalenderTitel: "Hochzeit {paar}", kalenderOk: "Die Kalenderdatei wurde geladen.",
      geschichteVor: "Seit einem Wisch nach rechts", geschichte: "Unsere Geschichte",
      geschichteText: "Wir haben uns 2021 kennengelernt – mitten in der Corona-Zeit. Alles hatte zu, also ging es für uns ganz modern auf Tinder los: mit einem Wisch nach rechts. Jetzt seid ihr dran: Wischt euch durch unsere Stationen. Nach rechts, wenn sie euch gefällt, oder nach links zur nächsten.",
      gefaellt: "Gefällt mir", weiter: "Weiter", station: "Station {n} von {gesamt}",
      stapelLabel: "Stationen. Pfeiltaste rechts: gefällt mir, Pfeiltaste links: weiter",
      match: "Es ist ein Match!", matchText: "{n} von {gesamt} Stationen haben euch gefallen. Die nächste schreiben wir gemeinsam mit euch, am {datum}.",
      fast: "Fast ein Match!", fastText: "Die nächste Station wird euch sicher gefallen: unsere Hochzeit am {datum}, gemeinsam mit euch!",
      waehlerisch: "Ganz schön wählerisch.", waehlerischText: "Wir heiraten trotzdem. Und ihr kommt hoffentlich auch.",
      nochmal: "Noch einmal von vorn", alsListe: "Lieber als Liste lesen", alsKarten: "Zurück zu den Karten",
      spass: "Reiner Spaß, nichts davon wird gespeichert.",
      matchKlein: "ES IST EIN", matchGross: "Match!",
      szeneMatch: "Ein Handy zeigt zwei Profilbilder, die zueinanderfinden, darüber steht: Es ist ein Match",
      szeneWohnung: "Ein Zimmer mit Umzugskartons, einer Zimmerpflanze, einer schwingenden Lampe und einem Schlüsselbund an der Wand",
      szeneNacht: "Sternenhimmel über dem Moarhof, die Fenster leuchten warm",
      kartonKueche: "KÜCHE", kartonBuecher: "BÜCHER",
      bandLabel: "Tagesablauf, seitlich wischbar", bandWisch: "Seitlich wischen oder die Pfeile nutzen",
      bandZurueck: "Vorherige Station", bandWeiter: "Nächste Station",
      kranz: "Monogramm {a} und {b} in einem Kranz aus Eukalyptus, Olivenzweigen und Blüten"
    },
    hero: {
      vorzeile: "Wir heiraten",
      cta: "Jetzt zurückmelden",
      heute: "Heute ist der große Tag!",
      vorbei: "Danke, dass ihr mit uns gefeiert habt!",
      seit: { one: "Verheiratet seit einem Tag.", few: "Verheiratet seit {n} Tagen.", other: "Verheiratet seit {n} Tagen." },
      noch: "Noch {tage}, {stunden} und {minuten}.",
      fotoAlt: "Foto von {paar}"
    },
    video: {
      folgt: "Video folgt",
      fallback: "Euer Browser kann dieses Video leider nicht abspielen.",
      tonAn: "Ton einschalten", tonAus: "Ton ausschalten"
    },
    einheit: {
      tag: { one: "Tag", few: "Tage", other: "Tage" },
      stunde: { one: "Stunde", few: "Stunden", other: "Stunden" },
      minute: { one: "Minute", few: "Minuten", other: "Minuten" },
      tagSatz: { one: "{n} Tag", few: "{n} Tage", other: "{n} Tage" },
      stundeSatz: { one: "{n} Stunde", few: "{n} Stunden", other: "{n} Stunden" },
      minuteSatz: { one: "{n} Minute", few: "{n} Minuten", other: "{n} Minuten" }
    },
    abschnitt: {
      begruessung: "Begrüßung",
      galerieVor: "In Bildern", galerie: "Galerie",
      ablaufVor: "Der Tag", ablauf: "Tagesablauf",
      orteVor: "Wo wir feiern", orte: "Der Ort",
      hotelsVor: "Übernachten", hotels: "Hotels",
      infosVor: "Dresscode & Geschenke", infos: "Gut zu wissen",
      faqVor: "Fragen & Antworten", faq: "FAQ",
      fotosVor: "Erinnerungen", fotos: "Fotos",
      kontaktVor: "Fragen & Überraschungen", kontakt: "Trauzeugen & Kontakt",
      videoVor: "Zum Schluss",
      rsvpVor: "Seid ihr dabei?", rsvp: "Rückmeldung"
    },
    info: {
      karte: "Route planen",
      adresseKopieren: "Adresse kopieren",
      adresseKopiert: "Adresse kopiert.",
      adresseFehler: "Kopieren ging nicht automatisch – bitte markiert die Adresse von Hand.",
      ortFoto: "Foto: {ort}",
      website: "Zur Hotel-Website", formular: "Buchungsformular",
      entfernung: "Entfernung", preis: "Preis", stichwort: "Stichwort", buchenBis: "Buchen bis", telefon: "Telefon",
      dresscode: "Dresscode", geschenke: "Geschenke"
    },
    fotos: {
      vorher: "Am Hochzeitstag findet ihr hier den Link zu unserem gemeinsamen Fotoalbum – ladet eure Bilder gern schon während der Feier hoch.",
      button: "Fotos hochladen & ansehen"
    },
    galerie: {
      bild: "Foto {n} von {gesamt}",
      oeffnen: "Foto vergrößern: {alt}",
      zaehler: "{n} von {gesamt}",
      dialog: "Fotogalerie",
      schliessen: "Schließen",
      zurueck: "Vorheriges Foto",
      weiter: "Nächstes Foto"
    },
    frist: {
      beides: "Bitte meldet euch bis zum {datum} zurück – bis dahin könnt ihr eure Angaben auch noch ändern.",
      hinweis: "Bitte meldet euch bis zum {rueckmeldefrist} zurück.",
      aenderung: "Änderungen sind bis zum {aenderungsfrist} möglich.",
      vorbeiOffen: "Die Frist ist vorbei – meldet euch bitte direkt bei uns. Das Formular könnt ihr trotzdem noch nutzen.",
      abgelaufen: "Die Rückmeldefrist ist abgelaufen. Bitte meldet euch direkt bei uns.",
      kontaktLink: "Zu unseren Kontakten"
    },
    formular: {
      einladung: "Eure Einladung",
      einladungName: "Name der Einladung",
      einladungHilfe: "z. B. „Familie Muster“ oder „Erika & Max Muster“",
      email: "E-Mail",
      telefon: "Telefon",
      optional: "(optional)",
      personen: "Wer ist eingeladen?",
      personenHilfe: "Bitte tragt jede Person einzeln ein.",
      person: "Person {n}",
      entfernen: "Entfernen",
      personName: "Vor- und Nachname",
      kommtFrage: "Dabei?",
      kommtJa: "Ich komme gern",
      kommtNein: "Leider nicht",
      altersgruppe: "Alter",
      hauptgang: "Hauptgang",
      kleinkind: "Für Kleinkinder ist kein eigenes Gericht nötig.",
      unvertraeglichkeiten: "Unverträglichkeiten",
      hinweise: "Weitere Hinweise zum Essen",
      hinweisePlatzhalter: "z. B. weitere Allergien",
      caterer: "Wir geben eure Angaben an den Caterer weiter und klären, was möglich ist.",
      hinzufuegen: "Weitere Person hinzufügen",
      maxErreicht: "Mehr als {max} Personen passen nicht in eine Rückmeldung – bitte schickt für weitere Gäste eine eigene.",
      nochEtwas: "Noch etwas?",
      musikwunsch: "Welches Lied darf auf der Party nicht fehlen?",
      nachricht: "Nachricht an uns",
      nachrichtHilfe: "Grüße, Fragen – was immer ihr loswerden möchtet.",
      honeypot: "Website (bitte leer lassen)",
      datenschutzTitel: "Datenschutz:",
      datenschutz: "Mit dem Absenden willigt ihr ein, dass wir eure Angaben – auch zu Unverträglichkeiten – nur für die Planung unserer Hochzeit nutzen. Spätestens drei Monate nach der Feier löschen wir sie. Mehr dazu in unserer {link}.",
      datenschutzLink: "Datenschutzerklärung",
      absenden: "Rückmeldung senden",
      sendet: "Wird gesendet …",
      sendetStatus: "Eure Rückmeldung wird gesendet …",
      personHinzugefuegt: "Person {n} hinzugefügt.",
      personEntfernt: "{name} wurde entfernt.",
      geleert: "Das Formular ist jetzt leer für eine neue Rückmeldung."
    },
    unvertraeglich: { gluten: "Gluten", laktose: "Laktose", nuesse: "Nüsse", meeresfruechte: "Meeresfrüchte", ei: "Ei" },
    bearbeiten: {
      hinweis: "Ihr bearbeitet eure Rückmeldung vom {datum}{name}. Änderungen speichert ihr einfach mit „Rückmeldung senden“.",
      nurLesen: "Das ist eure Rückmeldung vom {datum}{name}.",
      neu: "Neue Rückmeldung für jemand anderen",
      nichtGefunden: "Eure frühere Rückmeldung haben wir nicht gefunden – ihr könnt hier einfach eine neue senden.",
      linkKaputt: "Der Link zu eurer Rückmeldung scheint unvollständig zu sein. Ihr könnt hier eine neue senden oder uns kurz Bescheid geben.",
      ladenFehler: "Eure bisherige Rückmeldung konnte gerade nicht geladen werden. Bitte versucht es gleich noch einmal, bevor ihr Änderungen sendet.",
      erneut: "Erneut versuchen"
    },
    lesen: {
      titel: "Eure Rückmeldung",
      musikwunsch: "Musikwunsch",
      nachricht: "Nachricht"
    },
    fehler: {
      titel: "Bitte prüft noch kurz eure Angaben:",
      einladungLeer: "Bitte gebt den Namen eurer Einladung an (z. B. „Familie Muster“).",
      einladungLang: "Der Name der Einladung ist zu lang (höchstens 120 Zeichen).",
      email: "Die E-Mail-Adresse sieht nicht ganz richtig aus – bitte prüfen oder leer lassen.",
      telefon: "Die Telefonnummer ist zu lang (höchstens 50 Zeichen).",
      nameLeer: "Bitte gebt einen Namen an.",
      nameLang: "Der Name ist zu lang (höchstens 80 Zeichen).",
      kommt: "Bitte wählt „Ich komme gern“ oder „Leider nicht“.",
      hauptgang: "Bitte wählt einen Hauptgang.",
      hinweise: "Die Hinweise zum Essen sind zu lang (höchstens 300 Zeichen).",
      musikwunsch: "Der Musikwunsch ist zu lang (höchstens 200 Zeichen).",
      nachricht: "Die Nachricht ist zu lang (höchstens 1000 Zeichen).",
      personen: "Bitte tragt zwischen 1 und 12 Personen ein.",
      feldUngueltig: "Bitte prüft dieses Feld.",
      validierung: "Einige Angaben passen noch nicht ganz. Bitte prüft das Formular noch einmal.",
      mitPerson: "{wer}: {meldung}",
      nichtAngemeldet: "Ihr seid nicht mehr angemeldet. Die Seite wird neu geladen …",
      nichtAngemeldetFest: "Ihr seid nicht mehr angemeldet. Bitte ladet die Seite neu und meldet euch erneut an.",
      nichtGefundenSenden: "Eure frühere Rückmeldung wurde nicht mehr gefunden. Bitte sendet das Formular einfach noch einmal ab – es wird dann neu gespeichert.",
      speichern: "Speichern hat gerade nicht geklappt. Bitte versucht es gleich noch einmal – eure Eingaben bleiben erhalten.",
      laden: "Die Daten konnten gerade nicht geladen werden. Bitte versucht es gleich noch einmal.",
      gesperrt: "Die Rückmeldefrist ist abgelaufen – Änderungen sind nicht mehr möglich. Bitte meldet euch direkt bei uns.",
      nichtEingerichtet: "Die Rückmeldung ist noch nicht fertig eingerichtet. Bitte meldet euch direkt bei uns.",
      netz: "Wir konnten den Server gerade nicht erreichen. Bitte prüft eure Internetverbindung und versucht es noch einmal – eure Eingaben bleiben erhalten.",
      allgemein: "Da ist leider etwas schiefgegangen. Bitte versucht es gleich noch einmal – eure Eingaben bleiben erhalten."
    },
    danke: {
      titelJa: "Danke, wir freuen uns!",
      titelNein: "Danke für eure Rückmeldung!",
      gespeichert: "Eure Rückmeldung ist bei uns angekommen{name}.",
      geaendert: "Eure Änderungen sind gespeichert{name}.",
      schade: "Schade, dass ihr nicht dabei sein könnt – wir denken an euch.",
      dabei: "Dabei",
      nichtDabei: "Leider nicht dabei",
      ohne: "ohne {liste}",
      ohneGericht: "kein eigenes Gericht",
      linkTitel: "Euer persönlicher Link zum Ändern:",
      linkText: "Speichert ihn euch – damit könnt ihr eure Antwort bis zum {aenderungsfrist} anpassen, auch von einem anderen Gerät.",
      linkLabel: "Persönlicher Bearbeitungslink",
      kopieren: "Link kopieren",
      kopiert: "Link kopiert.",
      kopierenFehler: "Kopieren ging nicht automatisch – der Link ist markiert, kopiert ihn bitte von Hand.",
      aendern: "Antwort ändern"
    },
    datenschutzSeite: {
      "titel": "Datenschutz",
      "vorzeile": "Eure Daten bei uns",
      "intro": "Uns ist wichtig, dass ihr wisst, was mit euren Angaben passiert. Kurz gesagt: Wir nutzen sie nur, um unsere Hochzeit zu planen, und löschen sie danach wieder.",
      "abschnitte": [
        {
          "titel": "Wer ist verantwortlich?",
          "absaetze": [
            "Verantwortlich für diese Website und eure Daten sind wir, das Brautpaar: {verantwortlich}.",
            "Ihr erreicht uns per E-Mail unter {kontakt} – oder natürlich ganz einfach persönlich."
          ],
          "liste": [],
          "nachsatz": []
        },
        {
          "titel": "Welche Daten wir speichern",
          "absaetze": [
            "Wenn ihr das Rückmeldeformular absendet, speichern wir:"
          ],
          "liste": [
            "den Namen eurer Einladung und – falls ihr sie angebt – E-Mail-Adresse und Telefonnummer,",
            "die Namen der eingetragenen Personen und ob sie dabei sind,",
            "Altersgruppe und gewünschten Hauptgang,",
            "Unverträglichkeiten und Hinweise zum Essen,",
            "euren Musikwunsch und eure Nachricht an uns, wenn ihr etwas eintragt."
          ],
          "nachsatz": [
            "Angaben zu Unverträglichkeiten sind Gesundheitsdaten. Sie sind freiwillig: Mit dem Absenden des Formulars willigt ihr ein, dass wir sie für die Planung des Essens verwenden. Diese Einwilligung könnt ihr jederzeit formlos bei uns widerrufen."
          ]
        },
        {
          "titel": "Wofür wir sie nutzen",
          "absaetze": [
            "Ausschließlich für die Planung unserer Hochzeit – Gästeliste, Essen, Sitzplan und Programm. Für Werbung oder andere Zwecke nutzen wir eure Angaben nicht, und wir verkaufen sie auch nicht."
          ],
          "liste": [],
          "nachsatz": []
        },
        {
          "titel": "Wer die Daten außerdem sieht",
          "absaetze": [],
          "liste": [
            "**Google:** Die Gästeliste liegt in einer Google-Tabelle in unserem Google-Konto.",
            "**Cloudflare:** Über Cloudflare wird diese Website bereitgestellt (Hosting). Dabei werden technisch nötige Verbindungsdaten wie eure IP-Adresse kurz verarbeitet.",
            "**Caterer und Location:** Sie bekommen nur die Angaben zum Essen (Altersgruppe, Hauptgang, Unverträglichkeiten, Hinweise) – ohne Kontaktdaten."
          ],
          "nachsatz": []
        },
        {
          "titel": "Wie lange wir sie speichern",
          "absaetze": [
            "Wir löschen eure Angaben spätestens drei Monate nach der Hochzeit{loeschdatum}."
          ],
          "liste": [],
          "nachsatz": []
        },
        {
          "titel": "Cookies und lokaler Speicher",
          "absaetze": [
            "Wir verwenden nur, was technisch nötig ist:"
          ],
          "liste": [
            "ein Anmelde-Cookie, damit ihr nach der Passworteingabe angemeldet bleibt (90 Tage),",
            "ein Sprach-Cookie, das sich eure gewählte Sprache merkt (1 Jahr),",
            "im lokalen Speicher eures Browsers die Nummer eurer Rückmeldung, damit ihr sie später wiederfindet und ändern könnt."
          ],
          "nachsatz": [
            "Es gibt keine Tracker, keine Analyse-Werkzeuge und keine Werbung. Schriften laden wir nicht von fremden Servern, und Karten sind nicht eingebettet – sie öffnen sich erst, wenn ihr selbst auf einen Kartenlink tippt."
          ]
        },
        {
          "titel": "Eure Rechte",
          "absaetze": [
            "Ihr könnt jederzeit nachfragen, welche Daten wir über euch gespeichert haben, und sie berichtigen oder löschen lassen. Eine kurze, formlose Nachricht an uns genügt.",
            "Außerdem habt ihr das Recht, euch bei einer Datenschutz-Aufsichtsbehörde zu beschweren – wir hoffen aber, dass wir alles direkt mit euch klären können."
          ],
          "liste": [],
          "nachsatz": []
        }
      ],
      "loeschdatum": ", also bis zum {datum}"
    }
  },

  ro: {
    meta: {
      titel: "{paar} – Nunta",
      sprache: "Limba"
    },
    allgemein: {
      skip: "Salt la conținut",
      entwurf: "Ciornă – conținutul urmează",
      und: "și",
      menue: "Meniu",
      zumAnfang: "La începutul paginii",
      neuerTab: " (se deschide într-o filă nouă)",
      uhrzeit: "ora {zeit}",
      abmelden: "Deconectare",
      datenschutz: "Protecția datelor",
      zurWebsite: "Înapoi la site"
    },
    nav: {
      label: "Navigare principală",
      start: "Acasă", galerie: "Fotografii", geschichte: "Povestea noastră", ablauf: "Programul zilei", orte: "Locația", hotels: "Cazare", infos: "Bine de știut",
      faq: "Întrebări", fotos: "Fotografii", kontakt: "Martori", video: "Video", rueckmeldung: "Confirmare"
    },
    k4: {
      menueVor: "Totul dintr-o privire", menue: "Unde doriți să mergeți?",
      kachelGeschichte: "De răsfoit", kachelAblauf: "{n} momente", kachelHotels: "{n} hoteluri",
      kachelInfos: "Ținută și cadouri", kachelKontakt: "Persoanele de contact", kachelFotos: "Fotografii preferate", kachelFotosDa: "Albumul este aici",
      kachelRsvp: "până la {datum}", kachelRsvpDa: "Am primit confirmarea voastră", kachelRsvpDaSub: "O puteți vedea sau modifica până la {datum}",
      pille: "Confirmați", pilleDa: "Modificați confirmarea",
      rsvpAuf: "Confirmați prezența", rsvpAufDa: "Vedeți sau modificați confirmarea",
      kalender: "Salvați data", kalenderTitel: "Nunta {paar}", kalenderOk: "Fișierul pentru calendar a fost descărcat.",
      geschichteVor: "De la un swipe la dreapta", geschichte: "Povestea noastră",
      geschichteText: "Ne-am cunoscut în 2021 – în plină pandemie. Totul era închis, așa că pentru noi a început cât se poate de modern, pe Tinder: cu un swipe la dreapta. Acum e rândul vostru: răsfoiți momentele noastre. La dreapta dacă vă place, la stânga pentru următorul.",
      gefaellt: "Îmi place", weiter: "Mai departe", station: "Momentul {n} din {gesamt}",
      stapelLabel: "Momente. Săgeată dreapta: îmi place, săgeată stânga: mai departe",
      match: "Este un match!", matchText: "V-au plăcut {n} din {gesamt} momente. Pe următorul îl scriem împreună cu voi, pe {datum}.",
      fast: "Aproape un match!", fastText: "Următorul moment sigur o să vă placă: nunta noastră, pe {datum}, împreună cu voi!",
      waehlerisch: "Sunteți cam pretențioși.", waehlerischText: "Noi ne căsătorim oricum. Și sperăm că veniți și voi.",
      nochmal: "Încă o dată de la început", alsListe: "Prefer să citesc ca listă", alsKarten: "Înapoi la cartonașe",
      spass: "Doar de amuzament, nimic nu este salvat.",
      matchKlein: "ESTE UN", matchGross: "Match!",
      szeneMatch: "Un telefon arată două poze de profil care se apropie, iar deasupra scrie: Este un match",
      szeneWohnung: "O cameră cu cutii de mutat, o plantă, o lampă care se leagănă și chei pe perete",
      szeneNacht: "Cer înstelat deasupra Moarhof-ului, ferestrele luminează cald",
      kartonKueche: "BUCĂTĂRIE", kartonBuecher: "CĂRȚI",
      bandLabel: "Programul zilei, se derulează lateral", bandWisch: "Glisați lateral sau folosiți săgețile",
      bandZurueck: "Momentul anterior", bandWeiter: "Momentul următor",
      kranz: "Monograma {a} și {b} într-o coroniță de eucalipt, ramuri de măslin și flori"
    },
    hero: {
      vorzeile: "Ne căsătorim",
      cta: "Confirmați acum",
      heute: "Astăzi e marea zi!",
      vorbei: "Vă mulțumim că ați sărbătorit alături de noi!",
      seit: { one: "Căsătoriți de o zi.", few: "Căsătoriți de {n} zile.", other: "Căsătoriți de {n} de zile." },
      noch: "Mai sunt {tage}, {stunden} și {minuten}.",
      fotoAlt: "Fotografie cu {paar}"
    },
    video: {
      folgt: "Videoclipul urmează",
      fallback: "Din păcate, browserul vostru nu poate reda acest videoclip.",
      tonAn: "Pornește sunetul", tonAus: "Oprește sunetul"
    },
    einheit: {
      tag: { one: "zi", few: "zile", other: "zile" },
      stunde: { one: "oră", few: "ore", other: "ore" },
      minute: { one: "minut", few: "minute", other: "minute" },
      tagSatz: { one: "{n} zi", few: "{n} zile", other: "{n} de zile" },
      stundeSatz: { one: "{n} oră", few: "{n} ore", other: "{n} de ore" },
      minuteSatz: { one: "{n} minut", few: "{n} minute", other: "{n} de minute" }
    },
    abschnitt: {
      begruessung: "Bun venit",
      galerieVor: "În imagini", galerie: "Galerie foto",
      ablaufVor: "Ziua cea mare", ablauf: "Programul zilei",
      orteVor: "Unde sărbătorim", orte: "Locația",
      hotelsVor: "Unde vă puteți caza", hotels: "Cazare",
      infosVor: "Ținută și cadouri", infos: "Bine de știut",
      faqVor: "Întrebări și răspunsuri", faq: "Întrebări frecvente",
      fotosVor: "Amintiri", fotos: "Fotografii",
      kontaktVor: "Întrebări și surprize", kontakt: "Martori și contact",
      videoVor: "La final",
      rsvpVor: "Sărbătoriți alături de noi?", rsvp: "Confirmare"
    },
    info: {
      karte: "Planificați traseul",
      adresseKopieren: "Copiați adresa",
      adresseKopiert: "Adresa a fost copiată.",
      adresseFehler: "Copierea automată nu a funcționat – vă rugăm să selectați adresa manual.",
      ortFoto: "Fotografie: {ort}",
      website: "Către site-ul hotelului", formular: "Formular de rezervare",
      entfernung: "Distanță", preis: "Preț", stichwort: "Cod de rezervare", buchenBis: "Rezervare până la", telefon: "Telefon",
      dresscode: "Ținuta", geschenke: "Cadouri"
    },
    fotos: {
      vorher: "În ziua nunții găsiți aici linkul către albumul nostru comun de fotografii – vă puteți încărca pozele chiar în timpul petrecerii.",
      button: "Încărcați și vedeți fotografiile"
    },
    galerie: {
      bild: "Fotografia {n} din {gesamt}",
      oeffnen: "Măriți fotografia: {alt}",
      zaehler: "{n} din {gesamt}",
      dialog: "Galerie foto",
      schliessen: "Închideți",
      zurueck: "Fotografia anterioară",
      weiter: "Fotografia următoare"
    },
    frist: {
      beides: "Vă rugăm să ne răspundeți până la {datum} – până atunci vă puteți modifica oricând răspunsul.",
      hinweis: "Vă rugăm să ne răspundeți până la {rueckmeldefrist}.",
      aenderung: "Modificările sunt posibile până la {aenderungsfrist}.",
      vorbeiOffen: "Termenul a expirat – vă rugăm să ne contactați direct. Puteți totuși folosi în continuare formularul.",
      abgelaufen: "Termenul de confirmare a expirat. Vă rugăm să ne contactați direct.",
      kontaktLink: "Către persoanele de contact"
    },
    formular: {
      einladung: "Invitația voastră",
      einladungName: "Numele de pe invitație",
      einladungHilfe: "de ex. „Familia Popescu” sau „Ana și Mihai Popescu”",
      email: "E-mail",
      telefon: "Telefon",
      optional: "(opțional)",
      personen: "Cine este invitat?",
      personenHilfe: "Vă rugăm să treceți fiecare persoană separat.",
      person: "Persoana {n}",
      entfernen: "Eliminați",
      personName: "Prenume și nume",
      kommtFrage: "Participă?",
      kommtJa: "Vin cu drag",
      kommtNein: "Din păcate, nu",
      altersgruppe: "Vârsta",
      hauptgang: "Felul principal",
      kleinkind: "Pentru copiii mici nu este nevoie de un preparat separat.",
      unvertraeglichkeiten: "Intoleranțe alimentare",
      hinweise: "Alte mențiuni legate de meniu",
      hinweisePlatzhalter: "de ex. alte alergii",
      caterer: "Transmitem informațiile voastre firmei de catering și vom vedea împreună ce este posibil.",
      hinzufuegen: "Adăugați încă o persoană",
      maxErreicht: "O confirmare poate cuprinde cel mult {max} persoane – pentru alți invitați, vă rugăm să trimiteți o confirmare separată.",
      nochEtwas: "Mai doriți să ne spuneți ceva?",
      musikwunsch: "Ce melodie nu trebuie să lipsească de la petrecere?",
      nachricht: "Mesaj pentru noi",
      nachrichtHilfe: "Urări, întrebări – orice doriți să ne transmiteți.",
      honeypot: "Site web (lăsați gol)",
      datenschutzTitel: "Protecția datelor:",
      datenschutz: "Prin trimitere sunteți de acord să folosim datele voastre – inclusiv cele despre intoleranțe – doar pentru organizarea nunții. Le ștergem cel târziu la trei luni după petrecere. Mai multe detalii găsiți în {link}.",
      datenschutzLink: "informarea privind protecția datelor",
      absenden: "Trimiteți confirmarea",
      sendet: "Se trimite …",
      sendetStatus: "Confirmarea voastră se trimite …",
      personHinzugefuegt: "Persoana {n} a fost adăugată.",
      personEntfernt: "Am eliminat din listă: {name}.",
      geleert: "Formularul este acum gol pentru o nouă confirmare."
    },
    unvertraeglich: { gluten: "Gluten", laktose: "Lactoză", nuesse: "Nuci", meeresfruechte: "Fructe de mare", ei: "Ouă" },
    bearbeiten: {
      hinweis: "Acum modificați confirmarea voastră din {datum}{name}. Salvați modificările apăsând pe „Trimiteți confirmarea”.",
      nurLesen: "Aceasta este confirmarea voastră din {datum}{name}.",
      neu: "Confirmare nouă pentru altcineva",
      nichtGefunden: "Nu am găsit confirmarea voastră anterioară – puteți trimite aici una nouă.",
      linkKaputt: "Linkul către confirmarea voastră pare incomplet. Puteți trimite aici una nouă sau ne puteți anunța.",
      ladenFehler: "Confirmarea voastră anterioară nu a putut fi încărcată acum. Vă rugăm să încercați din nou înainte de a trimite modificări.",
      erneut: "Încercați din nou"
    },
    lesen: {
      titel: "Confirmarea voastră",
      musikwunsch: "Melodia dorită",
      nachricht: "Mesaj"
    },
    fehler: {
      titel: "Vă rugăm să verificați datele:",
      einladungLeer: "Vă rugăm să completați numele de pe invitație (de ex. „Familia Popescu”).",
      einladungLang: "Numele de pe invitație este prea lung (cel mult 120 de caractere).",
      email: "Adresa de e-mail nu pare corectă – vă rugăm să o verificați sau să lăsați câmpul gol.",
      telefon: "Numărul de telefon este prea lung (cel mult 50 de caractere).",
      nameLeer: "Vă rugăm să completați numele.",
      nameLang: "Numele este prea lung (cel mult 80 de caractere).",
      kommt: "Vă rugăm să alegeți „Vin cu drag” sau „Din păcate, nu”.",
      hauptgang: "Vă rugăm să alegeți felul principal.",
      hinweise: "Mențiunile despre mâncare sunt prea lungi (cel mult 300 de caractere).",
      musikwunsch: "Textul despre melodia dorită este prea lung (cel mult 200 de caractere).",
      nachricht: "Mesajul este prea lung (cel mult 1000 de caractere).",
      personen: "Vă rugăm să treceți între 1 și 12 persoane.",
      feldUngueltig: "Vă rugăm să verificați acest câmp.",
      validierung: "Unele date nu sunt încă în regulă. Vă rugăm să verificați din nou formularul.",
      mitPerson: "{wer}: {meldung}",
      nichtAngemeldet: "Nu mai sunteți autentificați. Pagina se reîncarcă …",
      nichtAngemeldetFest: "Nu mai sunteți autentificați. Vă rugăm să reîncărcați pagina și să vă autentificați din nou.",
      nichtGefundenSenden: "Confirmarea voastră anterioară nu a mai fost găsită. Vă rugăm să trimiteți formularul din nou – va fi salvat ca o confirmare nouă.",
      speichern: "Salvarea nu a reușit. Vă rugăm să încercați din nou în câteva momente – datele introduse se păstrează.",
      laden: "Datele nu au putut fi încărcate. Vă rugăm să încercați din nou în câteva momente.",
      gesperrt: "Termenul de confirmare a expirat – modificările nu mai sunt posibile. Vă rugăm să ne contactați direct.",
      nichtEingerichtet: "Formularul de confirmare nu este încă pregătit. Vă rugăm să ne contactați direct.",
      netz: "Serverul nu a putut fi contactat. Vă rugăm să verificați conexiunea la internet și să încercați din nou – datele introduse se păstrează.",
      allgemein: "Din păcate, ceva nu a funcționat. Vă rugăm să încercați din nou – datele introduse se păstrează."
    },
    danke: {
      titelJa: "Vă mulțumim, ne bucurăm mult!",
      titelNein: "Vă mulțumim pentru răspuns!",
      gespeichert: "Am primit confirmarea voastră{name}.",
      geaendert: "Modificările au fost salvate{name}.",
      schade: "Păcat că nu puteți fi alături de noi – ne vom gândi la voi.",
      dabei: "Participă",
      nichtDabei: "Din păcate, nu participă",
      ohne: "fără {liste}",
      ohneGericht: "fără preparat separat",
      linkTitel: "Linkul vostru personal pentru modificări:",
      linkText: "Păstrați-l – cu el vă puteți modifica răspunsul până la {aenderungsfrist}, chiar și de pe alt dispozitiv.",
      linkLabel: "Link personal pentru modificare",
      kopieren: "Copiați linkul",
      kopiert: "Linkul a fost copiat.",
      kopierenFehler: "Copierea automată nu a funcționat – linkul este selectat, vă rugăm să îl copiați manual.",
      aendern: "Modificați răspunsul"
    },
    datenschutzSeite: {
      "titel": "Protecția datelor",
      "vorzeile": "Datele voastre la noi",
      "intro": "Ne dorim să știți ce se întâmplă cu informațiile voastre. Pe scurt: le folosim doar pentru organizarea nunții și apoi le ștergem.",
      "abschnitte": [
        {
          "titel": "Cine este responsabil?",
          "absaetze": [
            "Responsabili pentru acest site și pentru datele voastre suntem noi, mirii: {verantwortlich}.",
            "Ne puteți scrie la {kontakt} – sau, desigur, ne puteți spune direct."
          ],
          "liste": [],
          "nachsatz": []
        },
        {
          "titel": "Ce date păstrăm",
          "absaetze": [
            "Când trimiteți formularul de confirmare, păstrăm:"
          ],
          "liste": [
            "numele de pe invitație și – dacă le completați – adresa de e-mail și numărul de telefon,",
            "numele persoanelor trecute în formular și dacă participă,",
            "grupa de vârstă și felul principal ales,",
            "intoleranțele alimentare și mențiunile legate de meniu,",
            "melodia dorită și mesajul vostru pentru noi, dacă ne scrieți ceva."
          ],
          "nachsatz": [
            "Informațiile despre intoleranțe sunt date privind sănătatea. Completarea lor este voluntară: prin trimiterea formularului sunteți de acord să le folosim pentru planificarea meniului. Vă puteți retrage oricând acordul printr-un simplu mesaj."
          ]
        },
        {
          "titel": "Pentru ce le folosim",
          "absaetze": [
            "Exclusiv pentru organizarea nunții – lista invitaților, meniul, aranjarea meselor și programul. Nu folosim datele voastre pentru publicitate sau alte scopuri și nu le vindem."
          ],
          "liste": [],
          "nachsatz": []
        },
        {
          "titel": "Cine mai are acces la date",
          "absaetze": [],
          "liste": [
            "**Google:** Lista invitaților se află într-un tabel Google în contul nostru Google.",
            "**Cloudflare:** Acest site este găzduit prin Cloudflare. În acest scop sunt prelucrate pentru scurt timp datele tehnice de conexiune, cum ar fi adresa IP.",
            "**Firma de catering și locația:** Primesc doar informațiile despre meniu (grupa de vârstă, felul principal, intoleranțe, mențiuni) – fără date de contact."
          ],
          "nachsatz": []
        },
        {
          "titel": "Cât timp le păstrăm",
          "absaetze": [
            "Ștergem datele voastre cel târziu la trei luni după nuntă{loeschdatum}."
          ],
          "liste": [],
          "nachsatz": []
        },
        {
          "titel": "Cookie-uri și stocare locală",
          "absaetze": [
            "Folosim doar ce este necesar din punct de vedere tehnic:"
          ],
          "liste": [
            "un cookie de autentificare, ca să rămâneți conectați după introducerea parolei (90 de zile),",
            "un cookie pentru limbă, care reține limba aleasă (1 an),",
            "în memoria locală a browserului, numărul confirmării voastre, ca să o puteți regăsi și modifica mai târziu."
          ],
          "nachsatz": [
            "Nu folosim instrumente de urmărire, de analiză sau publicitate. Fonturile nu se încarcă de pe servere străine, iar hărțile nu sunt încorporate – se deschid doar dacă apăsați voi pe un link către hartă."
          ]
        },
        {
          "titel": "Drepturile voastre",
          "absaetze": [
            "Ne puteți întreba oricând ce date avem despre voi și ne puteți cere să le corectăm sau să le ștergem. Este suficient un mesaj scurt, fără formalități.",
            "De asemenea, aveți dreptul să depuneți o plângere la o autoritate de protecție a datelor – sperăm însă să putem lămuri totul direct cu voi."
          ],
          "liste": [],
          "nachsatz": []
        }
      ],
      "loeschdatum": ", adică până la {datum}"
    }
  },

  en: {
    meta: {
      titel: "{paar} – Wedding",
      sprache: "Language"
    },
    allgemein: {
      skip: "Skip to content",
      entwurf: "Draft – content coming soon",
      und: "and",
      menue: "Menu",
      zumAnfang: "Back to top",
      neuerTab: " (opens in a new tab)",
      uhrzeit: "{zeit}",
      abmelden: "Log out",
      datenschutz: "Privacy",
      zurWebsite: "Back to the website"
    },
    nav: {
      label: "Main navigation",
      start: "Home", galerie: "Photos", geschichte: "Our story", ablauf: "The day", orte: "The venue", hotels: "Where to stay", infos: "Good to know",
      faq: "FAQ", fotos: "Photos", kontakt: "Wedding party", video: "Video", rueckmeldung: "RSVP"
    },
    k4: {
      menueVor: "Everything at a glance", menue: "Where would you like to go?",
      kachelGeschichte: "Swipe through", kachelAblauf: "{n} moments", kachelHotels: "{n} hotels",
      kachelInfos: "Dress code & gifts", kachelKontakt: "Who to ask", kachelFotos: "Favourite pictures", kachelFotosDa: "The album is here",
      kachelRsvp: "by {datum}", kachelRsvpDa: "We have your RSVP", kachelRsvpDaSub: "View or change it until {datum}",
      pille: "RSVP", pilleDa: "Change RSVP",
      rsvpAuf: "RSVP now", rsvpAufDa: "View or change your RSVP",
      kalender: "Save the date", kalenderTitel: "Wedding of {paar}", kalenderOk: "The calendar file has been downloaded.",
      geschichteVor: "Ever since a swipe right", geschichte: "Our story",
      geschichteText: "We met in 2021 – right in the middle of the pandemic. Everything was closed, so for us it all began the modern way, on Tinder: with a swipe right. Now it's your turn: swipe through our moments. Right if you like one, left for the next.",
      gefaellt: "Like", weiter: "Next", station: "Moment {n} of {gesamt}",
      stapelLabel: "Moments. Right arrow: like, left arrow: next",
      match: "It's a match!", matchText: "You liked {n} of {gesamt} moments. We'll write the next one together with you, on {datum}.",
      fast: "Almost a match!", fastText: "You're sure to like the next one: our wedding on {datum}, together with you!",
      waehlerisch: "Rather picky, aren't you.", waehlerischText: "We're getting married anyway. And we hope you'll come too.",
      nochmal: "Start again", alsListe: "I'd rather read a list", alsKarten: "Back to the cards",
      spass: "Just for fun, nothing is saved.",
      matchKlein: "IT'S A", matchGross: "Match!",
      szeneMatch: "A phone shows two profile pictures moving together, with the words: It's a match",
      szeneWohnung: "A room with moving boxes, a house plant, a swinging lamp and a bunch of keys on the wall",
      szeneNacht: "A starry sky above the Moarhof, its windows glowing warmly",
      kartonKueche: "KITCHEN", kartonBuecher: "BOOKS",
      bandLabel: "The day, scrolls sideways", bandWisch: "Swipe sideways or use the arrows",
      bandZurueck: "Previous moment", bandWeiter: "Next moment",
      kranz: "Monogram {a} and {b} in a wreath of eucalyptus, olive branches and blossoms"
    },
    hero: {
      vorzeile: "We're getting married",
      cta: "RSVP now",
      heute: "Today is the big day!",
      vorbei: "Thank you for celebrating with us!",
      seit: { one: "Married for one day.", few: "Married for {n} days.", other: "Married for {n} days." },
      noch: "{tage}, {stunden} and {minuten} to go.",
      fotoAlt: "Photo of {paar}"
    },
    video: {
      folgt: "Video coming soon",
      fallback: "Unfortunately, your browser can't play this video.",
      tonAn: "Turn sound on", tonAus: "Turn sound off"
    },
    einheit: {
      tag: { one: "day", few: "days", other: "days" },
      stunde: { one: "hour", few: "hours", other: "hours" },
      minute: { one: "minute", few: "minutes", other: "minutes" },
      tagSatz: { one: "{n} day", few: "{n} days", other: "{n} days" },
      stundeSatz: { one: "{n} hour", few: "{n} hours", other: "{n} hours" },
      minuteSatz: { one: "{n} minute", few: "{n} minutes", other: "{n} minutes" }
    },
    abschnitt: {
      begruessung: "Welcome",
      galerieVor: "In pictures", galerie: "Gallery",
      ablaufVor: "The day", ablauf: "The day",
      orteVor: "Where we celebrate", orte: "The venue",
      hotelsVor: "Where to stay", hotels: "Hotels",
      infosVor: "Dress code & gifts", infos: "Good to know",
      faqVor: "Questions & answers", faq: "FAQ",
      fotosVor: "Memories", fotos: "Photos",
      kontaktVor: "Questions & surprises", kontakt: "Wedding party & contact",
      videoVor: "One last thing",
      rsvpVor: "Will you join us?", rsvp: "RSVP"
    },
    info: {
      karte: "Plan your route",
      adresseKopieren: "Copy address",
      adresseKopiert: "Address copied.",
      adresseFehler: "Copying didn't work automatically – please select the address by hand.",
      ortFoto: "Photo: {ort}",
      website: "Hotel website", formular: "Booking form",
      entfernung: "Distance", preis: "Price", stichwort: "Booking code", buchenBis: "Book by", telefon: "Phone",
      dresscode: "Dress code", geschenke: "Gifts"
    },
    fotos: {
      vorher: "On the wedding day, you'll find the link to our shared photo album here – feel free to upload your pictures during the celebration.",
      button: "Upload & view photos"
    },
    galerie: {
      bild: "Photo {n} of {gesamt}",
      oeffnen: "Enlarge photo: {alt}",
      zaehler: "{n} of {gesamt}",
      dialog: "Photo gallery",
      schliessen: "Close",
      zurueck: "Previous photo",
      weiter: "Next photo"
    },
    frist: {
      beides: "Please RSVP by {datum} – until then, you can still change your answers at any time.",
      hinweis: "Please RSVP by {rueckmeldefrist}.",
      aenderung: "You can make changes until {aenderungsfrist}.",
      vorbeiOffen: "The deadline has passed – please get in touch with us directly. You can still use the form, though.",
      abgelaufen: "The RSVP deadline has passed. Please get in touch with us directly.",
      kontaktLink: "See our contacts"
    },
    formular: {
      einladung: "Your invitation",
      einladungName: "Name on the invitation",
      einladungHilfe: "e.g. “The Smith Family” or “Jane & John Smith”",
      email: "Email",
      telefon: "Phone",
      optional: "(optional)",
      personen: "Who is invited?",
      personenHilfe: "Please add each person separately.",
      person: "Guest {n}",
      entfernen: "Remove",
      personName: "First and last name",
      kommtFrage: "Attending?",
      kommtJa: "Happily attending",
      kommtNein: "Sadly can't make it",
      altersgruppe: "Age",
      hauptgang: "Main course",
      kleinkind: "Toddlers don't need a separate meal.",
      unvertraeglichkeiten: "Food intolerances",
      hinweise: "Other dietary notes",
      hinweisePlatzhalter: "e.g. other allergies",
      caterer: "We'll pass your details on to the caterer and check what's possible.",
      hinzufuegen: "Add another guest",
      maxErreicht: "One RSVP can include up to {max} guests – please send a separate one for additional guests.",
      nochEtwas: "Anything else?",
      musikwunsch: "Which song absolutely has to be played at the party?",
      nachricht: "Message to us",
      nachrichtHilfe: "Greetings, questions – whatever you'd like to tell us.",
      honeypot: "Website (please leave empty)",
      datenschutzTitel: "Privacy:",
      datenschutz: "By sending this form, you agree that we may use your details – including any intolerances – solely to plan our wedding. We will delete them no later than three months after the celebration. You can find out more in our {link}.",
      datenschutzLink: "privacy notice",
      absenden: "Send RSVP",
      sendet: "Sending …",
      sendetStatus: "Sending your RSVP …",
      personHinzugefuegt: "Guest {n} added.",
      personEntfernt: "{name} was removed.",
      geleert: "The form is now empty for a new RSVP."
    },
    unvertraeglich: { gluten: "Gluten", laktose: "Lactose", nuesse: "Nuts", meeresfruechte: "Seafood", ei: "Egg" },
    bearbeiten: {
      hinweis: "You are editing your RSVP from {datum}{name}. Just click “Send RSVP” to save your changes.",
      nurLesen: "This is your RSVP from {datum}{name}.",
      neu: "New RSVP for someone else",
      nichtGefunden: "We couldn't find your previous RSVP – you can simply send a new one here.",
      linkKaputt: "The link to your RSVP seems to be incomplete. You can send a new one here or let us know.",
      ladenFehler: "Your previous RSVP couldn't be loaded right now. Please try again before sending any changes.",
      erneut: "Try again"
    },
    lesen: {
      titel: "Your RSVP",
      musikwunsch: "Song request",
      nachricht: "Message"
    },
    fehler: {
      titel: "Please check your details:",
      einladungLeer: "Please enter the name on your invitation (e.g. “The Smith Family”).",
      einladungLang: "The name on the invitation is too long (120 characters max.).",
      email: "This email address doesn't look quite right – please check it or leave it empty.",
      telefon: "The phone number is too long (50 characters max.).",
      nameLeer: "Please enter a name.",
      nameLang: "The name is too long (80 characters max.).",
      kommt: "Please choose “Happily attending” or “Sadly can't make it”.",
      hauptgang: "Please choose a main course.",
      hinweise: "The dietary notes are too long (300 characters max.).",
      musikwunsch: "The song request is too long (200 characters max.).",
      nachricht: "The message is too long (1000 characters max.).",
      personen: "Please add between 1 and 12 guests.",
      feldUngueltig: "Please check this field.",
      validierung: "Some details aren't quite right yet. Please check the form again.",
      mitPerson: "{wer}: {meldung}",
      nichtAngemeldet: "You are no longer logged in. Reloading the page …",
      nichtAngemeldetFest: "You are no longer logged in. Please reload the page and log in again.",
      nichtGefundenSenden: "Your previous RSVP could no longer be found. Please just send the form again – it will be saved as a new RSVP.",
      speichern: "Saving didn't work just now. Please try again in a moment – your entries have been kept.",
      laden: "The data couldn't be loaded just now. Please try again in a moment.",
      gesperrt: "The RSVP deadline has passed – changes are no longer possible. Please get in touch with us directly.",
      nichtEingerichtet: "The RSVP form isn't fully set up yet. Please get in touch with us directly.",
      netz: "We couldn't reach the server. Please check your internet connection and try again – your entries have been kept.",
      allgemein: "Something went wrong. Please try again in a moment – your entries have been kept."
    },
    danke: {
      titelJa: "Thank you – we can't wait!",
      titelNein: "Thank you for letting us know!",
      gespeichert: "We've received your RSVP{name}.",
      geaendert: "Your changes have been saved{name}.",
      schade: "We're sorry you can't make it – we'll be thinking of you.",
      dabei: "Attending",
      nichtDabei: "Not attending",
      ohne: "no {liste}",
      ohneGericht: "no separate meal",
      linkTitel: "Your personal link for changes:",
      linkText: "Keep it safe – you can use it to update your RSVP until {aenderungsfrist}, even from another device.",
      linkLabel: "Personal edit link",
      kopieren: "Copy link",
      kopiert: "Link copied.",
      kopierenFehler: "Copying didn't work automatically – the link is selected, please copy it manually.",
      aendern: "Change RSVP"
    },
    datenschutzSeite: {
      "titel": "Privacy",
      "vorzeile": "Your data with us",
      "intro": "We'd like you to know what happens to the details you give us. In short: we only use them to plan our wedding, and we delete them afterwards.",
      "abschnitte": [
        {
          "titel": "Who is responsible?",
          "absaetze": [
            "This website and your data are the responsibility of us, the couple: {verantwortlich}.",
            "You can reach us by email at {kontakt} – or, of course, simply in person."
          ],
          "liste": [],
          "nachsatz": []
        },
        {
          "titel": "What we store",
          "absaetze": [
            "When you send the RSVP form, we store:"
          ],
          "liste": [
            "the name on your invitation and – if you provide them – your email address and phone number,",
            "the names of the guests you add and whether they are attending,",
            "age group and chosen main course,",
            "food intolerances and dietary notes,",
            "your song request and message to us, if you add any."
          ],
          "nachsatz": [
            "Information about intolerances is health data. Providing it is voluntary: by sending the form, you agree that we may use it to plan the food. You can withdraw this consent at any time with a quick message to us."
          ]
        },
        {
          "titel": "What we use it for",
          "absaetze": [
            "Solely for planning our wedding – the guest list, food, seating plan and programme. We don't use your details for advertising or any other purpose, and we never sell them."
          ],
          "liste": [],
          "nachsatz": []
        },
        {
          "titel": "Who else sees the data",
          "absaetze": [],
          "liste": [
            "**Google:** The guest list is kept in a Google Sheet in our Google account.",
            "**Cloudflare:** This website is hosted via Cloudflare. Technically necessary connection data such as your IP address is processed briefly in the process.",
            "**Caterer and venue:** They only receive the food details (age group, main course, intolerances, notes) – without any contact details."
          ],
          "nachsatz": []
        },
        {
          "titel": "How long we keep it",
          "absaetze": [
            "We will delete your details no later than three months after the wedding{loeschdatum}."
          ],
          "liste": [],
          "nachsatz": []
        },
        {
          "titel": "Cookies and local storage",
          "absaetze": [
            "We only use what is technically necessary:"
          ],
          "liste": [
            "a login cookie so you stay logged in after entering the password (90 days),",
            "a language cookie that remembers your chosen language (1 year),",
            "the number of your RSVP in your browser's local storage, so you can find and change it later."
          ],
          "nachsatz": [
            "There are no trackers, no analytics tools and no advertising. Fonts are not loaded from third-party servers, and maps are not embedded – they only open when you tap a map link yourself."
          ]
        },
        {
          "titel": "Your rights",
          "absaetze": [
            "You can ask us at any time what data we hold about you, and have it corrected or deleted. A short, informal message is all it takes.",
            "You also have the right to lodge a complaint with a data protection authority – though we hope we can sort everything out with you directly."
          ],
          "liste": [],
          "nachsatz": []
        }
      ],
      "loeschdatum": ", i.e. by {datum}"
    }
  }
};
