/*
 * ============================================================
 *  INHALTE DER HOCHZEITSWEBSITE
 * ============================================================
 *  Liebes Brautpaar: Das ist die EINZIGE Datei, die ihr für Texte
 *  anfassen müsst. Alles in "Anführungszeichen" könnt ihr frei ändern.
 *
 *  DREI SPRACHEN: Jeder Text ist entweder
 *    - ein einfacher Text "…"  → gilt für alle Sprachen (z. B. Namen, Adressen), oder
 *    - { de: "…", ro: "…", en: "…" } → je Sprache ein eigener Text.
 *  Fehlt eine Sprache, wird Deutsch angezeigt.
 *
 *  Ein paar Regeln, damit nichts kaputtgeht:
 *  - Texte immer in "…" schreiben. Ein " im Text selbst bitte als \"
 *    schreiben (oder einfach typografische Anführungszeichen „…“ nehmen).
 *  - Nach jedem Eintrag ein Komma, wie in den Beispielen.
 *  - Leere Texte ("") oder leere Listen ([]) blendet die Seite
 *    automatisch aus – ihr müsst also nichts löschen, was ihr nicht braucht.
 *  - Zeilenumbrüche im Text: \n (z. B. bei Adressen), neue Absätze: \n\n.
 *  - Alles mit [eckigen Klammern] ist Platzhalter und muss ersetzt werden.
 *  - Rumänisch bitte mit ș und ț (Komma unten), nicht die Varianten mit Cedille
 *    (U+015F/U+0163) – die sehen ähnlich aus, sind aber falsch.
 *
 *  Die Fristen für die Rückmeldung stehen NICHT hier, sondern in einstellungen.js.
 * ============================================================
 */
window.INHALT = {
  // true = oben erscheint das Band „Entwurf – Inhalte folgen“.
  // Auf false stellen, sobald alles stimmt.
  entwurf: true,

  // Eure Vornamen – erscheinen groß auf der Startseite.
  // "nachname" erscheint im Browser-Tab („Hochzeit Zimmermann“); leer lassen = Vornamen.
  paar: { name1: "Vorname", name2: "Vorname", nachname: "Zimmermann" },

  // Datum und Uhrzeit der Trauung (für Anzeige und Countdown).
  // Format: JJJJ-MM-TTTHH:MM:SS+02:00 (+02:00 = Sommerzeit, +01:00 = Winterzeit)
  datum: "2027-06-19T14:00:00+02:00",

  // Kurzer Ortsname für die Startseite, z. B. "Musterstadt" oder "Gut Sonnenhof".
  ortKurz: "Musterstadt",

  // Optional: Foto auf der Startseite. Bild in den Ordner public/ legen
  // (z. B. public/bilder/wir.jpg) und hier "/bilder/wir.jpg" eintragen.
  // Leer lassen ("") = kein Foto, nur Schrift und Ornament.
  heroBild: "",

  // Optional: Save-the-Date-Video direkt unter der Startansicht.
  // anzeigen: false = Video komplett ausblenden. Datei in public/media/ ablegen.
  // Startet nur per Klick (kein Autoplay). Solange die Datei fehlt, erscheint „Video folgt“.
  // Zum Vergleich in der Vorschau: Adresse mit ?video=0 (ohne) bzw. ?video=1 (mit) aufrufen.
  video: {
    anzeigen: true,
    datei: "/media/save-the-date.mp4",
    poster: "/media/save-the-date.jpg",
    titel: { de: "Unser Save-the-Date", ro: "Save the date – filmulețul nostru", en: "Our save-the-date" }
  },

  // Begrüßungstext unter dem Countdown. Absätze mit \n\n trennen.
  begruessung: {
    de: "Wir heiraten – und wir wünschen uns nichts mehr, als diesen Tag mit euch zu feiern!\n\n" +
        "Auf dieser Seite findet ihr alles Wichtige rund um unsere Hochzeit: den Ablauf, die Orte, " +
        "Übernachtungsmöglichkeiten und Antworten auf die häufigsten Fragen. " +
        "Bitte gebt uns über das Formular unten Bescheid, ob ihr dabei seid. [Platzhaltertext]",
    ro: "Ne căsătorim – și nu ne dorim nimic mai mult decât să sărbătorim această zi alături de voi!\n\n" +
        "Pe această pagină găsiți tot ce este important despre nunta noastră: programul, locațiile, " +
        "posibilitățile de cazare și răspunsuri la cele mai frecvente întrebări. " +
        "Vă rugăm să ne spuneți prin formularul de mai jos dacă veniți. [Text provizoriu]",
    en: "We're getting married – and there is nothing we'd love more than to celebrate this day with you!\n\n" +
        "On this page you'll find everything you need to know about our wedding: the schedule, the venues, " +
        "places to stay and answers to the most common questions. " +
        "Please let us know via the form below whether you can make it. [Placeholder text]"
  },

  // Tagesablauf. Reihenfolge = Reihenfolge auf der Seite.
  // "ort" und "beschreibung" dürfen leer bleiben ("").
  ablauf: [
    {
      zeit: "13:30",
      titel: { de: "Sektempfang", ro: "Primirea invitaților cu șampanie", en: "Champagne reception" },
      ort: "[Name der Location]",
      beschreibung: {
        de: "Ankommen, anstoßen, durchatmen – mit Sekt und alkoholfreien Getränken im Garten.",
        ro: "Sosire, un pahar ridicat, o clipă de respiro – cu șampanie și băuturi fără alcool în grădină.",
        en: "Arrive, raise a glass and relax – with bubbly and soft drinks in the garden."
      }
    },
    {
      zeit: "14:00",
      titel: { de: "Freie Trauung", ro: "Ceremonia", en: "Ceremony" },
      ort: { de: "[Name der Location], Garten", ro: "[Name der Location], grădina", en: "[Name der Location], garden" },
      beschreibung: {
        de: "Bei Regen findet die Trauung im Saal statt. Bitte seid ein paar Minuten früher da.",
        ro: "Dacă plouă, ceremonia are loc în sală. Vă rugăm să ajungeți cu câteva minute mai devreme.",
        en: "If it rains, the ceremony will take place in the hall. Please arrive a few minutes early."
      }
    },
    {
      zeit: "15:00",
      titel: { de: "Gratulation & Gruppenfotos", ro: "Felicitări și fotografii de grup", en: "Congratulations & group photos" },
      ort: "",
      beschreibung: {
        de: "Danach Kaffee und Kuchen auf der Terrasse.",
        ro: "Apoi cafea și prăjituri pe terasă.",
        en: "Followed by coffee and cake on the terrace."
      }
    },
    {
      zeit: "18:30",
      titel: { de: "Abendessen", ro: "Cina", en: "Dinner" },
      ort: { de: "[Name der Location], Saal", ro: "[Name der Location], sala", en: "[Name der Location], hall" },
      beschreibung: ""
    },
    { zeit: "21:00", titel: { de: "Eröffnungstanz", ro: "Dansul mirilor", en: "First dance" }, ort: "", beschreibung: "" },
    {
      zeit: "21:15",
      titel: { de: "Party", ro: "Petrecerea", en: "Party" },
      ort: "",
      beschreibung: {
        de: "Mit DJ – euren Musikwunsch könnt ihr gern im Formular unten angeben.",
        ro: "Cu DJ – melodia preferată ne-o puteți scrie în formularul de mai jos.",
        en: "With a DJ – feel free to add a song request in the form below."
      }
    },
    {
      zeit: "00:00",
      titel: { de: "Mitternachtssnack", ro: "Gustarea de la miezul nopții", en: "Midnight snack" },
      ort: "",
      beschreibung: {
        de: "Für alle, die noch tanzen.",
        ro: "Pentru toți cei care încă dansează.",
        en: "For everyone still on the dance floor."
      }
    }
  ],

  // Orte. "karteUrl" ist ein Link zu Google Maps oder OpenStreetMap
  // (es wird KEINE Karte eingebettet, nur verlinkt).
  // Tipp: https://www.google.com/maps/search/?api=1&query= + Adresse
  orte: [
    {
      name: "[Name der Location]",
      adresse: "Musterstraße 1\n12345 Musterstadt",
      hinweis: {
        de: "Trauung, Empfang und Feier finden alle hier statt.",
        ro: "Ceremonia, primirea invitaților și petrecerea au loc toate aici.",
        en: "The ceremony, reception and party all take place here."
      },
      karteUrl: "https://www.google.com/maps/search/?api=1&query=Musterstra%C3%9Fe+1+12345+Musterstadt"
    }
  ],

  // Anfahrt – jeder Punkt optional.
  anfahrt: {
    auto: {
      de: "Über die A1, Ausfahrt Musterstadt, dann der Beschilderung „[Name der Location]“ folgen (ca. 10 Minuten).",
      ro: "Pe autostrada A1, ieșirea Musterstadt, apoi urmați indicatoarele „[Name der Location]” (aprox. 10 minute).",
      en: "Take the A1, exit Musterstadt, then follow the signs for “[Name der Location]” (approx. 10 minutes)."
    },
    bahn: {
      de: "Bis Musterstadt Hbf, von dort ca. 15 Minuten mit dem Taxi. Gebt uns gern Bescheid, wenn ihr abgeholt werden möchtet.",
      ro: "Cu trenul până la Musterstadt Hbf (gara centrală), apoi aprox. 15 minute cu taxiul. Anunțați-ne dacă doriți să vă luăm de la gară.",
      en: "Take the train to Musterstadt Hbf (main station), then approx. 15 minutes by taxi. Let us know if you'd like to be picked up."
    },
    parken: {
      de: "Kostenlose Parkplätze direkt an der Location. Ihr könnt euer Auto über Nacht stehen lassen.",
      ro: "Parcare gratuită chiar lângă locație. Puteți lăsa mașina acolo peste noapte.",
      en: "Free parking right at the venue. You can leave your car there overnight."
    }
  },

  // Hotels / Unterkünfte. Alles außer "name" ist optional.
  // "buchenBis" z. B. "2027-03-01" (wird als Datum in der jeweiligen Sprache angezeigt).
  hotels: [
    {
      name: "[Hotel Beispiel]",
      adresse: "Beispielweg 5, 12345 Musterstadt",
      entfernung: { de: "ca. 5 Minuten mit dem Auto", ro: "aprox. 5 minute cu mașina", en: "approx. 5 minutes by car" },
      preis: {
        de: "ab ca. 95 € pro Nacht (DZ inkl. Frühstück)",
        ro: "de la aprox. 95 € pe noapte (cameră dublă cu mic-dejun)",
        en: "from approx. €95 per night (double room incl. breakfast)"
      },
      stichwort: "Hochzeit Muster",
      buchenBis: "2027-03-01",
      url: "https://www.example.com",
      telefon: "+49 1234 567890"
    },
    {
      name: "[Pension Beispiel]",
      adresse: "Dorfstraße 12, 12346 Nachbarort",
      entfernung: { de: "ca. 15 Minuten mit dem Auto", ro: "aprox. 15 minute cu mașina", en: "approx. 15 minutes by car" },
      preis: { de: "ab ca. 70 € pro Nacht", ro: "de la aprox. 70 € pe noapte", en: "from approx. €70 per night" },
      stichwort: "",
      buchenBis: "",
      url: "",
      telefon: "+49 1234 567891"
    }
  ],

  // Dresscode und Geschenke – erscheinen im Abschnitt „Infos“.
  dresscode: {
    de: "Festlich, aber bequem. Die Trauung findet auf Rasen statt – Blockabsätze sind eine gute Idee. [Platzhaltertext]",
    ro: "Elegant, dar comod. Ceremonia are loc pe gazon – tocurile groase sunt o idee bună. [Text provizoriu]",
    en: "Formal but comfortable. The ceremony takes place on grass – block heels are a good idea. [Placeholder text]"
  },
  geschenke: {
    de: "Das größte Geschenk ist, dass ihr mit uns feiert. Wer uns trotzdem etwas schenken möchte: " +
        "Wir freuen uns über einen Beitrag zu unserer Hochzeitsreise. [Platzhaltertext]",
    ro: "Cel mai frumos cadou este că sărbătoriți alături de noi. Dacă totuși doriți să ne faceți un cadou, " +
        "ne bucurăm de o contribuție la luna noastră de miere. [Text provizoriu]",
    en: "The greatest gift is having you celebrate with us. If you'd still like to give us something, " +
        "we'd be delighted with a contribution towards our honeymoon. [Placeholder text]"
  },

  // Gemeinsames Fotoalbum (z. B. geteiltes Google-Fotos-Album, Link „https://photos.app.goo.gl/…“).
  // Vor "abDatum" steht dort automatisch: „Am Hochzeitstag findet ihr hier den Link …“.
  // Ab "abDatum" (00:00 Uhr deutscher Zeit, gedacht: der Hochzeitstag) erscheinen "text" und der
  // Button „Fotos hochladen & ansehen“ – dann auch oben auf der Startseite und in der Kopfzeile.
  // Leerer link = kein Button, nur der Text.
  // Vorschau: Adresse mit ?heute=2027-06-19 aufrufen (wirkt nur auf Fotos und Countdown).
  fotos: {
    text: {
      de: "Ihr habt schöne Schnappschüsse gemacht? Wir freuen uns über jedes Foto! [Platzhaltertext]",
      ro: "Ați făcut fotografii frumoase? Ne bucurăm de fiecare imagine! [Text provizoriu]",
      en: "Did you take some lovely snapshots? We'd love to see every single one! [Placeholder text]"
    },
    link: "",
    abDatum: "2027-06-19"
  },

  // Häufige Fragen.
  faq: [
    {
      frage: { de: "Sind Kinder willkommen?", ro: "Sunt copiii bineveniți?", en: "Are children welcome?" },
      antwort: {
        de: "Kinder sind herzlich eingeladen! Bitte tragt sie im Formular als eigene Person ein – das Alter fragen wir ab, damit die Küche passend planen kann. [Platzhaltertext]",
        ro: "Copiii sunt invitați cu mare drag! Vă rugăm să îi treceți în formular ca persoane separate – vârsta o cerem pentru ca bucătăria să poată planifica meniul potrivit. [Text provizoriu]",
        en: "Children are warmly invited! Please add them as separate guests in the form – we ask for their age so the kitchen can plan accordingly. [Placeholder text]"
      }
    },
    {
      frage: { de: "Darf ich eine Begleitung mitbringen?", ro: "Pot veni însoțit(ă)?", en: "May I bring a plus-one?" },
      antwort: {
        de: "Bitte tragt nur die Personen ein, die auf eurer Einladung stehen. Bei Fragen meldet euch gern bei uns. [Platzhaltertext]",
        ro: "Vă rugăm să treceți doar persoanele menționate pe invitație. Dacă aveți întrebări, ne puteți contacta oricând. [Text provizoriu]",
        en: "Please only add the people named on your invitation. If you have any questions, just get in touch with us. [Placeholder text]"
      }
    },
    {
      frage: { de: "Gibt es Parkplätze?", ro: "Există locuri de parcare?", en: "Is there parking?" },
      antwort: {
        de: "Ja, direkt an der Location und kostenlos. Ihr könnt das Auto auch über Nacht stehen lassen.",
        ro: "Da, chiar lângă locație și gratuit. Puteți lăsa mașina acolo și peste noapte.",
        en: "Yes, right at the venue and free of charge. You can also leave your car there overnight."
      }
    },
    {
      frage: { de: "Was wünscht ihr euch?", ro: "Ce v-ați dori cadou?", en: "What would you like as a gift?" },
      antwort: {
        de: "Schaut gern unter „Infos“ – dort steht alles zu Geschenken.",
        ro: "Aruncați o privire la „Informații” – acolo găsiți tot despre cadouri.",
        en: "Have a look under “Info” – you'll find everything about gifts there."
      }
    },
    {
      frage: {
        de: "Dürfen wir während der Trauung fotografieren?",
        ro: "Putem face fotografii în timpul ceremoniei?",
        en: "May we take photos during the ceremony?"
      },
      antwort: {
        de: "Wir wünschen uns eine „unplugged“ Trauung: Bitte lasst Handys und Kameras während der Zeremonie in der Tasche. Unsere Fotografin hält alles fest – danach dürft ihr nach Herzenslust knipsen.",
        ro: "Ne dorim o ceremonie „unplugged”: vă rugăm să lăsați telefoanele și aparatele foto deoparte în timpul ceremoniei. Fotografa noastră va surprinde totul – după aceea puteți fotografia cât doriți.",
        en: "We'd love an “unplugged” ceremony: please keep phones and cameras away during the ceremony. Our photographer will capture everything – afterwards, snap away to your heart's content."
      }
    },
    {
      frage: { de: "Bis wann sollen wir zurückmelden?", ro: "Până când trebuie să confirmăm?", en: "When should we RSVP by?" },
      antwort: {
        de: "Die Frist steht direkt über dem Formular. Bis dahin könnt ihr eure Antwort über euren persönlichen Link auch jederzeit noch ändern.",
        ro: "Termenul este afișat chiar deasupra formularului. Până atunci vă puteți modifica oricând răspunsul prin linkul vostru personal.",
        en: "The deadline is shown right above the form. Until then, you can change your answer at any time using your personal link."
      }
    }
  ],

  // Ansprechpersonen (z. B. für Überraschungen, Fragen am Tag selbst).
  kontakte: [
    { rolle: { de: "Trauzeugin", ro: "Martora", en: "Maid of honour" }, name: "[Vorname Nachname]", telefon: "+49 151 00000000", email: "trauzeugin@example.com" },
    { rolle: { de: "Trauzeuge", ro: "Martorul", en: "Best man" }, name: "[Vorname Nachname]", telefon: "+49 160 00000000", email: "" }
  ],

  // Datenschutz-Seite (/datenschutz.html): wer verantwortlich ist und wie man euch erreicht.
  // verantwortlich = eure Namen, kontakt = E-Mail-Adresse für Fragen zum Datenschutz.
  datenschutz: {
    verantwortlich: "Vorname & Vorname Zimmermann",
    kontakt: "[E-Mail folgt]"
  },

  // Rückmeldung (die Fristen stehen in einstellungen.js):
  // hinweis     = kurzer Text über dem Formular (optional)
  // maxPersonen = so viele Personen kann eine Einladung höchstens eintragen (max. 12)
  rsvp: {
    hinweis: {
      de: "Tragt bitte alle Personen eurer Einladung ein – auch die, die leider nicht kommen können.",
      ro: "Vă rugăm să treceți toate persoanele de pe invitație – inclusiv pe cele care, din păcate, nu pot veni.",
      en: "Please add everyone named on your invitation – including those who sadly can't make it."
    },
    maxPersonen: 8
  }
};
