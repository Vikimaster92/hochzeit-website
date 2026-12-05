/*
 * Hochzeitswebsite – Darstellung, Sprachwahl und Rückmeldeformular.
 * Inhalte: window.INHALT (inhalt.js), Oberflächentexte: window.TEXTE (texte.js),
 * Fristen: einstellungen.js. Hier muss das Brautpaar nichts ändern.
 */
import { EINSTELLUNGEN } from "/einstellungen.js";
import * as K4 from "/k4.js";

const INHALT = window.INHALT || {};
const TEXTE = window.TEXTE || {};
const ST = EINSTELLUNGEN || {};

const SPRACHEN = ["de", "ro", "en"];
const LOCALE = { de: "de-DE", ro: "ro-RO", en: "en-GB" };
const ZEITZONE = "Europe/Berlin";
const SPEICHER_SCHLUESSEL = "hz_rsvp_id";
const ID_MUSTER = /^[0-9a-f]{32}$/;
const MAX_PERSONEN_GRENZE = 12;
const HAUPTGAENGE = Array.isArray(EINSTELLUNGEN && EINSTELLUNGEN.hauptgaenge) ? EINSTELLUNGEN.hauptgaenge : [];
const ALTERSGRUPPEN = Array.isArray(EINSTELLUNGEN && EINSTELLUNGEN.altersgruppen) && EINSTELLUNGEN.altersgruppen.length
  ? EINSTELLUNGEN.altersgruppen
  : [{ id: "erwachsen", name: { de: "Erwachsene Person", ro: "Adult", en: "Adult" } }];
const ALTER_STANDARD = ALTERSGRUPPEN.some((a) => a.id === "erwachsen") ? "erwachsen" : ALTERSGRUPPEN[0].id;
const KLEINKIND = "0-2";
const KINDERALTER = "3-10";
const KINDERMENUE = "kinder";

let sprache = "de";

/* =========================================================
   Hilfsfunktionen
   ========================================================= */

const $ = (id) => document.getElementById(id);

function text(wert) {
  return typeof wert === "string" ? wert.trim() : (wert == null ? "" : String(wert).trim());
}

/** Inhaltswert aus inhalt.js: String (alle Sprachen) oder { de, ro, en } (Fallback: Deutsch). */
function L(wert) {
  if (wert == null) return "";
  if (typeof wert === "string" || typeof wert === "number") return text(wert);
  if (typeof wert === "object") {
    for (const k of [sprache, "de", "en", "ro"]) {
      if (typeof wert[k] === "string" && wert[k].trim()) return wert[k].trim();
    }
  }
  return "";
}

function nachschlagen(baum, schluessel) {
  return schluessel.split(".").reduce((o, k) => (o && typeof o === "object" ? o[k] : undefined), baum);
}

function ersetzen(vorlage, vars) {
  return String(vorlage).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? String(vars[k]) : m));
}

/** Oberflächentext aus texte.js (Fallback: Deutsch, dann der Schlüssel selbst). */
function t(schluessel, vars) {
  let v = nachschlagen(TEXTE[sprache], schluessel);
  if (typeof v !== "string") v = nachschlagen(TEXTE.de, schluessel);
  if (typeof v !== "string") return schluessel;
  return ersetzen(v, vars);
}

/** Mengentext nach den Pluralregeln der Sprache ({ one, few, other }). */
function tn(schluessel, n, vars) {
  let obj = nachschlagen(TEXTE[sprache], schluessel);
  if (!obj || typeof obj !== "object") obj = nachschlagen(TEXTE.de, schluessel) || {};
  let kat = "other";
  try { kat = new Intl.PluralRules(LOCALE[sprache]).select(n); } catch (e) { kat = n === 1 ? "one" : "other"; }
  const v = obj[kat] != null ? obj[kat] : obj.other;
  return ersetzen(v == null ? "" : v, Object.assign({ n: n }, vars));
}

/** Erzeugt ein Element. Inhalte werden ausschließlich als Text gesetzt (kein innerHTML → sicher escaped). */
function el(tag, attrs, kinder) {
  const node = document.createElement(tag);
  if (attrs) {
    Object.keys(attrs).forEach((k) => {
      const v = attrs[k];
      if (v == null || v === false) return;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else node.setAttribute(k, v === true ? "" : v);
    });
  }
  (kinder || []).forEach((kind) => {
    if (kind == null || kind === "") return;
    node.appendChild(typeof kind === "string" ? document.createTextNode(kind) : kind);
  });
  return node;
}

/** Nur sichere Link-Ziele zulassen. */
function sichereUrl(url) {
  const u = text(url);
  if (!u) return "";
  if (/^(https?:|mailto:|tel:)/i.test(u) || (u.charAt(0) === "/" && u.charAt(1) !== "/")) return u;
  return "";
}

const telLink = (nummer) => "tel:" + text(nummer).replace(/[^\d+]/g, "");

/** Text mit Absätzen (\n\n) und Zeilenumbrüchen (\n, per CSS pre-line). */
function absaetze(wert) {
  const frag = document.createDocumentFragment();
  text(wert).split(/\n\s*\n/).forEach((abs) => {
    if (abs.trim()) frag.appendChild(el("p", { class: "mehrzeilig", text: abs.trim() }));
  });
  return frag;
}

function zeigen(node, sichtbar) { if (node) node.hidden = !sichtbar; }

function speicherLesen() {
  try { return window.localStorage.getItem(SPEICHER_SCHLUESSEL); } catch (e) { return null; }
}
function speicherSchreiben(wert) {
  try {
    if (wert) window.localStorage.setItem(SPEICHER_SCHLUESSEL, wert);
    else window.localStorage.removeItem(SPEICHER_SCHLUESSEL);
  } catch (e) { /* privates Fenster o. ä. */ }
}

const grossAnfang = (s) => (s ? s.charAt(0).toLocaleUpperCase(LOCALE[sprache]) + s.slice(1) : s);

/* =========================================================
   Datum & Fristen
   ========================================================= */

function parseDatum(wert) {
  const s = text(wert);
  if (!s) return null;
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

/** Zeitpunkt „JJJJ-MM-TT hh:mm:ss“ in deutscher Zeit (Europe/Berlin) als Date. */
function berlinZeit(tag, h, m, s) {
  const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text(tag));
  if (!r) return null;
  const naiv = Date.UTC(+r[1], +r[2] - 1, +r[3], h, m, s);
  try {
    const teile = new Intl.DateTimeFormat("en-US", {
      timeZone: ZEITZONE, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit"
    }).formatToParts(new Date(naiv)).reduce((o, p) => { o[p.type] = p.value; return o; }, {});
    const wand = Date.UTC(+teile.year, +teile.month - 1, +teile.day, +teile.hour % 24, +teile.minute, +teile.second);
    return new Date(naiv - (wand - naiv));
  } catch (e) {
    return new Date(+r[1], +r[2] - 1, +r[3], h, m, s);
  }
}
const tagesEnde = (tag) => berlinZeit(tag, 23, 59, 59);
const tagesBeginn = (tag) => berlinZeit(tag, 0, 0, 0);

/**
 * Vorschau: ?heute=JJJJ-MM-TT verschiebt die „gefühlte“ Zeit auf diesen Tag (gleiche Uhrzeit).
 * Wirkt NUR auf Countdown und Fotoalbum – nie auf die Fristen (die prüft ohnehin der Server).
 */
let heuteVersatz = null;
function anzeigeJetzt() {
  if (heuteVersatz === null) {
    heuteVersatz = 0;
    let p = null;
    try { p = new URL(window.location.href).searchParams.get("heute"); } catch (e) { p = null; }
    const ziel = p ? tagesBeginn(p) : null;
    const heute = tagesBeginn(berlinTag(new Date()));
    if (ziel && heute) heuteVersatz = ziel.getTime() - heute.getTime();
  }
  return Date.now() + heuteVersatz;
}

/** Kalendertag (JJJJ-MM-TT) eines Zeitpunkts in deutscher Zeit. */
function berlinTag(d) {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: ZEITZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  } catch (e) {
    return d.toISOString().slice(0, 10);
  }
}

function fmt(d, optionen) {
  try {
    return new Intl.DateTimeFormat(LOCALE[sprache], Object.assign({ timeZone: ZEITZONE }, optionen)).format(d);
  } catch (e) {
    return new Intl.DateTimeFormat(LOCALE[sprache], optionen).format(d);
  }
}
const datumLang = (d) => fmt(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const datumMittel = (d) => fmt(d, { day: "numeric", month: "long", year: "numeric" });
const uhrzeit = (d) => t("allgemein.uhrzeit", { zeit: fmt(d, { hour: "2-digit", minute: "2-digit" }) });

/** Reiner Kalendertag ("2027-03-01") in der aktuellen Sprache, ohne Zeitzonenverschiebung. */
function tagText(wert) {
  const s = text(wert);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return s;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12));
  return new Intl.DateTimeFormat(LOCALE[sprache], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d);
}

let serverGesperrt = false; // Server meldete „aenderung_gesperrt“ (seine Uhr ist maßgeblich)

function fristen() {
  const jetzt = Date.now();
  const rueck = tagesEnde(ST.rueckmeldefrist);
  const aend = tagesEnde(ST.aenderungsfrist) || rueck;
  const rueckVorbei = serverGesperrt || (!!rueck && jetzt > rueck.getTime());
  const aenderungVorbei = serverGesperrt || (!!aend && jetzt > aend.getTime());
  return {
    rueckVorbei,
    aenderungVorbei,
    neuErlaubt: !rueckVorbei || ST.neueNachFrist === true,
    eineFrist: !ST.aenderungsfrist || ST.aenderungsfrist === ST.rueckmeldefrist
  };
}

/* =========================================================
   Sprache
   ========================================================= */

function cookieLesen(name) {
  const m = document.cookie.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : null;
}

/** ?lang= > Cookie hz_lang > Browsersprache (ro*→ro, de*→de, sonst en). */
function spracheErmitteln() {
  let p = null;
  try { p = new URL(window.location.href).searchParams.get("lang"); } catch (e) { p = null; }
  p = p ? p.toLowerCase() : null;
  if (SPRACHEN.indexOf(p) !== -1) return { sprache: p, ausUrl: true };
  const c = cookieLesen("hz_lang");
  if (SPRACHEN.indexOf(c) !== -1) return { sprache: c };
  const l = String(navigator.language || "").toLowerCase();
  if (l.indexOf("ro") === 0) return { sprache: "ro" };
  if (l.indexOf("de") === 0) return { sprache: "de" };
  return { sprache: "en" };
}

function spracheMerken(l) {
  document.cookie = "hz_lang=" + l + "; Path=/; Max-Age=31536000; SameSite=Lax" +
    (window.location.protocol === "https:" ? "; Secure" : "");
}

/** Bezeichnung aus einstellungen.js, z. B. einstellung("hauptgaenge", "fisch", "name"). */
function einstellung(liste, id, feld) {
  const quelle = liste === "hauptgaenge" ? HAUPTGAENGE : ALTERSGRUPPEN;
  const eintrag = quelle.find((x) => x && x.id === id);
  return eintrag ? L(eintrag[feld || "name"]) : "";
}

/** Setzt alle statischen Texte (data-t), Bezeichnungen aus einstellungen.js (data-st="liste:id:feld")
 *  und übersetzten Attribute (data-ta="attr:schlüssel;…"). */
function texteAnwenden(wurzel) {
  wurzel.querySelectorAll("[data-t]").forEach((n) => { n.textContent = t(n.getAttribute("data-t")); });
  wurzel.querySelectorAll("[data-st]").forEach((n) => {
    const [liste, id, feld] = n.getAttribute("data-st").split(":");
    n.textContent = einstellung(liste, id, feld);
  });
  // Text mit eingebettetem Link: Platzhalter {link} in der Vorlage wird zum <a>
  wurzel.querySelectorAll("[data-mit-link]").forEach((n) => {
    const teile = t(n.getAttribute("data-mit-link"), { link: "\u0000" }).split("\u0000");
    n.textContent = "";
    n.appendChild(document.createTextNode(teile[0]));
    if (teile.length > 1) {
      n.appendChild(el("a", { href: n.getAttribute("data-link-href"), text: t(n.getAttribute("data-link-text")) }));
      n.appendChild(document.createTextNode(teile.slice(1).join("")));
    }
  });
  wurzel.querySelectorAll("[data-ta]").forEach((n) => {
    n.getAttribute("data-ta").split(";").forEach((paar) => {
      const [attr, schluessel] = paar.split(":").map((s) => s.trim());
      if (attr && schluessel) n.setAttribute(attr, t(schluessel));
    });
  });
}

function spracheSetzen(l, optionen) {
  sprache = SPRACHEN.indexOf(l) !== -1 ? l : "de";
  document.documentElement.lang = sprache;
  document.querySelectorAll("#sprachwahl [data-lang]").forEach((b) => {
    b.setAttribute("aria-pressed", b.getAttribute("data-lang") === sprache ? "true" : "false");
  });
  if (optionen && optionen.merken) spracheMerken(sprache);
  if (optionen && optionen.urlBereinigen) {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has("lang")) {
        url.searchParams.delete("lang");
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
    } catch (e) { /* egal */ }
  }
}

function initSprachwahl() {
  document.querySelectorAll("#sprachwahl [data-lang]").forEach((b) => {
    b.addEventListener("click", () => {
      const l = b.getAttribute("data-lang");
      if (l === sprache) return;
      spracheSetzen(l, { merken: true, urlBereinigen: true });
      allesRendern();
    });
  });
}

/* =========================================================
   Seite rendern
   ========================================================= */

const hochzeit = parseDatum(INHALT.datum);

function renderPaar() {
  const paar = INHALT.paar || {};
  const n1 = L(paar.name1) || "Vorname";
  const n2 = L(paar.name2) || "Vorname";
  const nachname = L(paar.nachname);
  document.querySelectorAll('[data-paar="name1"]').forEach((n) => { n.textContent = n1; });
  document.querySelectorAll('[data-paar="name2"]').forEach((n) => { n.textContent = n2; });
  const i1 = n1.charAt(0).toUpperCase();
  const i2 = n2.charAt(0).toUpperCase();
  document.querySelectorAll('[data-paar="initialen"]').forEach((n) => {
    n.textContent = "";
    n.appendChild(document.createTextNode(i1));
    n.appendChild(el("span", { class: "mono-und", text: "&" }));
    n.appendChild(document.createTextNode(i2));
  });
  document.querySelectorAll('[data-paar="initiale1"]').forEach((n) => { n.textContent = i1; });
  document.querySelectorAll('[data-paar="initiale2"]').forEach((n) => { n.textContent = i2; });
  document.title = t("meta.titel", { paar: n1 + " & " + n2, nachname: nachname });
}

/** Zustand des Fotoalbums: vor dem Stichtag nur Hinweis, ab dann Button (wenn ein Link gesetzt ist). */
function fotoStatus() {
  const f = INHALT.fotos;
  if (!f || typeof f !== "object") return null;
  const abTag = text(f.abDatum) || (hochzeit ? berlinTag(hochzeit) : "");
  const ab = tagesBeginn(abTag);
  const offen = !ab || anzeigeJetzt() >= ab.getTime();
  const link = sichereUrl(f.link);
  // Ab dem Hochzeitstag wird das Album auch oben (Startansicht, Kopfzeile) hervorgehoben –
  // die Seite wird während der Feier vor allem am Handy genutzt.
  return { offen, link, hervorheben: offen && !!link };
}

function renderHero() {
  const d = hochzeit;
  const datumNode = $("hero-datum");
  const ort = L(INHALT.ortKurz);
  if (d) {
    datumNode.textContent = grossAnfang(datumLang(d));
    datumNode.setAttribute("datetime", text(INHALT.datum));
    $("footer-datum").textContent = datumMittel(d) + (ort ? " · " + ort : "");
  }
  // Uhrzeit und Ort als eigene Teile: mobil untereinander, breit mit „·“ getrennt
  const teile = [d ? uhrzeit(d) : ""].concat(ort.split(/\s+·\s+/)).filter(Boolean);
  const ortNode = $("hero-ort");
  ortNode.textContent = "";
  teile.forEach((x) => ortNode.appendChild(el("span", { class: "hero-ort-teil", text: x })));
  zeigen(ortNode, teile.length > 0);

  // Aktionen im Hero: Rückmelden (solange möglich) und am Hochzeitstag das Fotoalbum
  const fr = fristen();
  zeigen($("hero-cta"), fr.neuErlaubt || !fr.aenderungVorbei);
  const fs = fotoStatus();
  const fotoBtn = $("hero-fotos");
  if (fs && fs.hervorheben) {
    fotoBtn.href = fs.link;
    fotoBtn.hidden = false;
  } else {
    fotoBtn.hidden = true;
  }
  const navFotos = document.querySelector('[data-nav="fotos"]');
  if (navFotos) navFotos.classList.toggle("nav-hervor", !!(fs && fs.hervorheben));
  const kopfFotos = $("header-fotos");
  if (kopfFotos) {
    kopfFotos.hidden = !(fs && fs.hervorheben);
    if (fs && fs.hervorheben) kopfFotos.href = fs.link;
  }
  document.body.classList.toggle("fotos-aktiv", !!(fs && fs.hervorheben));

  countdownTick();
}

let countdownTimer = null;
function countdownTick() {
  if (!hochzeit) return false;
  const box = $("countdown");
  const vorbei = $("countdown-vorbei");
  const jetzt = anzeigeJetzt();
  const diff = hochzeit.getTime() - jetzt;
  if (diff <= 0) {
    box.hidden = true;
    const amTag = berlinTag(new Date(jetzt)) === berlinTag(hochzeit);
    const tage = Math.max(1, Math.floor((tagesBeginn(berlinTag(new Date(jetzt))).getTime() - tagesBeginn(berlinTag(hochzeit)).getTime()) / 86400000));
    vorbei.textContent = amTag ? t("hero.heute") : tn("hero.seit", tage) + " " + t("hero.vorbei");
    vorbei.hidden = false;
    return false;
  }
  const min = Math.floor(diff / 60000);
  const werte = { tage: Math.floor(min / 1440), stunden: Math.floor((min % 1440) / 60), minuten: min % 60 };
  const einheit = { tage: "tag", stunden: "stunde", minuten: "minute" };
  Object.keys(werte).forEach((k) => {
    document.querySelector('[data-cd="' + k + '"]').textContent = String(werte[k]);
    document.querySelector('[data-cd-label="' + k + '"]').textContent = tn("einheit." + einheit[k], werte[k]);
  });
  $("countdown-text").textContent = t("hero.noch", {
    tage: tn("einheit.tagSatz", werte.tage),
    stunden: tn("einheit.stundeSatz", werte.stunden),
    minuten: tn("einheit.minuteSatz", werte.minuten)
  });
  box.hidden = false;
  return true;
}
function startCountdown() {
  if (countdownTick() && !countdownTimer) {
    countdownTimer = setInterval(() => {
      if (!countdownTick()) { clearInterval(countdownTimer); countdownTimer = null; renderHero(); }
    }, 15000);
  }
}

/* ---------- Save-the-Date-Video (optional) ---------- */

function videoGewuenscht() {
  const v = INHALT.video;
  if (!v || typeof v !== "object" || !sichereUrl(v.datei)) return false;
  let p = null;
  try { p = new URL(window.location.href).searchParams.get("video"); } catch (e) { p = null; }
  if (p === "0") return false;
  if (p === "1") return true;
  return v.anzeigen === true;
}

function videoPlatzhalter() {
  return el("div", { class: "video-platzhalter" }, [
    el("span", { class: "video-play", "aria-hidden": "true" }),
    el("span", { class: "video-folgt", "data-t": "video.folgt", text: t("video.folgt") })
  ]);
}

/** Prüft, ob eine Datei wirklich existiert (Cloudflare liefert bei fehlenden Dateien sonst index.html). */
async function dateiDa(url, typPraefix) {
  try {
    const res = await fetch(url, { method: "HEAD", credentials: "same-origin" });
    return res.ok && String(res.headers.get("content-type") || "").indexOf(typPraefix) === 0;
  } catch (e) {
    return false;
  }
}

async function initVideo() {
  const abschnitt = $("video");
  if (!videoGewuenscht()) { abschnitt.hidden = true; return; }
  const v = INHALT.video;
  const rahmen = $("video-rahmen");
  rahmen.textContent = "";
  rahmen.appendChild(videoPlatzhalter());
  abschnitt.hidden = false;
  renderVideoTexte();

  const datei = sichereUrl(v.datei);
  const poster = sichereUrl(v.poster);
  if (!(await dateiDa(datei, "video/"))) return;
  const posterOk = poster ? await dateiDa(poster, "image/") : false;
  const typ = /\.webm$/i.test(datei) ? "video/webm" : (/\.mov$/i.test(datei) ? "video/quicktime" : "video/mp4");
  const video = el("video", { controls: true, preload: "metadata", playsinline: true, poster: posterOk ? poster : null }, [
    el("source", { src: datei, type: typ }),
    el("p", { "data-t": "video.fallback", text: t("video.fallback") })
  ]);
  video.muted = true;
  const ton = $("video-ton");
  const zurueck = () => { rahmen.textContent = ""; rahmen.appendChild(videoPlatzhalter()); ton.hidden = true; };
  video.addEventListener("error", zurueck);
  video.querySelector("source").addEventListener("error", zurueck);
  rahmen.textContent = "";
  rahmen.appendChild(video);
  ton.hidden = false;
  ton.addEventListener("click", () => {
    video.muted = !video.muted;
    if (!video.muted && video.paused) video.play().catch(() => {});
  });
  video.addEventListener("volumechange", renderVideoTexte);
  videoAutomatik(video);
  renderVideoTexte();
}

/** Spielt das Video stumm ab, sobald es gut sichtbar ist, und hält es an, wenn es aus dem Blick gerät.
 *  Browser erlauben den Selbststart nur ohne Ton – den Ton schaltet der Gast per Knopf ein. */
function videoAutomatik(video) {
  const ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (ruhig || typeof IntersectionObserver !== "function") return;
  let vonHand = false;      // der Gast hat selbst angehalten – dann nicht wieder von allein starten
  let automatisch = false;  // die nächste Pause stammt von uns, nicht vom Gast
  video.addEventListener("pause", () => { if (!automatisch && !video.ended) vonHand = true; automatisch = false; });
  video.addEventListener("play", () => { vonHand = false; });
  new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && e.intersectionRatio >= 0.6) {
      if (video.paused && !vonHand && !video.ended) video.play().catch(() => {});
    } else if (!video.paused) {
      automatisch = true;
      video.pause();
    }
  }), { threshold: [0, 0.6] }).observe(video);
}

function renderVideoTexte() {
  const v = INHALT.video || {};
  const titel = L(v.titel);
  $("video-titel").textContent = titel;
  $("video-titel").hidden = !titel;
  const video = $("video-rahmen").querySelector("video");
  if (video) video.setAttribute("aria-label", titel || t("video.folgt"));
  const ton = $("video-ton");
  if (ton && video) {
    ton.textContent = t(video.muted ? "video.tonAn" : "video.tonAus");
    ton.setAttribute("aria-pressed", video.muted ? "false" : "true");
  }
  $("video-buehne").classList.toggle("video-hoch", v.hochformat === true);
}

function leeren(id) {
  const n = $(id);
  n.textContent = "";
  n.classList.remove("karten-raster-1");
  return n;
}

function renderBegruessung() {
  const wrap = leeren("begruessung-text");
  const txt = L(INHALT.begruessung);
  if (txt) wrap.appendChild(absaetze(txt));
  zeigen($("begruessung"), !!txt);
}

/** Zeichnung aus index.html (<symbol id="icon-…">) als dekoratives SVG. */
const SVG_NS = "http://www.w3.org/2000/svg";
function symbolSvg(id, klasse) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", klasse);
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", "#" + id);
  svg.appendChild(use);
  return svg;
}
const ABLAUF_ICONS = ["ankunft", "trauung", "sekt", "torte", "platz", "essen", "tanz", "snack", "ende"];

function renderAblauf() {
  const ol = leeren("ablauf-liste");
  const liste = Array.isArray(INHALT.ablauf) ? INHALT.ablauf.filter((p) => p && (L(p.titel) || L(p.zeit))) : [];
  liste.forEach((p, i) => {
    // zeit: Uhrzeit „18:30“ oder Text wie { de: "Später am Abend", … }
    const zeit = L(p.zeit);
    const istUhrzeit = /^\d{1,2}[:.]\d{2}$/.test(zeit);
    const icon = text(p.icon).toLowerCase();
    // Medaillon mit Zeichnung (inhalt.js → icon); ohne bekanntes icon eine Raute
    const medaillon = el("div", { class: "zeitstrahl-medaillon" }, [
      ABLAUF_ICONS.indexOf(icon) !== -1 ? symbolSvg("icon-" + icon, "zeitstrahl-icon") : el("span", { class: "zeitstrahl-raute" })
    ]);
    // hervorheben: true → etwas größer (z. B. Trauung, Eröffnungstanz)
    ol.appendChild(el("li", {
      class: "zeitstrahl-punkt" + (p.hervorheben === true ? " zeitstrahl-hervor" : "") + (i % 2 ? " zeitstrahl-rechts" : " zeitstrahl-links")
    }, [
      el("div", { class: "zeitstrahl-zeit" + (istUhrzeit ? "" : " zeitstrahl-zeit-text") },
        zeit ? [istUhrzeit ? el("time", { text: zeit }) : el("span", { text: zeit })] : []),
      medaillon,
      el("div", { class: "zeitstrahl-inhalt" }, [
        el("h3", { text: L(p.titel) }),
        L(p.ort) ? el("p", { class: "zeitstrahl-ort", text: L(p.ort) }) : null,
        L(p.beschreibung) ? el("p", { class: "mehrzeilig", text: L(p.beschreibung) }) : null
      ])
    ]));
  });
  return liste.length > 0;
}

function linkAussen(url, beschriftung, klasse) {
  const u = sichereUrl(url);
  if (!u) return null;
  const extern = /^https?:/i.test(u);
  return el("a", {
    href: u,
    class: klasse || "karte-link",
    target: extern ? "_blank" : null,
    rel: extern ? "noopener noreferrer" : null
  }, [beschriftung, extern ? el("span", { class: "visually-hidden", text: t("allgemein.neuerTab") }) : null]);
}

/** Ort: Name, Adresse, „Route planen“ + „Adresse kopieren“, optional Fotos der Location. */
function renderOrte() {
  const wrap = leeren("orte-liste");
  const alle = Array.isArray(INHALT.orte) ? INHALT.orte : [];
  const orte = alle.filter((o) => o && L(o.name));
  orte.forEach((o) => {
    const name = L(o.name);
    const adresse = L(o.adresse);
    const status = el("p", { class: "ort-status", role: "status", "aria-live": "polite" });
    const adressNode = adresse ? el("address", { class: "ort-adresse mehrzeilig", text: adresse }) : null;
    const kopieren = adresse ? el("button", { type: "button", class: "button button-sekundaer" }, [t("info.adresseKopieren")]) : null;
    if (kopieren) kopieren.addEventListener("click", () => adresseKopieren(name + "\n" + adresse, adressNode, status));
    const route = linkAussen(o.karteUrl, t("info.karte"), "button button-primary");
    wrap.appendChild(el("article", { class: "ort" }, [
      symbolSvg("berge", "ort-illustration"),
      el("h3", { class: "ort-name", text: name }),
      adressNode,
      L(o.hinweis) ? el("p", { class: "ort-hinweis mehrzeilig", text: L(o.hinweis) }) : null,
      (route || kopieren) ? el("div", { class: "ort-aktionen" }, [route, kopieren]) : null,
      kopieren ? status : null
    ]));
    const fotos = ortFotoBlock(alle.indexOf(o));
    if (fotos) wrap.appendChild(fotos);
  });
  return orte.length > 0;
}

async function adresseKopieren(wert, adressNode, status) {
  let ok = false;
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(wert); ok = true; }
  } catch (e) { ok = false; }
  if (!ok && adressNode) {
    // Ersatz: Adresse markieren, damit sie von Hand kopiert werden kann
    try {
      const r = document.createRange();
      r.selectNodeContents(adressNode);
      const s = window.getSelection();
      s.removeAllRanges();
      s.addRange(r);
      ok = document.execCommand && document.execCommand("copy");
    } catch (e) { ok = false; }
  }
  status.textContent = t(ok ? "info.adresseKopiert" : "info.adresseFehler");
  status.classList.toggle("ort-status-fehler", !ok);
}

function zeile(label, wert) {
  return el("div", { class: "info-zeile" }, [el("dt", { text: label }), el("dd", {}, [wert])]);
}

/** Kleine Bildreihe auf der Hotelkarte (hotels[].bilder: Dateistämme oder { datei, alt }); fehlende Dateien fallen weg. */
function hotelBilder(h) {
  const liste = (Array.isArray(h.bilder) ? h.bilder : []).map((b) => (typeof b === "string" ? { datei: b } : b)).filter((b) => b && bildStamm(b.datei)).slice(0, 4);
  if (!liste.length) return null;
  const reihe = el("div", { class: "hotel-bilder" });
  liste.forEach((b) => {
    const stamm = bildStamm(b.datei);
    const img = el("img", { src: bildUrl(stamm, BILD_BREITEN[0]), srcset: bildSrcset(stamm), sizes: "(min-width: 700px) 220px, 45vw", alt: L(b.alt) || L(h.name), loading: "lazy", decoding: "async" });
    img.addEventListener("error", () => { img.remove(); if (!reihe.childNodes.length) reihe.remove(); }, { once: true });
    reihe.appendChild(img);
  });
  return reihe;
}

function renderHotels() {
  const wrap = leeren("hotels-liste");
  const hotels = Array.isArray(INHALT.hotels) ? INHALT.hotels.filter((h) => h && L(h.name)) : [];
  hotels.sort((a, b) => (L(b.kontingent) ? 1 : 0) - (L(a.kontingent) ? 1 : 0));
  hotels.forEach((h) => {
    const dl = el("dl", { class: "info-liste" });
    if (L(h.entfernung)) dl.appendChild(zeile(t("info.entfernung"), L(h.entfernung)));
    if (L(h.preis)) dl.appendChild(zeile(t("info.preis"), L(h.preis)));
    if (L(h.stichwort)) dl.appendChild(zeile(t("info.stichwort"), el("strong", { text: L(h.stichwort) })));
    if (L(h.buchenBis)) dl.appendChild(zeile(t("info.buchenBis"), tagText(L(h.buchenBis))));
    if (text(h.telefon)) dl.appendChild(zeile(t("info.telefon"), el("a", { href: telLink(h.telefon), text: text(h.telefon) })));
    if (text(h.email)) dl.appendChild(zeile(t("formular.email"), el("a", { href: "mailto:" + text(h.email), text: text(h.email) })));
    wrap.appendChild(el("article", { class: "karte" + (L(h.kontingent) ? " karte-kontingent" : "") }, [
      hotelBilder(h),
      L(h.kontingent) ? el("p", { class: "karte-marke", text: L(h.kontingent) }) : null,
      el("h3", { text: L(h.name) }),
      L(h.adresse) ? el("address", { class: "mehrzeilig", text: L(h.adresse) }) : null,
      dl.childNodes.length ? dl : null,
      L(h.hinweis) ? el("p", { class: "karte-hinweis mehrzeilig", text: L(h.hinweis) }) : null,
      el("div", { class: "karte-links" }, [linkAussen(h.formularUrl, t("info.formular")), linkAussen(h.url, t("info.website")), linkAussen(h.karteUrl, t("info.karte"))])
    ]));
  });
  abschnittHinweis("hotels-hinweis", INHALT.hotelsHinweis);
  return hotels.length > 0;
}

/** Kurzer gemeinsamer Hinweis unter einem Abschnittstitel (z. B. „Details folgen“). */
function abschnittHinweis(id, wert) {
  const n = $(id);
  if (!n) return;
  n.textContent = L(wert);
  n.hidden = !n.textContent;
}

function renderInfos() {
  const wrap = leeren("infos-liste");
  let anzahl = 0;
  [["dresscode", INHALT.dresscode], ["geschenke", INHALT.geschenke]].forEach(([k, wert]) => {
    const v = L(wert);
    if (!v) return;
    anzahl++;
    // frei auf dem Abschnitt (keine Karte), mit kleiner Zeichnung im Medaillon
    const karte = el("article", { class: "info-block" }, [
      symbolSvg("illu-" + k, "info-illustration"),
      el("h3", { text: t("info." + k) })
    ]);
    karte.appendChild(absaetze(v));
    wrap.appendChild(karte);
  });
  if (anzahl === 1) wrap.classList.add("karten-raster-1");
  return anzahl > 0;
}

function renderFaq() {
  const wrap = $("faq-liste");
  const offen = Array.prototype.map.call(wrap.querySelectorAll("details"), (d) => d.open);
  wrap.textContent = "";
  const faq = Array.isArray(INHALT.faq) ? INHALT.faq.filter((f) => f && L(f.frage) && L(f.antwort)) : [];
  faq.forEach((f, i) => {
    const antwort = el("div", { class: "faq-antwort" });
    antwort.appendChild(absaetze(L(f.antwort)));
    const d = el("details", { class: "faq-eintrag" }, [el("summary", {}, [el("span", { text: L(f.frage) })]), antwort]);
    if (offen[i]) d.open = true;
    wrap.appendChild(d);
  });
  return faq.length > 0;
}

function renderFotos() {
  const wrap = $("fotos-inhalt");
  wrap.textContent = "";
  const fs = fotoStatus();
  if (!fs) return false;
  const intro = L(INHALT.fotos.text);
  if (!fs.offen) {
    wrap.appendChild(el("p", { class: "fotos-hinweis", text: t("fotos.vorher") }));
    return true;
  }
  if (intro) wrap.appendChild(absaetze(intro));
  if (fs.link) {
    wrap.appendChild(el("p", { class: "fotos-aktion" }, [linkAussen(fs.link, t("fotos.button"), "button button-primary button-gross")]));
  }
  return !!(intro || fs.link);
}

/** Rundes Porträt einer Ansprechperson; ohne Foto (oder wenn die Datei fehlt) die Anfangsbuchstaben. */
function kontaktPortraet(x) {
  const initialen = L(x.name).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join("");
  const rahmen = el("div", { class: "kontakt-portraet", "aria-hidden": "true" }, [el("span", { text: initialen })]);
  const stamm = bildStamm(x.bild);
  if (stamm) {
    const img = el("img", { src: bildUrl(stamm, BILD_BREITEN[0]), alt: "", loading: "lazy", decoding: "async" });
    const pos = bildAusschnitt(x.ausschnitt);
    if (pos) img.style.objectPosition = pos;
    img.addEventListener("error", () => img.remove(), { once: true });
    rahmen.appendChild(img);
  }
  return rahmen;
}

function renderKontakte() {
  const wrap = leeren("kontakt-liste");
  const k = Array.isArray(INHALT.kontakte) ? INHALT.kontakte.filter((x) => x && L(x.name)) : [];
  // hervorheben: true → eigene, breitere Karte in einer eigenen Reihe (z. B. das Brautpaar)
  const reihen = [el("div", { class: "kontakt-reihe kontakt-reihe-gross" }), el("div", { class: "kontakt-reihe" })];
  k.forEach((x) => {
    const links = el("ul", { class: "kontakt-wege" });
    if (text(x.telefon)) links.appendChild(el("li", {}, [el("a", { href: telLink(x.telefon), text: text(x.telefon) })]));
    if (text(x.email)) links.appendChild(el("li", {}, [el("a", { href: "mailto:" + text(x.email), text: text(x.email) })]));
    reihen[x.hervorheben === true ? 0 : 1].appendChild(el("article", { class: "karte karte-kontakt" + (x.hervorheben === true ? " karte-kontakt-gross" : "") }, [
      x.hervorheben === true ? null : kontaktPortraet(x),
      L(x.rolle) ? el("p", { class: "karte-vorzeile", text: L(x.rolle) }) : null,
      el("h3", { text: L(x.name) }),
      links.childNodes.length ? links : null
    ]));
  });
  reihen.forEach((r) => { if (r.childNodes.length) wrap.appendChild(r); });
  abschnittHinweis("kontakt-hinweis", INHALT.kontakteHinweis);
  return k.length > 0;
}

// Reihenfolge wie in index.html (für den Wechsel der Hintergrundtöne)
const ABSCHNITTE = ["geschichte", "ablauf", "orte", "hotels", "infos", "faq", "kontakt", "galerie", "fotos", "rueckmeldung", "video"];
// Töne reihum (Elfenbein → Salbei → Creme), damit benachbarte Abschnitte sich immer unterscheiden.
const TOENE = ["ton-elfenbein", "ton-salbei", "ton-creme"];
let sichtbar = { rueckmeldung: true, video: false };

function renderAbschnitte() {
  renderBegruessung();
  sichtbar = {
    geschichte: K4.hatGeschichte(INHALT),
    galerie: renderGalerie(),
    ablauf: renderAblauf(),
    orte: renderOrte(),
    hotels: renderHotels(),
    infos: renderInfos(),
    faq: renderFaq(),
    fotos: renderFotos(),
    kontakt: renderKontakte(),
    rueckmeldung: true,
    video: videoGewuenscht()
  };
  abschnitteZeigen();
  zeigen($("hero-ablauf"), sichtbar.ablauf);
}

function abschnitteZeigen() {
  document.body.classList.toggle("hat-galerie", !!sichtbar.galerie);
  let ton = 0;
  const tonSetzen = (node) => {
    TOENE.forEach((k, i) => node.classList.toggle(k, i === ton % TOENE.length));
    ton++;
  };
  ABSCHNITTE.forEach((id) => {
    zeigen($(id), sichtbar[id]);
    const navLink = document.querySelector('[data-nav="' + id + '"]');
    if (navLink) zeigen(navLink.parentNode, sichtbar[id]);
    // Töne nur für sichtbare Abschnitte vergeben (ausgeblendete überspringen)
    if (sichtbar[id]) tonSetzen($(id));
  });
  const fuss = document.querySelector(".site-footer");
  if (fuss) tonSetzen(fuss);
}

/* =========================================================
   Fotos (inhalt.js → bilder): Hauptbild, Bildbänder, Galerie, Lightbox
   Dateien: public/bilder/<datei>-800.webp und -1600.webp (erzeugt von tools/bilder.py).
   Leere Einträge werden übersprungen; fehlt eine Datei, verschwindet das Element wieder.
   ========================================================= */

const BILDER = INHALT.bilder && typeof INHALT.bilder === "object" ? INHALT.bilder : {};
const BILD_BREITEN = [800, 1600];
const bildTexte = []; // alle Fotos mit alt-Text, damit der Sprachwechsel sie aktualisiert
let galerie = [];
const ortFotos = []; // je Ort: { liste, block, ul, unterschriften }
const lb = { index: 0, ausloeser: null, auftrag: 0, quelle: () => [] };

/** Dateistamm aus inhalt.js ("standesamt-01"); verzeiht auch "standesamt-01.webp" oder "/bilder/standesamt-01-800.webp". */
function bildStamm(datei) {
  let s = text(datei).replace(/^.*\//, "");
  if (/\.(webp|jpe?g|png|heic|heif)$/i.test(s)) s = s.replace(/\.[a-z]+$/i, "").replace(/-(800|1600)$/, "");
  return /^[a-z0-9][a-z0-9_-]*$/i.test(s) ? s : "";
}
const bildUrl = (stamm, breite) => "/bilder/" + stamm + "-" + breite + ".webp";
const bildSrcset = (stamm) => BILD_BREITEN.map((b) => bildUrl(stamm, b) + " " + b + "w").join(", ");

/** Optionaler Bildausschnitt: "oben" | "mitte" | "unten" oder "x% y%" (CSS object-position). */
const AUSSCHNITTE = { oben: "50% 15%", mitte: "50% 50%", unten: "50% 85%" };
function bildAusschnitt(wert) {
  const s = text(wert).toLowerCase();
  if (AUSSCHNITTE[s]) return AUSSCHNITTE[s];
  return /^\d{1,3}(\.\d+)?% \d{1,3}(\.\d+)?%$/.test(s) ? s : "";
}
/** Optionaler Zoom (nur Hauptbild): Zahl zwischen 1 und 3, sonst 1. */
function bildZoom(wert) {
  const z = parseFloat(wert);
  return isNaN(z) ? 1 : Math.min(3, Math.max(1, z));
}

/** Gültige Einträge einer Liste aus inhalt.js als { stamm, alt, titel, ausschnitt, zoom }. */
function bildEintraege(liste) {
  return (Array.isArray(liste) ? liste : [liste])
    .filter((e) => e && typeof e === "object" && bildStamm(e.datei))
    .map((e) => ({ stamm: bildStamm(e.datei), alt: e.alt, titel: e.titel, ausschnitt: bildAusschnitt(e.ausschnitt), zoom: bildZoom(e.zoom) }));
}

const paarAlt = () => {
  const paar = INHALT.paar || {};
  return t("hero.fotoAlt", { paar: (L(paar.name1) || "") + " & " + (L(paar.name2) || "") });
};

/** <picture> mit WebP in zwei Größen; das Seitenverhältnis gibt das CSS vor (kein Springen beim Laden).
 *  optionen.ersatz = alt-Text, falls inhalt.js keinen hat; ohne ersatz ist das Foto dekorativ (alt=""). */
function bildPicture(eintrag, optionen) {
  const img = el("img", {
    src: bildUrl(eintrag.stamm, BILD_BREITEN[0]),
    alt: "",
    loading: optionen.sofort ? "eager" : "lazy",
    fetchpriority: optionen.sofort ? "high" : null,
    decoding: "async"
  });
  if (eintrag.ausschnitt) img.style.objectPosition = eintrag.ausschnitt;
  // Zoom: Bild vergrößern und so verschieben, als wäre "ausschnitt" die object-position des vergrößerten Fotos
  if (eintrag.zoom > 1) {
    const pos = (eintrag.ausschnitt || "50% 50%").split(" ").map((p) => parseFloat(p));
    img.classList.add("bild-gezoomt");
    img.style.setProperty("--zoom", String(eintrag.zoom));
    img.style.setProperty("--fx", String(pos[0]));
    img.style.setProperty("--fy", String(pos[1]));
  }
  img.addEventListener("error", optionen.fehlt, { once: true });
  if (optionen.ersatz) bildTexte.push({ img, eintrag, ersatz: optionen.ersatz });
  return el("picture", {}, [
    el("source", { type: "image/webp", srcset: bildSrcset(eintrag.stamm), sizes: optionen.sizes }),
    img
  ]);
}

/** Hauptbild aus inhalt.js; Vorschau: ?hauptbild=<datei> wählt eines aus hauptbildVorschau (oder der Galerie). */
function hauptbildEintrag() {
  let p = null;
  try { p = new URL(window.location.href).searchParams.get("hauptbild"); } catch (e) { p = null; }
  const wunsch = bildStamm(p);
  if (wunsch) {
    const kandidaten = [BILDER.hauptbild]
      .concat(Array.isArray(BILDER.hauptbildVorschau) ? BILDER.hauptbildVorschau : [])
      .concat(Array.isArray(BILDER.galerie) ? BILDER.galerie : []);
    const treffer = bildEintraege(kandidaten).find((e) => e.stamm === wunsch);
    if (treffer) return treffer;
  }
  return bildEintraege(BILDER.hauptbild)[0];
}

function initHauptbild() {
  const e = hauptbildEintrag();
  const fig = $("hero-bild");
  if (!e || !fig) return;
  const hero = document.querySelector(".hero");
  fig.appendChild(bildPicture(e, {
    sofort: true, // im ersten Bildschirm: nicht verzögert laden
    sizes: "(min-width: 900px) 360px, 68vw",
    ersatz: paarAlt,
    fehlt: () => { fig.hidden = true; fig.textContent = ""; hero.classList.remove("hat-bild"); }
  }));
  fig.hidden = false;
  hero.classList.add("hat-bild");
}

/** Dezente, stark aufgehellte Hintergrundfotos (rein dekorativ, alt=""). */
function initHintergrund(eintrag, ziel, sizes) {
  const e = bildEintraege(eintrag)[0];
  if (!e || !ziel) return;
  ziel.appendChild(bildPicture(e, { sizes, fehlt: () => { ziel.hidden = true; ziel.textContent = ""; } }));
  ziel.hidden = false;
}

function initBildbaender() {
  const main = $("inhalt");
  (Array.isArray(BILDER.zwischen) ? BILDER.zwischen : []).forEach((roh) => {
    const e = bildEintraege(roh)[0];
    if (!e) return;
    const ziel = document.getElementById(text(roh.nachAbschnitt));
    if (!ziel || ziel.tagName !== "SECTION" || ziel.parentNode !== main) {
      console.warn("inhalt.js → bilder.zwischen: unbekannter Abschnitt „" + text(roh.nachAbschnitt) + "“");
      return;
    }
    const band = el("div", { class: "bildband" }, [
      el("div", { class: "container" }, [
        el("figure", { class: "bildband-rahmen" }, [bildPicture(e, {
          sizes: "(min-width: 1040px) 1000px, 100vw",
          ersatz: paarAlt,
          fehlt: () => band.remove()
        })])
      ])
    ]);
    // Startbereich: Band darunter; sonst am Ende des Abschnitts (gleicher Hintergrund)
    if (ziel.classList.contains("hero")) { band.classList.add("bildband-frei"); ziel.after(band); }
    else ziel.appendChild(band);
  });
}

const galerieSichtbar = () => galerie.filter((g) => !g.fehlt);
function galerieErsatz(g) {
  const liste = galerieSichtbar();
  return t("galerie.bild", { n: liste.indexOf(g) + 1, gesamt: liste.length });
}

function initGalerie() {
  const ul = $("galerie-liste");
  if (!ul) return;
  galerie = bildEintraege(BILDER.galerie).map((e) => {
    const g = Object.assign({ fehlt: false }, e);
    g.ersatz = () => galerieErsatz(g);
    g.knopf = el("button", { type: "button", class: "galerie-kachel" }, [bildPicture(e, {
      sizes: "(min-width: 1040px) 320px, (min-width: 720px) 31vw, 46vw",
      ersatz: g.ersatz,
      fehlt: () => {
        g.fehlt = true;
        g.eintrag.hidden = true;
        sichtbar.galerie = galerieSichtbar().length > 0;
        abschnitteZeigen();
        renderBilderTexte();
      }
    })]);
    g.knopf.addEventListener("click", () => lightboxOeffnen(g, galerieSichtbar));
    g.eintrag = el("li", { class: "galerie-eintrag" }, [g.knopf]);
    ul.appendChild(g.eintrag);
    return g;
  });
}

/** Fotos der Location (inhalt.js → orte[].bilder): einmal aufbauen, renderOrte() hängt sie ein. */
function initOrtFotos() {
  (Array.isArray(INHALT.orte) ? INHALT.orte : []).forEach((o, oi) => {
    const eintraege = o && typeof o === "object" ? bildEintraege(o.bilder) : [];
    if (!eintraege.length) return;
    const ul = el("ul", { class: "ort-bilder" });
    const nachweis = el("p", { class: "ort-nachweis" });
    const block = el("div", { class: "ort-bilder-block" }, [ul, nachweis]);
    const eintrag = { liste: [], block, ul, nachweis, ort: o };
    const sichtbare = () => eintrag.liste.filter((g) => !g.fehlt);
    eintraege.forEach((e, i) => {
      const g = Object.assign({ fehlt: false }, e);
      g.ersatz = () => L(g.titel) || t("info.ortFoto", { ort: L(o.name) });
      const unterschrift = el("figcaption", { class: "ort-bild-titel" });
      g.unterschrift = unterschrift;
      g.knopf = el("button", { type: "button", class: "ort-bild-knopf" }, [bildPicture(e, {
        sizes: i === 0 ? "(min-width: 1040px) 1000px, 100vw" : "(min-width: 1040px) 250px, (min-width: 720px) 25vw, 50vw",
        ersatz: g.ersatz,
        fehlt: () => {
          g.fehlt = true;
          g.eintrag.remove();
          if (!sichtbare().length) block.remove();
        }
      })]);
      g.knopf.addEventListener("click", () => lightboxOeffnen(g, sichtbare));
      g.eintrag = el("li", { class: "ort-bild" }, [el("figure", {}, [g.knopf, unterschrift])]);
      ul.appendChild(g.eintrag);
      eintrag.liste.push(g);
    });
    ortFotos[oi] = eintrag;
  });
}

/** Bildunterschriften und Nachweis der Ort-Fotos in der aktiven Sprache. */
function ortFotoBlock(index) {
  const e = ortFotos[index];
  if (!e) return null;
  e.liste.forEach((g) => { g.unterschrift.textContent = L(g.titel); g.unterschrift.hidden = !L(g.titel); });
  e.nachweis.textContent = L(e.ort.bilderNachweis);
  e.nachweis.hidden = !e.nachweis.textContent;
  e.ul.classList.toggle("ort-bilder-mosaik", e.liste.filter((g) => !g.fehlt).length >= 3);
  return e.liste.some((g) => !g.fehlt) ? e.block : null;
}

function renderGalerie() {
  const titel = L(BILDER.titel) || t("abschnitt.galerie");
  $("galerie-titel").textContent = titel;
  abschnittHinweis("galerie-text", BILDER.text);
  abschnittHinweis("galerie-nachweis", BILDER.nachweis);
  return galerieSichtbar().length > 0;
}

/** alt-Texte in der aktiven Sprache (fehlt einer: allgemeiner Text). */
function renderBilderTexte() {
  bildTexte.forEach((b) => { b.img.alt = L(b.eintrag.alt) || b.ersatz(); });
  galerie.concat(...ortFotos.filter(Boolean).map((o) => o.liste)).forEach((g) => {
    g.knopf.setAttribute("aria-label", t("galerie.oeffnen", { alt: L(g.alt) || g.ersatz() }));
  });
}

/* ---------- Lightbox (Galerie und Fotos der Location) ---------- */

function lightboxOeffnen(g, quelle) {
  const dlg = $("lightbox");
  if (!dlg || typeof dlg.showModal !== "function") { window.location.href = bildUrl(g.stamm, 1600); return; }
  lb.ausloeser = g.knopf;
  lb.quelle = quelle;
  lb.index = quelle().indexOf(g);
  lightboxZeigen();
  document.documentElement.classList.add("lightbox-offen");
  dlg.showModal();
}

function lightboxBild(g, alt) {
  const img = el("img", { alt, decoding: "async", sizes: "100vw", srcset: bildSrcset(g.stamm), src: bildUrl(g.stamm, 1600) });
  img.addEventListener("error", () => { img.removeAttribute("srcset"); img.src = bildUrl(g.stamm, 800); }, { once: true });
  img.addEventListener("load", () => { img.style.setProperty("--seitenverhaeltnis", String(img.naturalWidth / img.naturalHeight)); });
  return img;
}

function lightboxZeigen() {
  const liste = lb.quelle();
  const dlg = $("lightbox");
  if (!liste.length) { if (dlg.open) dlg.close(); return; }
  lb.index = (lb.index + liste.length) % liste.length;
  const g = liste[lb.index];
  const vars = { n: lb.index + 1, gesamt: liste.length };
  const beschreibung = L(g.titel) || L(g.alt);
  dlg.classList.toggle("lightbox-einzeln", liste.length < 2);
  $("lightbox-zaehler").textContent = t("galerie.zaehler", vars);
  $("lightbox-text").textContent = beschreibung;
  $("lightbox-ansage").textContent = t("galerie.bild", vars) + (beschreibung ? ": " + beschreibung : "");

  // Neues Foto erst zeigen, wenn es geladen ist (kein leerer Rahmen beim Blättern)
  const auftrag = ++lb.auftrag;
  const img = lightboxBild(g, L(g.alt) || g.ersatz());
  const einsetzen = () => {
    if (auftrag !== lb.auftrag) return;
    $("lightbox-buehne").replaceChildren(img);
  };
  if (img.decode) img.decode().then(einsetzen, einsetzen); else einsetzen();
  // Nachbarn vorladen
  if (liste.length > 1) [1, -1].forEach((d) => lightboxBild(liste[(lb.index + d + liste.length) % liste.length], ""));
}

function lightboxBlaettern(richtung) {
  lb.index += richtung;
  lightboxZeigen();
}

function initLightbox() {
  const dlg = $("lightbox");
  if (!dlg || (!galerie.length && !ortFotos.some(Boolean))) return;
  const buehne = $("lightbox-buehne");
  $("lightbox-schliessen").addEventListener("click", () => dlg.close());
  $("lightbox-zurueck").addEventListener("click", () => lightboxBlaettern(-1));
  $("lightbox-weiter").addEventListener("click", () => lightboxBlaettern(1));
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); lightboxBlaettern(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); lightboxBlaettern(1); }
    else if (e.key === "Home") { e.preventDefault(); lb.index = 0; lightboxZeigen(); }
    else if (e.key === "End") { e.preventDefault(); lb.index = -1; lightboxZeigen(); }
  });
  // Klick neben das Foto schließt
  dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target === buehne) dlg.close(); });
  // Wischen (nicht, während hineingezoomt ist)
  let start = null;
  buehne.addEventListener("touchstart", (e) => {
    start = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, { passive: true });
  buehne.addEventListener("touchend", (e) => {
    if (!start || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    start = null;
    if (window.visualViewport && window.visualViewport.scale > 1.01) return;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) lightboxBlaettern(dx < 0 ? 1 : -1);
  }, { passive: true });
  dlg.addEventListener("close", () => {
    lb.auftrag++;
    buehne.textContent = "";
    document.documentElement.classList.remove("lightbox-offen");
    if (lb.ausloeser && document.contains(lb.ausloeser)) lb.ausloeser.focus();
  });
}

function initBilder() {
  initHauptbild();
  initHintergrund(BILDER.startHintergrund, $("hero-hintergrund"), "100vw");
  initHintergrund(INHALT.ortBild, $("ort-hintergrund"), "100vw");
  initBildbaender();
  initGalerie();
  initOrtFotos();
  initLightbox();
}

/* =========================================================
   Navigation
   ========================================================= */

function initNavigation() {
  const toggle = $("menu-toggle");
  const nav = $("hauptnavigation");
  const header = $("site-header");

  function setOffen(offen, fokusZurueck) {
    toggle.setAttribute("aria-expanded", offen ? "true" : "false");
    header.classList.toggle("menu-offen", offen);
    if (!offen && fokusZurueck) toggle.focus();
  }

  toggle.addEventListener("click", () => {
    const offen = toggle.getAttribute("aria-expanded") !== "true";
    setOffen(offen);
    if (offen) {
      const erster = nav.querySelector("li:not([hidden]) a");
      if (erster) erster.focus();
    }
  });
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOffen(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") setOffen(false, true);
  });
  document.addEventListener("click", (e) => {
    if (toggle.getAttribute("aria-expanded") === "true" && !header.contains(e.target)) setOffen(false);
  });
  if (window.matchMedia) {
    const mq = window.matchMedia("(min-width: 1100px)");
    if (mq.addEventListener) mq.addEventListener("change", () => { if (mq.matches) setOffen(false); });
  }

  if ("IntersectionObserver" in window) {
    const links = {};
    nav.querySelectorAll("[data-nav]").forEach((a) => { links[a.getAttribute("data-nav")] = a; });
    const beobachter = new IntersectionObserver((eintraege) => {
      eintraege.forEach((e) => {
        if (!e.isIntersecting) return;
        Object.keys(links).forEach((k) => links[k].removeAttribute("aria-current"));
        const a = links[e.target.id];
        if (a) a.setAttribute("aria-current", "location");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(links).forEach((id) => { const s = $(id); if (s) beobachter.observe(s); });
  }
}

/* =========================================================
   Rückmeldeformular
   ========================================================= */

let form, personenListe, vorlage, statusBox, zusammenfassung;
let maxPersonen = 8;
let personZaehler = 0;
let aktuelleId = null;
let sendetGerade = false;

/* Zustand, der beim Sprachwechsel neu übersetzt wird */
const zustand = {
  modus: "neu",       // neu | bearbeiten | nurLesen | gesperrt | danke
  geladen: null,      // geladene Rückmeldung
  aenderbar: null,    // vom Server (GET) gemeldet: true/false, sonst null
  status: null,       // { key, vars, art }
  fehler: null,       // [{ node, key }]
  ladehinweis: null,  // { key, art, erneut }
  danke: null         // { daten, id, warBearbeitung }
};

function personKarten() { return Array.prototype.slice.call(personenListe.querySelectorAll("[data-person]")); }

function personName(karte, i) {
  return text(karte.querySelector('[data-pfeld="name"]').value) || t("formular.person", { n: i + 1 });
}

/* Feine Linien-Icons für die Hauptgang-Karten (nach id; unbekannte ids ohne Icon). */
const GANG_ICONS = {
  fleisch: ["M15.5 4.5a5 5 0 0 1 0 7.1l-4 4-7.1-7.1 4-4a5 5 0 0 1 7.1 0z", "M11.5 15.6l3.2 3.2a1.8 1.8 0 1 0 2.6-2.6l1.5-1.5"],
  fisch: ["M3 12c3-4.5 7-6 11-6 3 0 5 2 7 6-2 4-4 6-7 6-4 0-8-1.5-11-6z", "M3 12l-1-3M3 12l-1 3", "M16.5 10.5h.01"],
  vegetarisch: ["M12 21c0-6 0-10 6-15-7 0-11 3-11 8 0 3 2 5 5 5", "M12 21c-1-4-3-6-6-7"],
  vegan: ["M12 21V11", "M12 13C12 8 9 5 4 5c0 5 3 8 8 8zM12 11c0-4 2.5-6.5 7-6.5 0 4.5-2.5 6.5-7 6.5z"],
  kinder: ["M12 3.5l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z"]
};
function gangIcon(id) {
  const teller = K4.tellerElement(id);
  if (teller) return el("span", { class: "gang-icon gang-teller", "aria-hidden": "true" }, [teller]);
  const pfade = GANG_ICONS[id];
  if (!pfade) return null;
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  [["viewBox", "0 0 24 24"], ["fill", "none"], ["stroke", "currentColor"], ["stroke-width", "1.5"],
    ["stroke-linecap", "round"], ["stroke-linejoin", "round"], ["focusable", "false"]].forEach((a) => svg.setAttribute(a[0], a[1]));
  pfade.forEach((d) => {
    const pfad = document.createElementNS(NS, "path");
    pfad.setAttribute("d", d);
    svg.appendChild(pfad);
  });
  return el("span", { class: "gang-icon", "aria-hidden": "true" }, [svg]);
}

function personHinzufuegen(daten, fokus) {
  if (personKarten().length >= maxPersonen) return null;
  personZaehler++;
  const pid = "p" + personZaehler;
  const frag = vorlage.content.cloneNode(true);
  const karte = frag.querySelector("[data-person]");
  karte.setAttribute("data-pid", pid);

  const ag = karte.querySelector("[data-altersgruppen]");
  ALTERSGRUPPEN.forEach((a) => {
    ag.appendChild(el("label", { class: "option" }, [
      el("input", { type: "radio", "data-name": "altersgruppe", value: a.id, checked: a.id === ALTER_STANDARD }),
      el("span", { "data-st": "altersgruppen:" + a.id + ":name" })
    ]));
  });
  const hg = karte.querySelector("[data-hauptgaenge]");
  HAUPTGAENGE.forEach((g) => {
    hg.appendChild(el("label", { class: "gang-karte", "data-gang": g.id }, [
      el("input", { type: "radio", "data-name": "hauptgang", value: g.id }),
      gangIcon(g.id),
      el("span", { class: "gang-text" }, [
        el("span", { class: "gang-name", "data-st": "hauptgaenge:" + g.id + ":name" }),
        L(g.beschreibung) ? el("span", { class: "gang-beschreibung", "data-st": "hauptgaenge:" + g.id + ":beschreibung" }) : null
      ])
    ]));
  });

  karte.querySelectorAll("[data-id]").forEach((inp) => { inp.id = pid + "-" + inp.getAttribute("data-id"); });
  karte.querySelectorAll("label[data-for]").forEach((lab) => { lab.htmlFor = pid + "-" + lab.getAttribute("data-for"); });
  karte.querySelectorAll("[data-name]").forEach((inp) => { inp.name = pid + "-" + inp.getAttribute("data-name"); });
  karte.querySelectorAll("fieldset[data-pfeld]").forEach((fs) => { fs.id = pid + "-" + fs.getAttribute("data-pfeld"); });
  texteAnwenden(karte);

  karte.querySelectorAll('input[data-name="kommt"]').forEach((r) => {
    r.addEventListener("change", () => {
      essenAktualisieren(karte);
      feldFehlerEntfernen(karte.querySelector('[data-pfeld="kommt"]'));
    });
  });
  karte.querySelectorAll('input[data-name="altersgruppe"]').forEach((r) => {
    r.addEventListener("change", () => essenAktualisieren(karte, true));
  });
  karte.querySelectorAll('input[data-name="hauptgang"]').forEach((r) => {
    r.addEventListener("change", () => feldFehlerEntfernen(karte.querySelector('[data-pfeld="hauptgang"]')));
  });
  karte.querySelector('[data-aktion="entfernen"]').addEventListener("click", () => personEntfernen(karte));

  personenListe.appendChild(frag);
  if (daten) personFuellen(karte, daten);
  essenAktualisieren(karte);
  personenAktualisieren();
  if (fokus) karte.querySelector('[data-pfeld="name"]').focus();
  return karte;
}

function personEntfernen(karte) {
  const karten = personKarten();
  if (karten.length <= 1) return;
  const idx = karten.indexOf(karte);
  const name = personName(karte, idx);
  karte.remove();
  zustand.fehler = null;
  alleFehlerEntfernen();
  personenAktualisieren();
  const ziel = personKarten()[Math.max(0, idx - 1)];
  if (ziel) ziel.querySelector('[data-pfeld="name"]').focus();
  ansage("formular.personEntfernt", { name: name });
}

function personenAktualisieren() {
  const karten = personKarten();
  karten.forEach((k, i) => {
    k.querySelector("[data-person-nummer]").textContent = t("formular.person", { n: i + 1 });
    k.querySelector("[data-entfernen-label]").textContent = ": " + personName(k, i);
    zeigen(k.querySelector('[data-aktion="entfernen"]'), karten.length > 1);
  });
  const voll = karten.length >= maxPersonen;
  const btn = $("person-hinzufuegen");
  btn.disabled = voll;
  btn.hidden = maxPersonen <= 1;
  const hinweis = $("personen-max");
  hinweis.textContent = voll && maxPersonen > 1 ? t("formular.maxErreicht", { max: maxPersonen }) : "";
  hinweis.hidden = !hinweis.textContent;
}

function kommtWert(karte) {
  const r = karte.querySelector('input[data-name="kommt"]:checked');
  return r ? r.value === "ja" : null;
}

const gewaehlt = (karte, name) => {
  const r = karte.querySelector('input[data-name="' + name + '"]:checked');
  return r ? r.value : "";
};

/** Essensfelder nur bei Zusage; Hauptgang nicht bei Kleinkindern; Kindermenü nur für 3–10 (dort vorausgewählt). */
function essenAktualisieren(karte, altersWechsel) {
  const kommt = kommtWert(karte) === true;
  zeigen(karte.querySelector("[data-essen]"), kommt);
  const ag = gewaehlt(karte, "altersgruppe") || ALTER_STANDARD;
  const kleinkind = ag === KLEINKIND;
  zeigen(karte.querySelector('[data-pfeld="hauptgang"]'), !kleinkind);
  zeigen(karte.querySelector("[data-kleinkind]"), kleinkind);
  const kinderKarte = karte.querySelector('[data-gang="' + KINDERMENUE + '"]');
  if (kinderKarte) {
    const kinderInput = kinderKarte.querySelector("input");
    const erlaubt = ag === KINDERALTER;
    zeigen(kinderKarte, erlaubt);
    if (!erlaubt && kinderInput.checked) kinderInput.checked = false;
    if (erlaubt && !gewaehlt(karte, "hauptgang")) kinderInput.checked = true;
  }
  if (altersWechsel) feldFehlerEntfernen(karte.querySelector('[data-pfeld="hauptgang"]'));
}

function personFuellen(karte, p) {
  karte.querySelector('[data-pfeld="name"]').value = text(p.name);
  karte.querySelectorAll('input[data-name="kommt"]').forEach((r) => {
    r.checked = (p.kommt === true && r.value === "ja") || (p.kommt === false && r.value === "nein");
  });
  const ag = ALTERSGRUPPEN.some((a) => a.id === p.altersgruppe) ? p.altersgruppe : ALTER_STANDARD;
  karte.querySelectorAll('input[data-name="altersgruppe"]').forEach((r) => { r.checked = r.value === ag; });
  karte.querySelectorAll('input[data-name="hauptgang"]').forEach((r) => { r.checked = r.value === p.hauptgang; });
  const unv = Array.isArray(p.unvertraeglichkeiten) ? p.unvertraeglichkeiten : [];
  karte.querySelectorAll('input[data-name="unvertraeglichkeiten"]').forEach((c) => { c.checked = unv.indexOf(c.value) !== -1; });
  karte.querySelector('[data-pfeld="hinweise"]').value = text(p.hinweise);
}

function formularLeeren() {
  form.reset();
  personenListe.textContent = "";
  personHinzufuegen(null, false);
  zustand.fehler = null;
  zustand.status = null;
  alleFehlerEntfernen();
  statusRendern();
}

function datenSammeln() {
  const personen = personKarten().map((k) => {
    const kommt = kommtWert(k);
    const p = {
      name: text(k.querySelector('[data-pfeld="name"]').value),
      kommt: kommt,
      altersgruppe: ALTER_STANDARD,
      hauptgang: "",
      unvertraeglichkeiten: [],
      hinweise: ""
    };
    if (kommt === true) {
      p.altersgruppe = gewaehlt(k, "altersgruppe") || ALTER_STANDARD;
      if (p.altersgruppe !== KLEINKIND) p.hauptgang = gewaehlt(k, "hauptgang");
      k.querySelectorAll('input[data-name="unvertraeglichkeiten"]:checked').forEach((c) => p.unvertraeglichkeiten.push(c.value));
      p.hinweise = text(k.querySelector('[data-pfeld="hinweise"]').value);
    }
    return p;
  });
  const daten = {
    kontakt: {
      name: text($("kontakt-name").value),
      email: text($("kontakt-email").value),
      telefon: text($("kontakt-telefon").value)
    },
    personen: personen,
    musikwunsch: text($("musikwunsch").value),
    nachricht: text($("nachricht").value),
    website: $("website").value
  };
  if (aktuelleId) daten.id = aktuelleId;
  return daten;
}

/* ---------- Fehleranzeige ---------- */

function feldElement(pfad) {
  if (!pfad) return null;
  const m = /^personen\[(\d+)\](?:\.(\w+))?/.exec(pfad);
  if (m) {
    const karte = personKarten()[+m[1]];
    if (!karte) return $("personen-gruppe");
    if (!m[2]) return karte;
    return karte.querySelector('[data-pfeld="' + m[2] + '"]') || karte;
  }
  return form.querySelector('[data-feld="' + pfad + '"]');
}

function personIndex(node) {
  const karte = node && node.closest ? node.closest("[data-person]") : null;
  return karte ? personKarten().indexOf(karte) : -1;
}

/** Übersetzbare Meldung für ein vom Server gemeldetes Feld (code „validierung“). */
function schluesselFuerFeld(pfad) {
  const p = text(pfad);
  const direkt = {
    "kontakt.name": "fehler.einladungLeer", "kontakt.email": "fehler.email", "kontakt.telefon": "fehler.telefon",
    "nachricht": "fehler.nachricht", "personen": "fehler.personen",
    "musikwunsch": "fehler.musikwunsch"
  };
  if (direkt[p]) return direkt[p];
  const m = /^personen\[\d+\]\.(\w+)$/.exec(p);
  const proPerson = { name: "fehler.nameLeer", kommt: "fehler.kommt", hinweise: "fehler.hinweise", hauptgang: "fehler.hauptgang" };
  if (m && proPerson[m[1]]) return proPerson[m[1]];
  return "fehler.feldUngueltig";
}

function fokusZiel(node) {
  if (!node) return null;
  if (node.matches("input, textarea, select")) return node;
  return node.querySelector("input:not([type=hidden]), textarea") || node;
}

function feldFehlerSetzen(node, meldung) {
  if (!node) return;
  if (!node.id) node.id = "f" + Math.random().toString(36).slice(2);
  feldFehlerEntfernen(node, true);
  const fehlerId = node.id + "-fehler";
  const msg = el("p", { class: "feld-fehler", id: fehlerId, text: meldung });
  if (node.tagName === "FIELDSET") {
    const legend = node.querySelector("legend");
    if (legend && legend.nextSibling) node.insertBefore(msg, legend.nextSibling); else node.appendChild(msg);
    node.classList.add("hat-fehler");
    node.setAttribute("aria-describedby", ((node.getAttribute("aria-describedby") || "") + " " + fehlerId).trim());
    node.querySelectorAll("input").forEach((i) => i.setAttribute("aria-invalid", "true"));
  } else {
    const feld = node.closest(".feld") || node.parentNode;
    feld.classList.add("hat-fehler");
    feld.appendChild(msg);
    node.setAttribute("aria-invalid", "true");
    node.setAttribute("aria-describedby", ((node.getAttribute("aria-describedby") || "") + " " + fehlerId).trim());
  }
}

function feldFehlerEntfernen(node, zustandBehalten) {
  if (!node || !node.id) return;
  const fehlerId = node.id + "-fehler";
  const alt = document.getElementById(fehlerId);
  if (alt) alt.remove();
  if (node.hasAttribute("aria-describedby")) {
    const rest = node.getAttribute("aria-describedby").split(/\s+/).filter((x) => x && x !== fehlerId).join(" ");
    if (rest) node.setAttribute("aria-describedby", rest); else node.removeAttribute("aria-describedby");
  }
  node.removeAttribute("aria-invalid");
  if (node.tagName === "FIELDSET") {
    node.classList.remove("hat-fehler");
    node.querySelectorAll("input").forEach((i) => i.removeAttribute("aria-invalid"));
  } else {
    const feld = node.closest(".feld");
    if (feld) feld.classList.remove("hat-fehler");
  }
  if (!zustandBehalten && zustand.fehler) zustand.fehler = zustand.fehler.filter((f) => f.node !== node);
}

function alleFehlerEntfernen() {
  form.querySelectorAll(".feld-fehler").forEach((n) => n.remove());
  form.querySelectorAll(".hat-fehler").forEach((n) => n.classList.remove("hat-fehler"));
  form.querySelectorAll("[aria-invalid]").forEach((n) => n.removeAttribute("aria-invalid"));
  form.querySelectorAll("[aria-describedby]").forEach((n) => {
    const rest = n.getAttribute("aria-describedby").split(/\s+/).filter((x) => x && !/-fehler$/.test(x)).join(" ");
    if (rest) n.setAttribute("aria-describedby", rest); else n.removeAttribute("aria-describedby");
  });
  zusammenfassung.hidden = true;
  zusammenfassung.textContent = "";
}

/** Zeigt zustand.fehler an den Feldern und als verlinkte Liste oben. */
function fehlerRendern(fokussieren) {
  const fehler = (zustand.fehler || []).filter((f) => !f.node || f.node.isConnected);
  alleFehlerEntfernen();
  zustand.fehler = fehler.length ? fehler : null;
  if (!fehler.length) return;
  const karten = personKarten();
  const ul = el("ul");
  fehler.forEach((f) => {
    const meldung = t(f.key);
    const idx = personIndex(f.node);
    const oben = idx >= 0 ? t("fehler.mitPerson", { wer: personName(karten[idx], idx), meldung: meldung }) : meldung;
    if (f.node) feldFehlerSetzen(f.node, meldung);
    const ziel = fokusZiel(f.node);
    const li = el("li");
    if (ziel) {
      if (!ziel.id) ziel.id = "z" + Math.random().toString(36).slice(2);
      const a = el("a", { href: "#" + ziel.id, text: oben });
      a.addEventListener("click", (e) => {
        e.preventDefault();
        ziel.focus();
        ziel.scrollIntoView({ block: "center", behavior: "smooth" });
      });
      li.appendChild(a);
    } else {
      li.textContent = oben;
    }
    ul.appendChild(li);
  });
  zusammenfassung.appendChild(el("p", { class: "fehler-titel", text: t("fehler.titel") }));
  zusammenfassung.appendChild(ul);
  zusammenfassung.hidden = false;
  if (fokussieren) {
    zusammenfassung.focus();
    zusammenfassung.scrollIntoView({ block: "start", behavior: "smooth" });
  }
}

function validieren(daten) {
  const fehler = [];
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!daten.kontakt.name) fehler.push({ node: $("kontakt-name"), key: "fehler.einladungLeer" });
  else if (daten.kontakt.name.length > 120) fehler.push({ node: $("kontakt-name"), key: "fehler.einladungLang" });
  if (daten.kontakt.email && (!EMAIL.test(daten.kontakt.email) || daten.kontakt.email.length > 200)) {
    fehler.push({ node: $("kontakt-email"), key: "fehler.email" });
  }
  if (daten.kontakt.telefon.length > 50) fehler.push({ node: $("kontakt-telefon"), key: "fehler.telefon" });

  const karten = personKarten();
  daten.personen.forEach((p, i) => {
    const feld = (name) => karten[i].querySelector('[data-pfeld="' + name + '"]');
    if (!p.name) fehler.push({ node: feld("name"), key: "fehler.nameLeer" });
    else if (p.name.length > 80) fehler.push({ node: feld("name"), key: "fehler.nameLang" });
    if (p.kommt === null) fehler.push({ node: feld("kommt"), key: "fehler.kommt" });
    if (p.kommt === true && p.altersgruppe !== KLEINKIND && HAUPTGAENGE.length && !p.hauptgang) {
      fehler.push({ node: feld("hauptgang"), key: "fehler.hauptgang" });
    }
    if (p.hinweise.length > 300) fehler.push({ node: feld("hinweise"), key: "fehler.hinweise" });
  });
  if (!daten.personen.length) fehler.push({ node: $("personen-gruppe"), key: "fehler.personen" });
  if (daten.musikwunsch.length > 200) fehler.push({ node: $("musikwunsch"), key: "fehler.musikwunsch" });
  if (daten.nachricht.length > 1000) fehler.push({ node: $("nachricht"), key: "fehler.nachricht" });
  return fehler;
}

/* ---------- Status & Hinweise ---------- */

function statusSetzen(key, art, vars) {
  zustand.status = key ? { key, art, vars } : null;
  statusRendern();
}
function statusRendern() {
  const s = zustand.status;
  statusBox.textContent = s ? t(s.key, s.vars) : "";
  statusBox.className = "formular-status" + (s && s.art ? " formular-status-" + s.art : "");
}
function ansage(key, vars) {
  statusSetzen(null);
  setTimeout(() => statusSetzen(key, "sr", vars), 50);
}

function ladehinweisSetzen(key, art, erneut) {
  zustand.ladehinweis = key ? { key, art, erneut } : null;
  ladehinweisRendern();
}
function ladehinweisRendern() {
  const box = $("rsvp-ladehinweis");
  const h = zustand.ladehinweis;
  box.textContent = "";
  if (!h) { box.hidden = true; return; }
  box.className = "hinweis" + (h.art ? " hinweis-" + h.art : "");
  box.appendChild(el("p", { text: t(h.key) }));
  if (h.erneut) {
    const b = el("button", { type: "button", class: "button button-link", text: t("bearbeiten.erneut") });
    b.addEventListener("click", () => { ladehinweisSetzen(null); vorhandeneLaden(aktuelleId); });
    box.appendChild(b);
  }
  box.hidden = false;
}

/** Liste „Dabei / Leider nicht dabei“ (Danke-Ansicht und Nur-Lesen-Ansicht). */
function personenZusammenfassung(ziel, personen) {
  ziel.textContent = "";
  const kommen = personen.filter((p) => p.kommt);
  const nicht = personen.filter((p) => !p.kommt);
  const gruppe = (titel, liste, klasse) => {
    if (!liste.length) return;
    const ul = el("ul");
    liste.forEach((p) => {
      const details = [];
      if (p.kommt) {
        details.push(einstellung("altersgruppen", p.altersgruppe || ALTER_STANDARD) || p.altersgruppe);
        if (p.hauptgang) details.push(einstellung("hauptgaenge", p.hauptgang) || p.hauptgang);
        else if (p.altersgruppe === KLEINKIND) details.push(t("danke.ohneGericht"));
      }
      const unv = Array.isArray(p.unvertraeglichkeiten) ? p.unvertraeglichkeiten : [];
      if (p.kommt && unv.length) details.push(t("danke.ohne", { liste: unv.map((u) => t("unvertraeglich." + u)).join(", ") }));
      if (p.kommt && text(p.hinweise)) details.push(text(p.hinweise));
      ul.appendChild(el("li", {}, [text(p.name), details.length ? el("span", { class: "danke-details", text: details.join(" · ") }) : null]));
    });
    ziel.appendChild(el("div", { class: "danke-gruppe " + klasse }, [el("h4", { text: titel }), ul]));
  };
  gruppe(t("danke.dabei"), kommen, "danke-ja");
  gruppe(t("danke.nichtDabei"), nicht, "danke-nein");
  return kommen.length;
}

function lesenRendern() {
  const r = zustand.geladen;
  if (!r) return;
  const d = parseDatum(r.aktualisiert);
  const name = text(r.kontakt && r.kontakt.name);
  $("lesen-text").textContent = t("bearbeiten.nurLesen", {
    datum: d ? datumMittel(d) + ", " + uhrzeit(d) : "",
    name: name ? " (" + name + ")" : ""
  });
  personenZusammenfassung($("lesen-zusammenfassung"), Array.isArray(r.personen) ? r.personen : []);
  const dl = $("lesen-extras");
  dl.textContent = "";
  ["musikwunsch", "nachricht"].forEach((k) => {
    const v = text(r[k]);
    if (v) dl.appendChild(el("div", { class: "lesen-zeile" }, [el("dt", { text: t("lesen." + k) }), el("dd", { class: "mehrzeilig", text: v })]));
  });
  dl.hidden = !dl.childNodes.length;
  $("lesen-neu").hidden = !fristen().neuErlaubt;
}

/** Fristzeile, Sperrhinweis, Bearbeiten-Hinweis und Sichtbarkeit je nach Modus. */
function rsvpRahmenRendern() {
  const fr = fristen();
  const m = zustand.modus;

  // Fristzeile (bei gleicher Rückmelde- und Änderungsfrist ein einziger Satz)
  const fristNode = $("rsvp-frist");
  fristNode.textContent = "";
  const offenFuerEingaben = m === "neu" || m === "bearbeiten";
  if (ST.rueckmeldefrist && offenFuerEingaben && !fr.rueckVorbei) {
    const datum = tagText(ST.rueckmeldefrist);
    const vorlageText = fr.eineFrist ? t("frist.beides", { datum: "\u0000" }) : t("frist.hinweis", { rueckmeldefrist: "\u0000" });
    const teile = vorlageText.split("\u0000");
    fristNode.appendChild(document.createTextNode(teile[0]));
    fristNode.appendChild(el("strong", { text: datum }));
    fristNode.appendChild(document.createTextNode(teile.slice(1).join(datum)));
    if (!fr.eineFrist && ST.aenderungsfrist) {
      fristNode.appendChild(el("span", { class: "rsvp-frist-aenderung", text: t("frist.aenderung", { aenderungsfrist: tagText(ST.aenderungsfrist) }) }));
    }
  }
  fristNode.hidden = !fristNode.childNodes.length;

  const hinweis = L(INHALT.rsvp && INHALT.rsvp.hinweis);
  $("rsvp-hinweis").textContent = hinweis;
  $("rsvp-hinweis").hidden = !hinweis || !offenFuerEingaben || fr.rueckVorbei;

  // Sperr-/Fristhinweis
  let sperrKey = null;
  if (m === "gesperrt" || m === "nurLesen") sperrKey = "frist.abgelaufen";
  else if (m === "neu" && fr.rueckVorbei) sperrKey = "frist.vorbeiOffen";
  $("rsvp-sperre-text").textContent = sperrKey ? t(sperrKey) : "";
  $("rsvp-sperre").hidden = !sperrKey;
  $("rsvp-sperre-link").hidden = $("kontakt").hidden;

  // Bearbeiten-Hinweis
  const box = $("rsvp-bearbeiten");
  if (m === "bearbeiten" && zustand.geladen) {
    const r = zustand.geladen;
    const d = parseDatum(r.aktualisiert);
    const name = text(r.kontakt && r.kontakt.name);
    $("rsvp-bearbeiten-text").textContent = t("bearbeiten.hinweis", {
      datum: d ? datumMittel(d) + ", " + uhrzeit(d) : "",
      name: name ? " (" + name + ")" : ""
    });
    box.hidden = false;
    $("rsvp-neu").hidden = !fr.neuErlaubt;
  } else {
    box.hidden = true;
  }

  // Ansichten
  form.hidden = !offenFuerEingaben;
  $("rsvp-lesen").hidden = m !== "nurLesen";
  $("rsvp-danke").hidden = m !== "danke";
  if (m === "nurLesen") lesenRendern();
  if (m === "danke") dankeRendern();
  personenAktualisieren();
  K4.status(k4Kontext);
}

function modusSetzen(m) {
  zustand.modus = m;
  rsvpRahmenRendern();
}

/* ---------- Server ---------- */

function neuLadenWegenLogin() {
  try {
    const letzte = +window.sessionStorage.getItem("hz_reload") || 0;
    if (Date.now() - letzte < 10000) return false;
    window.sessionStorage.setItem("hz_reload", String(Date.now()));
  } catch (e) { /* ohne sessionStorage einfach neu laden */ }
  window.location.reload();
  return true;
}

async function antwortLesen(res) {
  const roh = await res.text();
  let json = null;
  try { json = roh ? JSON.parse(roh) : null; } catch (e) { json = null; }
  return { status: res.status, json: json || {} };
}

/** Fehlercode (Backend-Feld `code`; ohne Code aus dem HTTP-Status abgeleitet). */
function fehlerCode(r) {
  if (r.json && typeof r.json.code === "string") return r.json.code;
  return ({ 400: "validierung", 401: "nicht_angemeldet", 403: "aenderung_gesperrt", 404: "nicht_gefunden", 502: "speichern_fehlgeschlagen" })[r.status] || "";
}

const CODE_MELDUNG = {
  speichern_fehlgeschlagen: "fehler.speichern",
  laden_fehlgeschlagen: "fehler.laden",
  aenderung_gesperrt: "fehler.gesperrt",
  nicht_eingerichtet: "fehler.nichtEingerichtet"
};

async function absenden(e) {
  e.preventDefault();
  if (sendetGerade || (zustand.modus !== "neu" && zustand.modus !== "bearbeiten")) return;
  const daten = datenSammeln();
  const fehler = validieren(daten);
  if (fehler.length) {
    statusSetzen(null);
    zustand.fehler = fehler;
    fehlerRendern(true);
    return;
  }
  zustand.fehler = null;
  alleFehlerEntfernen();

  const btn = $("absenden");
  sendetGerade = true;
  btn.disabled = true;
  btn.setAttribute("aria-busy", "true");
  btn.textContent = t("formular.sendet");
  statusSetzen("formular.sendetStatus", "leise");
  const fertig = () => {
    sendetGerade = false;
    btn.disabled = false;
    btn.removeAttribute("aria-busy");
    btn.textContent = t("formular.absenden");
  };

  let r;
  try {
    const res = await fetch("/api/rsvp", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(daten)
    });
    r = await antwortLesen(res);
  } catch (err) {
    fertig();
    statusSetzen("fehler.netz", "fehler");
    return;
  }
  fertig();
  const j = r.json;
  if (r.status === 200 && j.ok && j.id) {
    statusSetzen(null);
    erfolg(daten, j.id);
    return;
  }
  const code = fehlerCode(r);
  if (code === "nicht_angemeldet") {
    statusSetzen("fehler.nichtAngemeldet", "fehler");
    if (!neuLadenWegenLogin()) statusSetzen("fehler.nichtAngemeldetFest", "fehler");
  } else if (code === "validierung") {
    statusSetzen(null);
    const node = feldElement(j.feld);
    zustand.fehler = [{ node: node, key: node ? schluesselFuerFeld(j.feld) : "fehler.validierung" }];
    fehlerRendern(true);
  } else if (code === "nicht_gefunden" && daten.id) {
    aktuelleId = null;
    zustand.geladen = null;
    speicherSchreiben(null);
    urlBereinigen();
    modusSetzen(fristen().neuErlaubt ? "neu" : "gesperrt");
    statusSetzen("fehler.nichtGefundenSenden", "fehler");
  } else if (code === "aenderung_gesperrt") {
    // Server-Uhr ist maßgeblich: Formular sperren, gespeicherte Rückmeldung nur noch lesend zeigen
    serverGesperrt = true;
    statusSetzen(null);
    modusSetzen(zustand.geladen && aktuelleId ? "nurLesen" : "gesperrt");
    renderHero();
    $("rsvp-sperre").scrollIntoView({ block: "center", behavior: "smooth" });
  } else {
    // speichern_fehlgeschlagen, nicht_eingerichtet, …: Eingaben bleiben stehen
    statusSetzen(CODE_MELDUNG[code] || "fehler.allgemein", "fehler");
  }
}

const bearbeitungsLink = (id) => window.location.origin + "/?antwort=" + id + "#rueckmeldung";

function erfolg(daten, id) {
  zustand.danke = { daten, id, warBearbeitung: !!aktuelleId };
  aktuelleId = id;
  speicherSchreiben(id);
  zustand.geladen = Object.assign({}, daten, { id, aktualisiert: new Date().toISOString() });
  delete zustand.geladen.website;
  zustand.aenderbar = true;
  ladehinweisSetzen(null);
  $("kopier-status").textContent = "";
  modusSetzen("danke");
  $("rsvp-danke").focus();
  $("rueckmeldung").scrollIntoView({ block: "start", behavior: "smooth" });
}

function dankeRendern() {
  const z = zustand.danke;
  if (!z) return;
  const { daten, id, warBearbeitung } = z;
  const name = daten.kontakt.name ? ", " + daten.kontakt.name : "";
  const kommen = personenZusammenfassung($("danke-zusammenfassung"), daten.personen);

  $("danke-titel").textContent = t(kommen ? "danke.titelJa" : "danke.titelNein");
  $("danke-text").textContent = t(warBearbeitung ? "danke.geaendert" : "danke.gespeichert", { name }) +
    (kommen ? "" : " " + t("danke.schade"));

  $("danke-link-text").textContent = t("danke.linkText", { aenderungsfrist: tagText(ST.aenderungsfrist || ST.rueckmeldefrist) });
  $("bearbeitungslink").value = bearbeitungsLink(id);
  const fr = fristen();
  $("danke-bearbeiten").hidden = fr.aenderungVorbei;
  $("danke-neu").hidden = !fr.neuErlaubt;
}

function linkKopieren() {
  const inp = $("bearbeitungslink");
  const status = $("kopier-status");
  const ok = () => { status.textContent = t("danke.kopiert"); };
  const alt = () => {
    inp.focus();
    inp.select();
    let geklappt = false;
    try { geklappt = document.execCommand("copy"); } catch (e) { geklappt = false; }
    status.textContent = t(geklappt ? "danke.kopiert" : "danke.kopierenFehler");
  };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(inp.value).then(ok, alt);
  else alt();
}

function urlBereinigen() {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has("antwort")) {
      url.searchParams.delete("antwort");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  } catch (e) { /* egal */ }
}

function neueRueckmeldung() {
  aktuelleId = null;
  zustand.geladen = null;
  zustand.aenderbar = null;
  zustand.danke = null;
  speicherSchreiben(null);
  urlBereinigen();
  ladehinweisSetzen(null);
  formularLeeren();
  const neuOk = fristen().neuErlaubt;
  modusSetzen(neuOk ? "neu" : "gesperrt");
  if (neuOk) {
    $("kontakt-name").focus();
    ansage("formular.geleert");
  }
}

function formularMitDatenFuellen(rsvp) {
  formularLeeren();
  const k = rsvp.kontakt || {};
  $("kontakt-name").value = text(k.name);
  $("kontakt-email").value = text(k.email);
  $("kontakt-telefon").value = text(k.telefon);
  $("musikwunsch").value = text(rsvp.musikwunsch);
  $("nachricht").value = text(rsvp.nachricht);
  const personen = Array.isArray(rsvp.personen) && rsvp.personen.length ? rsvp.personen : [{}];
  personenListe.textContent = "";
  personen.slice(0, maxPersonen).forEach((p) => personHinzufuegen(p, false));
  personenAktualisieren();
}

async function vorhandeneLaden(id) {
  aktuelleId = id;
  form.setAttribute("aria-busy", "true");
  let r;
  try {
    const res = await fetch("/api/rsvp?id=" + encodeURIComponent(id), {
      credentials: "same-origin",
      headers: { "Accept": "application/json" }
    });
    r = await antwortLesen(res);
  } catch (e) {
    form.removeAttribute("aria-busy");
    ladehinweisSetzen("bearbeiten.ladenFehler", "warnung", true);
    return;
  }
  form.removeAttribute("aria-busy");
  const j = r.json;
  const code = r.status === 200 ? "" : fehlerCode(r);
  if (r.status === 200 && j.ok && j.rsvp) {
    formularMitDatenFuellen(j.rsvp);
    zustand.geladen = j.rsvp;
    zustand.aenderbar = typeof j.aenderbar === "boolean" ? j.aenderbar : null;
    speicherSchreiben(id);
    ladehinweisSetzen(null);
    const aenderbar = zustand.aenderbar != null ? zustand.aenderbar : !fristen().aenderungVorbei;
    modusSetzen(aenderbar ? "bearbeiten" : "nurLesen");
  } else if (code === "nicht_gefunden") {
    aktuelleId = null;
    zustand.geladen = null;
    speicherSchreiben(null);
    urlBereinigen();
    formularLeeren();
    const neuOk = fristen().neuErlaubt;
    modusSetzen(neuOk ? "neu" : "gesperrt");
    if (neuOk) ladehinweisSetzen("bearbeiten.nichtGefunden", "info");
  } else if (code === "nicht_angemeldet") {
    neuLadenWegenLogin();
  } else {
    ladehinweisSetzen("bearbeiten.ladenFehler", "warnung", true);
  }
}

function rsvpTexteRendern() {
  rsvpRahmenRendern();
  statusRendern();
  ladehinweisRendern();
  if (zustand.fehler && zustand.fehler.length) fehlerRendern(false);
  if (!sendetGerade) $("absenden").textContent = t("formular.absenden");
}

function initRsvp() {
  form = $("rsvp-form");
  personenListe = $("personen-liste");
  vorlage = $("person-vorlage");
  statusBox = $("formular-status");
  zusammenfassung = $("fehler-zusammenfassung");
  if (!form || !vorlage || !("content" in vorlage)) { form = null; return; }

  const m = parseInt(INHALT.rsvp && INHALT.rsvp.maxPersonen, 10);
  maxPersonen = Math.max(1, Math.min(MAX_PERSONEN_GRENZE, isNaN(m) ? 8 : m));

  personHinzufuegen(null, false);

  $("person-hinzufuegen").addEventListener("click", () => {
    if (personHinzufuegen(null, true)) ansage("formular.personHinzugefuegt", { n: personKarten().length });
  });
  form.addEventListener("input", (e) => {
    const ziel = e.target;
    if (ziel.getAttribute("data-pfeld") === "name") personenAktualisieren();
    if (ziel.getAttribute("aria-invalid") === "true" && ziel.matches("input[type=text], input[type=email], input[type=tel], textarea")) {
      feldFehlerEntfernen(ziel);
    }
  });
  form.addEventListener("submit", absenden);
  $("rsvp-neu").addEventListener("click", neueRueckmeldung);
  $("danke-neu").addEventListener("click", neueRueckmeldung);
  $("lesen-neu").addEventListener("click", neueRueckmeldung);
  $("danke-bearbeiten").addEventListener("click", () => {
    zustand.danke = null;
    modusSetzen("bearbeiten");
    $("kontakt-name").focus();
  });
  $("link-kopieren").addEventListener("click", linkKopieren);
  $("bearbeitungslink").addEventListener("focus", (e) => e.target.select());

  let urlId = null;
  try { urlId = new URL(window.location.href).searchParams.get("antwort"); } catch (e) { urlId = null; }
  urlId = urlId ? urlId.trim().toLowerCase() : null;
  if (urlId && !ID_MUSTER.test(urlId)) {
    ladehinweisSetzen("bearbeiten.linkKaputt", "info");
    urlId = null;
  }
  const gespeichert = speicherLesen();
  const id = urlId || (gespeichert && ID_MUSTER.test(gespeichert) ? gespeichert : null);
  if (!urlId && gespeichert && !id) speicherSchreiben(null);

  // Solange geladen wird, Formular verbergen (verhindert kurzes Aufblitzen eines leeren Formulars)
  modusSetzen(fristen().neuErlaubt ? "neu" : "gesperrt");
  if (id) {
    form.hidden = true;
    vorhandeneLaden(id).then(() => {
      if (zustand.modus === "neu" || zustand.modus === "bearbeiten") form.hidden = false;
      if (urlId && window.location.hash === "#rueckmeldung") $("rueckmeldung").scrollIntoView({ block: "start" });
    });
  }
}

/* =========================================================
   Start
   ========================================================= */

/* Brücke zu k4.js (Aufbau Konzept 4: Kranz, Kacheln, Geschichte, Zeitleiste, Pille). */
const k4Kontext = {
  INHALT, ST, t, tn, L, text, el, $, bildUrl, tagText, fristen, fotoStatus, anzeigeJetzt, berlinTag, datumLang, datumMittel,
  sprache: () => sprache,
  hochzeit: () => hochzeit,
  sichtbar: () => sichtbar,
  modus: () => zustand.modus,
  hatRueckmeldung: () => !!(aktuelleId || speicherLesen())
};

function allesRendern() {
  texteAnwenden(document);
  zeigen($("entwurf-band"), INHALT.entwurf === true);
  document.body.classList.toggle("ist-entwurf", INHALT.entwurf === true);
  renderPaar();
  renderHero();
  renderVideoTexte();
  renderAbschnitte();
  renderBilderTexte();
  if (form) rsvpTexteRendern();
  K4.rendern(k4Kontext);
}

function start() {
  const erkannt = spracheErmitteln();
  spracheSetzen(erkannt.sprache, { merken: !!erkannt.ausUrl });
  initRsvp();
  initBilder();
  allesRendern();
  initVideo();
  startCountdown();
  initNavigation();
  initSprachwahl();
  K4.init(k4Kontext);
}

start();
