import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_AGE, cookieLesen, gleichKonstantzeit, sessionGueltig, sessionWert, setCookieHeader, sicheresZiel,
} from "../../functions/_lib/auth.js";
import { onRequest as middleware } from "../../functions/_middleware.js";
import { onRequest as login } from "../../functions/api/login.js";
import { onRequest as logout } from "../../functions/api/logout.js";

const env = { SITE_PASSWORD: "hochzeit2027", SESSION_SECRET: "geheim" };
const BASIS = "https://hochzeit.example";
const seite = () => new Response("<h1>Seite</h1>", { headers: { "Content-Type": "text/html" } });

async function mw(pfad, { method = "GET", cookie } = {}) {
  const headers = { "Accept-Language": "de-DE,de;q=0.9", ...(cookie ? { Cookie: `andere=1; hz_session=${cookie}` } : {}) };
  let weiter = false;
  const res = await middleware({ request: new Request(BASIS + pfad, { method, headers }), env, next: async () => ((weiter = true), seite()) });
  return { res, weiter };
}

test("Cookie: signieren und prüfen", async () => {
  const jetzt = 1_800_000_000;
  const wert = await sessionWert(env, jetzt);
  assert.match(wert, /^\d+\.[A-Za-z0-9_-]{43}$/);
  assert.equal(wert.split(".")[0], String(jetzt + MAX_AGE));
  assert.equal(await sessionGueltig(wert, env, jetzt), true);
});

test("Cookie: Ablauf, Manipulation, Passwortwechsel", async () => {
  const jetzt = 1_800_000_000;
  const wert = await sessionWert(env, jetzt);
  const [ablauf, sig] = wert.split(".");
  assert.equal(await sessionGueltig(wert, env, Number(ablauf)), false, "abgelaufen");
  assert.equal(await sessionGueltig(`${Number(ablauf) + 1}.${sig}`, env, jetzt), false, "Ablauf verändert");
  assert.equal(await sessionGueltig(wert, { ...env, SITE_PASSWORD: "neu" }, jetzt), false, "Passwort geändert");
  assert.equal(await sessionGueltig(wert, { ...env, SESSION_SECRET: "x" }, jetzt), false, "Secret geändert");
  for (const kaputt of ["", "abc", `${ablauf}.`, `${ablauf}.${sig}x`, null]) {
    assert.equal(await sessionGueltig(kaputt, env, jetzt), false);
  }
});

test("Set-Cookie-Attribute, ohne Secure auf localhost", () => {
  assert.equal(setCookieHeader("v", BASIS + "/"), "hz_session=v; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=7776000");
  assert.equal(setCookieHeader("v", "http://localhost:8788/"), "hz_session=v; HttpOnly; SameSite=Lax; Path=/; Max-Age=7776000");
  assert.doesNotMatch(setCookieHeader("v", "http://127.0.0.1:8788/"), /Secure/);
});

test("cookieLesen", () => {
  const r = new Request(BASIS, { headers: { Cookie: "a=1; hz_session=abc.def;b=2" } });
  assert.equal(cookieLesen(r), "abc.def");
  assert.equal(cookieLesen(new Request(BASIS)), null);
});

test("next-Sanitizing", () => {
  assert.equal(sicheresZiel("/programm?x=1#a"), "/programm?x=1#a");
  assert.equal(sicheresZiel("/"), "/");
  for (const boese of ["//evil.com", "https://evil.com", "/\\evil.com", "evil.com", "", null, undefined, 5, "/\nx", "javascript:alert(1)"]) {
    assert.equal(sicheresZiel(boese), "/", String(boese));
  }
});

test("Konstantzeit-Vergleich", async () => {
  assert.equal(await gleichKonstantzeit("abc", "abc"), true);
  assert.equal(await gleichKonstantzeit("abc", "abd"), false);
  assert.equal(await gleichKonstantzeit("abc", "abcd"), false);
});

test("Middleware: ohne Login → Login-Seite 401 mit next und X-Robots-Tag", async () => {
  const { res, weiter } = await mw("/programm?tag=1");
  assert.equal(weiter, false);
  assert.equal(res.status, 401);
  assert.equal(res.headers.get("X-Robots-Tag"), "noindex, nofollow");
  assert.match(res.headers.get("Content-Type"), /text\/html/);
  const html = await res.text();
  assert.match(html, /name="next" value="\/programm\?tag=1"/);
  assert.match(html, /autocomplete="current-password"/);
  assert.match(html, /Unsere Hochzeit/);
});

test("Middleware: API ohne Login → 401 JSON", async () => {
  for (const [pfad, method] of [["/api/rsvp", "GET"], ["/api/rsvp", "POST"], ["/api", "GET"], ["/api/login", "GET"]]) {
    const { res, weiter } = await mw(pfad, { method });
    assert.equal(weiter, false);
    assert.equal(res.status, 401);
    assert.deepEqual(await res.json(), { ok: false, code: "nicht_angemeldet", error: "Nicht angemeldet." });
  }
});

test("Middleware: öffentliche Pfade und gültiger Login gehen durch", async () => {
  for (const [pfad, method] of [["/fonts/x.woff2", "GET"], ["/favicon.svg", "GET"], ["/robots.txt", "GET"], ["/api/login", "POST"], ["/api/logout", "POST"]]) {
    const { res, weiter } = await mw(pfad, { method });
    assert.equal(weiter, true, pfad);
    assert.equal(res.headers.get("X-Robots-Tag"), "noindex, nofollow");
  }
  const cookie = await sessionWert(env);
  const { res, weiter } = await mw("/", { cookie });
  assert.equal(weiter, true);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("X-Robots-Tag"), "noindex, nofollow");
  assert.equal((await mw("/", { cookie: cookie + "x" })).res.status, 401);
});

test("Middleware: fehlende Konfiguration → 500", async () => {
  const res = await middleware({ request: new Request(BASIS + "/"), env: {}, next: seite });
  assert.equal(res.status, 500);
  assert.equal((await res.json()).code, "nicht_eingerichtet");
});

function formLogin(daten) {
  return login({
    request: new Request(BASIS + "/api/login", { method: "POST", body: new URLSearchParams(daten), headers: { "Accept-Language": "de" } }),
    env,
  });
}

test("Login per Formular: richtig → 303 auf sicheres next + Cookie", async () => {
  let res = await formLogin({ password: "hochzeit2027", next: "/programm?x=1" });
  assert.equal(res.status, 303);
  assert.equal(res.headers.get("Location"), "/programm?x=1");
  const cookie = res.headers.get("Set-Cookie");
  assert.match(cookie, /^hz_session=\d+\.[\w-]{43}; HttpOnly; Secure; SameSite=Lax; Path=\/; Max-Age=7776000$/);
  assert.equal(await sessionGueltig(cookie.split(";")[0].split("=")[1], env), true);

  res = await formLogin({ password: "hochzeit2027", next: "//evil.com" });
  assert.equal(res.headers.get("Location"), "/");
  res = await formLogin({ password: "hochzeit2027", next: "https://evil.com" });
  assert.equal(res.headers.get("Location"), "/");
});

test("Login per Formular: falsch → Login-Seite 401 mit Fehlermeldung", async () => {
  const res = await formLogin({ password: "falsch", next: "/x" });
  assert.equal(res.status, 401);
  assert.equal(res.headers.get("Set-Cookie"), null);
  const html = await res.text();
  assert.match(html, /Das Passwort stimmt leider nicht\./);
  assert.match(html, /value="\/x"/);
});

test("Login per JSON", async () => {
  const req = (password) => new Request(BASIS + "/api/login", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }),
  });
  let res = await login({ request: req("hochzeit2027"), env });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  assert.match(res.headers.get("Set-Cookie"), /^hz_session=/);

  res = await login({ request: req("nein"), env });
  assert.equal(res.status, 401);
  assert.deepEqual(await res.json(), { ok: false, code: "passwort_falsch", error: "Das Passwort stimmt leider nicht." });
});

test("Logout löscht Cookie", async () => {
  const res = await logout({ request: new Request(BASIS + "/api/logout", { method: "POST" }) });
  assert.equal(res.status, 303);
  assert.equal(res.headers.get("Location"), "/");
  assert.match(res.headers.get("Set-Cookie"), /^hz_session=; .*Max-Age=0$/);
});

test("405 mit code methode bei Login/Logout", async () => {
  for (const h of [login, logout]) {
    const res = await h({ request: new Request(BASIS + "/api/x"), env });
    assert.equal(res.status, 405);
    assert.equal((await res.json()).code, "methode");
  }
});
