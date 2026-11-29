// Fristen (JJJJ-MM-TT = Ende dieses Tages in Europe/Berlin), ohne Bibliothek.

const ZONE = "Europe/Berlin";
const fmt = new Intl.DateTimeFormat("en-US", {
  timeZone: ZONE, hourCycle: "h23",
  year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
});

// Abstand Berlin − UTC in ms zum Zeitpunkt t.
function offset(t) {
  const p = Object.fromEntries(fmt.formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  const lokal = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return lokal - Math.floor(t / 1000) * 1000;
}

// Erster Zeitpunkt NACH der Frist (= 00:00 Berliner Zeit am Folgetag), oder null bei ungültigem Datum.
export function fristEnde(datum) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datum ?? "");
  if (!m) return null;
  const mitternachtUtc = Date.UTC(+m[1], +m[2] - 1, +m[3] + 1);
  let t = mitternachtUtc - offset(mitternachtUtc);
  t = mitternachtUtc - offset(t); // zweiter Schritt, falls der Offset an der Grenze wechselt
  return new Date(t);
}

function abgelaufen(datum, jetzt) {
  const ende = fristEnde(datum);
  return ende !== null && jetzt.getTime() >= ende.getTime();
}

export function istAenderbar({ jetzt = new Date(), einstellungen = {} } = {}) {
  return !abgelaufen(einstellungen.aenderungsfrist, jetzt);
}

// { ok:true } | { ok:false, code, error }
export function pruefeFristen({ istBearbeitung, jetzt = new Date(), einstellungen = {} }) {
  if (istBearbeitung && !istAenderbar({ jetzt, einstellungen })) {
    return { ok: false, code: "aenderung_gesperrt", error: "Änderungen sind nicht mehr möglich. Bitte meldet euch direkt bei uns." };
  }
  if (!istBearbeitung && einstellungen.neueNachFrist === false && abgelaufen(einstellungen.rueckmeldefrist, jetzt)) {
    return { ok: false, code: "aenderung_gesperrt", error: "Die Rückmeldefrist ist abgelaufen. Bitte meldet euch direkt bei uns." };
  }
  return { ok: true };
}
