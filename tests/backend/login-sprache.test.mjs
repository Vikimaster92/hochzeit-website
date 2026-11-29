import { test } from "node:test";
import assert from "node:assert/strict";
import { onRequest as middleware } from "../../functions/_middleware.js";
import { onRequest as login } from "../../functions/api/login.js";
import { TEXTE, spracheAusHeader } from "../../functions/_lib/loginseite.js";

const env = { SITE_PASSWORD: "hochzeit2027", SESSION_SECRET: "geheim" };
const BASIS = "https://hochzeit.example";

async function seite(pfad, headers = {}, e = env) {
  const res = await middleware({ request: new Request(BASIS + pfad, { headers }), env: e, next: async () => new Response("x") });
  return { res, html: await res.text() };
}

test("Accept-Language-Zuordnung", () => {
  assert.equal(spracheAusHeader("ro-RO,ro;q=0.9,en;q=0.8"), "ro");
  assert.equal(spracheAusHeader("de-AT"), "de");
  assert.equal(spracheAusHeader("en-US,de;q=0.8"), "en");
  assert.equal(spracheAusHeader("fr-FR,de;q=0.7,ro;q=0.9"), "ro");
  assert.equal(spracheAusHeader("fr"), "en");
  assert.equal(spracheAusHeader(""), "en");
  assert.equal(spracheAusHeader(null), "en");
  assert.equal(spracheAusHeader("de;q=0,ro;q=0.5"), "ro");
});

test("Sprachwahl: Query > Cookie > Accept-Language", async () => {
  let { res, html } = await seite("/", { "Accept-Language": "ro" });
  assert.match(html, /<html lang="ro">/);
  assert.match(html, /Nunta noastră/);
  assert.equal(res.headers.get("Set-Cookie"), null);

  ({ html } = await seite("/", { "Accept-Language": "ro", Cookie: "hz_lang=de" }));
  assert.match(html, /<html lang="de">/);

  ({ res, html } = await seite("/?lang=en", { "Accept-Language": "ro", Cookie: "hz_lang=de" }));
  assert.match(html, /<html lang="en">/);
  assert.match(html, /Our Wedding/);
  assert.equal(res.headers.get("Set-Cookie"), "hz_lang=en; Secure; SameSite=Lax; Path=/; Max-Age=31536000");

  ({ html } = await seite("/?lang=xx", { Cookie: "hz_lang=zz", "Accept-Language": "fr" }));
  assert.match(html, /<html lang="en">/);
});

test("lang-Cookie ohne Secure auf localhost, nicht HttpOnly", async () => {
  const res = await middleware({ request: new Request("http://localhost:8788/?lang=ro"), env, next: async () => new Response("x") });
  const c = res.headers.get("Set-Cookie");
  assert.equal(c, "hz_lang=ro; SameSite=Lax; Path=/; Max-Age=31536000");
  assert.doesNotMatch(c, /HttpOnly/);
});

test("Umschalter erhält next, lang landet nicht in next", async () => {
  const { html } = await seite("/programm?tag=2&lang=ro");
  assert.match(html, /name="next" value="\/programm\?tag=2"/);
  assert.match(html, /name="lang" value="ro"/);
  assert.match(html, /href="\/programm\?tag=2&amp;lang=de"/);
  assert.match(html, /href="\/programm\?tag=2&amp;lang=en"/);
  assert.match(html, /<span aria-current="true">RO<\/span>/);
});

test("Texte in allen Sprachen, korrekte Diakritika", async () => {
  for (const [lang, tx] of Object.entries(TEXTE)) {
    const { html } = await seite(`/?lang=${lang}`);
    for (const k of ["titel", "hinweis", "label", "button"]) assert.ok(html.includes(tx[k]), `${lang}.${k}`);
  }
  const ro = Object.values(TEXTE.ro).join(" ");
  assert.ok(ro.includes("ț"), "ț mit Komma (U+021B)");
  assert.doesNotMatch(ro, /[ŞşŢţ]/, "keine Cedille-Varianten ş/ţ");
  assert.match(TEXTE.de.fehler, /Das Passwort stimmt leider nicht\./);
});

test("SITE_TITLE ist sprachunabhängig", async () => {
  const { html } = await seite("/?lang=ro", {}, { ...env, SITE_TITLE: "Ana & Max" });
  assert.match(html, /<h1>Ana &amp; Max<\/h1>/);
  assert.match(html, /introduceți parola/);
});

test("Fehlerseite in der Sprache des Formulars", async () => {
  const ruf = (daten, headers = {}) =>
    login({ request: new Request(BASIS + "/api/login", { method: "POST", body: new URLSearchParams(daten), headers }), env });
  for (const [lang, tx] of Object.entries(TEXTE)) {
    const res = await ruf({ password: "falsch", next: "/x", lang });
    assert.equal(res.status, 401);
    const html = await res.text();
    assert.ok(html.includes(`<html lang="${lang}">`));
    assert.ok(html.includes(tx.fehler), lang);
    assert.match(html, /href="\/x\?lang=/); // Umschalter zeigt auf next, nicht auf /api/login
  }
  // ohne lang-Feld: Cookie bzw. Accept-Language
  let html = await (await ruf({ password: "falsch" }, { Cookie: "hz_lang=ro" })).text();
  assert.ok(html.includes(TEXTE.ro.fehler));
  html = await (await ruf({ password: "falsch" }, { "Accept-Language": "de-CH" })).text();
  assert.ok(html.includes(TEXTE.de.fehler));
});
