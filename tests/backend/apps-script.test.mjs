// Code.gs mit einer minimalen Nachbildung von SpreadsheetApp & Co. ausführen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const CODE = readFileSync(new URL("../../apps-script/Code.gs", import.meta.url), "utf8");

function fakeSheet(start = []) {
  const zellen = start.map((z) => [...z]);
  const breite = () => Math.max(0, ...zellen.map((z) => z?.length ?? 0));
  const sh = {
    zellen,
    formeln: {},
    getLastRow: () => zellen.length,
    getLastColumn: breite,
    getRange(r, c, nr = 1, nc = 1) {
      if (typeof r === "string") {
        const self = { setValue: () => self, setFontWeight: () => self, setFontSize: () => self, setFormula: (f) => ((sh.formeln[r] = f), self) };
        return self;
      }
      const range = {
        setValues(werte) {
          werte.forEach((zeile, i) => {
            zellen[r - 1 + i] ??= [];
            // Apostroph-Präfix erzwingt Text und wird wie in Sheets nicht gespeichert
            zeile.forEach((v, j) => (zellen[r - 1 + i][c - 1 + j] = typeof v === "string" && v.startsWith("'") ? v.slice(1) : v));
          });
          for (let i = 0; i < zellen.length; i++) zellen[i] ??= [];
          return range;
        },
        setValue: (v) => range.setValues([[v]]),
        getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => zellen[r - 1 + i]?.[c - 1 + j] ?? "")),
        setNumberFormat: () => range, setFontWeight: () => range, setBackground: () => range,
      };
      return range;
    },
    deleteRows: (s, n) => zellen.splice(s - 1, n),
    setFrozenRows() {}, setColumnWidth() {}, setColumnWidths() {},
    clear() { zellen.length = 0; },
  };
  return sh;
}

function ladeCodeGs({ props = {}, blaetter: start = {} } = {}) {
  const blaetter = { ...start };
  const mails = [];
  const fehler = [];
  const ctx = {
    console: { log() {}, error: (m) => fehler.push(m) },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({ getSheetByName: (n) => blaetter[n] ?? null, insertSheet: (n) => (blaetter[n] = fakeSheet()) }),
      flush() {},
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (t) => ({ setMimeType: () => JSON.parse(t) }) },
    MailApp: { sendEmail: (an, betreff, text) => mails.push({ an, betreff, text }) },
  };
  vm.createContext(ctx);
  vm.runInContext(CODE, ctx);
  const post = (body) => ctx.doPost({ postData: { contents: JSON.stringify(body) } });
  const upsert = (rsvp) => post({ token: "t", action: "upsert", rsvp });
  return { ctx, blaetter, mails, fehler, post, upsert };
}

const ID = "a".repeat(32);
const person = (name, kommt = true, extra = {}) => ({
  name, kommt, altersgruppe: "erwachsen", hauptgang: kommt ? "fisch" : "", unvertraeglichkeiten: [], hinweise: "",
  anzeige: { altersgruppe: "Erwachsene Person", hauptgang: kommt ? "Fisch" : "", unvertraeglichkeiten: "" }, ...extra,
});
const rsvp = (extra = {}) => ({
  id: ID,
  aktualisiert: "2027-01-02T10:00:00.000Z",
  kontakt: { name: "=HYPERLINK(\"x\")", email: "e@x.de", telefon: "+49 170 1" },
  personen: [
    person("Erika", true, { unvertraeglichkeiten: ["gluten"], anzeige: { altersgruppe: "Erwachsene Person", hauptgang: "Fisch", unvertraeglichkeiten: "Gluten" } }),
    { name: "Ida", kommt: true, altersgruppe: "0-2", hauptgang: "", unvertraeglichkeiten: [], hinweise: "",
      anzeige: { altersgruppe: "Kleinkind (0–2 Jahre)", hauptgang: "", unvertraeglichkeiten: "" } },
  ],
  musikwunsch: "Abba", programmbeitrag: "Rede", nachricht: "Hallo",
  ...extra,
});

// Gästeliste „Hochzeit“: Name | Tisch | Antwort
const gaeste = (zeilen) => fakeSheet([["Name", "Tisch", "Antwort"], ...zeilen]);
const zuordnen = (blaetter) => (blaetter["Bitte zuordnen"]?.zellen ?? []).slice(1);

test("Code.gs: Token, upsert, get (exakt aus Rohdaten), Antworten-Zeilen", () => {
  const { blaetter, mails, post, upsert } = ladeCodeGs({ props: { TOKEN: "t", NOTIFY_EMAIL: "paar@x.de" } });
  assert.deepEqual(post({ token: "falsch", action: "get", id: ID }), { ok: false, error: "unauthorized" });
  assert.deepEqual(post({ token: "t", action: "get", id: ID }), { ok: false, error: "not_found" });
  assert.deepEqual(upsert(rsvp()), { ok: true });

  const erwartet = structuredClone(rsvp());
  erwartet.personen.forEach((p) => delete p.anzeige);
  assert.deepEqual(post({ token: "t", action: "get", id: ID }), { ok: true, rsvp: erwartet });

  const a = blaetter.Antworten.zellen;
  assert.equal(a[0].length, 15);
  assert.equal(a[0][14], "Zuordnung");
  assert.equal(a.length, 3);
  assert.deepEqual(a[1].slice(5, 15), ["Erika", "ja", "Erwachsene Person", "Fisch", "Gluten", "", "Abba", "Rede", "Hallo", "kein Abgleich"]);
  assert.deepEqual(a[2].slice(5, 15), ["Ida", "ja", "Kleinkind (0–2 Jahre)", "", "", "", "", "", "", "kein Abgleich"]);

  assert.equal(mails.length, 1);
  assert.match(mails[0].betreff, /^Neue Rückmeldung/);
  assert.match(mails[0].text, /Erika: kommt \(Erwachsene Person; Fisch; Gluten\) – Gästeliste: kein Abgleich/);
  assert.match(mails[0].text, /Programmbeitrag:\nRede/);
});

test("Code.gs: Formel-Injection-Schutz – Texte werden mit Apostroph geschrieben", () => {
  const { ctx } = ladeCodeGs();
  assert.equal(ctx.alsText("=1+1"), "'=1+1");
  assert.equal(ctx.alsText("+49"), "'+49");
  assert.equal(ctx.alsText(""), "");
});

test("Code.gs: erneuter upsert ersetzt Zeilen, andere IDs bleiben", () => {
  const { blaetter, mails, post, upsert } = ladeCodeGs({ props: { TOKEN: "t", NOTIFY_EMAIL: "paar@x.de" } });
  const ID2 = "b".repeat(32);
  upsert(rsvp());
  upsert(rsvp({ id: ID2 }));
  upsert(rsvp({ personen: [rsvp().personen[0]], programmbeitrag: "" }));

  assert.equal(blaetter.Rohdaten.zellen.length, 3);
  const a = blaetter.Antworten.zellen;
  assert.equal(a.filter((z) => z[0] === ID).length, 1);
  assert.equal(a.filter((z) => z[0] === ID2).length, 2);
  assert.equal(post({ token: "t", action: "get", id: ID }).rsvp.personen.length, 1);
  assert.match(mails[2].betreff, /^Geänderte Rückmeldung/);
});

test("Namensschlüssel: Reihenfolge, Diakritika, Bindestriche", () => {
  const { ctx } = ladeCodeGs();
  const k = ctx.namensSchluessel;
  assert.equal(k("Erika Muster"), k("  muster   ERIKA "));
  assert.equal(k("Ștefan Ionescu"), k("Stefan Ionescu"));
  assert.equal(k("Ştefan Ionescu"), k("Stefan Ionescu")); // Cedille-Variante
  assert.equal(k("Ţuţu Brătianu-Mîndru"), k("Tutu Bratianu Mindru"));
  assert.equal(k("Jürgen Groß"), k("Jurgen Gross"));
  assert.equal(k("Anne-Marie Müller"), k("Anne Marie Muller"));
  assert.notEqual(k("Erika Muster"), k("Erik Muster"));
  assert.equal(k(""), "");
});

test("Abgleich: eindeutiger Treffer, Reihenfolge vertauscht, Diakritika, Absage", () => {
  const h = gaeste([["Erika Muster", 1, ""], ["Stefan Ionescu", 2, "offen"], ["Max Mustermann", 3, ""]]);
  const { blaetter, upsert } = ladeCodeGs({ props: { TOKEN: "t" }, blaetter: { Hochzeit: h } });
  upsert(rsvp({ personen: [person("Muster Erika"), person("Ștefan Ionescu"), person("Max Mustermann", false)] }));
  assert.deepEqual(h.zellen.map((z) => z[2]), ["Antwort", "Zusage", "Zusage", "Absage"]);
  assert.deepEqual(blaetter.Antworten.zellen.slice(1).map((z) => z[14]), ["Zeile 2", "Zeile 3", "Zeile 4"]);
  assert.deepEqual(zuordnen(blaetter), []);
});

test("Abgleich: mehrdeutig und nicht gefunden → Bitte zuordnen", () => {
  const h = gaeste([["Erika Muster", 1, ""], ["Muster Erika", 4, ""]]);
  const { blaetter, upsert } = ladeCodeGs({ props: { TOKEN: "t" }, blaetter: { Hochzeit: h } });
  upsert(rsvp({ personen: [person("Erika Muster"), person("Unbekannt Person", false)] }));
  assert.deepEqual(h.zellen.map((z) => z[2]), ["Antwort", "", ""]);
  const z = zuordnen(blaetter);
  assert.deepEqual(z.map((x) => [x[1], x[3], x[4], x[5]]), [
    [ID, "Erika Muster", "ja", "mehrdeutig (2 Treffer)"],
    [ID, "Unbekannt Person", "nein", "nicht gefunden"],
  ]);
  assert.deepEqual(blaetter.Antworten.zellen.slice(1).map((x) => x[14]), ["bitte zuordnen", "bitte zuordnen"]);

  // erneuter upsert: alte Einträge dieser ID werden ersetzt
  h.zellen[2][0] = "Erika Anders";
  upsert(rsvp({ personen: [person("Erika Muster")] }));
  assert.deepEqual(zuordnen(blaetter), []);
  assert.equal(h.zellen[1][2], "Zusage");
});

test("Abgleich: manuell belegte Zelle wird nicht überschrieben", () => {
  const h = gaeste([["Erika Muster", 1, "kommt nur zur Kirche"], ["Paul Muster", 1, "Zusage"]]);
  const { blaetter, upsert } = ladeCodeGs({ props: { TOKEN: "t" }, blaetter: { Hochzeit: h } });
  upsert(rsvp({ personen: [person("Erika Muster"), person("Paul Muster", false)] }));
  assert.equal(h.zellen[1][2], "kommt nur zur Kirche");
  assert.equal(h.zellen[2][2], "Absage"); // „Zusage“ ist überschreibbar
  const z = zuordnen(blaetter);
  assert.equal(z.length, 1);
  assert.equal(z[0][5], "Antwort-Zelle manuell belegt: „kommt nur zur Kirche“ (Zeile 2)");
});

test("Abgleich: UEBERSCHREIBBAR konfigurierbar, gleicher Wert ist kein Konflikt", () => {
  const h = gaeste([["Erika Muster", 1, "Zusage"], ["Paul Muster", 1, "Zusage"]]);
  const { blaetter, upsert } = ladeCodeGs({ props: { TOKEN: "t", UEBERSCHREIBBAR: ",offen" }, blaetter: { Hochzeit: h } });
  upsert(rsvp({ personen: [person("Erika Muster"), person("Paul Muster", false)] }));
  assert.equal(h.zellen[1][2], "Zusage");
  assert.equal(h.zellen[2][2], "Zusage");
  assert.deepEqual(zuordnen(blaetter).map((x) => x[3]), ["Paul Muster"]);
});

test("Abgleich: entfernte/umbenannte Person wird vermerkt, Zelle bleibt", () => {
  const h = gaeste([["Erika Muster", 1, ""], ["Paul Muster", 1, ""]]);
  const { blaetter, upsert, mails } = ladeCodeGs({ props: { TOKEN: "t", NOTIFY_EMAIL: "p@x.de" }, blaetter: { Hochzeit: h } });
  upsert(rsvp({ personen: [person("Erika Muster"), person("Paul Muster")] }));
  upsert(rsvp({ personen: [person("Erika Muster"), person("Pauli Muster")] }));
  assert.equal(h.zellen[2][2], "Zusage");
  assert.deepEqual(zuordnen(blaetter).map((x) => [x[3], x[5]]), [
    ["Pauli Muster", "nicht gefunden"],
    ["Paul Muster", "aus Rückmeldung entfernt – bitte prüfen (Zeile 3)"],
  ]);
  assert.match(mails[1].text, /Pauli Muster: kommt .* – Gästeliste: bitte zuordnen/);
  assert.match(mails[1].text, /Bitte das Blatt „Bitte zuordnen“ prüfen/);
});

test("Abgleich: Vorname/Nachname-Spalten und eigene Kopfzeile/Spaltennamen", () => {
  const h = fakeSheet([["Gästeliste 2027"], ["Vorname", "Nachname", "Antwort"], ["Ana", "Popescu", ""]]);
  const { upsert } = ladeCodeGs({ props: { TOKEN: "t", GAESTE_KOPFZEILE: "2" }, blaetter: { Hochzeit: h } });
  upsert(rsvp({ personen: [person("Popescu Ana")] }));
  assert.equal(h.zellen[2][2], "Zusage");

  const h2 = fakeSheet([["Gast", "Familie", "RSVP"], ["Ion", "Pop", ""]]);
  const { upsert: u2 } = ladeCodeGs({
    props: { TOKEN: "t", GAESTE_BLATT: "Gäste", GAESTE_NAME_SPALTEN: "Gast, Familie", GAESTE_ANTWORT_SPALTE: "RSVP", ANTWORT_ZUSAGE: "ja" },
    blaetter: { "Gäste": h2 },
  });
  u2(rsvp({ personen: [person("Ion Pop")] }));
  assert.equal(h2.zellen[1][2], "ja");
});

test("Abgleich: fehlendes Blatt/Spalte → übersprungen, nur einmal vermerkt", () => {
  const { blaetter, upsert } = ladeCodeGs({ props: { TOKEN: "t" } });
  upsert(rsvp());
  upsert(rsvp({ id: "b".repeat(32) }));
  const z = zuordnen(blaetter);
  assert.equal(z.length, 1);
  assert.equal(z[0][1], "(alle)");
  assert.equal(z[0][5], "Abgleich übersprungen: Gäste-Blatt „Hochzeit“ nicht gefunden");

  // Blatt taucht auf → allgemeiner Hinweis verschwindet
  blaetter.Hochzeit = gaeste([["Erika", 1, ""]]);
  upsert(rsvp({ personen: [person("Erika")] }));
  assert.deepEqual(zuordnen(blaetter), []);

  const ohneSpalte = ladeCodeGs({ props: { TOKEN: "t" }, blaetter: { Hochzeit: fakeSheet([["Name"], ["Erika"]]) } });
  ohneSpalte.upsert(rsvp());
  assert.equal(zuordnen(ohneSpalte.blaetter)[0][5], "Abgleich übersprungen: Spalte „Antwort“ im Gäste-Blatt nicht gefunden");
});

test("Abgleich: Fehler blockiert das Speichern nicht", () => {
  const h = gaeste([["Erika", 1, ""]]);
  h.getRange = () => { throw new Error("kaputt"); };
  const { blaetter, upsert, post, fehler } = ladeCodeGs({ props: { TOKEN: "t", NOTIFY_EMAIL: "p@x.de" }, blaetter: { Hochzeit: h } });
  assert.deepEqual(upsert(rsvp()), { ok: true });
  assert.equal(post({ token: "t", action: "get", id: ID }).ok, true);
  assert.equal(blaetter.Antworten.zellen[1][14], "Fehler beim Abgleich");
  assert.match(zuordnen(blaetter)[0][5], /Fehler beim Abgleich: kaputt/);
  assert.match(fehler[0], /Abgleich fehlgeschlagen/);
});

test("Code.gs: fremdes Blatt mit gleichem Namen wird nicht überschrieben", () => {
  const fremd = fakeSheet([["Datum", "Betrag"], ["1.1.", 5]]);
  const { upsert, blaetter } = ladeCodeGs({ props: { TOKEN: "t" }, blaetter: { Antworten: fremd } });
  assert.throws(() => upsert(rsvp()), /gehört nicht zu diesem Script/);
  assert.deepEqual(blaetter.Antworten.zellen, [["Datum", "Betrag"], ["1.1.", 5]]);
});

test("einrichten(): legt fehlende Blätter an, ergänzt Kopfzeilen, lässt fremde Übersicht in Ruhe", () => {
  // alte Antworten-Version mit 14 Spalten → „Zuordnung“ wird ergänzt
  const alt = fakeSheet([["ID", "Aktualisiert", "Einladung", "E-Mail", "Telefon", "Person", "Kommt", "Altersgruppe",
    "Hauptgang", "Unverträglichkeiten", "Hinweise", "Musikwunsch", "Programmbeitrag", "Nachricht"], ["x", "", "Fam"]]);
  const h = gaeste([["Erika", 1, ""], ["Paul", 1, "Zusage"]]);
  const { ctx, blaetter } = ladeCodeGs({ blaetter: { Antworten: alt, Hochzeit: h } });
  assert.deepEqual([...ctx.einrichten()], []);
  assert.equal(alt.zellen[0][14], "Zuordnung");
  assert.equal(alt.zellen[1][2], "Fam");
  assert.ok(blaetter.Rohdaten && blaetter["Bitte zuordnen"] && blaetter["Übersicht"]);
  const ue = blaetter["Übersicht"].zellen;
  assert.equal(ue[0][0], "Übersicht der Rückmeldungen");
  const keine = ue.find((z) => z[0] === "Noch keine Antwort (Gästeliste)");
  assert.equal(keine[1], "=SUMPRODUCT(((('Hochzeit'!A2:A<>\"\"))>0)*(TRIM('Hochzeit'!C2:C)=\"\"))");
  assert.ok(ue.some((z) => z[0] === "Bitte zuordnen (Einträge)"));
  assert.match(blaetter["Übersicht"].formeln.G2, /group by I/);
  assert.deepEqual(h.zellen, [["Name", "Tisch", "Antwort"], ["Erika", 1, ""], ["Paul", 1, "Zusage"]]);

  // fremde Übersicht bleibt unverändert
  const fremd = fakeSheet([["Meine Notizen"]]);
  const zwei = ladeCodeGs({ blaetter: { "Übersicht": fremd } });
  const meldungen = [...zwei.ctx.einrichten()];
  assert.deepEqual(fremd.zellen, [["Meine Notizen"]]);
  assert.ok(meldungen.some((m) => /existiert bereits/.test(m)));
});
