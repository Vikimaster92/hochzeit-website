import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { LOGIN, lokalLeeren, pruefen, zaehlen } from "../../functions/_lib/bremse.js";
import { onRequest as login } from "../../functions/api/login.js";

// Einfacher Ersatz für Cloudflare KV.
function kv({ kaputt = false } = {}) {
  const m = new Map();
  return {
    m,
    async get(k, typ) { const v = m.get(k); return v === undefined ? null : typ === "json" ? JSON.parse(v) : v; },
    async put(k, v) { if (kaputt) throw new Error("Kontingent erschöpft"); m.set(k, v); },
    async delete(k) { m.delete(k); },
  };
}
const umgebung = (extra = {}) => ({ SITE_PASSWORD: "richtig-und-lang", SESSION_SECRET: "g".repeat(40), ZAEHLER: kv(), ...extra });
const anfrage = (passwort, ip = "203.0.113.7") =>
  new Request("https://hochzeit.example/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": ip },
    body: JSON.stringify({ password: passwort }),
  });

beforeEach(lokalLeeren);

test("Login: nach 5 Fehlversuchen gesperrt, auch für das richtige Passwort", async () => {
  const env = umgebung();
  for (let i = 0; i < 5; i++) assert.equal((await login({ request: anfrage("falsch" + i), env })).status, 401);
  const r = await login({ request: anfrage("richtig-und-lang"), env });
  assert.equal(r.status, 429);
  assert.equal((await r.json()).code, "zu_viele_versuche");
  assert.ok(Number(r.headers.get("Retry-After")) > 0);
  assert.equal(r.headers.get("Set-Cookie"), null);
});

test("Login: andere Absender sind nicht betroffen, IPv6 zählt pro /64-Netz", async () => {
  const env = umgebung();
  for (let i = 0; i < 5; i++) await login({ request: anfrage("falsch", "2001:db8:1:2:aaaa::" + i), env });
  assert.equal((await login({ request: anfrage("richtig-und-lang", "2001:db8:1:2:ffff::9"), env })).status, 429);
  assert.equal((await login({ request: anfrage("richtig-und-lang", "198.51.100.4"), env })).status, 200);
});

test("Login: Erfolg vor der Sperre setzt den Zähler zurück", async () => {
  const env = umgebung();
  for (let i = 0; i < 4; i++) await login({ request: anfrage("falsch"), env });
  assert.equal((await login({ request: anfrage("richtig-und-lang"), env })).status, 200);
  for (let i = 0; i < 4; i++) assert.equal((await login({ request: anfrage("falsch"), env })).status, 401);
  assert.equal((await login({ request: anfrage("richtig-und-lang"), env })).status, 200);
});

test("Login-Seite (Formular): Sperre zeigt Hinweis mit Minuten und Status 429", async () => {
  const env = umgebung();
  const form = () => new Request("https://hochzeit.example/api/login", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", "CF-Connecting-IP": "203.0.113.9" }, body: "password=falsch&lang=de",
  });
  for (let i = 0; i < 5; i++) await login({ request: form(), env });
  const r = await login({ request: form(), env });
  assert.equal(r.status, 429);
  assert.match(await r.text(), /Zu viele Versuche\. Bitte probiert es in 15 Minuten/);
});

test("Sperre läuft nach dem Zeitfenster ab", async () => {
  const env = umgebung();
  const req = anfrage("x");
  const t0 = 1_800_000_000;
  for (let i = 0; i < LOGIN.max; i++) await zaehlen(env, req, LOGIN, t0);
  assert.deepEqual(await pruefen(env, req, LOGIN, t0 + 10), { gesperrt: true, warteSek: LOGIN.fenster - 10 });
  assert.equal((await pruefen(env, req, LOGIN, t0 + LOGIN.fenster)).gesperrt, false);
});

test("Gespeichert wird kein Klartext der Adresse; KV-Ausfall wird vom Zweitspeicher abgefangen", async () => {
  const env = umgebung();
  await login({ request: anfrage("falsch", "203.0.113.77"), env });
  const [k] = [...env.ZAEHLER.m.keys()];
  assert.match(k, /^login:[0-9a-f]{24}$/);
  assert.ok(!JSON.stringify([...env.ZAEHLER.m]).includes("203.0.113.77"));

  const kaputt = umgebung({ ZAEHLER: kv({ kaputt: true }) });
  for (let i = 0; i < 5; i++) await login({ request: anfrage("falsch", "203.0.113.88"), env: kaputt });
  assert.equal((await login({ request: anfrage("richtig-und-lang", "203.0.113.88"), env: kaputt })).status, 429);
});

test("Ohne KV-Bindung ist die Bremse aus (Einrichtung, lokale Tests)", async () => {
  const env = umgebung({ ZAEHLER: undefined });
  for (let i = 0; i < 8; i++) await login({ request: anfrage("falsch"), env });
  assert.equal((await login({ request: anfrage("richtig-und-lang"), env })).status, 200);
});
