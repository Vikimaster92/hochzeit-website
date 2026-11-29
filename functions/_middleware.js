// Passwort-Gate für die gesamte Website.
import { cookieLesen, fehler, istKonfiguriert, sessionGueltig } from "./_lib/auth.js";
import { LANG_COOKIE, gueltigeSprache, langCookieHeader, loginSeite, spracheWaehlen } from "./_lib/loginseite.js";

function istOeffentlich(method, pfad) {
  if (pfad === "/api/login" || pfad === "/api/logout") return method === "POST";
  if (pfad === "/api/status") return method === "GET"; // vorübergehend: Einrichtungsprüfung
  return pfad.startsWith("/fonts/") || pfad === "/favicon.svg" || pfad === "/robots.txt";
}

async function pruefen(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const pfad = url.pathname;
  const istApi = pfad === "/api" || pfad.startsWith("/api/");

  if (istOeffentlich(request.method, pfad)) return next();

  if (!istKonfiguriert(env)) {
    console.error("SITE_PASSWORD oder SESSION_SECRET fehlt.");
    return fehler(500, "nicht_eingerichtet", "Die Website ist noch nicht eingerichtet.");
  }

  if (await sessionGueltig(cookieLesen(request), env)) return next();

  if (!istApi && (request.method === "GET" || request.method === "HEAD")) {
    const sprache = spracheWaehlen(request, cookieLesen(request, LANG_COOKIE));
    // Sprachwechsel per ?lang= merken
    const gewaehlt = gueltigeSprache(url.searchParams.get("lang"));
    return loginSeite({
      sprache,
      siteTitel: env.SITE_TITLE,
      next: pfad + url.search,
      head: request.method === "HEAD",
      headers: gewaehlt ? { "Set-Cookie": langCookieHeader(gewaehlt, request.url) } : {},
    });
  }
  return fehler(401, "nicht_angemeldet", "Nicht angemeldet.");
}

export async function onRequest(context) {
  const antwort = await pruefen(context);
  // Antworten aus next() können unveränderliche Header haben → kopieren.
  const neu = new Response(antwort.body, antwort);
  neu.headers.set("X-Robots-Tag", "noindex, nofollow");
  return neu;
}
