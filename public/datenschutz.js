/*
 * Datenschutz-Seite – kleine eigene Logik (gleiche Sprachwahl wie die Startseite).
 * Texte: window.TEXTE.*.datenschutzSeite (texte.js), Namen/Kontakt: window.INHALT.datenschutz (inhalt.js).
 */
const INHALT = window.INHALT || {};
const TEXTE = window.TEXTE || {};
const SPRACHEN = ["de", "ro", "en"];
const LOCALE = { de: "de-DE", ro: "ro-RO", en: "en-GB" };

let sprache = "de";

const $ = (id) => document.getElementById(id);
const text = (w) => (typeof w === "string" ? w.trim() : w == null ? "" : String(w).trim());

function L(wert) {
  if (wert == null) return "";
  if (typeof wert === "string" || typeof wert === "number") return text(wert);
  for (const k of [sprache, "de", "en", "ro"]) if (typeof wert[k] === "string" && wert[k].trim()) return wert[k].trim();
  return "";
}

function roh(schluessel) {
  const finde = (baum) => schluessel.split(".").reduce((o, k) => (o && typeof o === "object" ? o[k] : undefined), baum);
  const v = finde(TEXTE[sprache]);
  return v !== undefined ? v : finde(TEXTE.de);
}
function t(schluessel, vars) {
  const v = roh(schluessel);
  if (typeof v !== "string") return schluessel;
  return v.replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? String(vars[k]) : m));
}

function el(tag, attrs, kinder) {
  const n = document.createElement(tag);
  Object.entries(attrs || {}).forEach(([k, v]) => {
    if (v == null || v === false) return;
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else n.setAttribute(k, v);
  });
  (kinder || []).forEach((k) => { if (k != null && k !== "") n.appendChild(typeof k === "string" ? document.createTextNode(k) : k); });
  return n;
}

/** Text mit {platzhaltern} (Werte dürfen DOM-Knoten sein) und optional **fettem Anfang**. */
function reich(vorlage, vars) {
  const frag = document.createDocumentFragment();
  let rest = String(vorlage);
  const fett = /^\*\*(.+?)\*\*\s*/.exec(rest);
  if (fett) {
    frag.appendChild(el("strong", { text: fett[1] }));
    frag.appendChild(document.createTextNode(" "));
    rest = rest.slice(fett[0].length);
  }
  rest.split(/(\{\w+\})/).forEach((teil) => {
    const m = /^\{(\w+)\}$/.exec(teil);
    const v = m && vars ? vars[m[1]] : undefined;
    if (v === undefined) frag.appendChild(document.createTextNode(teil));
    else frag.appendChild(typeof v === "string" ? document.createTextNode(v) : v.cloneNode(true));
  });
  return frag;
}

/* ---------- Sprache (wie app.js: ?lang= > Cookie hz_lang > Browsersprache) ---------- */

function cookieLesen(name) {
  const m = document.cookie.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : null;
}
function spracheErmitteln() {
  let p = null;
  try { p = (new URL(window.location.href).searchParams.get("lang") || "").toLowerCase(); } catch (e) { p = null; }
  if (SPRACHEN.includes(p)) return { sprache: p, ausUrl: true };
  const c = cookieLesen("hz_lang");
  if (SPRACHEN.includes(c)) return { sprache: c };
  const l = String(navigator.language || "").toLowerCase();
  return { sprache: l.startsWith("ro") ? "ro" : l.startsWith("de") ? "de" : "en" };
}
function spracheMerken(l) {
  document.cookie = "hz_lang=" + l + "; Path=/; Max-Age=31536000; SameSite=Lax" +
    (window.location.protocol === "https:" ? "; Secure" : "");
}

/* ---------- Darstellung ---------- */

function loeschDatum() {
  const d = new Date(text(INHALT.datum));
  if (isNaN(d.getTime())) return "";
  const z = new Date(d.getTime());
  z.setUTCMonth(z.getUTCMonth() + 3);
  try {
    return new Intl.DateTimeFormat(LOCALE[sprache], { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Berlin" }).format(z);
  } catch (e) {
    return z.toISOString().slice(0, 10);
  }
}

function rendern() {
  document.documentElement.lang = sprache;
  document.querySelectorAll("#sprachwahl [data-lang]").forEach((b) => {
    b.setAttribute("aria-pressed", b.getAttribute("data-lang") === sprache ? "true" : "false");
  });
  document.querySelectorAll("[data-t]").forEach((n) => { n.textContent = t(n.getAttribute("data-t")); });
  document.querySelectorAll("[data-ta]").forEach((n) => {
    n.getAttribute("data-ta").split(";").forEach((paar) => {
      const [attr, k] = paar.split(":").map((s) => s.trim());
      if (attr && k) n.setAttribute(attr, t(k));
    });
  });

  const paar = INHALT.paar || {};
  const n1 = L(paar.name1) || "Vorname";
  const n2 = L(paar.name2) || "Vorname";
  const nachname = L(paar.nachname);
  document.querySelectorAll('[data-paar="initialen"]').forEach((n) => {
    const und = document.createElement("span");
    und.className = "mono-und";
    und.textContent = "&";
    n.textContent = "";
    n.append(n1.charAt(0).toUpperCase(), und, n2.charAt(0).toUpperCase());
  });
  document.querySelectorAll('[data-paar="name1"]').forEach((n) => { n.textContent = n1; });
  document.querySelectorAll('[data-paar="name2"]').forEach((n) => { n.textContent = n2; });
  const seitenTitel = t("meta.titel", { paar: n1 + " & " + n2, nachname: nachname });
  document.title = t("datenschutzSeite.titel") + " · " + seitenTitel;

  const ds = INHALT.datenschutz || {};
  const verantwortlich = L(ds.verantwortlich) || [n1 + " & " + n2, nachname].filter(Boolean).join(" ");
  const kontaktText = L(ds.kontakt) || "[E-Mail folgt]";
  const istMail = /^[^\s@[\]]+@[^\s@[\]]+\.[^\s@[\]]+$/.test(kontaktText);
  const kontakt = istMail ? el("a", { href: "mailto:" + kontaktText, text: kontaktText }) : el("span", { text: kontaktText });
  const datum = loeschDatum();
  const vars = {
    verantwortlich: el("strong", { text: verantwortlich }),
    kontakt,
    loeschdatum: datum ? t("datenschutzSeite.loeschdatum", { datum }) : ""
  };

  const wrap = $("ds-inhalt");
  wrap.textContent = "";
  const abschnitte = roh("datenschutzSeite.abschnitte");
  (Array.isArray(abschnitte) ? abschnitte : []).forEach((a, i) => {
    const sec = el("section", { class: "ds-abschnitt", "aria-labelledby": "ds-" + i });
    sec.appendChild(el("h2", { id: "ds-" + i, text: a.titel }));
    (a.absaetze || []).forEach((p) => sec.appendChild(el("p", {}, [reich(p, vars)])));
    if (a.liste && a.liste.length) {
      sec.appendChild(el("ul", {}, a.liste.map((li) => el("li", {}, [reich(li, vars)]))));
    }
    (a.nachsatz || []).forEach((p) => sec.appendChild(el("p", { class: "ds-nachsatz" }, [reich(p, vars)])));
    wrap.appendChild(sec);
  });
}

function start() {
  const erkannt = spracheErmitteln();
  sprache = erkannt.sprache;
  if (erkannt.ausUrl) spracheMerken(sprache);
  document.querySelectorAll("#sprachwahl [data-lang]").forEach((b) => {
    b.addEventListener("click", () => {
      const l = b.getAttribute("data-lang");
      if (l === sprache) return;
      sprache = l;
      spracheMerken(l);
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.has("lang")) {
          url.searchParams.delete("lang");
          window.history.replaceState(null, "", url.pathname + url.search + url.hash);
        }
      } catch (e) { /* egal */ }
      rendern();
    });
  });
  rendern();
}

start();
