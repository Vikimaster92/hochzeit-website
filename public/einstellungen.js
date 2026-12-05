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
  rueckmeldefrist: "2027-03-12",   // Bitte um Rückmeldung bis (Ende des Tages, Europe/Berlin)
  aenderungsfrist: "2027-03-12",   // bis dahin kann per Bearbeitungslink geändert werden – gleich lassen!
  neueNachFrist: false,            // nach der Frist keine neuen Rückmeldungen mehr

  // Für die drei Hauptgänge zählt nur die Variante – bewusst ohne Gericht-Beschreibung und ohne Bild.
  hauptgaenge: [
    { id: "fleisch",     name: { de: "Fleisch", ro: "Carne", en: "Meat" },
      beschreibung: { de: "", ro: "", en: "" } },
    { id: "vegetarisch", name: { de: "Vegetarisch", ro: "Vegetarian", en: "Vegetarian" },
      beschreibung: { de: "", ro: "", en: "" } },
    { id: "vegan",       name: { de: "Vegan", ro: "Vegan", en: "Vegan" },
      beschreibung: { de: "", ro: "", en: "" } },
    { id: "kinder",      name: { de: "Kindermenü", ro: "Meniu pentru copii", en: "Children's menu" },
      beschreibung: { de: "Für Kinder von 3 bis 10 Jahren", ro: "Pentru copii între 3 și 10 ani", en: "For children aged 3 to 10" } }
  ],

  // Altersgruppen (für Caterer: Kinderteller, Hochstuhl, Preise). Reihenfolge = Anzeige.
  altersgruppen: [
    { id: "erwachsen", name: { de: "Erwachsen (ab 11 Jahren)", ro: "Adult (de la 11 ani)", en: "Adult (11 and over)" } },
    { id: "3-10",      name: { de: "Kind (3–10 Jahre)", ro: "Copil (3–10 ani)", en: "Child (3–10)" } },
    { id: "0-2",       name: { de: "Kleinkind (0–2 Jahre)", ro: "Copil mic (0–2 ani)", en: "Toddler (0–2)" } }
  ]
};
