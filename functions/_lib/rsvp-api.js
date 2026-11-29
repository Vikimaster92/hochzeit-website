// Handler für /api/rsvp; Einstellungen und Uhr sind injizierbar (Tests).
import { fehler, json } from "./auth.js";
import { appsScript } from "./appsscript.js";
import { RSVP, pruefen, zaehlen } from "./bremse.js";
import { istAenderbar, pruefeFristen } from "./fristen.js";
import { fuerClient, idGueltig, mitAnzeige, neueId, pruefeRueckmeldung } from "./rsvp.js";

const MAX_BYTES = 64 * 1024;

const nichtGefunden = () => fehler(404, "nicht_gefunden", "Diese Rückmeldung wurde nicht gefunden.");
const speichernFehler = () =>
  fehler(502, "speichern_fehlgeschlagen", "Speichern hat gerade nicht geklappt. Bitte versucht es gleich noch einmal.");
const ladenFehler = () =>
  fehler(502, "laden_fehlgeschlagen", "Laden hat gerade nicht geklappt. Bitte versucht es gleich noch einmal.");

async function laden(env, id) {
  const r = await appsScript(env, { action: "get", id });
  return r.ok ? r.rsvp : null;
}

export function rsvpHandler({ einstellungen = {}, uhr = () => new Date() } = {}) {
  async function get({ request, env }) {
    const id = new URL(request.url).searchParams.get("id");
    if (!idGueltig(id)) return nichtGefunden();
    let rsvp;
    try {
      rsvp = await laden(env, id);
    } catch (e) {
      console.error("RSVP laden fehlgeschlagen:", e.message);
      return ladenFehler();
    }
    if (!rsvp) return nichtGefunden();
    return json({ ok: true, rsvp: fuerClient({ ...rsvp, id }), aenderbar: istAenderbar({ jetzt: uhr(), einstellungen }) });
  }

  async function post({ request, env }) {
    const text = await request.text();
    let eingabe;
    try {
      if (text.length > MAX_BYTES) throw new Error("zu groß");
      eingabe = JSON.parse(text);
    } catch {
      return fehler(400, "validierung", "Die Anfrage konnte nicht gelesen werden.");
    }

    const jetzt = uhr();
    const aktualisiert = jetzt.toISOString();
    const ergebnis = pruefeRueckmeldung(eingabe, einstellungen);
    // Honeypot hat Vorrang: Erfolg vortäuschen, nichts speichern.
    if (ergebnis.ok && ergebnis.honeypot) return json({ ok: true, id: neueId(), aktualisiert });

    const frist = pruefeFristen({ istBearbeitung: Boolean(eingabe?.id), jetzt, einstellungen });
    if (!frist.ok) return fehler(403, frist.code, frist.error);

    if (!ergebnis.ok) return fehler(ergebnis.status, ergebnis.code, ergebnis.error, { feld: ergebnis.feld });

    // Mengenbremse: höchstens RSVP.max Speicherungen pro Stunde und Absender.
    const sperre = await pruefen(env, request, RSVP);
    if (sperre.gesperrt) {
      return fehler(429, "zu_viele_versuche", "Das waren sehr viele Rückmeldungen in kurzer Zeit. Bitte versucht es später noch einmal.", {
        headers: { "Retry-After": String(sperre.warteSek) },
      });
    }
    await zaehlen(env, request, RSVP);

    const rsvp = { ...ergebnis.rsvp, aktualisiert };
    try {
      if (rsvp.id) {
        if (!(await laden(env, rsvp.id))) return nichtGefunden();
      } else {
        rsvp.id = neueId();
      }
      const r = await appsScript(env, { action: "upsert", rsvp: mitAnzeige(rsvp, einstellungen) });
      if (r.ok !== true) throw new Error(`Apps Script: ${r.error}`);
    } catch (e) {
      console.error("RSVP speichern fehlgeschlagen:", e.message);
      return speichernFehler();
    }
    return json({ ok: true, id: rsvp.id, aktualisiert });
  }

  return function onRequest(context) {
    const m = context.request.method;
    if (m === "GET" || m === "HEAD") return get(context);
    if (m === "POST") return post(context);
    return fehler(405, "methode", "Methode nicht erlaubt.", { headers: { Allow: "GET, POST" } });
  };
}
