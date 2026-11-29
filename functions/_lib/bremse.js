// Bremse gegen Durchprobieren: zählt Versuche pro Absender-Adresse in einem Zeitfenster.
// Speicher: Cloudflare KV unter der Bindung ZAEHLER (siehe wrangler.toml). Ohne Bindung ist die
// Bremse aus (lokale Tests, Einrichtung) – /api/status zeigt, ob sie aktiv ist.
// Gespeichert wird nie die Adresse selbst, nur ein mit SESSION_SECRET gebildeter Kurzwert.

export const LOGIN = { art: "login", max: 5, fenster: 15 * 60 };   // 5 Fehlversuche, dann 15 Minuten Pause
export const RSVP = { art: "rsvp", max: 20, fenster: 60 * 60 };    // 20 Speicherungen pro Stunde

// Zweitspeicher je laufender Instanz: fängt Lücken ab, wenn KV gerade nicht schreibt.
const lokal = new Map();
const LOKAL_MAX = 5000;

const enc = new TextEncoder();

function absender(request) {
  const ip = (request.headers.get("CF-Connecting-IP") || "unbekannt").trim().toLowerCase();
  // IPv6: ein Anschluss hat meist ein ganzes /64-Netz, deshalb nur die ersten vier Blöcke.
  return ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip;
}

async function schluessel(env, request, art) {
  const key = await crypto.subtle.importKey("raw", enc.encode(String(env.SESSION_SECRET || "")), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(`${art}:${absender(request)}`)));
  return `${art}:${Array.from(sig.slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join("")}`;
}

async function lesen(env, k) {
  let v = null;
  try {
    v = await env.ZAEHLER.get(k, "json");
  } catch (e) {
    console.error("Zähler lesen fehlgeschlagen:", e.message);
  }
  const l = lokal.get(k) || null;
  if (!v) return l;
  if (!l) return v;
  return l.n > v.n || l.start > v.start ? l : v; // der strengere Stand gilt
}

async function schreiben(env, k, v, ttl) {
  if (lokal.size >= LOKAL_MAX) lokal.clear();
  lokal.set(k, v);
  try {
    await env.ZAEHLER.put(k, JSON.stringify(v), { expirationTtl: Math.max(60, ttl) });
  } catch (e) {
    console.error("Zähler schreiben fehlgeschlagen:", e.message);
  }
}

const gueltig = (v, regel, jetzt) => Boolean(v && Number.isFinite(v.n) && Number.isFinite(v.start) && jetzt - v.start < regel.fenster);

/** Ist dieser Absender gerade gesperrt? → { gesperrt, warteSek } */
export async function pruefen(env, request, regel, jetzt = Math.floor(Date.now() / 1000)) {
  if (!env || !env.ZAEHLER) return { gesperrt: false, warteSek: 0 };
  const v = await lesen(env, await schluessel(env, request, regel.art));
  if (!gueltig(v, regel, jetzt) || v.n < regel.max) return { gesperrt: false, warteSek: 0 };
  return { gesperrt: true, warteSek: Math.max(1, v.start + regel.fenster - jetzt) };
}

/** Einen Versuch zählen. Mit dem letzten erlaubten Versuch beginnt die Sperrzeit neu. */
export async function zaehlen(env, request, regel, jetzt = Math.floor(Date.now() / 1000)) {
  if (!env || !env.ZAEHLER) return;
  const k = await schluessel(env, request, regel.art);
  const alt = await lesen(env, k);
  const v = gueltig(alt, regel, jetzt) ? { n: alt.n + 1, start: alt.start } : { n: 1, start: jetzt };
  if (v.n >= regel.max) v.start = jetzt;
  await schreiben(env, k, v, regel.fenster);
}

/** Zähler löschen (nach erfolgreicher Anmeldung), nur wenn es einen gab. */
export async function zuruecksetzen(env, request, regel) {
  if (!env || !env.ZAEHLER) return;
  const k = await schluessel(env, request, regel.art);
  const hatte = lokal.delete(k);
  try {
    if (hatte || (await env.ZAEHLER.get(k))) await env.ZAEHLER.delete(k);
  } catch (e) {
    console.error("Zähler löschen fehlgeschlagen:", e.message);
  }
}

/** Nur für Tests: Zweitspeicher leeren. */
export function lokalLeeren() {
  lokal.clear();
}
