import test from "node:test";
import assert from "node:assert/strict";
import { onRequest } from "../../functions/_middleware.js";

const env = { SITE_PASSWORD: "geheim-geheim", SESSION_SECRET: "x".repeat(40) };
const aufruf = (pfad) =>
  onRequest({ request: new Request("https://beispiel.test" + pfad), env, next: () => new Response("ok") });

test("Schutz-Kopfzeilen stehen auf Login-Seite, API und öffentlichen Dateien", async () => {
  for (const pfad of ["/", "/api/rsvp", "/robots.txt"]) {
    const r = await aufruf(pfad);
    assert.equal(r.headers.get("X-Content-Type-Options"), "nosniff", pfad);
    assert.equal(r.headers.get("X-Frame-Options"), "DENY", pfad);
    assert.match(r.headers.get("Content-Security-Policy"), /frame-ancestors 'none'/, pfad);
    assert.equal(r.headers.get("Referrer-Policy"), "same-origin", pfad);
    assert.match(r.headers.get("Strict-Transport-Security"), /max-age=\d+/, pfad);
    assert.equal(r.headers.get("X-Robots-Tag"), "noindex, nofollow", pfad);
  }
});

test("ohne Anmeldung gibt es weder Seiten noch Bilder noch Daten", async () => {
  for (const pfad of ["/", "/inhalt.js", "/bilder/steg-hund-800.webp", "/vorschau/", "/.dev.vars"]) {
    assert.equal((await aufruf(pfad)).status, 401, pfad);
  }
  assert.equal((await aufruf("/api/rsvp?id=" + "0".repeat(32))).status, 401);
});
