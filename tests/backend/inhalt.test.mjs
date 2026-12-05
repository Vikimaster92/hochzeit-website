// Prüft die Inhalte der Website: Texte in allen drei Sprachen vollständig, Fotos vorhanden, Aufbau Konzept 4.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
globalThis.window = globalThis.window || {};
require("../../public/texte.js");
require("../../public/inhalt.js");
const { TEXTE, INHALT } = globalThis.window;

const schluessel = (o, vor = "") => Object.entries(o).flatMap(([k, v]) =>
  v && typeof v === "object" && !("other" in v) ? schluessel(v, vor + k + ".") : [vor + k]).sort();
const bildDa = (stamm) => [800, 1600].every((b) => fs.existsSync(new URL(`../../public/bilder/${stamm}-${b}.webp`, import.meta.url)));
const dreisprachig = (w) => typeof w === "string" || (w && ["de", "ro", "en"].every((l) => typeof w[l] === "string" && w[l].trim()));

test("texte.js: alle drei Sprachen haben dieselben Schlüssel", () => {
  assert.deepEqual(schluessel(TEXTE.ro), schluessel(TEXTE.de));
  assert.deepEqual(schluessel(TEXTE.en), schluessel(TEXTE.de));
});

test("Rumänisch: Komma-Zeichen ș/ț statt Cedille", () => {
  assert.doesNotMatch(JSON.stringify(TEXTE.ro) + JSON.stringify(INHALT), /[şţŞŢ]/);
});

test("Unsere Geschichte: Stationen vollständig, Fotos vorhanden", () => {
  assert.ok(INHALT.geschichte.length >= 5 && INHALT.geschichte.length <= 6);
  for (const s of INHALT.geschichte) {
    for (const feld of ["jahr", "titel", "text"]) assert.ok(dreisprachig(s[feld]), `${feld} fehlt bei ${JSON.stringify(s.titel)}`);
    assert.ok(s.bild || ["match", "wohnung"].includes(s.szene), "Station braucht bild oder szene");
    if (s.bild) {
      assert.ok(bildDa(s.bild), `Foto fehlt: ${s.bild}`);
      assert.ok(dreisprachig(s.alt), `Bildbeschreibung fehlt: ${s.bild}`);
    }
    if (s.funkeln) assert.ok(s.funkeln.length === 2 && s.funkeln.every((x) => x >= 0 && x <= 1));
  }
});

test("Tagesablauf: Fotos der Stationen vorhanden und beschrieben", () => {
  for (const p of INHALT.ablauf) {
    if (!p.bild) continue;
    assert.ok(bildDa(p.bild), `Foto fehlt: ${p.bild}`);
    assert.ok(dreisprachig(p.bildAlt), `Bildbeschreibung fehlt: ${p.bild}`);
  }
  assert.equal(INHALT.ablauf.at(-1).zeit, "02:00");
});

test("Hauptgänge: Fleisch, Vegetarisch, Vegan und Kindermenü, jeweils mit gemaltem Teller", async () => {
  const { EINSTELLUNGEN } = await import("../../public/einstellungen.js");
  assert.deepEqual(EINSTELLUNGEN.hauptgaenge.map((g) => g.id), ["fleisch", "vegetarisch", "vegan", "kinder"]);
  const quelle = fs.readFileSync(new URL("../../public/k4.js", import.meta.url), "utf8");
  for (const g of EINSTELLUNGEN.hauptgaenge) assert.match(quelle, new RegExp(`id === "${g.id}"`));
});

test("Keine externen Schriften, Skripte oder Karten (DSGVO)", () => {
  for (const datei of ["index.html", "k4.css", "k4.js", "styles.css", "app.js"]) {
    const q = fs.readFileSync(new URL("../../public/" + datei, import.meta.url), "utf8");
    assert.doesNotMatch(q, /fonts\.googleapis|fonts\.gstatic|<script[^>]+src="https?:|@import\s+url\(["']?https?:|<iframe/i, datei);
  }
});
