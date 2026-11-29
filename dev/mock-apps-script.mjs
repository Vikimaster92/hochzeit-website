// Lokaler Ersatz für die Apps-Script-Web-App (gleiches Protokoll, Daten nur im Speicher).
// Wie das echte Apps Script antwortet der POST mit 302; das Ergebnis liegt hinter der Weiterleitung.
import http from "node:http";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";

export function erstelleMock({ token = "dev-token", log = console.log } = {}) {
  const daten = new Map(); // id → rsvp (wie Blatt „Rohdaten“, ohne Anzeige-Labels)
  const upserts = []; // empfangene Payloads (für Tests)
  const ergebnisse = new Map(); // einmal abrufbare Antworten hinter der Weiterleitung

  function verarbeiten(req) {
    if (!req || req.token !== token) return { ok: false, error: "unauthorized" };
    if (req.action === "get") {
      const r = daten.get(req.id);
      return r ? { ok: true, rsvp: structuredClone(r) } : { ok: false, error: "not_found" };
    }
    if (req.action === "upsert" && req.rsvp?.id) {
      const neu = !daten.has(req.rsvp.id);
      upserts.push(structuredClone(req.rsvp));
      const roh = structuredClone(req.rsvp);
      for (const p of roh.personen || []) delete p.anzeige;
      daten.set(roh.id, roh);
      const gaenge = (req.rsvp.personen || []).map((p) => p.anzeige?.hauptgang || "–").join(", ");
      log(`[mock] ${neu ? "neu" : "geändert"}: ${roh.id} (${roh.kontakt?.name}; ${gaenge})`);
      return { ok: true };
    }
    return { ok: false, error: "unknown_action" };
  }

  const server = http.createServer((req, res) => {
    const senden = (status, body, headers = {}) => {
      res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", ...headers });
      res.end(body === undefined ? "" : JSON.stringify(body));
    };

    if (req.method === "GET" && req.url.startsWith("/ergebnis/")) {
      const key = req.url.slice("/ergebnis/".length);
      const ergebnis = ergebnisse.get(key);
      ergebnisse.delete(key);
      return ergebnis ? senden(200, ergebnis) : senden(404, { ok: false, error: "gone" });
    }
    if (req.method !== "POST") return senden(405, { ok: false, error: "method" });

    let body = "";
    req.setEncoding("utf8");
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      let anfrage = null;
      try {
        anfrage = JSON.parse(body);
      } catch {}
      const ergebnis = verarbeiten(anfrage);
      log(`[mock] ${anfrage?.action ?? "?"} → ${ergebnis.ok ? "ok" : ergebnis.error}`);
      const key = randomUUID();
      ergebnisse.set(key, ergebnis);
      senden(302, undefined, { Location: `/ergebnis/${key}` });
    });
  });

  return { server, daten, upserts };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.MOCK_PORT || 8790);
  const { server } = erstelleMock({ token: process.env.APPS_SCRIPT_TOKEN || "dev-token" });
  server.listen(port, () => console.log(`[mock] Apps-Script-Mock läuft auf http://localhost:${port}`));
}
