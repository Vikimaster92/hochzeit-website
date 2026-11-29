// Login-Cookie, Passwortvergleich und Login-Seite.

export const COOKIE_NAME = "hz_session";
export const MAX_AGE = 7776000; // 90 Tage in Sekunden

const enc = new TextEncoder();

export function istKonfiguriert(env) {
  return Boolean(env && env.SITE_PASSWORD && env.SESSION_SECRET);
}

async function hmac(keyBytes, text) {
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(text)));
}

function base64url(bytes) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// Vergleich in konstanter Zeit: beide Werte mit zufälligem Schlüssel hashen, Hashes vergleichen.
export async function gleichKonstantzeit(a, b) {
  const key = crypto.getRandomValues(new Uint8Array(32));
  const [ha, hb] = await Promise.all([hmac(key, String(a ?? "")), hmac(key, String(b ?? ""))]);
  let diff = 0;
  for (let i = 0; i < ha.length; i++) diff |= ha[i] ^ hb[i];
  return diff === 0;
}

export function passwortStimmt(eingabe, env) {
  if (typeof eingabe !== "string" || !env.SITE_PASSWORD) return Promise.resolve(false);
  return gleichKonstantzeit(eingabe, env.SITE_PASSWORD);
}

function signatur(ablauf, env) {
  return hmac(enc.encode(`${env.SESSION_SECRET}:${env.SITE_PASSWORD}`), String(ablauf)).then(base64url);
}

export async function sessionWert(env, jetzt = Math.floor(Date.now() / 1000)) {
  const ablauf = jetzt + MAX_AGE;
  return `${ablauf}.${await signatur(ablauf, env)}`;
}

export async function sessionGueltig(wert, env, jetzt = Math.floor(Date.now() / 1000)) {
  if (!wert || !istKonfiguriert(env)) return false;
  const m = /^(\d{1,12})\.([A-Za-z0-9_-]{43})$/.exec(wert);
  if (!m || Number(m[1]) <= jetzt) return false;
  return gleichKonstantzeit(m[2], await signatur(m[1], env));
}

export function cookieLesen(request, name = COOKIE_NAME) {
  const header = request.headers.get("Cookie") || "";
  for (const teil of header.split(";")) {
    const i = teil.indexOf("=");
    if (i > -1 && teil.slice(0, i).trim() === name) return teil.slice(i + 1).trim();
  }
  return null;
}

function istLokal(url) {
  const host = new URL(url).hostname;
  return host === "localhost" || host === "127.0.0.1";
}

export function setCookieHeader(wert, url, maxAge = MAX_AGE) {
  const secure = istLokal(url) ? "" : " Secure;";
  return `${COOKIE_NAME}=${wert}; HttpOnly;${secure} SameSite=Lax; Path=/; Max-Age=${maxAge}`;
}

export function loeschCookieHeader(url) {
  return setCookieHeader("", url, 0);
}

// Nur relative Pfade (beginnt mit "/", nicht "//" oder "/\") sind als Ziel erlaubt.
export function sicheresZiel(next) {
  if (typeof next !== "string" || next.length > 2000) return "/";
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/";
  if (/[\u0000-\u001f\u007f\\]/.test(next)) return "/";
  return next;
}

export function json(daten, status = 200, headers = {}) {
  return new Response(JSON.stringify(daten), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}

// Einheitliche Fehlerantwort mit stabilem `code` für das Frontend.
export function fehler(status, code, error, { feld, headers } = {}) {
  return json(feld ? { ok: false, code, error, feld } : { ok: false, code, error }, status, headers);
}
