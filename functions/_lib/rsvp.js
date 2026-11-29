// Validierung und Normalisierung einer Rueckmeldung (reine Funktionen).

export const UNVERTRAEGLICHKEITEN = {
  gluten: "Gluten",
  laktose: "Laktose",
  nuesse: "Nüsse",
  meeresfruechte: "Meeresfrüchte",
  ei: "Ei",
};
export const MAX_PERSONEN = 12;

const ID_MUSTER = /^[0-9a-f]{32}$/;
const EMAIL_MUSTER = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function idGueltig(id) {
  return typeof id === "string" && ID_MUSTER.test(id);
}

export function neueId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

class Fehler extends Error {
  constructor(feld, meldung) {
    super(meldung);
    this.feld = feld;
  }
}

function leer(v) {
  return v === undefined || v === null || v === "";
}

// Optionaler/pflichtiger Text: getrimmt, Länge geprüft.
function text(wert, feld, { max, pflicht = false, bezeichnung }) {
  if (leer(wert)) {
    if (pflicht) throw new Fehler(feld, `Bitte gebt ${bezeichnung} an.`);
    return "";
  }
  if (typeof wert !== "string") throw new Fehler(feld, `Ungültige Angabe bei ${bezeichnung}.`);
  const s = wert.trim();
  if (pflicht && !s) throw new Fehler(feld, `Bitte gebt ${bezeichnung} an.`);
  if (s.length > max) throw new Fehler(feld, `Bitte kürzt ${bezeichnung} auf höchstens ${max} Zeichen.`);
  return s;
}

const ids = (liste) => (Array.isArray(liste) ? liste.map((x) => x.id) : []);
const OHNE_HAUPTGANG = "0-2"; // Kleinkinder wählen keinen Hauptgang

function person(p, i, { altersgruppen, hauptgaenge }) {
  const f = `personen[${i}]`;
  if (!p || typeof p !== "object" || Array.isArray(p)) throw new Fehler(f, `Person ${i + 1} ist ungültig.`);

  const name = text(p.name, `${f}.name`, { max: 80, pflicht: true, bezeichnung: `den Namen von Person ${i + 1}` });

  if (typeof p.kommt !== "boolean") throw new Fehler(`${f}.kommt`, `Bitte gebt an, ob ${name} kommt.`);

  const altersgruppe = leer(p.altersgruppe) ? "erwachsen" : p.altersgruppe;
  if (!altersgruppen.includes(altersgruppe)) {
    throw new Fehler(`${f}.altersgruppe`, `Bitte wählt für ${name} eine Altersgruppe aus der Liste.`);
  }

  // Hauptgang nur bei Zusage und ab 3 Jahren, sonst leer.
  let hauptgang = "";
  if (p.kommt && altersgruppe !== OHNE_HAUPTGANG) {
    if (leer(p.hauptgang)) throw new Fehler(`${f}.hauptgang`, `Bitte wählt einen Hauptgang für ${name}.`);
    if (!hauptgaenge.includes(p.hauptgang)) {
      throw new Fehler(`${f}.hauptgang`, `Bitte wählt für ${name} einen Hauptgang aus der Liste.`);
    }
    hauptgang = p.hauptgang;
  }

  const unv = leer(p.unvertraeglichkeiten) ? [] : p.unvertraeglichkeiten;
  if (!Array.isArray(unv) || unv.some((u) => !Object.hasOwn(UNVERTRAEGLICHKEITEN, u))) {
    throw new Fehler(`${f}.unvertraeglichkeiten`, `Bitte wählt für ${name} nur Unverträglichkeiten aus der Liste.`);
  }

  return {
    name,
    kommt: p.kommt,
    altersgruppe,
    hauptgang,
    // dedupliziert, in fester Reihenfolge
    unvertraeglichkeiten: Object.keys(UNVERTRAEGLICHKEITEN).filter((k) => unv.includes(k)),
    hinweise: text(p.hinweise, `${f}.hinweise`, { max: 300, bezeichnung: `die Hinweise zu ${name}` }),
  };
}

// Ergebnis: { ok:true, rsvp, honeypot } | { ok:false, status, code, error, feld? }
// `einstellungen` liefert die erlaubten Altersgruppen und Hauptgänge (public/einstellungen.js).
export function pruefeRueckmeldung(eingabe, einstellungen = {}) {
  if (!eingabe || typeof eingabe !== "object" || Array.isArray(eingabe)) {
    return { ok: false, status: 400, code: "validierung", error: "Die Anfrage konnte nicht gelesen werden." };
  }
  if (!leer(eingabe.website) && String(eingabe.website).trim() !== "") {
    return { ok: true, honeypot: true, rsvp: null };
  }
  if (!leer(eingabe.id) && !idGueltig(eingabe.id)) {
    return { ok: false, status: 404, code: "nicht_gefunden", error: "Diese Rückmeldung wurde nicht gefunden." };
  }

  try {
    const k = eingabe.kontakt;
    if (!k || typeof k !== "object" || Array.isArray(k)) {
      throw new Fehler("kontakt.name", "Bitte gebt einen Namen für eure Rückmeldung an.");
    }
    const kontakt = {
      name: text(k.name, "kontakt.name", { max: 120, pflicht: true, bezeichnung: "einen Namen für eure Rückmeldung" }),
      email: text(k.email, "kontakt.email", { max: 200, bezeichnung: "die E-Mail-Adresse" }),
      telefon: text(k.telefon, "kontakt.telefon", { max: 50, bezeichnung: "die Telefonnummer" }),
    };
    if (kontakt.email && !EMAIL_MUSTER.test(kontakt.email)) {
      throw new Fehler("kontakt.email", "Die E-Mail-Adresse sieht nicht gültig aus.");
    }

    const liste = eingabe.personen;
    if (!Array.isArray(liste) || liste.length === 0) {
      throw new Fehler("personen", "Bitte gebt mindestens eine Person an.");
    }
    if (liste.length > MAX_PERSONEN) {
      throw new Fehler("personen", `Bitte meldet höchstens ${MAX_PERSONEN} Personen pro Rückmeldung an.`);
    }

    const listen = { altersgruppen: ids(einstellungen.altersgruppen), hauptgaenge: ids(einstellungen.hauptgaenge) };
    const rsvp = {
      kontakt,
      personen: liste.map((p, i) => person(p, i, listen)),
      musikwunsch: text(eingabe.musikwunsch, "musikwunsch", { max: 200, bezeichnung: "euren Musikwunsch" }),
      programmbeitrag: text(eingabe.programmbeitrag, "programmbeitrag", { max: 500, bezeichnung: "euren Programmbeitrag" }),
      nachricht: text(eingabe.nachricht, "nachricht", { max: 1000, bezeichnung: "eure Nachricht" }),
    };
    if (!leer(eingabe.id)) rsvp.id = eingabe.id;
    return { ok: true, honeypot: false, rsvp };
  } catch (e) {
    if (e instanceof Fehler) return { ok: false, status: 400, code: "validierung", error: e.message, feld: e.feld };
    throw e;
  }
}

// Deutsche Anzeige-Labels für die Tabelle (Apps Script kennt einstellungen.js nicht).
export function mitAnzeige(rsvp, einstellungen = {}) {
  const label = (liste, id) => (Array.isArray(liste) && liste.find((x) => x.id === id)?.name?.de) || id;
  return {
    ...rsvp,
    personen: rsvp.personen.map((p) => ({
      ...p,
      anzeige: {
        altersgruppe: label(einstellungen.altersgruppen, p.altersgruppe),
        hauptgang: p.hauptgang ? label(einstellungen.hauptgaenge, p.hauptgang) : "",
        unvertraeglichkeiten: p.unvertraeglichkeiten.map((u) => UNVERTRAEGLICHKEITEN[u]).join(", "),
      },
    })),
  };
}

// Gespeicherte Rückmeldung für den Client: nur bekannte Felder.
export function fuerClient(r) {
  const str = (v) => (typeof v === "string" ? v : "");
  return {
    id: r.id,
    kontakt: { name: str(r.kontakt?.name), email: str(r.kontakt?.email), telefon: str(r.kontakt?.telefon) },
    personen: (r.personen || []).map((p) => ({
      name: str(p.name),
      kommt: p.kommt === true,
      altersgruppe: str(p.altersgruppe) || "erwachsen",
      hauptgang: str(p.hauptgang),
      unvertraeglichkeiten: (p.unvertraeglichkeiten || []).filter((u) => Object.hasOwn(UNVERTRAEGLICHKEITEN, u)),
      hinweise: str(p.hinweise),
    })),
    musikwunsch: str(r.musikwunsch),
    programmbeitrag: str(r.programmbeitrag),
    nachricht: str(r.nachricht),
    aktualisiert: str(r.aktualisiert),
  };
}
