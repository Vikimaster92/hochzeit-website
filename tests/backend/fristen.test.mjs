import { test } from "node:test";
import assert from "node:assert/strict";
import { fristEnde, istAenderbar, pruefeFristen } from "../../functions/_lib/fristen.js";

test("fristEnde: Sommerzeit (MESZ, UTC+2)", () => {
  assert.equal(fristEnde("2027-05-15").toISOString(), "2027-05-15T22:00:00.000Z");
  assert.equal(fristEnde("2027-04-30").toISOString(), "2027-04-30T22:00:00.000Z");
});

test("fristEnde: Winterzeit (MEZ, UTC+1)", () => {
  assert.equal(fristEnde("2027-01-31").toISOString(), "2027-01-31T23:00:00.000Z");
  assert.equal(fristEnde("2026-12-31").toISOString(), "2026-12-31T23:00:00.000Z");
});

test("fristEnde: Tage der Zeitumstellung", () => {
  // 28.03.2027: Umstellung auf Sommerzeit → Ende des Tages ist schon MESZ
  assert.equal(fristEnde("2027-03-27").toISOString(), "2027-03-27T23:00:00.000Z");
  assert.equal(fristEnde("2027-03-28").toISOString(), "2027-03-28T22:00:00.000Z");
  // 31.10.2027: Umstellung auf Winterzeit
  assert.equal(fristEnde("2027-10-30").toISOString(), "2027-10-30T22:00:00.000Z");
  assert.equal(fristEnde("2027-10-31").toISOString(), "2027-10-31T23:00:00.000Z");
});

test("fristEnde: ungültige Angaben → null (keine Frist)", () => {
  for (const x of [undefined, null, "", "30.04.2027", "2027-4-30"]) assert.equal(fristEnde(x), null);
});

const E = { rueckmeldefrist: "2027-04-30", aenderungsfrist: "2027-05-15", neueNachFrist: true };

test("istAenderbar an der Grenze", () => {
  assert.equal(istAenderbar({ jetzt: new Date("2027-05-15T21:59:59.999Z"), einstellungen: E }), true);
  assert.equal(istAenderbar({ jetzt: new Date("2027-05-15T22:00:00Z"), einstellungen: E }), false);
  assert.equal(istAenderbar({ jetzt: new Date("2030-01-01"), einstellungen: {} }), true);
});

test("pruefeFristen", () => {
  const nachAenderung = new Date("2027-05-20T10:00:00Z");
  const nachRueckmeldung = new Date("2027-05-01T10:00:00Z");
  assert.equal(pruefeFristen({ istBearbeitung: true, jetzt: nachAenderung, einstellungen: E }).code, "aenderung_gesperrt");
  assert.match(pruefeFristen({ istBearbeitung: true, jetzt: nachAenderung, einstellungen: E }).error, /Änderungen sind nicht mehr möglich/);
  assert.equal(pruefeFristen({ istBearbeitung: true, jetzt: nachRueckmeldung, einstellungen: E }).ok, true);
  assert.equal(pruefeFristen({ istBearbeitung: false, jetzt: nachAenderung, einstellungen: E }).ok, true);
  const streng = { ...E, neueNachFrist: false };
  const r = pruefeFristen({ istBearbeitung: false, jetzt: nachRueckmeldung, einstellungen: streng });
  assert.equal(r.code, "aenderung_gesperrt");
  assert.match(r.error, /Rückmeldefrist ist abgelaufen/);
  assert.equal(pruefeFristen({ istBearbeitung: false, jetzt: new Date("2027-04-30T21:00:00Z"), einstellungen: streng }).ok, true);
});
