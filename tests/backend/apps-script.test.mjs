// Code.gs mit einer minimalen Nachbildung von SpreadsheetApp & Co. ausführen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const CODE = readFileSync(new URL("../../apps-script/Code.gs", import.meta.url), "utf8");

// Unbekannte Methoden sind verkettbare No-ops; Aufrufe werden protokolliert.
function kette(ziel, protokoll) {
  return new Proxy(ziel, {
    get(t, k) {
      if (k in t) return t[k];
      if (typeof k === "symbol") return undefined;
      return (...args) => (protokoll?.push([k, ...args]), kette(ziel, protokoll));
    },
  });
}

function fakeSheet(start = [], { nurLesen = false } = {}) {
  const zellen = start.map((z) => [...z]);
  const sh = {
    zellen,
    formeln: {},
    aufrufe: [],
    hintergruende: null,
    validierung: null,
    getLastRow: () => zellen.length,
    getLastColumn: () => Math.max(0, ...zellen.map((z) => z?.length ?? 0)),
    getRange(r, c, nr = 1, nc = 1) {
      if (typeof r === "string") {
        return kette({ setFormula: (f) => ((sh.formeln[r] = f), kette({}, sh.aufrufe)) }, sh.aufrufe);
      }
      const schreiben = (fn) => (...a) => {
        if (nurLesen) throw new Error("Gästeliste darf nicht verändert werden");
        return fn(...a);
      };
      const range = kette({
        setValues: schreiben((werte) => {
          werte.forEach((zeile, i) => {
            zellen[r - 1 + i] ??= [];
            // Apostroph-Präfix erzwingt Text und wird wie in Sheets nicht gespeichert
            zeile.forEach((v, j) => (zellen[r - 1 + i][c - 1 + j] = typeof v === "string" && v.startsWith("'") ? v.slice(1) : v));
          });
          for (let i = 0; i < zellen.length; i++) zellen[i] ??= [];
          return range;
        }),
        setValue: schreiben((v) => range.setValues([[v]])),
        clearContent: schreiben(() => {
          for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) if (zellen[r - 1 + i]) zellen[r - 1 + i][c - 1 + j] = "";
          while (zellen.length && zellen.at(-1).every((v) => v === "" || v === undefined)) zellen.pop();
          return range;
        }),
        setBackgrounds: schreiben((f) => ((sh.hintergruende = { r, c, f }), range)),
        setDataValidation: schreiben((v) => ((sh.validierung = { r, c, nr, v }), range)),
        getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => zellen[r - 1 + i]?.[c - 1 + j] ?? "")),
      }, nurLesen ? null : sh.aufrufe);
      if (nurLesen) {
        return new Proxy(range, { get: (t, k) => (k === "getValues" ? t[k] : () => { throw new Error("Gästeliste darf nicht verändert werden: " + String(k)); }) });
      }
      return range;
    },
    deleteRows: (s, n) => zellen.splice(s - 1, n),
    getFilter: () => null,
    clear() { zellen.length = 0; },
    getName: () => sh.name,
  };
  if (nurLesen) {
    return new Proxy(sh, {
      get(t, k) {
        if (["zellen", "getLastRow", "getLastColumn", "getRange", "getName", "name"].includes(k)) return t[k];
        return () => { throw new Error("Gästeliste darf nicht verändert werden: " + String(k)); };
      },
    });
  }
  return kette(sh, sh.aufrufe);
}

function ladeCodeGs({ props = {}, blaetter: start = {} } = {}) {
  const blaetter = { ...start };
  const mails = [];
  const fehler = [];
  const menue = [];
  const ctx = {
    console: { log() {}, error: (m) => fehler.push(m) },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheetByName: (n) => blaetter[n] ?? null,
        insertSheet: (n) => {
          blaetter[n] = fakeSheet();
          blaetter[n].name = n;
          return blaetter[n];
        },
      }),
      flush() {},
      newDataValidation: () => {
        const regel = {};
        const b = { requireValueInList: (l) => ((regel.liste = l), b), setAllowInvalid: () => b, build: () => regel };
        return b;
      },
      getUi: () => {
        const m = { addItem: (t, f) => (menue.push([t, f]), m), addToUi: () => menue.push("ui") };
        return { createMenu: (n) => (menue.push(n), m) };
      },
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (t) => ({ setMimeType: () => JSON.parse(t) }) },
    MailApp: { sendEmail: (an, betreff, text) => mails.push({ an, betreff, text }) },
    Utilities: { formatDate: () => "02.01.2027 11:00" },
    Session: { getScriptTimeZone: () => "Europe/Berlin" },
  };
  vm.createContext(ctx);
  vm.runInContext(CODE, ctx);
  const post = (body) => ctx.doPost({ postData: { contents: JSON.stringify(body) } });
  const upsert = (rsvp) => post({ token: "t", action: "upsert", rsvp });
  return { ctx, blaetter, mails, fehler, menue, post, upsert };
}

/* ---------- Testdaten ---------- */

let zeitZaehler = 0;
const ID = "a".repeat(32);
const person = (name, kommt = true, extra = {}) => ({
  name, kommt, altersgruppe: "erwachsen", hauptgang: kommt ? "fisch" : "", unvertraeglichkeiten: [], hinweise: "",
  anzeige: { altersgruppe: "Erwachsene Person", hauptgang: kommt ? "Fisch" : "", unvertraeglichkeiten: "" }, ...extra,
});
const rsvp = (extra = {}) => ({
  id: ID,
  aktualisiert: new Date(Date.UTC(2027, 0, 2, 10, 0, zeitZaehler++)).toISOString(),
  kontakt: { name: "=HYPERLINK(\"x\")", email: "e@x.de", telefon: "+49 170 1" },
  personen: [
    person("Erika", true, { unvertraeglichkeiten: ["gluten"], anzeige: { altersgruppe: "Erwachsene Person", hauptgang: "Fisch", unvertraeglichkeiten: "Gluten" } }),
    { name: "Ida", kommt: true, altersgruppe: "0-2", hauptgang: "", unvertraeglichkeiten: [], hinweise: "",
      anzeige: { altersgruppe: "Kleinkind (0–2 Jahre)", hauptgang: "", unvertraeglichkeiten: "" } },
  ],
  musikwunsch: "Abba", nachricht: "Hallo",
  ...extra,
});

// Nachbau der echten Gästeliste: Gruppenzeile 4, Kopfzeile 5, Tabelle ab Spalte B, Summenzeile am Ende.
const KOPF5 = ["", "Vorname", "Nachname", "Adresse", "E-Mail", "Telefonnummer", "Save the Date", "Einladung", "", "Antwort",
  "Gäste", "Kinder", "Ernährungswünsche", "Tischnummer", "Beschreibung des Geschenks", "Dankschreiben gesendet?", " Anmerkungen"];
const GRUPPE4 = ["", "KONTAKTDATEN", "", "", "", "", "EINLADUNGEN", "", "HOTEL", "HOCHZEIT", "", "", "DETAILS"];
const gast = (vor, nach, { gaeste = "", kinder = "", hotel = "", antwort = "" } = {}) =>
  ["", vor, nach, "Weg 1", "", "", "ja", "ja", hotel, antwort, gaeste, kinder, "", "", "", "", ""];
function gaesteliste(zeilen) {
  return fakeSheet([["Hochzeitsplanung"], [], [], GRUPPE4, KOPF5, ...zeilen, ["", "", "", "", "", "", "", "", "", "", 99, 3]], { nurLesen: true });
}
const standard = () => gaesteliste([
  gast("Erika ", "Muster", { gaeste: 3, kinder: 1, hotel: "Moarhof" }), // Zeile 6, Leerzeichen am Ende
  gast("Max", "Muster", { hotel: "Moarhof" }),                         // Zeile 7
  gast("Ștefan", "Ionescu", { gaeste: 2 }),                             // Zeile 8
  gast("Ana", "", {}),                                                  // Zeile 9, ohne Nachname
  gast("Paul", "Berger", { gaeste: 1 }),                                // Zeile 10
]);

const P = "Gästeliste (Rückmeldungen)";
const zuordnen = (b) => (b["Bitte zuordnen"]?.zellen ?? []).slice(1);
const parallel = (b) => b[P].zellen;
const gastZeilen = (b) => parallel(b).slice(4).filter((z) => typeof z[13] === "number");
const abschnitt = (b) => {
  const z = parallel(b);
  const i = z.findIndex((x) => x[0] === "Aus Rückmeldungen, nicht in der Gästeliste gefunden");
  return z.slice(i + 1);
};

/* ---------- Grundfunktionen ---------- */

test("Code.gs: Token, upsert, get (ohne Anzeige-Labels), Antworten-Zeilen", () => {
  const { blaetter, mails, post, upsert } = ladeCodeGs({ props: { TOKEN: "t", NOTIFY_EMAIL: "paar@x.de" } });
  assert.deepEqual(post({ token: "falsch", action: "get", id: ID }), { ok: false, error: "unauthorized" });
  assert.deepEqual(post({ token: "t", action: "get", id: ID }), { ok: false, error: "not_found" });
  const r = rsvp();
  assert.deepEqual(upsert(r), { ok: true });

  const erwartet = structuredClone(r);
  erwartet.personen.forEach((p) => delete p.anzeige);
  assert.deepEqual(post({ token: "t", action: "get", id: ID }), { ok: true, rsvp: erwartet });

  const a = blaetter.Antworten.zellen;
  assert.equal(a[0][13], "Zuordnung");
  assert.deepEqual(a[1].slice(5, 14), ["Erika", "ja", "Erwachsene Person", "Fisch", "Gluten", "", "Abba", "Hallo", "kein Abgleich"]);
  assert.deepEqual(a[2].slice(5, 14), ["Ida", "ja", "Kleinkind (0–2 Jahre)", "", "", "", "", "", "kein Abgleich"]);
  assert.equal(a[0].includes("Programmbeitrag"), false);
  assert.match(mails[0].betreff, /^Neue Rückmeldung/);
  assert.match(mails[0].text, /Erika: kommt \(Erwachsene Person; Fisch; Gluten\) – Gästeliste: kein Abgleich/);
});

test("Code.gs: Formel-Injection-Schutz", () => {
  const { ctx } = ladeCodeGs();
  assert.equal(ctx.alsText("=1+1"), "'=1+1");
  assert.equal(ctx.wert(3), 3);
  assert.equal(ctx.wert("+49"), "'+49");
});

test("Code.gs: erneuter upsert ersetzt Zeilen, andere IDs bleiben", () => {
  const { blaetter, mails, post, upsert } = ladeCodeGs({ props: { TOKEN: "t", NOTIFY_EMAIL: "paar@x.de" } });
  const ID2 = "b".repeat(32);
  upsert(rsvp());
  upsert(rsvp({ id: ID2 }));
  upsert(rsvp({ personen: [rsvp().personen[0]] }));
  assert.equal(blaetter.Rohdaten.zellen.length, 3);
  const a = blaetter.Antworten.zellen;
  assert.equal(a.filter((z) => z[0] === ID).length, 1);
  assert.equal(a.filter((z) => z[0] === ID2).length, 2);
  assert.equal(post({ token: "t", action: "get", id: ID }).rsvp.personen.length, 1);
  assert.match(mails[2].betreff, /^Geänderte Rückmeldung/);
});

test("Namensschlüssel: Reihenfolge, Diakritika, Leerzeichen", () => {
  const { ctx } = ladeCodeGs();
  const k = ctx.namensSchluessel;
  assert.equal(k("Erika Muster"), k("  muster   ERIKA "));
  assert.equal(k("Ștefan Ionescu"), k("Stefan Ionescu"));
  assert.equal(k("Ştefan Ionescu"), k("Stefan Ionescu"));
  assert.equal(k("Ţuţu Brătianu-Mîndru"), k("Tutu Bratianu Mindru"));
  assert.equal(k("Jürgen Groß"), k("Jurgen Gross"));
  assert.notEqual(k("Erika Muster"), k("Erik Muster"));
});

/* ---------- Gästeliste & parallele Liste ---------- */

test("Gästeliste bleibt unverändert (vorher/nachher identisch, Schreibzugriffe würden werfen)", () => {
  const h = standard();
  const vorher = JSON.stringify(h.zellen);
  const { upsert, ctx, fehler } = ladeCodeGs({ props: { TOKEN: "t", NOTIFY_EMAIL: "x@y" }, blaetter: { "Gästeliste": h } });
  upsert(rsvp({ personen: [person("Erika Muster"), person("Unbekannt", false)] }));
  upsert(rsvp({ id: "c".repeat(32), personen: [person("Paul Berger", false)] }));
  ctx.paralleleListeAktualisieren();
  ctx.einrichten();
  assert.equal(JSON.stringify(h.zellen), vorher);
  assert.deepEqual(fehler, []);
});

test("Gästeliste lesen: Kopfzeile 5 mit Gruppenzeile 4, Haushalte, Summenzeile ignoriert", () => {
  const { ctx } = ladeCodeGs({ blaetter: { "Gästeliste": standard() } });
  const { gaeste, fehler } = ctx.gaesteLesen(ctx.konfig());
  assert.equal(fehler, undefined);
  assert.deepEqual(JSON.parse(JSON.stringify(gaeste.map((g) => [g.zeile, g.vorname, g.nachname, g.haushalt, g.kinder, g.hotel, g.haushaltNr]))), [
    [6, "Erika", "Muster", 3, 1, "Moarhof", 1],
    [7, "Max", "Muster", "", "", "Moarhof", 1],
    [8, "Ștefan", "Ionescu", 2, "", "", 2],
    [9, "Ana", "", "", "", "", 2],
    [10, "Paul", "Berger", 1, "", "", 3],
  ]);
});

test("Parallele Liste: Aufbau, Reihenfolge, Haushalt nur in erster Zeile, Antworten, Ernährungswünsche", () => {
  const { blaetter, upsert } = ladeCodeGs({ props: { TOKEN: "t" }, blaetter: { "Gästeliste": standard() } });
  upsert(rsvp({
    kontakt: { name: "Familie Muster" },
    personen: [
      person("Muster Erika", true, { hauptgang: "vegetarisch", anzeige: { altersgruppe: "Erwachsene Person", hauptgang: "Vegetarisch", unvertraeglichkeiten: "" } }),
      person("Max Muster", true, { hauptgang: "vegan", hinweise: "Sellerie" }),
      person("Stefan Ionescu", false),
      person("Ana", true, { hauptgang: "vegan" }),
    ],
  }));
  const z = parallel(blaetter);
  assert.equal(z[0][0], "Gästeliste mit Rückmeldungen (automatisch – bitte nicht von Hand bearbeiten)");
  assert.equal(z[1][0], "Stand: 02.01.2027 11:00  ·  Zusagen: 3  ·  Absagen: 1  ·  ausstehend: 1");
  assert.deepEqual(z[3], ["Vorname", "Nachname", "Haushalt (Gäste)", "Kinder", "Hotel", "Antwort", "Altersgruppe", "Hauptgang",
    "Ernährungswünsche", "Unverträglichkeiten", "Hinweise", "Rückmeldung von", "Aktualisiert", "Zeile in Gästeliste"]);
  const g = gastZeilen(blaetter);
  assert.deepEqual(g.map((x) => [x[0], x[1], x[2], x[4], x[5], x[7], x[8], x[13]]), [
    ["Erika", "Muster", 3, "Moarhof", "Zusage", "Vegetarisch", "Vegetarisch", 6],
    ["Max", "Muster", "", "Moarhof", "Zusage", "Fisch", "Allergie", 7],
    ["Ștefan", "Ionescu", 2, "", "Absage", "", "", 8],
    ["Ana", "", "", "", "Zusage", "Fisch", "Vegan", 9],
    ["Paul", "Berger", 1, "", "ausstehend", "", "", 10],
  ]);
  assert.equal(g[0][11], "Familie Muster");
  assert.equal(Object.prototype.toString.call(g[0][12]), "[object Date]"); // Date aus dem vm-Kontext
  assert.equal(g[1][10], "Sellerie");
  assert.deepEqual(abschnitt(blaetter)[0][0], "– keine –");
  // Zuordnung in Antworten
  assert.deepEqual(blaetter.Antworten.zellen.slice(1).map((x) => x[13]), ["Zeile 6", "Zeile 7", "Zeile 8", "Zeile 9"]);

  // Farben: Antwort-Spalte, Haushalte abwechselnd
  const f = blaetter[P].hintergruende;
  assert.equal(f.r, 5);
  assert.equal(f.f[0][5], "#e7ede8");
  assert.equal(f.f[2][5], "#f6e3e0");
  assert.equal(f.f[4][5], "#eeeeee");
  assert.equal(f.f[0][0], f.f[1][0]);    // gleicher Haushalt
  assert.notEqual(f.f[1][0], f.f[2][0]); // nächster Haushalt
});

test("Ernährungswünsche-Mapping", () => {
  const { ctx } = ladeCodeGs();
  const e = ctx.ernaehrungswunsch;
  assert.equal(e({ kommt: true, hauptgang: "vegetarisch", unvertraeglichkeiten: [] }), "Vegetarisch");
  assert.equal(e({ kommt: true, hauptgang: "vegan", unvertraeglichkeiten: [] }), "Vegan");
  assert.equal(e({ kommt: true, hauptgang: "vegan", unvertraeglichkeiten: ["ei"] }), "Allergie");
  assert.equal(e({ kommt: true, hauptgang: "fisch", unvertraeglichkeiten: [], hinweise: "Kiwi" }), "Allergie");
  assert.equal(e({ kommt: true, hauptgang: "fleisch", unvertraeglichkeiten: [] }), "Keine Wünsche");
  assert.equal(e({ kommt: false, hauptgang: "", unvertraeglichkeiten: ["ei"] }), "");
  assert.equal(e(null), "");
});

test("Nicht gefundene und mehrdeutige Personen: unterer Abschnitt + Bitte zuordnen", () => {
  const h = gaesteliste([gast("Erika", "Muster", { gaeste: 2 }), gast("Erika", "Muster")]);
  const { blaetter, upsert } = ladeCodeGs({ props: { TOKEN: "t" }, blaetter: { "Gästeliste": h } });
  upsert(rsvp({ kontakt: { name: "Fam. M" }, personen: [person("Erika Muster"), person("Lena Maria Neu", false)] }));
  const u = abschnitt(blaetter);
  assert.deepEqual(u.map((x) => [x[0], x[1], x[5], x[11]]), [["Erika", "Muster", "Zusage", "Fam. M"], ["Lena Maria", "Neu", "Absage", "Fam. M"]]);
  assert.deepEqual(zuordnen(blaetter).map((x) => [x[1], x[3], x[4], x[5], x[6]]), [
    [ID, "Erika Muster", "ja", "mehrdeutig (2 Treffer)", ""],
    [ID, "Lena Maria Neu", "nein", "nicht gefunden", ""],
  ]);
  // Dropdown mit allen Gästen + „nicht in der Gästeliste“
  const v = blaetter["Bitte zuordnen"].validierung;
  assert.equal(v.c, 7);
  assert.deepEqual([...v.v.liste], ["Erika Muster (Zeile 6)", "Erika Muster (Zeile 7)", "– nicht in der Gästeliste –"]);
  assert.deepEqual(gastZeilen(blaetter).map((x) => x[5]), ["ausstehend", "ausstehend"]);
  assert.deepEqual(blaetter.Antworten.zellen.slice(1).map((x) => x[13]), ["bitte zuordnen", "bitte zuordnen"]);
});

test("Manuelle Zuordnung per Dropdown hat Vorrang und überlebt erneuten upsert", () => {
  const { blaetter, upsert, ctx } = ladeCodeGs({ props: { TOKEN: "t" }, blaetter: { "Gästeliste": standard() } });
  upsert(rsvp({ personen: [person("Pauli"), person("Erika Muster"), person("Gast von Paul", false)] }));
  const zu = blaetter["Bitte zuordnen"];
  const zeile = (name) => zu.zellen.findIndex((z) => z[3] === name);
  // Brautpaar wählt im Dropdown
  zu.zellen[zeile("Pauli")][6] = "Paul Berger (Zeile 10)";
  zu.zellen[zeile("Gast von Paul")][6] = "– nicht in der Gästeliste –";
  ctx.onEdit({ range: { getSheet: () => ({ getName: () => "Bitte zuordnen" }), getColumn: () => 7, getLastColumn: () => 7 } });

  let g = gastZeilen(blaetter);
  assert.equal(g.find((x) => x[13] === 10)[5], "Zusage");
  assert.equal(g.find((x) => x[13] === 6)[5], "Zusage");
  assert.deepEqual(abschnitt(blaetter).map((x) => [x[0], x[1]]), [["Gast von", "Paul"]]);
  assert.deepEqual(blaetter.Antworten.zellen.slice(1).map((x) => x[13]), ["Zeile 10", "Zeile 6", "nicht in der Gästeliste"]);

  // erneuter upsert (Reihenfolge geändert, Erika entfernt): Auswahl bleibt erhalten
  upsert(rsvp({ personen: [person("Gast von Paul", false), person("Pauli", false)] }));
  g = gastZeilen(blaetter);
  assert.equal(g.find((x) => x[13] === 10)[5], "Absage");
  assert.equal(g.find((x) => x[13] === 6)[5], "ausstehend");
  assert.deepEqual(zuordnen(blaetter).map((x) => [x[3], x[5], x[6]]), [
    ["Gast von Paul", "manuell: nicht in der Gästeliste", "– nicht in der Gästeliste –"],
    ["Pauli", "manuell zugeordnet", "Paul Berger (Zeile 10)"],
  ]);

  // manuelle Auswahl schlägt auch einen automatischen Treffer
  zu.zellen.push([new Date(), ID, "", "Gast von Paul", "nein", "", "Erika Muster (Zeile 6)"]);
  zu.zellen.splice(zeile("Gast von Paul"), 1);
  ctx.paralleleListeAktualisieren();
  assert.equal(gastZeilen(blaetter).find((x) => x[13] === 6)[5], "Absage");
});

test("Mehrere Rückmeldungen für denselben Gast: neueste gewinnt, Konflikt vermerkt", () => {
  const { blaetter, upsert } = ladeCodeGs({ props: { TOKEN: "t" }, blaetter: { "Gästeliste": standard() } });
  upsert(rsvp({ kontakt: { name: "Erste" }, personen: [person("Paul Berger", false)] }));
  upsert(rsvp({ id: "d".repeat(32), kontakt: { name: "Zweite" }, personen: [person("Berger Paul", true)] }));
  const g = gastZeilen(blaetter).find((x) => x[13] === 10);
  assert.equal(g[5], "Zusage");
  assert.equal(g[11], "Zweite");
  const z = zuordnen(blaetter);
  assert.equal(z.length, 1);
  assert.equal(z[0][1], ID);
  assert.match(z[0][5], /^Konflikt: Paul Berger \(Zeile 10\) steht auch in der neueren Rückmeldung von „Zweite“/);
  assert.deepEqual(blaetter.Antworten.zellen.slice(1).map((x) => x[13]), ["bitte zuordnen", "Zeile 10"]);
});

test("Fehlendes Gäste-Blatt: übersprungen, einmal vermerkt; manuelle Auswahl bleibt", () => {
  const { blaetter, upsert } = ladeCodeGs({ props: { TOKEN: "t" } });
  upsert(rsvp());
  upsert(rsvp({ id: "b".repeat(32) }));
  const z = zuordnen(blaetter);
  assert.equal(z.length, 1);
  assert.deepEqual([z[0][1], z[0][5]], ["(alle)", "Abgleich übersprungen: Gäste-Blatt „Gästeliste“ nicht gefunden"]);
  assert.equal(blaetter[P], undefined);

  blaetter["Gästeliste"] = standard();
  upsert(rsvp({ personen: [person("Paul Berger")] }));
  assert.deepEqual(zuordnen(blaetter).filter((x) => x[1] === "(alle)"), []);
  assert.equal(gastZeilen(blaetter).find((x) => x[13] === 10)[5], "Zusage");
});

test("Eigene Konfiguration: Blattname, Kopfzeile, einzelne Namensspalte", () => {
  const h = fakeSheet([["Name", "Personen"], ["Ion Pop", 2], ["Maria Pop", ""]], { nurLesen: true });
  const { blaetter, upsert } = ladeCodeGs({
    props: { TOKEN: "t", GAESTE_BLATT: "Gäste", GAESTE_KOPFZEILE: "1", GAESTE_NAME_SPALTEN: "Name", GAESTE_SPALTE_HAUSHALT: "Personen" },
    blaetter: { "Gäste": h },
  });
  upsert(rsvp({ personen: [person("Pop Ion")] }));
  assert.deepEqual(gastZeilen(blaetter).map((x) => [x[0], x[2], x[5], x[13]]), [["Ion Pop", 2, "Zusage", 2], ["Maria Pop", "", "ausstehend", 3]]);
});

test("Fehler im Neuaufbau blockiert das Speichern nicht", () => {
  const h = standard();
  const kaputt = new Proxy(h, { get: (t, k) => (k === "getRange" ? () => { throw new Error("kaputt"); } : t[k]) });
  const { blaetter, upsert, post, fehler } = ladeCodeGs({ props: { TOKEN: "t", NOTIFY_EMAIL: "p@x.de" }, blaetter: { "Gästeliste": kaputt } });
  assert.deepEqual(upsert(rsvp()), { ok: true });
  assert.equal(post({ token: "t", action: "get", id: ID }).ok, true);
  assert.match(zuordnen(blaetter).at(-1)[5], /Fehler beim Abgleich: kaputt/);
  assert.match(fehler[0], /Neuaufbau fehlgeschlagen/);
});

test("Fremde Blätter mit gleichem Namen werden nicht überschrieben", () => {
  const fremd = fakeSheet([["Datum", "Betrag"], ["1.1.", 5]]);
  const { upsert, blaetter } = ladeCodeGs({ props: { TOKEN: "t" }, blaetter: { Antworten: fremd } });
  assert.throws(() => upsert(rsvp()), /gehört nicht zu diesem Script/);
  assert.deepEqual(blaetter.Antworten.zellen, [["Datum", "Betrag"], ["1.1.", 5]]);

  const fremdP = fakeSheet([["Meine Liste"]]);
  const zwei = ladeCodeGs({ props: { TOKEN: "t" }, blaetter: { [P]: fremdP, "Gästeliste": standard() } });
  assert.deepEqual(zwei.upsert(rsvp()), { ok: true }); // Speichern klappt trotzdem
  assert.deepEqual(fremdP.zellen, [["Meine Liste"]]);
});

test("einrichten(), onOpen-Menü und Übersicht", () => {
  const { ctx, blaetter, menue } = ladeCodeGs({ blaetter: { "Gästeliste": standard() } });
  assert.deepEqual([...ctx.einrichten()], []);
  assert.ok(blaetter.Rohdaten && blaetter.Antworten && blaetter["Bitte zuordnen"] && blaetter[P] && blaetter["Übersicht"]);
  assert.equal(gastZeilen(blaetter).length, 5);
  const ue = blaetter["Übersicht"].zellen;
  const formel = (t) => ue.find((z) => z[0] === t)?.[1];
  assert.equal(formel("Noch keine Antwort (Gästeliste)"), "=COUNTIF('Gästeliste (Rückmeldungen)'!F5:F,\"ausstehend\")");
  assert.equal(formel("Personen laut Gästeliste (Spalte Gäste)"), "=SUM('Gästeliste (Rückmeldungen)'!C5:C)");
  assert.equal(formel("Personen mit Rückmeldung"), "=COUNTA('Antworten'!A2:A)");
  assert.match(blaetter["Übersicht"].formeln.G2, /group by I/);

  ctx.onOpen();
  assert.deepEqual(menue, ["Hochzeit", ["Parallele Liste aktualisieren", "paralleleListeAktualisieren"], ["Einrichten", "einrichten"], "ui"]);

  const fremd = fakeSheet([["Meine Notizen"]]);
  const zwei = ladeCodeGs({ blaetter: { "Übersicht": fremd } });
  assert.ok([...zwei.ctx.einrichten()].some((m) => /existiert bereits/.test(m)));
  assert.deepEqual(fremd.zellen, [["Meine Notizen"]]);
});
