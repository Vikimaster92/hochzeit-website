// Aufruf des Apps-Script-Endpunkts. Wirft bei jedem technischen Fehler.

export const TIMEOUT_MS = 10000;

export async function appsScript(env, payload, { timeoutMs = TIMEOUT_MS } = {}) {
  if (!env.APPS_SCRIPT_URL || !env.APPS_SCRIPT_TOKEN) {
    throw new Error("APPS_SCRIPT_URL oder APPS_SCRIPT_TOKEN fehlt");
  }
  const res = await fetch(env.APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ token: env.APPS_SCRIPT_TOKEN, ...payload }),
    redirect: "follow", // Apps Script antwortet mit 302
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`Apps Script HTTP ${res.status}`);
  const daten = await res.json().catch(() => {
    throw new Error("Apps Script lieferte kein JSON");
  });
  if (!daten || typeof daten !== "object") throw new Error("Apps Script lieferte Unsinn");
  if (daten.ok === false && daten.error !== "not_found") throw new Error(`Apps Script: ${daten.error}`);
  return daten;
}
