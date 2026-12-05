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
  entwurf: false,

  // Eure Vornamen – erscheinen groß auf der Startseite und im Browser-Tab („Julia & Viktor – Hochzeit“).
  paar: { name1: "Julia", name2: "Viktor", nachname: "Zimmermann" },

  // Datum und Uhrzeit der Trauung (für Anzeige und Countdown).
  // Format: JJJJ-MM-TTTHH:MM:SS+02:00 (+02:00 = Sommerzeit, +01:00 = Winterzeit)
  datum: "2027-06-12T14:00:00+02:00",

  // Kurzer Ortsname für die Startseite.
  ortKurz: "Moarhof Samerberg",

  // Fotos (z. B. vom Standesamt) – alles optional.
  // So kommen Fotos auf die Seite (Anleitung auch in der README unter „Fotos einbauen“):
  //   1. Originalfotos in den Ordner bilder-original/ legen (wird nie hochgeladen).
  //   2. Im Terminal: python3 tools/bilder.py  → verkleinert die Fotos, entfernt GPS- und
  //      Kameradaten und legt sie in public/bilder/ ab (je Foto zwei Größen).
  //   3. Die ausgegebene Liste unten bei "galerie" einfügen und die alt-Texte ausfüllen.
  // "datei" = Dateiname OHNE Endung und OHNE Größe, z. B. "standesamt-01"
  //   (für public/bilder/standesamt-01-800.webp und standesamt-01-1600.webp).
  // "alt"   = kurze Bildbeschreibung für Menschen, die das Bild nicht sehen können
  //   (z. B. „Julia und Viktor auf der Treppe vor dem Standesamt“). Leer = allgemeiner Text.
  // Leeres "datei" ("") oder eine fehlende Datei = das Bild wird einfach nicht angezeigt.
  bilder: {
    // Überschrift der Galerie
    titel: { de: "Unser Standesamt", ro: "Cununia noastră civilă", en: "Our civil ceremony" },
    // Optionaler Einleitungssatz unter der Überschrift (leer = ausgeblendet)
    text: {
      de: "Ein paar Eindrücke von unserer standesamtlichen Hochzeit.",
      ro: "Câteva impresii de la cununia noastră civilă.",
      en: "A few impressions from our civil wedding."
    },
    // Optional: Fotografen-Hinweis klein unter der Galerie, z. B. "Fotos: Name" (leer = ausgeblendet)
    nachweis: "Fotos: hflaviusart",
    // Optional bei jedem Foto: ausschnitt: "oben" | "mitte" | "unten" oder z. B. "50% 30%"
    //   = welcher Teil sichtbar bleibt, wenn das Foto zugeschnitten angezeigt wird (z. B. Gesichter).
    // Hauptbild im Startbereich (über bzw. neben euren Namen). Am besten ein Hochformat-Foto.
    // zoom (optional, nur Hauptbild): 1 = ganzes Foto in der Breite, 1.5 = 1,5-fach vergrößert.
    //   Zusammen mit "ausschnitt" lässt sich so eine Personengruppe mittig in den Bogen setzen
    //   ("0% …" = linker Bildrand, "100% …" = rechter Bildrand, zweite Zahl = oben/unten).
    hauptbild: {
      datei: "steg-hund", ausschnitt: "0% 60%", zoom: 1.45,
      alt: { de: "Julia und Viktor mit ihrem Hund auf dem Steg am See", ro: "Julia și Viktor cu câinele lor pe ponton, la lac", en: "Julia and Viktor with their dog on the jetty by the lake" }
    },
    // Optional: sehr helles, dezentes Hintergrundfoto hinter dem Startbereich (leer = keins)
    // Profilbilder in der Match-Szene von „Unsere Geschichte“ (quadratisch zugeschnitten; "links" schaut nach rechts
    // und umgekehrt, damit sich beide ansehen). Leer = Anfangsbuchstaben im Kreis.
    match: { links: "match-julia", rechts: "match-viktor" },
    startHintergrund: { datei: "moarhof-panorama-abend", ausschnitt: "50% 60%" },
    // Weitere Hauptbilder NUR zum Vergleichen: Adresse mit ?hauptbild=kuss-see aufrufen
    // (zurück mit ?hauptbild=steg-hund). Für Gäste gilt immer "hauptbild" oben.
    hauptbildVorschau: [
      {
        datei: "kuss-see", ausschnitt: "50% 30%", zoom: 1,
        alt: { de: "Ein Kuss am See, im Hintergrund die Berge", ro: "Un sărut la lac, cu munții în fundal", en: "A kiss by the lake with the mountains behind them" }
      }
    ],
    // Breite Bildbänder zwischen den Abschnitten (am besten Querformat-Fotos).
    // "nachAbschnitt" = nach welchem Abschnitt das Band erscheint:
    //   "start", "begruessung", "galerie", "ablauf", "orte", "hotels", "infos", "faq", "fotos", "kontakt"
    // Das Band erscheint nur, wenn dieser Abschnitt auf der Seite sichtbar ist.
    // Weitere Bänder: Eintrag { … } kopieren, mit Komma getrennt.
    zwischen: [],
    // Galerie: eigener Abschnitt mit allen Fotos; Klick vergrößert das Foto.
    // Reihenfolge hier = Reihenfolge auf der Seite. Weitere Fotos: Zeile kopieren.
    galerie: [
      { datei: "steg-hund", alt: { de: "Julia und Viktor mit ihrem Hund auf dem Steg am See", ro: "Julia și Viktor cu câinele lor pe ponton, la lac", en: "Julia and Viktor with their dog on the jetty by the lake" } },
      { datei: "seeufer-hut", ausschnitt: "60% 50%", alt: { de: "Julia und Viktor am Seeufer, Viktor mit weißem Hut", ro: "Julia și Viktor pe malul lacului, Viktor cu pălărie albă", en: "Julia and Viktor on the lakeshore, Viktor in a white hat" } },
      { datei: "kuss-see", alt: { de: "Ein Kuss am See, im Hintergrund die Berge", ro: "Un sărut la lac, cu munții în fundal", en: "A kiss by the lake with the mountains behind them" } },
      { datei: "trausaal", alt: { de: "Blick in den historischen Trausaal während der Zeremonie", ro: "Privire în sala istorică de cununii în timpul ceremoniei", en: "A view of the historic wedding hall during the ceremony" } },
      {
        datei: "kuss-trausaal-sw",
        alt: { de: "Der erste Kuss als Ehepaar im Trausaal, die Gäste applaudieren", ro: "Primul sărut ca soț și soție în sala de cununii, invitații aplaudă", en: "Their first kiss as a married couple in the wedding hall as the guests applaud" }
      },
      {
        datei: "auto-sw", ausschnitt: "50% 45%",
        alt: { de: "Julia und Viktor zeigen vor dem geschmückten Auto ihre Ringe, ihr Hund liegt davor", ro: "Julia și Viktor își arată verighetele în fața mașinii împodobite, iar câinele lor stă culcat în față", en: "Julia and Viktor showing their rings in front of the decorated car, with their dog lying in front" }
      }
    ]
  },

  // Optional: Save-the-Date-Video ganz unten auf der Seite (letzter Abschnitt vor der Fußzeile).
  // anzeigen: false = Video komplett ausblenden. Datei in public/media/ ablegen.
  // Startet stumm von allein, sobald es im Bild ist (Ton per Knopf). Solange die Datei fehlt, erscheint „Video folgt“.
  // hochformat: true = Rahmen im Handy-Hochformat (5:9) statt 16:9.
  // Zum Vergleich in der Vorschau: Adresse mit ?video=0 (ohne) bzw. ?video=1 (mit) aufrufen.
  video: {
    anzeigen: true,
    datei: "/media/save-the-date.mp4",
    poster: "/media/save-the-date.jpg",
    hochformat: true,
    titel: { de: "Unser Save-the-Date", ro: "Save the date – filmulețul nostru", en: "Our save-the-date" }
  },

  // Begrüßungstext unter der Startansicht. Absätze mit \n\n trennen.
  begruessung: {
    de: "Wir heiraten – und wir wünschen uns nichts mehr, als diesen Tag mit euch zu feiern!\n\n" +
        "Auf dieser Seite findet ihr alles Wichtige rund um unsere Hochzeit: den Ablauf, den Ort, " +
        "Übernachtungsmöglichkeiten und Antworten auf die häufigsten Fragen. " +
        "Bitte gebt uns über das Formular unten Bescheid, ob ihr dabei seid.",
    ro: "Ne căsătorim – și nu ne dorim nimic mai mult decât să sărbătorim această zi alături de voi!\n\n" +
        "Pe această pagină găsiți tot ce este important despre nunta noastră: programul, locația, " +
        "posibilitățile de cazare și răspunsuri la cele mai frecvente întrebări. " +
        "Vă rugăm să ne spuneți prin formularul de mai jos dacă veniți.",
    en: "We're getting married – and there is nothing we'd love more than to celebrate this day with you!\n\n" +
        "On this page you'll find everything you need to know about our wedding: the schedule, the venue, " +
        "places to stay and answers to the most common questions. " +
        "Please let us know via the form below whether you can make it."
  },

  // „Unsere Geschichte“ – Karten zum Durchwischen (direkt nach der Startansicht).
  // Reihenfolge = Reihenfolge der Karten. Leere Liste [] = der Abschnitt verschwindet.
  // Je Station: "jahr" (kleine Zeile), "titel", "text" und ENTWEDER
  //   bild:  Dateistamm in public/bilder/ (mit "alt" = Bildbeschreibung, optional "ausschnitt" wie bei Fotos,
  //          optional "funkeln": [x, y] = Punkt im Foto von 0 bis 1, auf dem ein Lichtstern blinkt), ODER
  //   szene: gezeichnete, bewegte Szene – "match" (Handy mit Match) oder "wohnung" (Zimmer mit Umzugskartons).
  // Fotos kommen aus dem Drive-Ordner „Website-Fotos / Unsere Geschichte“ und werden mit tools/bilder.py aufbereitet.
  geschichte: [
    {
      jahr: { de: "2021 · Corona-Zeit", ro: "2021 · În pandemie", en: "2021 · During lockdown" },
      titel: { de: "Der Wisch nach rechts", ro: "Swipe la dreapta", en: "The swipe right" },
      text: {
        de: "Alles hatte geschlossen, also wurde gewischt. Zwei Daumen nach rechts, ein Match.",
        ro: "Totul era închis, așa că am dat swipe. Două degete spre dreapta și un match.",
        en: "Everything was closed, so we swiped. Two thumbs to the right, one match."
      },
      szene: "match"
    },
    {
      jahr: { de: "Schloss Nymphenburg", ro: "Palatul Nymphenburg", en: "Nymphenburg Palace" },
      titel: { de: "Das erste Date", ro: "Prima întâlnire", en: "The first date" },
      text: {
        de: "Unser erstes Date: ein gemeinsamer Spaziergang am Schloss Nymphenburg an einem sonnigen Julitag.",
        ro: "Prima noastră întâlnire: o plimbare împreună la Palatul Nymphenburg, într-o zi însorită de iulie.",
        en: "Our first date: a walk together at Nymphenburg Palace on a sunny July day."
      },
      bild: "geschichte-2-erstes-date", ausschnitt: "50% 30%",
      alt: {
        de: "Julia und Viktor lachen in die Kamera, im Hintergrund Schloss Nymphenburg",
        ro: "Julia și Viktor zâmbesc spre cameră, în fundal Palatul Nymphenburg",
        en: "Julia and Viktor smiling at the camera with Nymphenburg Palace behind them"
      }
    },
    {
      jahr: { de: "Zu dritt", ro: "În trei", en: "Three of us" },
      titel: { de: "Mala zieht ein", ro: "Mala se mută la noi", en: "Mala moves in" },
      text: {
        de: "Nur ein Jahr später bringt Mausezahn viele Spaziergänge und noch mehr Liebe in unser Leben!",
        ro: "Doar un an mai târziu, „Mausezahn” ne aduce în viață multe plimbări și și mai multă iubire!",
        en: "Just one year later, our “Mausezahn” brings lots of walks and even more love into our lives!"
      },
      bild: "geschichte-3-mala", ausschnitt: "50% 40%",
      alt: { de: "Mala als Welpe im Gras", ro: "Mala, pui, în iarbă", en: "Mala as a puppy in the grass" }
    },
    {
      jahr: { de: "Zusammengezogen", ro: "Ne-am mutat împreună", en: "Moving in" },
      titel: { de: "Die erste gemeinsame Wohnung", ro: "Prima noastră locuință împreună", en: "Our first home together" },
      text: {
        de: "Aus zwei mach eins. Viel Chaos, noch mehr Kartons – aber endlich zusammen wohnen!",
        ro: "Din două, una. Mult haos, și mai multe cutii – dar în sfârșit locuim împreună!",
        en: "Two become one. Lots of chaos, even more boxes – but finally living together!"
      },
      bild: "geschichte-4-umzug", ausschnitt: "50% 60%",
      alt: {
        de: "Ein Wohnzimmer voller Umzugskartons, Taschen und halb aufgebauter Möbel",
        ro: "O sufragerie plină de cutii de mutare, genți și mobilă pe jumătate montată",
        en: "A living room full of moving boxes, bags and half-assembled furniture"
      }
    },
    {
      jahr: { de: "Portofino", ro: "Portofino", en: "Portofino" },
      titel: { de: "Die eine Frage", ro: "Marea întrebare", en: "The big question" },
      text: {
        de: "Am 12. September 2025 hält Viktor am Strand von Portofino in Italien um Julias Hand an.",
        ro: "Pe 12 septembrie 2025, pe plaja din Portofino, în Italia, Viktor o cere pe Julia de soție.",
        en: "On 12 September 2025, on the beach at Portofino in Italy, Viktor asks for Julia's hand."
      },
      bild: "geschichte-5-antrag", ausschnitt: "50% 100%", funkeln: [0.479, 0.776],
      alt: {
        de: "Julias Hand mit dem Verlobungsring auf Viktors Hand, dahinter das Meer",
        ro: "Mâna Juliei cu inelul de logodnă pe mâna lui Viktor, în spate marea",
        en: "Julia's hand with the engagement ring resting on Viktor's hand, the sea behind"
      }
    },
    {
      jahr: { de: "Standesamt", ro: "Cununia civilă", en: "Civil ceremony" },
      titel: { de: "Ja gesagt", ro: "Am spus Da", en: "We said yes" },
      text: {
        de: "Offiziell sind wir es schon: verheiratet! Im Standesamt am Schliersee, an einem wunderschönen Spätsommertag.",
        ro: "Oficial suntem deja: căsătoriți! La starea civilă de la Schliersee, într-o minunată zi de sfârșit de vară.",
        en: "Officially, we already are: married! At the registry office by Lake Schliersee, on a beautiful late-summer day."
      },
      bild: "kuss-see",
      alt: { de: "Ein Kuss am See, im Hintergrund die Berge", ro: "Un sărut la lac, cu munții în fundal", en: "A kiss by the lake with the mountains behind them" }
    }
  ],

  // Tagesablauf. Reihenfolge = Reihenfolge auf der Seite.
  // "zeit" ist eine Uhrzeit ("14:00") oder ein Text in drei Sprachen (z. B. „Später am Abend“).
  // "ort" und "beschreibung" dürfen leer bleiben ("").
  // hervorheben: true → der Punkt wird etwas größer dargestellt (für die Höhepunkte des Tages).
  // "icon" = kleine Zeichnung im Kreis: "ankunft", "trauung", "sekt", "torte", "platz", "essen",
  //   "tanz", "snack", "ende" (leer oder unbekannt = Raute statt Zeichnung).
  // "bild" (optional) = Foto der Station (Dateistamm in public/bilder/), dazu "bildAlt" (Beschreibung),
  //   "ausschnitt" (wie bei Fotos) und "effekt": "lichter" (funkelnde Lichter) oder "glanz" (Glanzpunkte).
  //   Ohne Foto: szene: "nacht" (gezeichneter Sternenhimmel) oder nichts (dann große Zeichnung).
  ablauf: [
    {
      zeit: "13:30",
      icon: "ankunft",
      bild: "moarhof-scheune", ausschnitt: "50% 60%",
      bildAlt: { de: "Die Hofscheune des Moarhofs von außen", ro: "Hambarul de la Moarhof văzut din exterior", en: "The Moarhof barn from outside" },
      titel: { de: "Ankunft der Gäste", ro: "Sosirea invitaților", en: "Guests arrive" },
      ort: "",
      beschreibung: { de: "Am Moarhof in Samerberg.", ro: "La Moarhof, în Samerberg.", en: "At the Moarhof in Samerberg." }
    },
    {
      zeit: "14:00",
      icon: "trauung",
      bild: "moarhof-trauplatz",
      bildAlt: { de: "Der Trauplatz unter dem Apfelbaum", ro: "Locul ceremoniei, sub măr", en: "The ceremony spot under the apple tree" },
      titel: { de: "Freie Trauung", ro: "Ceremonia de cununie", en: "Wedding ceremony" },
      ort: "",
      beschreibung: {
        de: "Bei schönem Wetter im Apfelbaumgarten, bei schlechtem Wetter in der Loggia.",
        ro: "Pe vreme frumoasă în livada de meri, pe vreme rea în loggia.",
        en: "In the apple orchard if the weather is fine, in the loggia if it isn't."
      },
      hervorheben: true
    },
    {
      zeit: "15:00",
      icon: "sekt",
      bild: "moarhof-sektempfang-glaeser", ausschnitt: "50% 78%", effekt: "glanz",
      bildAlt: { de: "Gefüllte Gläser auf einem weißen Tisch im Garten, dahinter Sonnenschirme und gedeckte Tische", ro: "Pahare pline pe o masă albă în grădină, în spate umbrele și mese aranjate", en: "Filled glasses on a white table in the garden, with parasols and laid tables behind" },
      titel: { de: "Sektempfang", ro: "Cocktail de bun venit", en: "Drinks reception" },
      ort: "",
      beschreibung: { de: "Lasst uns gemeinsam anstoßen!", ro: "Să ciocnim împreună!", en: "Let's raise a glass together!" }
    },
    {
      zeit: "16:00",
      icon: "torte",
      bild: "moarhof-torte",
      bildAlt: { de: "Eine Hochzeitstorte mit Früchten", ro: "Un tort de nuntă cu fructe", en: "A wedding cake decorated with fruit" },
      titel: { de: "Anschnitt der Hochzeitstorte", ro: "Tăierea tortului de nuntă", en: "Cutting the wedding cake" },
      ort: "",
      beschreibung: { de: "Mit Kaffee oder wahlweise weiter alkoholischen Getränken ;-)", ro: "Cu cafea sau, la alegere, în continuare cu băuturi alcoolice ;-)", en: "With coffee – or carry on with something stronger ;-)" }
    },
    {
      zeit: "18:00",
      icon: "platz",
      bild: "moarhof-tenne-tafel", ausschnitt: "60% 62%",
      bildAlt: { de: "Lange gedeckte Tafel in der Tenne mit Eukalyptus und Trockenblumen", ro: "Masă lungă aranjată în șură, cu eucalipt și flori uscate", en: "A long laid table in the threshing hall with eucalyptus and dried flowers" },
      titel: { de: "Platz nehmen", ro: "Așezarea la mese", en: "Taking our seats" },
      ort: "",
      beschreibung: { de: "Zum Abendessen in der historischen Tenne.", ro: "Pentru cină, în șura istorică.", en: "For dinner in the historic threshing hall." }
    },
    {
      zeit: "18:30",
      icon: "essen",
      bild: "moarhof-abendessen-kerzen", ausschnitt: "50% 45%", effekt: "lichter",
      bildAlt: { de: "Gedeckter Tisch bei Kerzenschein, darüber Lichterketten", ro: "Masă aranjată la lumina lumânărilor, deasupra ghirlande luminoase", en: "A laid table by candlelight with fairy lights above" },
      titel: { de: "Abendessen", ro: "Cina", en: "Dinner" },
      ort: "",
      beschreibung: { de: "Genießt ein köstliches 3-Gänge-Menü.", ro: "Savurați un meniu delicios cu trei feluri.", en: "Enjoy a delicious three-course dinner." }
    },
    {
      zeit: "21:00",
      icon: "tanz",
      bild: "moarhof-tenne-abend",
      bildAlt: { de: "Die Tenne am Abend in farbigem Licht", ro: "Șura seara, în lumină colorată", en: "The threshing hall in the evening, bathed in coloured light" },
      titel: { de: "Eröffnungstanz & Party", ro: "Dansul mirilor și petrecerea", en: "First dance & party" },
      ort: "",
      beschreibung: {
        de: "Wir eröffnen die Tanzfläche – danach wird gefeiert!",
        ro: "Deschidem ringul de dans – apoi petrecem împreună!",
        en: "We'll open the dance floor – and then the party begins!"
      },
      hervorheben: true
    },
    {
      zeit: "00:00",
      icon: "snack",
      bild: "ablauf-mitternachtssnack", ausschnitt: "55% 50%",
      bildAlt: { de: "Brezen an Haken über kleinen Schälchen mit Aufstrichen", ro: "Covrigi agățați deasupra unor boluri mici cu creme tartinabile", en: "Pretzels hanging on hooks above small bowls of spreads" },
      titel: { de: "Mitternachtssnack", ro: "Gustarea de la miezul nopții", en: "Midnight snack" },
      ort: "",
      beschreibung: { de: "Eine kleine Stärkung, um weiterzufeiern.", ro: "O mică gustare, ca să putem petrece mai departe.", en: "A little something to keep the party going." }
    },
    {
      zeit: "02:00",
      icon: "ende",
      bild: "ablauf-ende-lichter", ausschnitt: "50% 70%",
      bildAlt: { de: "Die festlich gedeckte Tafel am Abend unter einem Himmel aus Lichterketten", ro: "Masa festivă seara, sub un cer de ghirlande luminoase", en: "The festive table at night beneath a sky of fairy lights" },
      titel: { de: "Ende der Feier", ro: "Încheierea petrecerii", en: "End of the celebration" },
      ort: "",
      beschreibung: { de: "Ein letzter Tanz, ein letztes Lied mit euch!", ro: "Un ultim dans, un ultim cântec alături de voi!", en: "One last dance, one last song with you!" }
    }
  ],

  // Ort. "karteUrl" ist ein Link zu Google Maps oder OpenStreetMap – daraus wird der Button
  // „Route planen“ (es wird KEINE Karte eingebettet, nur verlinkt). Daneben: „Adresse kopieren“.
  // "bilder" (optional) = Fotos der Location, gleiches Format wie bei der Galerie:
  //   [{ datei: "moarhof-01", alt: { de: "…", ro: "…", en: "…" } }]  – leer = ausgeblendet.
  orte: [
    {
      name: "Moarhof Samerberg",
      adresse: "Roßholzen 2\n83122 Samerberg",
      hinweis: {
        de: "Freie Trauung und Feier finden beide hier statt – im Chiemgau in Oberbayern, umgeben von Wiesen und Bergen.",
        ro: "Atât ceremonia, cât și petrecerea au loc aici – în regiunea Chiemgau din Bavaria Superioară, printre pajiști și munți.",
        en: "Both the ceremony and the celebration take place here – in the Chiemgau region of Upper Bavaria, surrounded by meadows and mountains."
      },
      karteUrl: "https://www.google.com/maps/search/?api=1&query=Moarhof+Samerberg+Ro%C3%9Fholzen+2+83122+Samerberg",
      // "titel" = kurze Bildunterschrift, "alt" = Bildbeschreibung (leer = Bildunterschrift wird genutzt)
      bilder: [
        {
          datei: "moarhof-scheune", ausschnitt: "50% 60%",
          titel: { de: "Die Hofscheune", ro: "Hambarul", en: "The barn" },
          alt: { de: "Die Hofscheune des Moarhofs von außen, daneben der Kirchturm", ro: "Hambarul de la Moarhof văzut din exterior, alături de turla bisericii", en: "The Moarhof barn from outside, with the church tower beside it" }
        },
        {
          datei: "moarhof-trauplatz",
          titel: { de: "Trauplatz unter dem Apfelbaum", ro: "Locul ceremoniei, sub măr", en: "Ceremony spot under the apple tree" },
          alt: { de: "Der Trauplatz unter dem Apfelbaum mit Blumenbogen und Bänken, hier findet die freie Trauung statt", ro: "Locul ceremoniei sub măr, cu arcadă florală și bănci – aici are loc ceremonia", en: "The ceremony spot under the apple tree with a flower arch and benches – this is where the ceremony takes place" }
        },
        {
          datei: "moarhof-tenne",
          titel: { de: "Die Tenne", ro: "Sala din șură", en: "The threshing hall" },
          alt: { de: "Die festlich gedeckte Tenne mit Holzbalken, hier wird gefeiert und gegessen", ro: "Sala din șură, cu grinzi de lemn și mese festive – aici are loc cina și petrecerea", en: "The festively laid threshing hall with wooden beams, where we'll dine and celebrate" }
        },
        {
          datei: "moarhof-apfelbaumgarten",
          titel: { de: "Apfelbaumgarten", ro: "Livada de meri", en: "Apple orchard" },
          alt: { de: "Der Apfelbaumgarten mit Stehtischen und Sonnenschirmen, im Hintergrund die Berge", ro: "Livada de meri cu mese înalte și umbrele, cu munții în fundal", en: "The apple orchard with standing tables and parasols, mountains in the background" }
        },
        {
          datei: "moarhof-stubn",
          titel: { de: "Die Stubn", ro: "Stube-ul", en: "The Stubn" },
          alt: { de: "Die gemütliche Stubn mit Steinwand und Holztischen", ro: "Stube-ul primitor, cu perete de piatră și mese de lemn", en: "The cosy Stubn with a stone wall and wooden tables" }
        }
      ],
      bilderNachweis: "Fotos Location: Moarhof Samerberg · Landschaft: Rainer Nitzsche"
    }
  ],
  // Optional: dezentes, stark aufgehelltes Hintergrundfoto für den Abschnitt „Ort“
  // (z. B. die Location von außen). Leeres "datei" = kein Hintergrundbild.
  ortBild: { datei: "moarhof-samerberg-landschaft", ausschnitt: "42% 86%" },

  // Hotels / Unterkünfte. Alles außer "name" ist optional.
  // "buchenBis" z. B. "2027-03-01" (wird als Datum in der jeweiligen Sprache angezeigt).
  // "hinweis" = kurzer Zusatz auf der Karte (optional).
  // "karteUrl" = Link zu Google Maps (Button „Route planen“), "url" = Website des Hotels.
  hotels: [
    {
      name: "My Home My Hotel Rosenheim",
      adresse: "Am Oberfeld 25, 83026 Rosenheim",
      // Fahrzeit zum Moarhof geschätzt (ca. 17 km) – bei Gelegenheit im Routenplaner gegenprüfen.
      entfernung: { de: "ca. 20 Minuten mit dem Auto", ro: "aprox. 20 de minute cu mașina", en: "approx. 20 minutes by car" },
      karteUrl: "https://www.google.com/maps/search/?api=1&query=My+Home+My+Hotel+Rosenheim+Am+Oberfeld+25",
      url: "https://myhome-myhotel.com/rosenheim/",
      telefon: "+49 8031 617480",
      // "kontingent" = Zusage des Hotels (erscheint hervorgehoben oben auf der Karte, Karte steht dann vorn).
      email: "info@myrosenheim.com",
      kontingent: {
        de: "35 Zimmer für unsere Gäste reserviert",
        ro: "35 de camere rezervate pentru invitații noștri",
        en: "35 rooms held for our guests"
      },
      bilder: [],
      // "formularUrl" = Link zum Buchungsformular des Hotels (Datei in public/media/).
      formularUrl: "/media/myhotel-rosenheim-buchungsformular.docx",
      preis: {
        de: "142 € pro Nacht im Doppelzimmer (128 € bei Einzelnutzung), Frühstück 14,90 € pro Person",
        ro: "142 € pe noapte în cameră dublă (128 € pentru o persoană), mic dejun 14,90 € de persoană",
        en: "€142 per night for a double room (€128 single use), breakfast €14.90 per person"
      },
      stichwort: "Hochzeit Julia und Viktor Zimmermann",
      buchenBis: "2027-04-01",
      hinweis: {
        de: "So bucht ihr: Formular herunterladen, ausfüllen und direkt per E-Mail an das Hotel schicken. Das Kontingent gilt für den 11.–13. Juni 2027. Check-in ab 15 Uhr, Check-out bis 11 Uhr. Parkplätze und WLAN sind kostenfrei.",
        ro: "Cum rezervați: descărcați formularul, completați-l și trimiteți-l direct hotelului prin e-mail. Contingentul este valabil pentru 11–13 iunie 2027. Check-in de la ora 15, check-out până la ora 11. Parcarea și WLAN-ul sunt gratuite. Formularul este în limba germană – vă ajutăm cu drag.",
        en: "How to book: download the form, fill it in and email it straight to the hotel. The room block is for 11–13 June 2027. Check-in from 3 pm, check-out by 11 am. Parking and Wi-Fi are free. The form is in German – we're happy to help."
      }
    },
    {
      name: "Hotel Hofwirt",
      adresse: "Marktplatz 5, 83115 Neubeuern",
      entfernung: { de: "ca. 7 Minuten mit dem Auto", ro: "aprox. 7 minute cu mașina", en: "approx. 7 minutes by car" },
      karteUrl: "https://www.google.com/maps/search/?api=1&query=Hotel+Hofwirt+Neubeuern",
      url: "https://hofwirt.info/",
      telefon: "08035 966660",
      email: "info@hofwirt.info",
      kontingent: { de: "8 Zimmer für unsere Gäste reserviert", ro: "8 camere rezervate pentru invitații noștri", en: "8 rooms held for our guests" },
      preis: {
        de: "130 bis 144 € pro Nacht im Doppelzimmer, je nach Zimmer (260 bis 288 € für beide Nächte), ohne Frühstück",
        ro: "130–144 € pe noapte în cameră dublă, în funcție de cameră (260–288 € pentru ambele nopți), fără mic dejun",
        en: "€130–144 per night for a double room, depending on the room (€260–288 for both nights), breakfast not included"
      },
      stichwort: "Hochzeit Julia und Viktor Zimmermann",
      buchenBis: "2027-02-11",
      // "bilder" = Fotos vom Hotel/Zimmer (Dateistämme in public/bilder/) – nur mit Erlaubnis des Hotels.
      bilder: [],
      hinweis: {
        de: "So bucht ihr: direkt beim Hotel anrufen oder eine E-Mail schreiben und unsere Hochzeit als Stichwort nennen. Die Zimmer sind für den 11.–13. Juni 2027 reserviert. Check-in ab 15 Uhr, Check-out bis 10 Uhr. Bezahlt wird vor Ort.\n\nFrühstück (7:30 bis 10:30 Uhr) kommt dazu: kleines Frühstück für 9 € pro Person (Butterbreze, gekochtes Ei, O-Saft, Heißgetränk), großes Frühstück für 18 € pro Person (Wurst, Käse, Marmelade, Semmel und Brot, gekochtes Ei, O-Saft, Heißgetränk) oder morgens à la carte im Restaurant.",
        ro: "Cum rezervați: sunați direct la hotel sau scrieți un e-mail și menționați nunta noastră. Camerele sunt rezervate pentru 11–13 iunie 2027. Check-in de la ora 15, check-out până la ora 10. Plata se face la hotel.\n\nMicul dejun (7:30–10:30) se plătește separat: mic dejun mic, 9 € de persoană (covrig cu unt, ou fiert, suc de portocale, băutură caldă), mic dejun mare, 18 € de persoană (mezeluri, brânză, gem, chiflă și pâine, ou fiert, suc de portocale, băutură caldă) sau à la carte, dimineața, în restaurant.",
        en: "How to book: call or email the hotel directly and mention our wedding. The rooms are held for 11–13 June 2027. Check-in from 3 pm, check-out by 10 am. You pay at the hotel.\n\nBreakfast (7:30 to 10:30 am) is extra: small breakfast €9 per person (buttered pretzel, boiled egg, orange juice, hot drink), large breakfast €18 per person (cold cuts, cheese, jam, roll and bread, boiled egg, orange juice, hot drink), or à la carte in the restaurant in the morning."
      }
    },
    {
      name: "Hotel Ariadne",
      adresse: "Kirchenweg 38, 83026 Rosenheim",
      entfernung: "",
      karteUrl: "https://www.google.com/maps/search/?api=1&query=Hotel+Ariadne+Rosenheim",
      preis: "", stichwort: "", buchenBis: "", url: "", telefon: "", hinweis: { de: "Ein Kontingent ist angefragt – Details folgen.", ro: "Am solicitat un contingent de camere – detaliile urmează.", en: "We've asked about a room block – details to follow." }
    }
  ],
  // Gemeinsamer Hinweis unter der Überschrift „Hotels“ (leer = ausgeblendet).
  hotelsHinweis: {
    de: "Im My Home My Hotel Rosenheim und im Hotel Hofwirt sind Zimmer für euch reserviert.",
    ro: "La My Home My Hotel Rosenheim și la Hotel Hofwirt sunt rezervate camere pentru voi.",
    en: "Rooms are held for you at My Home My Hotel Rosenheim and at Hotel Hofwirt."
  },

  // Dresscode und Geschenke – erscheinen im Abschnitt „Infos“.
  dresscode: {
    de: "Sommerlich-festlich. Die freie Trauung findet im Freien statt – denkt an bequeme Schuhe für Wiese und Tanzfläche.",
    ro: "Ținută festivă de vară. Ceremonia are loc în aer liber, așa că vă recomandăm încălțăminte comodă, potrivită pentru iarbă și pentru ringul de dans.",
    en: "Summery and festive. The ceremony takes place outdoors, so do think of comfortable shoes for the lawn and the dance floor."
  },
  geschenke: {
    de: "Das größte Geschenk ist, dass ihr dabei seid. Wer uns darüber hinaus etwas schenken möchte – über einen Beitrag zu unserer Hochzeitsreise freuen wir uns sehr.",
    ro: "Cel mai frumos cadou este să fiți alături de noi. Dacă doriți totuși să ne dăruiți ceva, ne-am bucura foarte mult de o contribuție pentru luna noastră de miere.",
    en: "The greatest gift is having you there. If you'd like to give us something beyond that, we'd be truly delighted with a contribution towards our honeymoon."
  },

  // Gemeinsames Fotoalbum (z. B. geteiltes Google-Fotos-Album, Link „https://photos.app.goo.gl/…“).
  // Vor "abDatum" steht dort automatisch: „Am Hochzeitstag findet ihr hier den Link …“.
  // Ab "abDatum" (00:00 Uhr deutscher Zeit, gedacht: der Hochzeitstag) erscheinen "text" und der
  // Button „Fotos hochladen & ansehen“ – dann auch oben auf der Startseite und in der Kopfzeile.
  // Leerer link = kein Button, nur der Text.
  // Vorschau: Adresse mit ?heute=2027-06-12 aufrufen (wirkt nur auf Fotos und Countdown).
  fotos: {
    text: {
      de: "Ihr habt schöne Schnappschüsse gemacht? Ladet sie hier hoch – wir freuen uns über jedes Foto!",
      ro: "Ați făcut fotografii frumoase? Încărcați-le aici – ne bucurăm de fiecare imagine!",
      en: "Taken some lovely snapshots? Upload them here – we'd love to see every single one!"
    },
    link: "",
    abDatum: "2027-06-12"
  },

  // Häufige Fragen.
  faq: [
    {
      frage: { de: "Sind Kinder willkommen?", ro: "Sunt copiii bineveniți?", en: "Are children welcome?" },
      antwort: {
        de: "Ja, Kinder sind herzlich willkommen! Bitte tragt sie im Formular als eigene Person ein – das Alter fragen wir ab, damit die Küche passend planen kann.",
        ro: "Da, copiii sunt bineveniți! Vă rugăm să îi treceți în formular ca persoane separate – vârsta o cerem pentru ca bucătăria să poată planifica meniul potrivit.",
        en: "Yes, children are very welcome! Please add them as separate guests in the form – we ask for their age so the kitchen can plan accordingly."
      }
    },
    {
      frage: { de: "Darf ich eine Begleitung mitbringen?", ro: "Pot veni însoțit(ă)?", en: "May I bring a plus-one?" },
      antwort: {
        de: "Bitte meldet nur die Personen an, die auf eurer Einladung stehen. Bei Fragen meldet euch gern bei uns.",
        ro: "Vă rugăm să treceți doar persoanele menționate pe invitație. Dacă aveți întrebări, ne puteți contacta oricând.",
        en: "Please only add the people named on your invitation. If you have any questions, just get in touch with us."
      }
    },
    {
      frage: { de: "Wo können wir übernachten?", ro: "Unde ne putem caza?", en: "Where can we stay?" },
      antwort: {
        de: "Unter „Übernachten“ findet ihr Unterkünfte in der Nähe. Im My Home My Hotel Rosenheim sind 35 Zimmer und im Hotel Hofwirt 8 Zimmer für euch reserviert.",
        ro: "La „Cazare” găsiți locuri de cazare în apropiere. La My Home My Hotel Rosenheim sunt rezervate 35 de camere pentru voi, iar la Hotel Hofwirt 8 camere.",
        en: "Under “Where to stay” you'll find places nearby. 35 rooms are held for you at My Home My Hotel Rosenheim and 8 at Hotel Hofwirt."
      }
    },
    {
      frage: { de: "Wie kommen wir zum Moarhof?", ro: "Cum ajungem la Moarhof?", en: "How do we get to the Moarhof?" },
      antwort: {
        de: "Mit dem Auto: Navigationsziel „Roßholzen 2, 83122 Samerberg“. Mit der Bahn bis Rosenheim, von dort weiter mit dem Taxi. Adresse und Route findet ihr unter „Ort“.",
        ro: "Cu mașina: destinația pentru navigație este „Roßholzen 2, 83122 Samerberg”. Cu trenul până la Rosenheim, apoi mai departe cu taxiul. Adresa și traseul le găsiți la „Locația”.",
        en: "By car: set your sat nav to “Roßholzen 2, 83122 Samerberg”. By train: travel to Rosenheim, then continue by taxi. You’ll find the address and route under “Venue”."
      }
    },
    {
      frage: { de: "Bis wann sollen wir zurückmelden?", ro: "Până când trebuie să confirmăm?", en: "When should we RSVP by?" },
      antwort: {
        de: "Bitte bis zum 12. März 2027. Bis dahin könnt ihr eure Antwort über euren persönlichen Link auch jederzeit noch ändern.",
        ro: "Vă rugăm până la 12 martie 2027. Până atunci vă puteți modifica oricând răspunsul prin linkul vostru personal.",
        en: "Please RSVP by 12 March 2027. Until then, you can change your answer at any time using your personal link."
      }
    },
    {
      frage: {
        de: "Dürfen wir während der Trauung fotografieren?",
        ro: "Putem face fotografii în timpul ceremoniei?",
        en: "May we take photos during the ceremony?"
      },
      antwort: {
        de: "Unser Fotograf ist vor Ort und hält den Tag für uns fest. Ihr dürft selbstverständlich auch selbst Fotos machen – während der Trauung bitte nur von eurem Platz aus, ohne herumzulaufen.",
        ro: "Fotograful nostru va fi prezent și va surprinde ziua pentru noi. Desigur, puteți face și voi fotografii – în timpul ceremoniei vă rugăm doar de pe locul vostru, fără să vă plimbați.",
        en: "Our photographer will be there to capture the day for us. You're of course welcome to take photos yourselves – during the ceremony, please only from your seat, without walking around."
      }
    }
  ],

  // Ansprechpersonen (z. B. für Überraschungen und Programmbeiträge).
  // Leeres telefon/email = wird nicht angezeigt. hervorheben: true = eigene, größere Karte oben.
  // "bild" = Porträtfoto (Dateistamm in public/bilder/, z. B. "trauzeuge-philipp"); solange leer,
  //   stehen die Anfangsbuchstaben im Kreis. "ausschnitt" wie bei Fotos (Gesicht in die Mitte rücken).
  kontakte: [
    { rolle: { de: "Brautpaar", ro: "Mirii", en: "The couple" }, name: "Julia & Viktor", telefon: "", email: "juvizimmermann@gmail.com", hervorheben: true },
    { rolle: { de: "Trauzeuge", ro: "Martor", en: "Best man" }, name: "Philipp Ghiță", bild: "trauzeuge-philipp", ausschnitt: "", telefon: "+49 176 21542228", email: "" },
    { rolle: { de: "Trauzeugin", ro: "Martoră", en: "Maid of honour" }, name: "Verena Reitzle", bild: "trauzeugin-verena", ausschnitt: "", telefon: "+49 159 04665453", email: "" },
    { rolle: { de: "Trauzeugin", ro: "Martoră", en: "Maid of honour" }, name: "Elena Keller", bild: "trauzeugin-elena", ausschnitt: "", telefon: "+49 176 84703238", email: "" },
    { rolle: { de: "Trauzeugin", ro: "Martoră", en: "Maid of honour" }, name: "Sarah Frick", bild: "trauzeugin-sarah", ausschnitt: "", telefon: "+49 159 02161984", email: "" }
  ],
  // Gemeinsamer Hinweis unter der Überschrift „Kontakt“ (leer = ausgeblendet).
  kontakteHinweis: {
    de: "Ihr plant eine Überraschung oder möchtet etwas zum Programm beitragen? Bitte stimmt euch direkt mit unseren Trauzeugen ab – wir lassen uns gern überraschen.",
    ro: "Pregătiți o surpriză sau doriți să contribuiți la program? Vă rugăm să vă înțelegeți direct cu martorii noștri – ne lăsăm cu drag surprinși.",
    en: "Planning a surprise or would you like to contribute to the programme? Please get in touch with our best man and maids of honour directly – we'd love to be surprised."
  },

  // Datenschutz-Seite (/datenschutz.html): wer verantwortlich ist und wie man euch erreicht.
  // verantwortlich = eure Namen, kontakt = E-Mail-Adresse für Fragen zum Datenschutz.
  datenschutz: {
    verantwortlich: "Julia & Viktor Zimmermann",
    kontakt: "juvizimmermann@gmail.com"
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
