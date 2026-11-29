// RSVP-Function direkt aufgerufen, gegen den Apps-Script-Mock (mit 302-Weiterleitung).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { erstelleMock } from "../../dev/mock-apps-script.mjs";
import { rsvpHandler } from "../../functions/_lib/rsvp-api.js";
import { onRequest as echteFunction } from "../../functions/api/rsvp.js";

import { EINSTELLUNGEN } from "../../public/einstellungen.js";

// Eigene Fristen (unabhängig vom echten Datum), Listen aus einstellungen.js.
const EINST = {
  rueckmeldefrist: "2027-04-30", aenderungsfrist: "2027-05-15", neueNachFrist: true,
  hauptgaenge: EINSTELLUNGEN.hauptgaenge, altersgruppen: EINSTELLUNGEN.altersgruppen,
};
let jetzt = new Date("2027-01-01T12:00:00Z");
const einstellungen = { ...EINST }; // wird pro Test verändert
const rsvp = rsvpHandler({ einstellungen, uhr: () => jetzt });

let mock, env;

before(async () => {
  mock = erstelleMock({ token: "test-token", log: () => {} });
  await new Promise((r) => mock.server.listen(0, "127.0.0.1", r));
  env = { APPS_SCRIPT_URL: `http://127.0.0.1:${mock.server.address().port}`, APPS_SCRIPT_TOKEN: "test-token" };
});
after(() => mock.server.close());

const ruf = (method, { body, query = "", e = env, handler = rsvp } = {}) =>
  handler({
    request: new Request("http://localhost:8788/api/rsvp" + query, {
      method,
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
    }),
    env: e,
  });

const daten = () => ({
  kontakt: { name: "Familie Muster" },
  personen: [
    { name: "Erika", kommt: true, hauptgang: "vegetarisch", unvertraeglichkeiten: ["laktose"] },
    { name: "Paul", kommt: true, altersgruppe: "3-10", hauptgang: "kinder" },
    { name: "Ida", kommt: true, altersgruppe: "0-2" },
  ],
  musikwunsch: "Abba",
  programmbeitrag: "Diashow", // alter Client – wird verworfen
  nachricht: "Bis bald",
  website: "",
});

test("anlegen, lesen, ändern", async () => {
  let res = await ruf("POST", { body: daten() });
  assert.equal(res.status, 200);
  const { ok, id, aktualisiert } = await res.json();
  assert.equal(ok, true);
  assert.match(id, /^[0-9a-f]{32}$/);
  assert.ok(!Number.isNaN(Date.parse(aktualisiert)));

  res = await ruf("GET", { query: `?id=${id}` });
  assert.equal(res.status, 200);
  const { rsvp: gelesen } = await res.json();
  assert.equal(gelesen.id, id);
  assert.equal(gelesen.aktualisiert, aktualisiert);
  assert.equal(gelesen.personen[1].altersgruppe, "3-10");
  assert.equal(gelesen.personen[1].hauptgang, "kinder");
  assert.equal(gelesen.personen[2].hauptgang, "");
  assert.equal("programmbeitrag" in gelesen, false);
  assert.equal(gelesen.musikwunsch, "Abba");
  assert.equal("anzeige" in gelesen.personen[0], false);
  assert.deepEqual(gelesen.personen[0].unvertraeglichkeiten, ["laktose"]);
  assert.equal("website" in gelesen, false);

  res = await ruf("POST", { body: { ...gelesen, personen: [{ name: "Erika", kommt: false }] } });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).id, id);
  assert.equal(mock.daten.get(id).personen.length, 1);
  assert.equal(mock.daten.size, 1);
});

test("unbekannte oder ungültige ID → 404", async () => {
  for (const r of [
    await ruf("GET", { query: "?id=" + "0".repeat(32) }),
    await ruf("GET", { query: "?id=kaputt" }),
    await ruf("GET"),
    await ruf("POST", { body: { ...daten(), id: "f".repeat(32) } }),
    await ruf("POST", { body: { ...daten(), id: "nope" } }),
  ]) {
    assert.equal(r.status, 404);
    assert.deepEqual(await r.json(), { ok: false, code: "nicht_gefunden", error: "Diese Rückmeldung wurde nicht gefunden." });
  }
});

test("Validierungsfehler → 400 mit feld; kaputtes JSON → 400", async () => {
  const x = daten();
  x.personen[0].hauptgang = "pizza";
  let res = await ruf("POST", { body: x });
  assert.equal(res.status, 400);
  const j = await res.json();
  assert.equal(j.ok, false);
  assert.equal(j.code, "validierung");
  assert.equal(j.feld, "personen[0].hauptgang");

  res = await ruf("POST", { body: "{kaputt" });
  assert.equal(res.status, 400);
});

test("Honeypot speichert nichts", async () => {
  const vorher = mock.daten.size;
  const res = await ruf("POST", { body: { ...daten(), website: "spam" } });
  assert.equal(res.status, 200);
  assert.match((await res.json()).id, /^[0-9a-f]{32}$/);
  assert.equal(mock.daten.size, vorher);
});

test("Apps Script nicht erreichbar oder falscher Token → 502", async () => {
  const tot = { APPS_SCRIPT_URL: "http://127.0.0.1:1", APPS_SCRIPT_TOKEN: "x" };
  let res = await ruf("POST", { body: daten(), e: tot });
  assert.equal(res.status, 502);
  assert.deepEqual(await res.json(), {
    ok: false, code: "speichern_fehlgeschlagen", error: "Speichern hat gerade nicht geklappt. Bitte versucht es gleich noch einmal.",
  });

  res = await ruf("POST", { body: daten(), e: { ...env, APPS_SCRIPT_TOKEN: "falsch" } });
  assert.equal(res.status, 502);
  res = await ruf("GET", { query: "?id=" + "a".repeat(32), e: { ...env, APPS_SCRIPT_TOKEN: "falsch" } });
  assert.equal(res.status, 502);
  assert.equal((await res.json()).code, "laden_fehlgeschlagen");
  res = await ruf("POST", { body: daten(), e: {} });
  assert.equal(res.status, 502);
});

test("Timeout → 502", async (t) => {
  const haenger = http.createServer(() => {});
  await new Promise((r) => haenger.listen(0, "127.0.0.1", r));
  t.after(() => haenger.closeAllConnections() || haenger.close());
  const { appsScript } = await import("../../functions/_lib/appsscript.js");
  await assert.rejects(
    appsScript({ APPS_SCRIPT_URL: `http://127.0.0.1:${haenger.address().port}`, APPS_SCRIPT_TOKEN: "x" }, { action: "get", id: "a" }, { timeoutMs: 200 }),
    /abort|timeout/i,
  );
});

test("andere Methoden → 405", async () => {
  for (const m of ["PUT", "DELETE", "PATCH"]) {
    const res = await ruf(m);
    assert.equal(res.status, 405);
    assert.equal((await res.json()).code, "methode");
  }
});

async function anlegen() {
  const res = await ruf("POST", { body: daten() });
  assert.equal(res.status, 200);
  return (await res.json()).id;
}

test("aenderbar-Flag im GET folgt der Änderungsfrist (Ende des Tages, Berlin)", async (t) => {
  t.after(() => (jetzt = new Date("2027-01-01T12:00:00Z")));
  const id = await anlegen();
  jetzt = new Date("2027-05-15T21:59:59.999Z"); // 23:59:59.999 MESZ
  assert.equal((await (await ruf("GET", { query: `?id=${id}` })).json()).aenderbar, true);
  jetzt = new Date("2027-05-15T22:00:00Z"); // 00:00 MESZ am 16.05.
  const j = await (await ruf("GET", { query: `?id=${id}` })).json();
  assert.equal(j.ok, true);
  assert.equal(j.aenderbar, false);
});

test("Änderung nach der Änderungsfrist → 403 aenderung_gesperrt, neue weiter möglich", async (t) => {
  t.after(() => (jetzt = new Date("2027-01-01T12:00:00Z")));
  const id = await anlegen();
  jetzt = new Date("2027-05-16T08:00:00Z");
  let res = await ruf("POST", { body: { ...daten(), id } });
  assert.equal(res.status, 403);
  assert.deepEqual(await res.json(), {
    ok: false, code: "aenderung_gesperrt", error: "Änderungen sind nicht mehr möglich. Bitte meldet euch direkt bei uns.",
  });
  // neueNachFrist: true → neue Rückmeldung geht
  res = await ruf("POST", { body: daten() });
  assert.equal(res.status, 200);
});

test("Neue Rückmeldung nach der Rückmeldefrist bei neueNachFrist=false → 403; Honeypot hat Vorrang", async (t) => {
  t.after(() => {
    jetzt = new Date("2027-01-01T12:00:00Z");
    Object.assign(einstellungen, EINST);
  });
  const id = await anlegen();
  einstellungen.neueNachFrist = false;
  jetzt = new Date("2027-04-30T21:59:59Z"); // noch 30.04. in Berlin
  assert.equal((await ruf("POST", { body: daten() })).status, 200);
  jetzt = new Date("2027-04-30T22:00:00Z");
  let res = await ruf("POST", { body: daten() });
  assert.equal(res.status, 403);
  assert.deepEqual(await res.json(), {
    ok: false, code: "aenderung_gesperrt", error: "Die Rückmeldefrist ist abgelaufen. Bitte meldet euch direkt bei uns.",
  });
  // Bearbeiten vor der Änderungsfrist bleibt möglich
  assert.equal((await ruf("POST", { body: { ...daten(), id } })).status, 200);
  // Honeypot: weiterhin vorgetäuschter Erfolg
  res = await ruf("POST", { body: { ...daten(), website: "spam" } });
  assert.equal(res.status, 200);
});

test("Upsert-Payload enthält deutsche Anzeige-Labels", async () => {
  mock.upserts.length = 0;
  const res = await ruf("POST", { body: daten() });
  assert.equal(res.status, 200);
  const [payload] = mock.upserts;
  assert.deepEqual(payload.personen.map((p) => p.anzeige), [
    { altersgruppe: "Erwachsen (ab 11 Jahren)", hauptgang: "Vegetarisch", unvertraeglichkeiten: "Laktose" },
    { altersgruppe: "Kind (3–10 Jahre)", hauptgang: "Kindermenü", unvertraeglichkeiten: "" },
    { altersgruppe: "Kleinkind (0–2 Jahre)", hauptgang: "", unvertraeglichkeiten: "" },
  ]);
  assert.equal("programmbeitrag" in payload, false); // erreicht die Tabelle nicht
  assert.match(payload.aktualisiert, /^\d{4}-\d{2}-\d{2}T/);
});

test("Hauptgang fehlt → 400 personen[1].hauptgang", async () => {
  const x = daten();
  delete x.personen[1].hauptgang;
  const res = await ruf("POST", { body: x });
  assert.equal(res.status, 400);
  assert.equal((await res.json()).feld, "personen[1].hauptgang");
});

test("echte Function nutzt public/einstellungen.js", async () => {
  const id = await anlegen();
  const j = await (await ruf("GET", { query: `?id=${id}`, handler: echteFunction })).json();
  assert.equal(j.ok, true);
  assert.equal(typeof j.aenderbar, "boolean");
});
