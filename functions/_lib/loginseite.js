// Dreisprachige Login-Seite (de, ro, en) und Sprachwahl.
import { sicheresZiel } from "./auth.js";

export const SPRACHEN = ["de", "ro", "en"];
export const LANG_COOKIE = "hz_lang";

export const TEXTE = {
  de: {
    titel: "Unsere Hochzeit",
    hinweis: "Bitte gebt das Passwort aus eurer Einladung ein.",
    label: "Passwort",
    button: "Weiter",
    fehler: "Das Passwort stimmt leider nicht.",
    sprache: "Sprache",
  },
  ro: {
    titel: "Nunta noastră",
    hinweis: "Vă rugăm să introduceți parola din invitație.",
    label: "Parolă",
    button: "Continuă",
    fehler: "Parola nu este corectă.",
    sprache: "Limba",
  },
  en: {
    titel: "Our Wedding",
    hinweis: "Please enter the password from your invitation.",
    label: "Password",
    button: "Continue",
    fehler: "Sorry, that password is not correct.",
    sprache: "Language",
  },
};

export function gueltigeSprache(s) {
  return SPRACHEN.includes(s) ? s : null;
}

// Accept-Language: erste unterstützte Sprache nach Gewichtung, sonst en.
export function spracheAusHeader(header) {
  const tags = String(header || "")
    .split(",")
    .map((teil, i) => {
      const [tag, ...params] = teil.trim().toLowerCase().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { tag, q: q ? Number(q.slice(2)) || 0 : 1, i };
    })
    .filter((x) => x.tag && x.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i);
  for (const { tag } of tags) {
    const basis = tag.split("-")[0];
    if (SPRACHEN.includes(basis)) return basis;
  }
  return "en";
}

// Reihenfolge: ?lang= > Cookie hz_lang > Accept-Language.
export function spracheWaehlen(request, cookieWert) {
  return (
    gueltigeSprache(new URL(request.url).searchParams.get("lang")) ||
    gueltigeSprache(cookieWert) ||
    spracheAusHeader(request.headers.get("Accept-Language"))
  );
}

export function langCookieHeader(sprache, url) {
  const host = new URL(url).hostname;
  const secure = host === "localhost" || host === "127.0.0.1" ? "" : " Secure;";
  return `${LANG_COOKIE}=${sprache};${secure} SameSite=Lax; Path=/; Max-Age=31536000`;
}

// Entfernt ?lang aus einem Pfad (damit es nicht in next landet).
export function ohneLang(pfad) {
  const u = new URL(pfad, "http://x");
  u.searchParams.delete("lang");
  return u.pathname + u.search + u.hash;
}

function mitLang(pfad, sprache) {
  const u = new URL(pfad, "http://x");
  u.searchParams.set("lang", sprache);
  return u.pathname + u.search;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export function loginSeite({ sprache = "de", siteTitel, next = "/", fehler = false, head = false, headers = {} } = {}) {
  const lang = gueltigeSprache(sprache) || "de";
  const tx = TEXTE[lang];
  const t = escapeHtml(siteTitel || tx.titel);
  const ziel = ohneLang(sicheresZiel(next));
  const umschalter = SPRACHEN.map((s) =>
    s === lang
      ? `<span aria-current="true">${s.toUpperCase()}</span>`
      : `<a href="${escapeHtml(mitLang(ziel, s))}" hreflang="${s}" lang="${s}">${s.toUpperCase()}</a>`,
  ).join('<span aria-hidden="true"> · </span>');

  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${t}</title>
<style>
@font-face{font-family:"Cormorant Garamond";font-weight:500;font-style:normal;font-display:swap;src:url(/fonts/cormorant-garamond-latin-500-normal.woff2) format("woff2")}
@font-face{font-family:"Cormorant Garamond";font-weight:600;font-style:normal;font-display:swap;src:url(/fonts/cormorant-garamond-latin-600-normal.woff2) format("woff2")}
@font-face{font-family:"Cormorant Garamond";font-weight:500;font-style:italic;font-display:swap;src:url(/fonts/cormorant-garamond-latin-500-italic.woff2) format("woff2")}
:root{--bg:#faf7f2;--surface:#fff;--text:#2b2a28;--muted:#6f6a62;--accent:#8a6f4d;--accent-strong:#6d5639;--line:#e6dfd3;--error:#a3362b;--ok:#3f6b47}
*{box-sizing:border-box}
html,body{margin:0;min-height:100%}
body{min-height:100vh;min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:24px 16px;background:var(--bg);color:var(--text);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{width:100%;max-width:400px;background:var(--surface);border:1px solid var(--line);border-radius:4px;padding:48px 32px 40px;text-align:center;box-shadow:0 20px 50px -30px rgba(60,45,25,.35)}
.zier{display:flex;align-items:center;gap:12px;color:var(--accent);margin:0 auto 20px;max-width:160px}
.zier::before,.zier::after{content:"";flex:1;height:1px;background:var(--line)}
h1{font-family:"Cormorant Garamond",Georgia,serif;font-weight:500;font-size:2.4rem;line-height:1.15;margin:0 0 12px;letter-spacing:.01em}
p{color:var(--muted);margin:0 0 28px}
label{display:block;text-align:left;font-size:.875rem;color:var(--muted);margin-bottom:6px}
input{width:100%;font:inherit;font-size:1rem;padding:12px 14px;border:1px solid var(--line);border-radius:4px;background:var(--bg);color:var(--text)}
input:focus{outline:2px solid var(--accent);outline-offset:1px;background:var(--surface)}
input[aria-invalid=true]{border-color:var(--error)}
.fehler{color:var(--error);font-size:.9rem;text-align:left;margin:8px 0 0}
button{margin-top:20px;width:100%;font:inherit;font-weight:600;letter-spacing:.06em;text-transform:uppercase;font-size:.85rem;padding:14px;border:0;border-radius:4px;background:var(--accent);color:#fff;cursor:pointer}
button:hover,button:focus-visible{background:var(--accent-strong)}
button:focus-visible{outline:2px solid var(--accent-strong);outline-offset:2px}
nav{font-size:.8rem;letter-spacing:.1em;color:var(--muted)}
nav a{color:var(--accent-strong);text-decoration:none;padding:6px 4px}
nav a:hover,nav a:focus-visible{text-decoration:underline}
nav [aria-current]{color:var(--text);font-weight:600;padding:6px 4px}
@media (max-width:420px){main{padding:40px 22px 32px}h1{font-size:2rem}}
</style>
</head>
<body>
<main>
<div class="zier" aria-hidden="true">&#10086;</div>
<h1>${t}</h1>
<p>${tx.hinweis}</p>
<form method="post" action="/api/login">
<input type="hidden" name="next" value="${escapeHtml(ziel)}">
<input type="hidden" name="lang" value="${lang}">
<label for="password">${tx.label}</label>
<input id="password" name="password" type="password" autocomplete="current-password" required autofocus${fehler ? ' aria-invalid="true" aria-describedby="fehler"' : ""}>
${fehler ? `<p class="fehler" id="fehler" role="alert">${tx.fehler}</p>` : ""}
<button type="submit">${tx.button}</button>
</form>
</main>
<nav aria-label="${tx.sprache}">${umschalter}</nav>
</body>
</html>`;
  return new Response(head ? null : html, {
    status: 401,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Content-Language": lang, ...headers },
  });
}
