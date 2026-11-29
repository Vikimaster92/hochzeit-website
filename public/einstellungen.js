/*
 * Einstellungen der Rückmeldung – die EINZIGE Stelle dafür.
 * Wird von der Website (app.js) und vom Server (functions/) gleichermaßen gelesen.
 *
 * FRISTEN: Daten im Format JJJJ-MM-TT; gemeint ist jeweils das Ende des Tages (Europe/Berlin).
 * Entscheidung: EINE Frist für alles. Bis zu diesem Tag können Gäste zurückmelden UND
 * ihre Angaben ändern; danach ist das Formular gesperrt und Gäste melden sich direkt.
 * Bitte beide Daten deshalb immer gleich lassen.
 *
 * HAUPTGÄNGE: Jede zusagende Person wählt einen Hauptgang (außer Kleinkinder 0–2).
 * `id` nie nachträglich ändern (steht so in der Gästeliste), Namen dürfen angepasst werden.
 */
export const EINSTELLUNGEN = {
  rueckmeldefrist: "2027-04-12",   // Bitte um Rückmeldung bis (Ende des Tages, Europe/Berlin)
  aenderungsfrist: "2027-04-12",   // bis dahin kann per Bearbeitungslink geändert werden – gleich lassen!
  neueNachFrist: false,            // nach der Frist keine neuen Rückmeldungen mehr

  // Platzhalter – echte Gerichte folgen nach Absprache mit dem Caterer.
  hauptgaenge: [
    { id: "fleisch",     name: { de: "Fleisch", ro: "Carne", en: "Meat" },
      beschreibung: { de: "Gericht folgt", ro: "Preparatul urmează", en: "Dish to be announced" } },
    { id: "fisch",       name: { de: "Fisch", ro: "Pește", en: "Fish" },
      beschreibung: { de: "Gericht folgt", ro: "Preparatul urmează", en: "Dish to be announced" } },
    { id: "vegetarisch", name: { de: "Vegetarisch", ro: "Vegetarian", en: "Vegetarian" },
      beschreibung: { de: "Gericht folgt", ro: "Preparatul urmează", en: "Dish to be announced" } },
    { id: "vegan",       name: { de: "Vegan", ro: "Vegan", en: "Vegan" },
      beschreibung: { de: "Gericht folgt", ro: "Preparatul urmează", en: "Dish to be announced" } },
    { id: "kinder",      name: { de: "Kindermenü", ro: "Meniu pentru copii", en: "Children's menu" },
      beschreibung: { de: "Für Kinder von 3 bis 11 Jahren", ro: "Pentru copii între 3 și 11 ani", en: "For children aged 3 to 11" } }
  ],

  // Altersgruppen (für Caterer: Kinderteller, Hochstuhl, Preise). Reihenfolge = Anzeige.
  altersgruppen: [
    { id: "erwachsen", name: { de: "Erwachsene Person", ro: "Adult", en: "Adult" } },
    { id: "12-17",     name: { de: "Jugendliche (12–17 Jahre)", ro: "Adolescent (12–17 ani)", en: "Teenager (12–17)" } },
    { id: "3-11",      name: { de: "Kind (3–11 Jahre)", ro: "Copil (3–11 ani)", en: "Child (3–11)" } },
    { id: "0-2",       name: { de: "Kleinkind (0–2 Jahre)", ro: "Copil mic (0–2 ani)", en: "Toddler (0–2)" } }
  ]
};
