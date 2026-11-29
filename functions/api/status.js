// Vorübergehende Einrichtungsprüfung: zeigt nur, OB Variablen gesetzt sind – nie deren Werte.
export async function onRequestGet({ env }) {
  const da = (k) => Boolean(env && typeof env[k] === "string" && env[k].length > 0);
  return new Response(JSON.stringify({
    SITE_PASSWORD: da("SITE_PASSWORD"),
    SESSION_SECRET: da("SESSION_SECRET"),
    APPS_SCRIPT_URL: da("APPS_SCRIPT_URL"),
    APPS_SCRIPT_TOKEN: da("APPS_SCRIPT_TOKEN"),
    // Bremse gegen Passwort-Raten aktiv? (KV-Bindung ZAEHLER vorhanden)
    ZAEHLER: Boolean(env && env.ZAEHLER && typeof env.ZAEHLER.get === "function"),
    variablenNamen: Object.keys(env || {}).filter((k) => k === k.toUpperCase()).sort(),
    // Namen, die es gibt, deren Wert aber leer ist (z. B. nach dem Umbenennen in Cloudflare).
    leereWerte: Object.keys(env || {}).filter((k) => k === k.toUpperCase() && env[k] === "").sort(),
  }), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
