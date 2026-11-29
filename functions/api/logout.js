// POST /api/logout – Cookie löschen, zurück zur Startseite.
import { fehler, loeschCookieHeader } from "../_lib/auth.js";

export function onRequest({ request }) {
  if (request.method !== "POST") {
    return fehler(405, "methode", "Methode nicht erlaubt.", { headers: { Allow: "POST" } });
  }
  return new Response(null, {
    status: 303,
    headers: { Location: "/", "Set-Cookie": loeschCookieHeader(request.url), "Cache-Control": "no-store" },
  });
}
