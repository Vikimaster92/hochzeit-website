// POST /api/login – Formular oder JSON.
import { cookieLesen, fehler, istKonfiguriert, json, passwortStimmt, sessionWert, setCookieHeader, sicheresZiel } from "../_lib/auth.js";
import { LOGIN, pruefen, zaehlen, zuruecksetzen } from "../_lib/bremse.js";
import { LANG_COOKIE, gueltigeSprache, loginSeite, spracheWaehlen } from "../_lib/loginseite.js";

async function eingabeLesen(request) {
  const typ = request.headers.get("Content-Type") || "";
  if (typ.includes("application/json")) {
    const daten = await request.json().catch(() => null);
    return { istJson: true, password: daten?.password, next: daten?.next };
  }
  const form = await request.formData().catch(() => null);
  return { istJson: false, password: form?.get("password"), next: form?.get("next"), lang: form?.get("lang") };
}

export async function onRequest({ request, env }) {
  if (request.method !== "POST") {
    return fehler(405, "methode", "Methode nicht erlaubt.", { headers: { Allow: "POST" } });
  }
  if (!istKonfiguriert(env)) {
    return fehler(500, "nicht_eingerichtet", "Die Website ist noch nicht eingerichtet.");
  }

  const { istJson, password, next, lang } = await eingabeLesen(request);
  const seite = (extra) =>
    loginSeite({
      sprache: gueltigeSprache(lang) || spracheWaehlen(request, cookieLesen(request, LANG_COOKIE)),
      siteTitel: env.SITE_TITLE,
      next: sicheresZiel(next),
      fehler: true,
      ...extra,
    });

  // Bremse gegen Durchprobieren: während der Sperre wird auch das richtige Passwort nicht angenommen.
  const sperre = await pruefen(env, request, LOGIN);
  if (sperre.gesperrt) {
    const minuten = Math.ceil(sperre.warteSek / 60);
    const headers = { "Retry-After": String(sperre.warteSek) };
    if (istJson) return fehler(429, "zu_viele_versuche", `Zu viele Versuche. Bitte in ${minuten} Minuten noch einmal probieren.`, { headers });
    return seite({ gesperrtMinuten: minuten, status: 429, headers });
  }

  if (!(await passwortStimmt(password, env))) {
    await zaehlen(env, request, LOGIN);
    if (istJson) return fehler(401, "passwort_falsch", "Das Passwort stimmt leider nicht.");
    return seite();
  }
  await zuruecksetzen(env, request, LOGIN);

  const cookie = setCookieHeader(await sessionWert(env), request.url);
  if (istJson) return json({ ok: true }, 200, { "Set-Cookie": cookie });
  return new Response(null, {
    status: 303,
    headers: { Location: sicheresZiel(next), "Set-Cookie": cookie, "Cache-Control": "no-store" },
  });
}
