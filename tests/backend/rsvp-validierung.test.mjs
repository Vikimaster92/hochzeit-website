import { test } from "node:test";
import assert from "node:assert/strict";
import { fuerClient, idGueltig, mitAnzeige, neueId, pruefeRueckmeldung } from "../../functions/_lib/rsvp.js";
import { EINSTELLUNGEN } from "../../public/einstellungen.js";

// Eigene Listen, damit die Tests nicht von Änderungen an einstellungen.js abhängen.
const E = {
  hauptgaenge: [{ id: "fleisch", name: { de: "Fleisch" } }, { id: "fisch", name: { de: "Fisch" } }, { id: "kinder", name: { de: "Kindermenü" } }],
  altersgruppen: [
    { id: "erwachsen", name: { de: "Erwachsene Person" } },
    { id: "3-10", name: { de: "Kind (3–10 Jahre)" } },
    { id: "0-2", name: { de: "Kleinkind (0–2 Jahre)" } },
  ],
};
const pruefe = (x, e = E) => pruefeRueckmeldung(x, e);

const gueltig = () => ({
  kontakt: { name: "  Familie Muster ", email: "erika@example.de", telefon: "0171 123" },
  personen: [
    { name: "Erika", kommt: true, hauptgang: "fleisch", unvertraeglichkeiten: ["ei", "gluten", "ei"], hinweise: " Sellerie " },
    { name: "Max", kommt: false, hauptgang: "fleisch" },
    { name: "Mia", kommt: true, altersgruppe: "0-2", hauptgang: "kinder" },
  ],
  musikwunsch: " Abba ",
  programmbeitrag: "Rede", // alter Client: Feld gibt es nicht mehr, wird still verworfen
  nachricht: "Wir freuen uns!",
  website: "",
});

test("gültige Rückmeldung wird normalisiert", () => {
  const r = pruefe({ ...gueltig(), ernaehrung: "vegan", kind: true });
  assert.equal(r.ok, true);
  assert.equal(r.honeypot, false);
  assert.deepEqual(r.rsvp, {
    kontakt: { name: "Familie Muster", email: "erika@example.de", telefon: "0171 123" },
    personen: [
      { name: "Erika", kommt: true, altersgruppe: "erwachsen", hauptgang: "fleisch", unvertraeglichkeiten: ["gluten", "ei"], hinweise: "Sellerie" },
      { name: "Max", kommt: false, altersgruppe: "erwachsen", hauptgang: "", unvertraeglichkeiten: [], hinweise: "" },
      { name: "Mia", kommt: true, altersgruppe: "0-2", hauptgang: "", unvertraeglichkeiten: [], hinweise: "" },
    ],
    musikwunsch: "Abba",
    nachricht: "Wir freuen uns!",
  });
  assert.equal("programmbeitrag" in r.rsvp, false);
  assert.equal("website" in r.rsvp, false);
});

test("alte Felder ernaehrung/kind werden ignoriert", () => {
  const x = gueltig();
  x.personen[0].ernaehrung = "quatsch";
  x.personen[0].kind = "vielleicht";
  const r = pruefe(x);
  assert.equal(r.ok, true);
  assert.equal("ernaehrung" in r.rsvp.personen[0], false);
  assert.equal("kind" in r.rsvp.personen[0], false);
});

test("Hauptgang: Pflicht bei Zusage ab 3 Jahren", () => {
  for (const altersgruppe of [undefined, "erwachsen", "3-10"]) {
    const x = gueltig();
    x.personen[0] = { name: "Erika", kommt: true, altersgruppe };
    const r = pruefe(x);
    assert.equal(r.ok, false);
    assert.equal(r.feld, "personen[0].hauptgang");
    assert.match(r.error, /Hauptgang für Erika/);
  }
});

test("Hauptgang: 0–2 und Absage brauchen keinen, werden auf \"\" normalisiert (auch unbekannte ids)", () => {
  const x = gueltig();
  x.personen = [
    { name: "Baby", kommt: true, altersgruppe: "0-2" },
    { name: "Baby2", kommt: true, altersgruppe: "0-2", hauptgang: "gibtsnicht" },
    { name: "Opa", kommt: false },
    { name: "Oma", kommt: false, hauptgang: "gibtsnicht" },
  ];
  const r = pruefe(x);
  assert.equal(r.ok, true);
  assert.deepEqual(r.rsvp.personen.map((p) => p.hauptgang), ["", "", "", ""]);
});

test("unbekannte ids → 400 mit feld", () => {
  const faelle = [
    [(x) => (x.personen[0].hauptgang = "pizza"), "personen[0].hauptgang"],
    [(x) => (x.personen[1].altersgruppe = "senior"), "personen[1].altersgruppe"],
    [(x) => (x.personen[2].altersgruppe = "12-17"), "personen[2].altersgruppe"], // nicht in E
    [(x) => (x.personen[0].hauptgang = ["fisch"]), "personen[0].hauptgang"],
  ];
  for (const [setzen, feld] of faelle) {
    const x = gueltig();
    setzen(x);
    const r = pruefe(x);
    assert.equal(r.ok, false, feld);
    assert.equal(r.code, "validierung");
    assert.equal(r.feld, feld);
  }
});

test("Listen kommen aus den Einstellungen (injizierbar)", () => {
  const x = gueltig();
  x.personen[0].hauptgang = "vegan";
  assert.equal(pruefe(x).feld, "personen[0].hauptgang");
  assert.equal(pruefe(x, EINSTELLUNGEN).ok, true);
  assert.equal(pruefe(x, { ...E, hauptgaenge: [...E.hauptgaenge, { id: "vegan" }] }).ok, true);
  assert.equal(pruefe(gueltig(), {}).ok, false); // ohne Listen ist nichts erlaubt
});

test("Grenzen: Längen genau am Limit sind ok, eins drüber nicht", () => {
  const d = gueltig();
  d.kontakt.name = "a".repeat(120);
  d.personen[0].name = "b".repeat(80);
  d.personen[0].hinweise = "c".repeat(300);
  d.nachricht = "d".repeat(1000);
  d.musikwunsch = "m".repeat(200);
  d.programmbeitrag = "p".repeat(5000); // wird ignoriert, egal wie lang
  d.personen = Array.from({ length: 12 }, () => ({ ...d.personen[0] }));
  assert.equal(pruefe(d).ok, true);

  for (const [pfad, setzen] of [
    ["kontakt.name", (x) => (x.kontakt.name = "a".repeat(121))],
    ["personen[0].name", (x) => (x.personen[0].name = "b".repeat(81))],
    ["personen[0].hinweise", (x) => (x.personen[0].hinweise = "c".repeat(301))],
    ["nachricht", (x) => (x.nachricht = "d".repeat(1001))],
    ["musikwunsch", (x) => (x.musikwunsch = "m".repeat(201))],
    ["kontakt.email", (x) => (x.kontakt.email = "a".repeat(196) + "@x.de")],
    ["kontakt.telefon", (x) => (x.kontakt.telefon = "1".repeat(51))],
  ]) {
    const x = gueltig();
    setzen(x);
    const r = pruefe(x);
    assert.equal(r.ok, false, pfad);
    assert.equal(r.status, 400);
    assert.equal(r.code, "validierung");
    assert.equal(r.feld, pfad);
  }
});

test("Pflichtfelder und Typen", () => {
  const faelle = [
    [(x) => (x.kontakt.name = "   "), "kontakt.name"],
    [(x) => delete x.kontakt, "kontakt.name"],
    [(x) => (x.kontakt.email = "keine-mail"), "kontakt.email"],
    [(x) => (x.personen = []), "personen"],
    [(x) => (x.personen = "Erika"), "personen"],
    [(x) => (x.personen[1].name = ""), "personen[1].name"],
    [(x) => (x.personen[0].kommt = "ja"), "personen[0].kommt"],
    [(x) => delete x.personen[0].kommt, "personen[0].kommt"],
    [(x) => (x.personen[0].unvertraeglichkeiten = ["erdbeeren"]), "personen[0].unvertraeglichkeiten"],
    [(x) => (x.personen[0].unvertraeglichkeiten = "gluten"), "personen[0].unvertraeglichkeiten"],
    [(x) => (x.nachricht = 42), "nachricht"],
    [(x) => (x.musikwunsch = {}), "musikwunsch"],
  ];
  for (const [setzen, feld] of faelle) {
    const x = gueltig();
    setzen(x);
    const r = pruefe(x);
    assert.equal(r.ok, false, feld);
    assert.equal(r.feld, feld);
    assert.match(r.error, /\S/);
  }
});

test("zu viele Personen", () => {
  const x = gueltig();
  x.personen = Array.from({ length: 13 }, (_, i) => ({ name: `P${i}`, kommt: false }));
  const r = pruefe(x);
  assert.equal(r.ok, false);
  assert.equal(r.feld, "personen");
  assert.match(r.error, /12/);
});

test("Honeypot: Erfolg ohne Daten, auch bei sonst ungültiger Eingabe", () => {
  assert.deepEqual(pruefe({ ...gueltig(), website: "http://spam" }), { ok: true, honeypot: true, rsvp: null });
  assert.equal(pruefe({ website: "x" }).honeypot, true);
  assert.equal(pruefe({ ...gueltig(), website: "   " }).honeypot, false);
});

test("ID: ungültiges Format → 404, gültiges wird übernommen", () => {
  for (const id of ["abc", "A".repeat(32), "g".repeat(32), 123]) {
    const r = pruefe({ ...gueltig(), id });
    assert.equal(r.ok, false);
    assert.equal(r.status, 404);
    assert.equal(r.code, "nicht_gefunden");
  }
  const id = neueId();
  assert.equal(pruefe({ ...gueltig(), id }).rsvp.id, id);
});

test("neueId liefert 32 Hex-Zeichen und ist zufällig", () => {
  const a = neueId();
  assert.equal(idGueltig(a), true);
  assert.notEqual(a, neueId());
});

test("Nicht-Objekt als Eingabe → 400", () => {
  for (const x of [null, [], "text", 5]) assert.equal(pruefe(x).status, 400);
});

test("mitAnzeige: deutsche Labels pro Person", () => {
  const r = mitAnzeige(pruefe(gueltig(), EINSTELLUNGEN).rsvp, EINSTELLUNGEN);
  assert.deepEqual(r.personen.map((p) => p.anzeige), [
    { altersgruppe: "Erwachsen (ab 11 Jahren)", hauptgang: "Fleisch", unvertraeglichkeiten: "Gluten, Ei" },
    { altersgruppe: "Erwachsen (ab 11 Jahren)", hauptgang: "", unvertraeglichkeiten: "" },
    { altersgruppe: "Kleinkind (0–2 Jahre)", hauptgang: "", unvertraeglichkeiten: "" },
  ]);
  // unbekanntes Label → id als Rückfall
  assert.equal(mitAnzeige({ personen: [{ altersgruppe: "x", hauptgang: "y", unvertraeglichkeiten: [] }] }, {}).personen[0].anzeige.hauptgang, "y");
});

test("fuerClient filtert unbekannte Felder", () => {
  const c = fuerClient({
    id: "x", website: "spam", geheim: 1, kontakt: { name: "A" },
    personen: [{ name: "B", kommt: true, hauptgang: "fisch", anzeige: {}, kind: true, unvertraeglichkeiten: ["ei", "bla"] }],
  });
  assert.equal("website" in c, false);
  assert.equal("geheim" in c, false);
  assert.deepEqual(c.personen[0], { name: "B", kommt: true, altersgruppe: "erwachsen", hauptgang: "fisch", unvertraeglichkeiten: ["ei"], hinweise: "" });
  assert.equal(c.musikwunsch, "");
  assert.equal("programmbeitrag" in c, false);
});
