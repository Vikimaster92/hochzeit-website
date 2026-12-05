/*
 * Aufbau „Konzept 4“ (ADR 0005, docs/grilling.md Runde 11): wachsender Blumenkranz, Kachel-Menü,
 * „Unsere Geschichte“ zum Wischen, waagrechte Zeitleiste mit Fotos und wehenden Blütenblättern,
 * gemalte Teller, schwebende Pille, Kalender-Knopf. Inhalte kommen aus inhalt.js / texte.js;
 * app.js ruft init() einmal und rendern() nach jedem Sprachwechsel auf.
 * Bewegung nur über transform/opacity; bei „Bewegung reduzieren“ steht alles still.
 */

let C = null;                 // Kontext aus app.js
let stapel = null;
let herzen = 0;
let rsvpOffen = false;
let listenAnsicht = false;
const blaetter = [];          // Blütenblätter an der Zeitleiste
let blattLaeuft = false;

const $ = (id) => document.getElementById(id);
const alle = (sel, wurzel) => Array.prototype.slice.call((wurzel || document).querySelectorAll(sel));
const f = (n) => Math.round(n * 10) / 10;
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ruhig = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
function rng(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function html(s) { const d = document.createElement("div"); d.innerHTML = s; return d.firstElementChild; }
function spiele(svg) { if (!svg) return; svg.classList.remove("k4-spielt"); void svg.getBoundingClientRect(); svg.classList.add("k4-spielt"); }
function ausschnitt(w) {
  const s = String(w || "").trim().toLowerCase();
  if (!s) return "";
  if (s === "oben") return "50% 0%";
  if (s === "unten") return "50% 100%";
  if (s === "mitte") return "50% 50%";
  return /^\d{1,3}% \d{1,3}%$/.test(s) ? s : "";
}
const bildDa = (stamm) => /^[a-z0-9_-]+$/i.test(String(stamm || ""));

export function hatGeschichte(inhalt) {
  return Array.isArray(inhalt && inhalt.geschichte) && inhalt.geschichte.some((s) => s && s.titel);
}

/* =========================================================
   Farbverläufe (einmal im Dokument)
   ========================================================= */
function verlaeufe() {
  if ($("k4-defs")) return;
  const lin = (id, a, b) => '<linearGradient id="' + id + '" x1="0" y1="1" x2=".6" y2="0"><stop offset="0" stop-color="' + b + '"/><stop offset="1" stop-color="' + a + '"/></linearGradient>';
  const rad = (id, stops, extra) => '<radialGradient id="' + id + '"' + (extra || ' cx="35%" cy="30%" r="80%"') + ">" + stops.map((s) => '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>').join("") + "</radialGradient>";
  const blatt = ' cx="50%" cy="100%" r="100%"';
  document.body.insertAdjacentHTML("beforeend", '<svg id="k4-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    lin("k4la", "#B4C6A8", "#6E8B66") + lin("k4lb", "#9DB592", "#4F6D4D") + lin("k4lc", "#C3CFB3", "#869C7A") + lin("k4lo", "#A7B184", "#5E7146") + lin("k4el", "#93B87D", "#4B7742") +
    rad("k4pr", [[0, "#E3BBAE"], [.55, "#F6E3D8"], [1, "#FFF8F1"]], blatt) + rad("k4pi", [[0, "#D9A696"], [.7, "#F1D5C8"], [1, "#FBEDE3"]], blatt) + rad("k4pa", [[0, "#DDD6C4"], [.5, "#FAF6EC"], [1, "#FFFFFF"]], blatt) +
    rad("k4bg", [[0, "#EBD9A8"], [1, "#A9853F"]]) +
    rad("k4eP", [[0, "#FFFFFF"], [.8, "#F3EDDF"], [1, "#E0D6BF"]], ' cx="40%" cy="35%" r="75%"') + rad("k4eW", [[0, "#FDFBF5"], [.85, "#F4EEE0"], [1, "#E6DDC8"]], ' cx="50%" cy="45%" r="60%"') +
    '<linearGradient id="k4eS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8A4E2B"/><stop offset="1" stop-color="#4A2414"/></linearGradient>' +
    rad("k4eK", [[0, "#8C5636"], [1, "#55301E"]], "") + rad("k4eM", [[0, "#E0A093"], [.7, "#BE7062"], [1, "#99544A"]], "") +
    rad("k4eG", [[0, "#F8E6AE"], [1, "#CC9C4A"]]) + rad("k4eT", [[0, "#F47C64"], [1, "#BD341D"]]) + rad("k4eB", [[0, "#FFFFFF"], [1, "#E9DFCB"]], ' cx="38%" cy="32%" r="80%"') +
    rad("k4eZ", [[0, "#F1F5CF"], [1, "#C6D992"]], "") + rad("k4eA", [[0, "#F5F0AC"], [.7, "#CFDC7E"], [1, "#9DBA5A"]], ' cx="50%" cy="55%" r="60%"') +
    rad("k4eC", [[0, "#B07A46"], [1, "#633B1D"]]) + rad("k4eKi", [[0, "#F3DEAE"], [1, "#C79F5A"]]) + rad("k4eN", [[0, "#FBEBB4"], [1, "#E0B75E"]]) +
    "</defs></svg>");
}

/* =========================================================
   Pflanzen: wachsen aus dem Stiel
   ========================================================= */
function blatt(x, y, rot, L, art, d, r) {
  const w = L * (art === "o" ? 0.17 : 0.40), k = art === "o" ? 0.5 : 0.78, fill = art === "o" ? "k4lo" : ["k4la", "k4lb", "k4lc"][Math.floor(r() * 3)];
  const p = "M0,0C" + f(w * 0.9) + "," + f(-L * 0.12) + " " + f(w * 1.05) + "," + f(-L * k) + " 0," + f(-L) + "C" + f(-w * 1.05) + "," + f(-L * k) + " " + f(-w * 0.9) + "," + f(-L * 0.12) + " 0,0Z";
  const h = "M0,0C" + f(w * 0.9) + "," + f(-L * 0.12) + " " + f(w * 1.05) + "," + f(-L * k) + " 0," + f(-L) + "Z";
  return '<g transform="translate(' + f(x) + "," + f(y) + ") rotate(" + f(rot) + ')"><g class="k4-w" style="--d:' + f(d) + 's">' +
    '<path d="M0,2L0,0" stroke="#6B7F5C" stroke-width="1.1"/><path d="' + p + '" fill="url(#' + fill + ')" opacity="' + f(0.86 + r() * 0.14) + '"/>' +
    '<path d="' + h + '" fill="#2F4A3A" opacity=".13"/><path d="M0,0Q' + f(w * 0.12) + "," + f(-L * 0.5) + " 0," + f(-L * 0.93) + '" fill="none" stroke="#EEF2E4" stroke-width=".7" opacity=".7"/></g></g>';
}
function bluetenblatt(r, rot, d, fill, br) {
  const w = r * br;
  return '<g transform="rotate(' + f(rot) + ')"><path class="k4-bl" style="--d:' + f(d) + 's" d="M0,0C' + f(w) + "," + f(-r * 0.15) + " " + f(w * 1.15) + "," + f(-r * 0.92) + " " + f(r * 0.06) + "," + f(-r) + "C" + f(-w * 1.1) + "," + f(-r * 0.98) + " " + f(-w) + "," + f(-r * 0.2) + ' 0,0Z" fill="url(#' + fill + ')" stroke="#CFA898" stroke-opacity=".45" stroke-width=".5"/></g>';
}
function rose(x, y, R, d, r) {
  let s = '<g transform="translate(' + f(x) + "," + f(y) + ") rotate(" + f(r() * 360) + ')"><circle class="k4-ein-s" style="--d:' + f(d) + 's" cx="1.5" cy="2.5" r="' + f(R * 0.9) + '" fill="#2F4A3A" opacity=".10"/>';
  [[8, 1, 0.62, "k4pr", 0], [7, 0.8, 0.6, "k4pr", 0.25], [6, 0.6, 0.62, "k4pi", 0.5], [5, 0.4, 0.7, "k4pi", 0.75]].forEach((q, ri) => {
    for (let i = 0; i < q[0]; i++) s += bluetenblatt(R * q[1] * (0.93 + r() * 0.14), i * 360 / q[0] + ri * 23 + r() * 8, d + q[4] + i * 0.05, q[3], q[2]);
  });
  return s + '<circle class="k4-ein-s" style="--d:' + f(d + 1.2) + 's" r="' + f(R * 0.13) + '" fill="#D39C8A"/></g>';
}
function anemone(x, y, R, d, r) {
  let s = '<g transform="translate(' + f(x) + "," + f(y) + ") rotate(" + f(r() * 360) + ')"><circle class="k4-ein-s" style="--d:' + f(d) + 's" cx="1.5" cy="2.5" r="' + f(R * 0.9) + '" fill="#2F4A3A" opacity=".09"/>';
  let i;
  for (i = 0; i < 7; i++) s += bluetenblatt(R * (0.92 + r() * 0.14), i * 360 / 7 + r() * 9, d + i * 0.07, "k4pa", 0.56);
  for (i = 0; i < 6; i++) s += bluetenblatt(R * 0.62, i * 60 + 30, d + 0.5 + i * 0.05, "k4pa", 0.6);
  s += '<g class="k4-ein-s" style="--d:' + f(d + 1) + 's">';
  for (i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = R * (0.24 + (i % 2) * 0.07); s += '<circle cx="' + f(Math.cos(a) * rr) + '" cy="' + f(Math.sin(a) * rr) + '" r="' + f(R * 0.045) + '" fill="#C9A45C"/>'; }
  return s + '<circle r="' + f(R * 0.17) + '" fill="#2B382E"/><circle cx="' + f(-R * 0.05) + '" cy="' + f(-R * 0.05) + '" r="' + f(R * 0.06) + '" fill="#55665B"/></g></g>';
}
function knospe(x, y, rot, R, d) {
  return '<g transform="translate(' + f(x) + "," + f(y) + ") rotate(" + f(rot) + ')"><g class="k4-w" style="--d:' + f(d) + 's">' +
    '<path d="M0,0Q' + f(R * 0.3) + "," + f(-R) + " 0," + f(-R * 1.9) + '" fill="none" stroke="#6B7F5C" stroke-width="1"/>' +
    '<g transform="translate(0,' + f(-R * 1.9) + ')"><ellipse cy="' + f(-R * 0.7) + '" rx="' + f(R * 0.55) + '" ry="' + f(R * 0.85) + '" fill="url(#k4pi)" stroke="#CFA898" stroke-width=".5"/>' +
    '<path d="M0,0Q' + f(R * 0.7) + "," + f(-R * 0.3) + " " + f(R * 0.35) + "," + f(-R) + "Q0," + f(-R * 0.4) + " 0,0Q" + f(-R * 0.7) + "," + f(-R * 0.3) + " " + f(-R * 0.35) + "," + f(-R) + "Q0," + f(-R * 0.4) + ' 0,0Z" fill="url(#k4lo)"/></g></g></g>';
}
function beeren(x, y, rot, L, d, r) {
  let s = '<g transform="translate(' + f(x) + "," + f(y) + ") rotate(" + f(rot) + ')"><g class="k4-w" style="--d:' + f(d) + 's"><path d="M0,0Q' + f(L * 0.2) + "," + f(-L * 0.5) + " 0," + f(-L) + '" fill="none" stroke="#9A8250" stroke-width=".8"/>';
  for (let i = 1; i <= 4; i++) { const yy = -L * i / 4, sd = (i % 2 ? 1 : -1) * L * 0.2; s += '<path d="M0,' + f(yy + L * 0.1) + "L" + f(sd) + "," + f(yy) + '" stroke="#9A8250" stroke-width=".6"/><circle cx="' + f(sd) + '" cy="' + f(yy) + '" r="' + f(2 + r() * 1.2) + '" fill="url(#k4bg)"/>'; }
  return s + '<circle cy="' + f(-L) + '" r="2.6" fill="url(#k4bg)"/></g></g>';
}
/* Zweig entlang einer Kurve p(t): der Stiel zeichnet sich, die Blätter folgen der Spitze. */
function zweig(p, o, r) {
  const N = 70; let d = "", i, bl = "";
  for (i = 0; i <= N; i++) { const q = p(i / N); d += (i ? "L" : "M") + f(q[0]) + "," + f(q[1]); }
  const stiel = '<path class="k4-stiel" pathLength="1" d="' + d + '" fill="none" stroke="#6F7F58" stroke-width="' + (o.dick || 1.8) + '" stroke-linecap="round" style="--dauer:' + o.dauer + 's"/>' +
    '<path class="k4-stiel" pathLength="1" d="' + d + '" fill="none" stroke="#A9B48C" stroke-width=".6" stroke-linecap="round" style="--dauer:' + o.dauer + 's" transform="translate(.6,-.4)"/>';
  for (i = 0; i < o.n; i++) {
    const t = o.von + (1 - o.von) * (i + 0.5) / o.n, a = p(Math.max(0, t - 0.01)), b = p(Math.min(1, t + 0.01)), c = p(t);
    const dir = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, seite = (i % 2 ? 1 : -1), art = (o.olive && i % 5 > 2) ? "o" : "e";
    const win = (art === "o" ? 30 : 48) + r() * 16, L = (o.L0 + (o.L1 - o.L0) * t) * (0.85 + r() * 0.3) * (art === "o" ? 1.25 : 1);
    bl += blatt(c[0], c[1], dir + seite * win + 90, L, art, o.start + t * o.dauer * 0.92, r);
    if (art === "o") bl += blatt(c[0], c[1], dir - seite * win + 90, L * 0.9, "o", o.start + t * o.dauer * 0.92 + 0.08, r);
  }
  return { stiel, blaetter: bl };
}
function kranz(svg, a, b) {
  const r = rng(11), R = 118;
  const arm = (s, weit) => (t) => { const th = (90 + s * (6 + t * weit)) * Math.PI / 180, rr = R + Math.sin(t * 9) * 2.5; return [Math.cos(th) * rr, Math.sin(th) * rr]; };
  const l = zweig(arm(1, 150), { n: 19, von: 0.05, L0: 36, L1: 15, dauer: 2.6, start: 0.15, olive: true }, r);
  const re = zweig(arm(-1, 142), { n: 17, von: 0.16, L0: 35, L1: 15, dauer: 2.6, start: 0.25, olive: true }, r);
  const pl = arm(1, 150), pr = arm(-1, 142), A = pl(0.20), B = pl(0.05), Cc = pr(0.12), E = pl(0.34), G = pr(0.26);
  svg.innerHTML = '<circle class="k4-stiel" pathLength="1" r="76" fill="none" stroke="#B8975A" stroke-width="1" style="--dauer:2.2s" transform="rotate(90)"/>' +
    '<text class="k4-ein-s k4-kranz-text" style="--d:.5s" text-anchor="middle" y="15" font-size="50" fill="#2F4A3A">' + esc(a) + '<tspan fill="#B8975A" font-style="italic" font-size="34" dx="5" dy="-3">&amp;</tspan><tspan dx="5" dy="3">' + esc(b) + "</tspan></text>" +
    l.stiel + re.stiel + l.blaetter + re.blaetter +
    beeren(E[0], E[1], -70, 30, 1.5, r) + beeren(G[0], G[1], 75, 26, 1.6, r) + beeren(B[0], B[1] + 4, 170, 24, 1.3, r) +
    knospe(E[0] - 4, E[1] - 6, -115, 7, 1.9) + knospe(G[0] + 6, G[1], 100, 6, 2) + knospe(Cc[0] + 12, Cc[1] + 4, 150, 6, 1.7) +
    rose(E[0] + 6, E[1] + 10, 14, 1.7, r) + anemone(Cc[0] + 2, Cc[1] - 2, 21, 1.2, r) + rose(A[0] + 2, A[1] + 1, 27, 0.9, r) + anemone(G[0] - 2, G[1] + 8, 13, 1.9, r);
}
function rankeHtml(seed) {
  const r = rng(seed);
  const arm = (s) => (t) => [s * (14 + t * 146), Math.sin(t * 3.4) * -9 + t * 5];
  const a = zweig(arm(1), { n: 11, von: 0.08, L0: 19, L1: 9, dauer: 1.8, start: 0.2, olive: true, dick: 1.4 }, r);
  const b = zweig(arm(-1), { n: 11, von: 0.08, L0: 19, L1: 9, dauer: 1.8, start: 0.2, olive: true, dick: 1.4 }, r);
  return a.stiel + b.stiel + a.blaetter + b.blaetter + beeren(40, -6, 20, 16, 1, r) + beeren(-52, -2, -25, 15, 1.1, r) + knospe(-22, -2, -60, 4.5, 0.9) + knospe(24, -2, 62, 4.5, 0.9) + rose(0, 0, 15, 0.2, r);
}
/* Kranz um das Save-the-Date-Video: zwei Zweige wachsen unten aus der Mitte an den Rändern entlang nach oben.
   Koordinaten: Rahmen = hw × hh (halbe Breite/Höhe), der Stiel läuft knapp außerhalb. */
function videoKranzHtml(hw, hh) {
  const r = rng(47), a = hw + 5, b = hh + 5, c = 18, eck = Math.PI * c / 2;
  const teile = [a - c, eck, 2 * b - 2 * c, eck, a - c], ges = teile.reduce((x, y) => x + y, 0);
  const arm = (s, bis) => (t) => {
    let l = t * bis * ges, x, y;
    if (l <= teile[0]) { x = l; y = b; }
    else if ((l -= teile[0]) <= eck) { const w = l / c; x = a - c + Math.sin(w) * c; y = b - c + Math.cos(w) * c; }
    else if ((l -= eck) <= teile[2]) { x = a + Math.sin(l / 46) * 2.6; y = b - c - l; }
    else if ((l -= teile[2]) <= eck) { const w = l / c; x = a - c + Math.cos(w) * c; y = -b + c - Math.sin(w) * c; }
    else { l -= eck; x = a - c - l; y = -b; }
    return [s * x, y];
  };
  const pl = arm(-1, 0.965), pr = arm(1, 0.95);
  const l = zweig(pl, { n: 34, von: 0.04, L0: 27, L1: 12, dauer: 4.2, start: 0.2, olive: true, dick: 1.7 }, r);
  const re = zweig(pr, { n: 32, von: 0.06, L0: 26, L1: 12, dauer: 4.2, start: 0.3, olive: true, dick: 1.7 }, r);
  const z = (p, t) => 0.3 + t * 4.2 * 0.92;
  const q = (p, t) => p(t);
  const L1 = q(pl, 0.19), L2 = q(pl, 0.5), L3 = q(pl, 0.8), R1 = q(pr, 0.2), R2 = q(pr, 0.44), R3 = q(pr, 0.79), O = q(pl, 1), O2 = q(pr, 1);
  return l.stiel + re.stiel + l.blaetter + re.blaetter +
    beeren(-30, b + 4, -100, 24, 0.8, r) + beeren(34, b + 3, 100, 22, 0.9, r) +
    beeren(L2[0] - 3, L2[1], -60, 22, z(pl, 0.5), r) + beeren(R2[0] + 3, R2[1] - 20, 55, 22, z(pr, 0.44), r) +
    beeren(L3[0], L3[1] - 6, -40, 20, z(pl, 0.8), r) + beeren(O[0] + 4, O[1], 70, 18, 4.1, r) + beeren(O2[0] - 4, O2[1], -70, 17, 4.2, r) +
    knospe(-18, b + 8, -150, 6, 0.9) + knospe(22, b + 9, 145, 5.5, 1) +
    knospe(L2[0] - 2, L2[1] + 14, -110, 5.5, z(pl, 0.5) + 0.2) + knospe(R3[0] + 2, R3[1] + 12, 70, 5.5, z(pr, 0.79)) + knospe(R1[0] + 2, R1[1] - 16, 60, 5, z(pr, 0.2) + 0.3) +
    anemone(L1[0] - 3, L1[1] - 2, 15, z(pl, 0.19), r) + rose(R1[0] + 4, R1[1] + 2, 16, z(pr, 0.2), r) +
    rose(L2[0] - 6, L2[1] - 12, 13, z(pl, 0.5), r) + anemone(R2[0] + 6, R2[1], 12, z(pr, 0.44), r) +
    rose(L3[0] + 2, L3[1], 17, z(pl, 0.8), r) + anemone(R3[0] - 1, R3[1] - 4, 15, z(pr, 0.79), r) +
    rose(-13, b + 12, 15, 0.5, r) + anemone(15, b + 13, 14, 0.6, r) + rose(1, b + 17, 21, 0.3, r);
}
function videoKranz() {
  const b = $("video-buehne"); if (!b) return;
  const hoch = b.classList.contains("video-hoch"), hw = 100, hh = hoch ? 180 : 56.25;
  const alt = b.querySelector(".k4-videokranz");
  if (alt && alt.getAttribute("data-hh") === String(hh)) return;
  if (alt) alt.remove();
  // Der Kranz ragt links/rechts 22,5 % und oben/unten 12,5 % über den Rahmen hinaus (siehe k4.css).
  const vw = hw * 2 * 1.45, vh = hh * 2 * (hoch ? 1.25 : 1.8);
  const svg = html('<svg class="k4-videokranz k4-fl" data-hh="' + hh + '" viewBox="' + f(-vw / 2) + " " + f(-vh / 2) + " " + f(vw) + " " + f(vh) + '" preserveAspectRatio="none" aria-hidden="true" focusable="false">' + videoKranzHtml(hw, hh) + "</svg>");
  if (!hoch) { svg.style.top = "-40%"; svg.style.height = "180%"; }
  b.appendChild(svg);
}
function straussHtml() {
  const r = rng(5);
  const arm = (s) => (t) => [s * t * t * 52, 60 - t * 96];
  const a = zweig(arm(1), { n: 8, von: 0.3, L0: 24, L1: 14, dauer: 1.2, start: 0, olive: true, dick: 1.5 }, r),
    b = zweig(arm(-1), { n: 8, von: 0.3, L0: 24, L1: 14, dauer: 1.2, start: 0, olive: true, dick: 1.5 }, r),
    c = zweig((t) => [Math.sin(t * 2) * 4, 60 - t * 112], { n: 6, von: 0.5, L0: 20, L1: 12, dauer: 1.2, start: 0, dick: 1.5 }, r);
  return '<svg class="k4-strauss k4-fl k4-spielt" viewBox="-85 -70 170 140" aria-hidden="true" focusable="false">' + a.stiel + b.stiel + c.stiel + a.blaetter + b.blaetter + c.blaetter +
    beeren(30, -20, 35, 24, 0.9, r) + beeren(-34, -18, -40, 22, 1, r) + knospe(4, -34, 5, 6, 1.1) + anemone(-26, -2, 17, 0.7, r) + rose(24, 2, 18, 0.6, r) + rose(-2, -12, 22, 0.4, r) + "</svg>";
}

/* =========================================================
   Gemalte Teller (Hauptgänge im Rückmeldeformular)
   ========================================================= */
function tellerHtml(id) {
  let s = '<ellipse cx="60" cy="67" rx="50" ry="48" fill="#2F4A3A" opacity=".13"/><circle cx="60" cy="60" r="52" fill="url(#k4eP)"/><circle cx="60" cy="60" r="52" fill="none" stroke="#D6CBB2" stroke-width=".8"/><circle cx="60" cy="60" r="37.5" fill="url(#k4eW)"/><path d="M20 46A42 42 0 0 1 56 13" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".85"/>';
  const kugel = (x, y, r, g) => '<circle cx="' + x + '" cy="' + f(y + 1.3) + '" r="' + r + '" fill="#2F2014" opacity=".18"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#' + g + ')"/><ellipse cx="' + f(x - r * .35) + '" cy="' + f(y - r * .4) + '" rx="' + f(r * .28) + '" ry="' + f(r * .17) + '" fill="#FFFFFF" opacity=".65"/>';
  const bl = (x, y, rot, L) => '<g transform="translate(' + x + "," + y + ") rotate(" + rot + ')"><path d="M0,0C' + f(L * .42) + "," + f(-L * .15) + " " + f(L * .44) + "," + f(-L * .8) + " 0," + (-L) + "C" + f(-L * .44) + "," + f(-L * .8) + " " + f(-L * .42) + "," + f(-L * .15) + ' 0,0Z" fill="url(#k4el)"/><path d="M0,0L0,' + f(-L * .9) + '" stroke="#DCE8CF" stroke-width=".6" opacity=".8"/></g>';
  let i;
  if (id === "fleisch") {
    s += '<path d="M33 71c6-10 23-14 37-10s21 12 13 18-23 9-37 6-18-7-13-14z" fill="url(#k4eS)"/><path d="M40 71c6-6 15-8 24-7" fill="none" stroke="#D09A72" stroke-width="1.2" stroke-linecap="round" opacity=".6"/>';
    [[45, 57, -20], [58, 54, -13], [71, 53, -6]].forEach((q) => { s += '<g transform="translate(' + q[0] + "," + q[1] + ") rotate(" + q[2] + ')"><ellipse cx="1.5" cy="2" rx="9.5" ry="14.5" fill="#2F2014" opacity=".28"/><ellipse rx="9" ry="14" fill="url(#k4eK)"/><ellipse rx="6.2" ry="11" fill="url(#k4eM)"/><path d="M-2-6q3 4 0 9" fill="none" stroke="#F0C4B8" stroke-width=".8" opacity=".7"/></g>'; });
    s += kugel(40, 83, 6.5, "k4eG") + kugel(53, 88, 6, "k4eG") + kugel(85, 72, 5.5, "k4eG") + '<path d="M69 86q10-4 19-13" fill="none" stroke="#5E7146" stroke-width="1"/>';
    for (i = 0; i < 7; i++) { const x = f(70 + i * 2.7), y = f(85.5 - i * 1.9); s += '<path d="M' + x + " " + y + "l-2.2-3.4M" + x + " " + y + 'l3.2.6" stroke="#6E8B5A" stroke-width="1" stroke-linecap="round"/>'; }
  } else if (id === "vegetarisch") {
    [[42, 51], [53, 43], [39, 66]].forEach((q) => { s += '<circle cx="' + q[0] + '" cy="' + (q[1] + 1.2) + '" r="8.5" fill="#2F2014" opacity=".15"/><circle cx="' + q[0] + '" cy="' + q[1] + '" r="8.5" fill="url(#k4eZ)" stroke="#5F7F45" stroke-width="1.7"/><path d="M' + (q[0] - 5) + " " + (q[1] - 2) + "l10 4M" + (q[0] - 4) + " " + (q[1] + 2.5) + 'l8 3" stroke="#7A6A3A" stroke-width="1" opacity=".45" stroke-linecap="round"/>'; });
    [[79, 49, 9], [85, 68, 8]].forEach((q) => { s += kugel(q[0], q[1], q[2], "k4eT") + '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + (q[2] - 2.6) + '" fill="none" stroke="#F8B9A2" stroke-width=".9" opacity=".7"/><ellipse cx="' + (q[0] - 2) + '" cy="' + (q[1] + 1) + '" rx="1" ry="1.8" fill="#F6D9A8"/><ellipse cx="' + (q[0] + 2.2) + '" cy="' + (q[1] - 1) + '" rx="1" ry="1.8" fill="#F6D9A8"/>'; });
    s += '<path d="M35 81q11 9 26 6t23-13" fill="none" stroke="#D9B64A" stroke-width="1.7" stroke-linecap="round" opacity=".7"/>' + kugel(60, 65, 14, "k4eB") + '<path d="M53 58q7-5 14 0" fill="none" stroke="#E2D8C2" stroke-width="1" stroke-linecap="round"/>' + bl(60, 54, -22, 13) + bl(65, 55, 38, 11) + bl(47, 80, -72, 11);
    for (i = 0; i < 7; i++) s += '<circle cx="' + f(44 + i * 6.2) + '" cy="' + f(74 + ((i * 37) % 11)) + '" r=".7" fill="#3A2A1C" opacity=".6"/>';
  } else if (id === "vegan") {
    s += bl(45, 52, -55, 18) + bl(53, 45, -12, 17) + bl(40, 64, -98, 15) + bl(50, 58, -32, 14) + bl(62, 44, 22, 13);
    s += '<g transform="translate(73,55) rotate(24)"><path d="M0-16C8-16 12-6 12 3C12 11 6 16 0 16C-6 16-12 11-12 3C-12-6-8-16 0-16Z" fill="#2F2014" opacity=".2" transform="translate(1,1.8)"/><path d="M0-16C8-16 12-6 12 3C12 11 6 16 0 16C-6 16-12 11-12 3C-12-6-8-16 0-16Z" fill="#3F5A30"/><path d="M0-13.5C6.5-13.5 9.8-5 9.8 3C9.8 9.5 5 13.6 0 13.6C-5 13.6-9.8 9.5-9.8 3C-9.8-5-6.5-13.5 0-13.5Z" fill="url(#k4eA)"/><circle cy="4.5" r="5.2" fill="url(#k4eC)"/><ellipse cx="-1.8" cy="2.6" rx="1.5" ry="1" fill="#FFFFFF" opacity=".5"/></g>';
    s += '<path d="M33 74q7-7 13-2t11-3" fill="none" stroke="#E2863A" stroke-width="3.4" stroke-linecap="round"/><path d="M34 73q7-6 12-2" fill="none" stroke="#F8C08A" stroke-width="1" stroke-linecap="round"/>';
    s += kugel(50, 82, 6.2, "k4eT") + kugel(62, 86, 5.6, "k4eT") + kugel(78, 77, 3.7, "k4eKi") + kugel(85, 71, 3.4, "k4eKi") + kugel(73, 84, 3.5, "k4eKi") + kugel(87, 80, 3.2, "k4eKi");
    for (i = 0; i < 6; i++) s += '<ellipse cx="' + f(58 + i * 4.4) + '" cy="' + f(70 + ((i * 29) % 7)) + '" rx="1.3" ry=".7" fill="#F5E9C8" transform="rotate(' + (i * 40) + " " + f(58 + i * 4.4) + " " + f(70 + ((i * 29) % 7)) + ')"/>';
  } else if (id === "kinder") {
    // Nudeln mit Tomatensoße
    for (i = 0; i < 9; i++) { const a = i * 40, rr = 20 - (i % 3) * 5; s += '<path transform="rotate(' + a + ' 60 62)" d="M' + (60 - rr) + " 62q" + f(rr * .5) + " " + f(-rr * .9) + " " + rr + " 0t" + rr + ' 0" fill="none" stroke="url(#k4eN)" stroke-width="3.6" stroke-linecap="round"/><path transform="rotate(' + a + ' 60 62)" d="M' + (60 - rr) + " 61q" + f(rr * .5) + " " + f(-rr * .9) + " " + rr + ' 0" fill="none" stroke="#FFF6D6" stroke-width=".8" stroke-linecap="round" opacity=".7"/>'; }
    s += '<path d="M47 58c3-8 14-11 22-7s9 13 2 17-15 4-20 0-5-6-4-10z" fill="url(#k4eT)" opacity=".95"/><path d="M52 57c3-4 8-5 12-4" fill="none" stroke="#FBC1AE" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>' + bl(61, 60, -30, 10) + bl(63, 61, 35, 8) + kugel(44, 78, 4.6, "k4eG") + kugel(80, 74, 4.2, "k4eG");
  } else {
    return "";
  }
  return '<svg class="k4-teller" viewBox="0 0 120 120" aria-hidden="true" focusable="false">' + s + "</svg>";
}
export function tellerElement(id) {
  if (typeof document === "undefined") return null;
  verlaeufe();
  const h = tellerHtml(id);
  return h ? html(h) : null;
}

/* =========================================================
   Szenen (bewegte Zeichnungen) und Lichter über Fotos
   ========================================================= */
function nachtHtml(alt) {
  const r = rng(3); let s = "", l = "", i;
  for (i = 0; i < 70; i++) { const q = r(); s += "<circle" + (q > .72 ? ' class="k4-stern" style="animation-delay:' + f(r() * 4) + 's"' : "") + ' cx="' + f(r() * 400) + '" cy="' + f(r() * 175) + '" r="' + f(.4 + q * 1.1) + '" fill="#FFF6DC" opacity="' + f(.35 + q * .6) + '"/>'; }
  for (i = 0; i <= 12; i++) { const x = 146 + i * 14, y = 204 + Math.sin(i / 12 * Math.PI) * 9; l += '<circle cx="' + x + '" cy="' + f(y) + '" r="4.5" fill="#FFC978" opacity=".22"/><circle cx="' + x + '" cy="' + f(y) + '" r="1.7" fill="#FFE2A6"/>'; }
  return '<svg class="k4-szene" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(alt) + '" focusable="false"><defs><linearGradient id="k4nh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0F1D18"/><stop offset=".6" stop-color="#24392E"/><stop offset="1" stop-color="#3D4F3C"/></linearGradient><radialGradient id="k4nm"><stop offset="0" stop-color="#FFF3CF" stop-opacity=".55"/><stop offset="1" stop-color="#FFF3CF" stop-opacity="0"/></radialGradient><radialGradient id="k4ng"><stop offset="0" stop-color="#FFC978" stop-opacity=".6"/><stop offset="1" stop-color="#FFC978" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="400" height="300" fill="url(#k4nh)"/>' + s + '<circle cx="318" cy="62" r="48" fill="url(#k4nm)"/><path d="M318 40a22 22 0 1 0 14 39 18 18 0 1 1-14-39z" fill="#FFF4D6"/>' +
    '<path d="M0 215L50 178 95 200 150 150 205 196 250 170 310 205 360 176 400 198V300H0Z" fill="#1B2C24"/><path d="M0 250Q100 228 200 242T400 234V300H0Z" fill="#14221B"/>' +
    '<ellipse cx="230" cy="254" rx="125" ry="28" fill="url(#k4ng)"/><path d="M150 256V216L230 190 310 216V256Z" fill="#0C1510"/><path d="M146 217L230 189 314 217" fill="none" stroke="#33453A" stroke-width="2"/>' +
    '<g fill="#FFD58A"><rect x="168" y="228" width="14" height="16" rx="1"/><rect x="194" y="228" width="14" height="16" rx="1"/><rect x="252" y="228" width="14" height="16" rx="1"/><rect x="278" y="228" width="14" height="16" rx="1"/></g><rect x="222" y="224" width="16" height="32" rx="1" fill="#FFE7B4"/>' +
    '<path d="M146 204Q230 226 314 204" fill="none" stroke="#3A4B40" stroke-width=".7"/>' + l + "</svg>";
}
/* Profilbild im Match: Foto im Kreis (bilder.match in inhalt.js), darunter als Ersatz der Anfangsbuchstabe. */
function avatar(klasse, x, verlauf, buchstabe, stamm) {
  const foto = bildDa(stamm) ? '<clipPath id="' + klasse + '-c"><circle cx="' + x + '" cy="168" r="25.5"/></clipPath><image href="' + esc(C.bildUrl(stamm, 800)) + '" x="' + (x - 25.5) + '" y="142.5" width="51" height="51" preserveAspectRatio="xMidYMid slice" clip-path="url(#' + klasse + '-c)"/>' : "";
  return '<g class="' + klasse + '"><circle cx="' + x + '" cy="168" r="28" fill="#FFFFFF"/><circle cx="' + x + '" cy="168" r="25.5" fill="url(#' + verlauf + ')"/><text x="' + x + '" y="176" text-anchor="middle" class="k4-sz-gross" font-size="24" fill="#FFFFFF">' + esc(buchstabe) + "</text>" + foto + "</g>";
}
function matchHtml() {
  const m = ((C.INHALT.bilder || {}).match || {});
  const p = (C.INHALT.paar || {}), a = String(p.name1 || "J").charAt(0), b = String(p.name2 || "V").charAt(0);
  const h = "M0,6C-9,-2 -6,-10 0,-5C6,-10 9,-2 0,6Z"; let auf = "", i;
  for (i = 0; i < 6; i++) auf += '<path class="k4-sz-auf" style="--d:' + f(i * 0.22) + "s;--x:" + (i % 2 ? 14 : -12) + 'px" transform="translate(' + (128 + i * 9) + "," + (210 - i % 3 * 6) + ") scale(" + f(.7 + i % 3 * .25) + ')" d="' + h + '" fill="' + (i % 2 ? "#D98C78" : "#E9B7A6") + '"/>';
  return '<svg class="k4-szene" viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(C.t("k4.szeneMatch")) + '" focusable="false">' +
    '<defs><radialGradient id="k4mB" cx="50%" cy="35%" r="80%"><stop offset="0" stop-color="#FFF7EE"/><stop offset="1" stop-color="#F1D3C6"/></radialGradient>' +
    '<linearGradient id="k4mS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFDF8"/><stop offset="1" stop-color="#F8E3D8"/></linearGradient>' +
    '<linearGradient id="k4mR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B4A41"/><stop offset=".5" stop-color="#16211B"/><stop offset="1" stop-color="#2C3A32"/></linearGradient>' +
    '<radialGradient id="k4mJ" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#A9C29B"/><stop offset="1" stop-color="#5E7D58"/></radialGradient>' +
    '<radialGradient id="k4mV" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#E6CC92"/><stop offset="1" stop-color="#A9853F"/></radialGradient></defs>' +
    '<rect width="300" height="300" fill="url(#k4mB)"/><ellipse cx="150" cy="276" rx="70" ry="9" fill="#2F4A3A" opacity=".16"/>' +
    '<g class="k4-sz-tel"><rect x="92" y="26" width="116" height="248" rx="24" fill="url(#k4mR)"/><rect x="98" y="32" width="104" height="236" rx="19" fill="url(#k4mS)"/><rect x="132" y="38" width="36" height="9" rx="4.5" fill="#16211B"/>' +
    '<g class="k4-sz-titel"><text x="150" y="88" text-anchor="middle" class="k4-sz-klein" font-size="8.5" letter-spacing="2.5" fill="#7E5F28">' + esc(C.t("k4.matchKlein")) + '</text><text x="150" y="118" text-anchor="middle" class="k4-sz-gross" font-style="italic" font-size="32" fill="#2F4A3A">' + esc(C.t("k4.matchGross")) + "</text></g>" + auf +
    avatar("k4-sz-av1", 127, "k4mJ", a, m.links) + avatar("k4-sz-av2", 173, "k4mV", b, m.rechts) +
    '<g class="k4-sz-herz"><circle cx="150" cy="204" r="11" fill="#FFFFFF"/><path transform="translate(150,205) scale(1.05)" d="' + h + '" fill="#C9614C"/></g>' +
    '<circle cx="128" cy="240" r="12" fill="#FFFFFF" stroke="#E4DAC2"/><path d="M123.5 235.5l9 9M132.5 235.5l-9 9" stroke="#7E5F28" stroke-width="1.6" stroke-linecap="round"/>' +
    '<circle cx="172" cy="240" r="12" fill="#2F4A3A"/><path transform="translate(172,241) scale(.8)" d="' + h + '" fill="#FFFFFF"/></g></svg>';
}
function wohnungHtml() {
  let i, br = "", st = "", bl = "";
  for (i = 0; i < 8; i++) br += '<path d="M' + (i * 40 - 10) + " 232L" + (i * 46 - 40) + ' 300" stroke="#8E6A45" stroke-width=".8" opacity=".5"/>';
  for (i = 0; i < 7; i++) st += '<circle class="k4-sz-staub" style="--d:-' + f(i * 1.3) + 's" cx="' + (92 + i * 13) + '" cy="' + (150 + (i * 37) % 60) + '" r="' + f(.9 + i % 3 * .4) + '" fill="#FFFFFF"/>';
  [[-58, 46, 0], [-28, 54, .6], [4, 58, 1.2], [34, 50, 1.8], [62, 40, 2.4]].forEach((q) => {
    bl += '<g class="k4-sz-blatt" style="--d:-' + q[2] + 's"><g transform="translate(62,200) rotate(' + q[0] + ')"><path d="M0,0Q3,-' + (q[1] * .5) + " 0,-" + q[1] + '" fill="none" stroke="#5E7146" stroke-width="1.6"/><g transform="translate(0,-' + q[1] + ')"><path d="M0,2C13,-2 15,-24 0,-32C-15,-24 -13,-2 0,2Z" fill="url(#k4el)"/><path d="M0,2L0,-29M0,-8l7-5M0,-8l-7-5M0,-16l6-4M0,-16l-6-4" stroke="#DCE8CF" stroke-width=".7" opacity=".75" fill="none"/></g></g></g>';
  });
  const hund = String((C.INHALT.geschichteHund) || "MALA").toUpperCase();
  return '<svg class="k4-szene" viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(C.t("k4.szeneWohnung")) + '" focusable="false">' +
    '<defs><linearGradient id="k4wW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6EEDF"/><stop offset="1" stop-color="#E9DDC7"/></linearGradient>' +
    '<linearGradient id="k4wF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A97C50"/><stop offset="1" stop-color="#C79B6C"/></linearGradient>' +
    '<linearGradient id="k4wH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BBD6E6"/><stop offset=".7" stop-color="#F3E3CC"/><stop offset="1" stop-color="#F8D9B0"/></linearGradient>' +
    '<linearGradient id="k4wK" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D2A672"/><stop offset="1" stop-color="#A67A49"/></linearGradient>' +
    '<linearGradient id="k4wT" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C97B56"/><stop offset="1" stop-color="#9F5637"/></linearGradient>' +
    '<radialGradient id="k4wG"><stop offset="0" stop-color="#FFE7B0" stop-opacity=".95"/><stop offset=".5" stop-color="#FFD98A" stop-opacity=".35"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="300" height="232" fill="url(#k4wW)"/><rect y="232" width="300" height="68" fill="url(#k4wF)"/>' + br + '<rect y="226" width="300" height="7" fill="#FBF6EC"/><rect y="232" width="300" height="1.5" fill="#2F2014" opacity=".18"/>' +
    '<rect x="26" y="36" width="108" height="128" rx="3" fill="#FBF6EC"/><rect x="32" y="42" width="96" height="116" fill="url(#k4wH)"/><path d="M32 128Q60 108 84 122T128 112V158H32Z" fill="#9DB592" opacity=".8"/><path d="M80 42V158M32 100H128" stroke="#FBF6EC" stroke-width="4"/>' +
    '<path d="M34 160L128 160L196 232L60 232Z" fill="#FFFFFF" opacity=".16"/>' + st +
    '<path class="k4-sz-vorhang" d="M104 38H134V170Q124 162 118 170T104 166Z" fill="#F9F3E8" stroke="#E6DCC8" stroke-width=".8" opacity=".95"/><rect x="22" y="32" width="116" height="5" rx="2.5" fill="#B8975A"/>' +
    '<g class="k4-sz-lampe"><path d="M215 0V58" stroke="#33433A" stroke-width="1.4"/><circle class="k4-sz-glow" cx="215" cy="88" r="58" fill="url(#k4wG)"/><path d="M197 84Q215 50 233 84Z" fill="#2F4A3A"/><ellipse cx="215" cy="84" rx="18" ry="3.5" fill="#FFE9B8"/></g>' +
    '<ellipse cx="196" cy="234" rx="62" ry="6" fill="#2F2014" opacity=".2"/>' +
    '<rect x="150" y="170" width="92" height="62" fill="url(#k4wK)"/><path d="M150 170H242V180H150Z" fill="#B88A58"/><rect x="190" y="170" width="12" height="62" fill="#EBD9AE" opacity=".85"/><rect x="155" y="196" width="32" height="14" fill="#FBF6EC"/><text x="171" y="206" text-anchor="middle" class="k4-sz-klein" font-size="5.2" font-weight="700" fill="#33433A">' + esc(C.t("k4.kartonKueche")) + "</text>" +
    '<rect x="164" y="124" width="64" height="46" fill="url(#k4wK)"/><path d="M164 124H228V132H164Z" fill="#B88A58"/><rect x="191" y="124" width="10" height="46" fill="#EBD9AE" opacity=".85"/><rect x="167" y="144" width="22" height="11" fill="#FBF6EC"/><text x="178" y="152" text-anchor="middle" class="k4-sz-klein" font-size="4.3" font-weight="700" fill="#33433A">' + esc(C.t("k4.kartonBuecher")) + "</text>" +
    '<rect x="112" y="198" width="40" height="34" fill="url(#k4wK)"/><path d="M112 198H152V205H112Z" fill="#B88A58"/><rect x="128" y="198" width="8" height="34" fill="#EBD9AE" opacity=".85"/>' +
    bl + '<ellipse cx="62" cy="234" rx="24" ry="4" fill="#2F2014" opacity=".2"/><path d="M42 198H82L77 232H47Z" fill="url(#k4wT)"/><rect x="40" y="194" width="44" height="7" rx="2" fill="#B8694A"/>' +
    '<circle cx="262" cy="110" r="2.6" fill="#7E5F28"/><g class="k4-sz-schluessel"><circle cx="262" cy="120" r="6.5" fill="none" stroke="#B8975A" stroke-width="1.5"/><path d="M259 126l-4 20M256.5 138l-4-.8M255.7 142l-3.5-.7" stroke="#B8975A" stroke-width="2" stroke-linecap="round"/><path d="M265 126l3 17M267 136l3.5-.6" stroke="#9A8250" stroke-width="2" stroke-linecap="round"/><path d="M262 127v8" stroke="#C9614C" stroke-width="3" stroke-linecap="round"/></g>' +
    '<ellipse cx="258" cy="268" rx="20" ry="5" fill="#2F2014" opacity=".2"/><path d="M240 256H276L272 268H244Z" fill="#7E9672"/><ellipse cx="258" cy="256" rx="18" ry="4" fill="#5E7D58"/><text x="258" y="266" text-anchor="middle" class="k4-sz-klein" font-size="5" font-weight="700" fill="#FFFFFF">' + esc(hund) + "</text></svg>";
}
const SZENEN = { match: matchHtml, wohnung: wohnungHtml, nacht: () => nachtHtml(C.t("k4.szeneNacht")) };
function effektHtml(art) {
  if (art !== "lichter" && art !== "glanz") return "";
  const r = rng(art === "lichter" ? 4 : 8); let s = '<div class="k4-fx k4-fx-' + art + '" aria-hidden="true">', i, g;
  if (art === "lichter") for (i = 0; i < 16; i++) { g = 10 + r() * 16; s += '<i style="left:' + f(r() * 96) + "%;top:" + f(6 + r() * 40) + "%;width:" + f(g) + "px;height:" + f(g) + "px;animation-delay:-" + f(r() * 5) + "s;animation-duration:" + f(2.5 + r() * 3) + 's"></i>'; }
  else for (i = 0; i < 9; i++) { g = 9 + r() * 11; s += '<i style="left:' + f(8 + r() * 84) + "%;top:" + f(56 + r() * 36) + "%;width:" + f(g) + "px;height:" + f(g) + "px;animation-delay:-" + f(r() * 6) + "s;animation-duration:" + f(3 + r() * 4) + 's"></i>'; }
  return s + "</div>";
}
function fotoHtml(stamm, alt, pos, mitStein) {
  const p = ausschnitt(pos);
  return '<div class="k4-zoom"><img src="' + esc(C.bildUrl(stamm, 800)) + '" srcset="' + esc(C.bildUrl(stamm, 800)) + " 800w, " + esc(C.bildUrl(stamm, 1600)) + ' 1600w" sizes="(min-width: 700px) 380px, 90vw" alt="' + esc(alt) + '" loading="lazy" decoding="async"' + (p ? ' style="object-position:' + p + '"' : "") + ">" + (mitStein ? '<i class="k4-stein" aria-hidden="true"></i>' : "") + "</div>";
}

/* =========================================================
   Unsere Geschichte: Karten zum Wischen
   ========================================================= */
function Stapel(el, o) {
  let karten = [];
  const self = this;
  function lege() {
    karten.forEach((k, i) => {
      k.style.transform = "translateY(" + Math.min(i, 2) * 10 + "px) scale(" + (1 - Math.min(i, 2) * 0.04) + ")";
      k.style.opacity = i > 2 ? 0 : 1;
      k.classList.toggle("k4-oben", i === 0);
      k.setAttribute("aria-hidden", i === 0 ? "false" : "true");
    });
    if (karten[0]) greif(karten[0]);
  }
  function zeig(k, dx) {
    const im = k.querySelector(".k4-zoom,.k4-szene");
    if (im && !ruhig()) im.style.translate = (-dx * 0.07).toFixed(1) + "px 0";
    k.style.transform = "translate(" + dx + "px," + Math.abs(dx) * 0.08 + "px) rotate(" + dx / 16 + "deg)";
    k.querySelector(".k4-stempel-ja").style.opacity = Math.max(0, Math.min(1, dx / 36));
    k.querySelector(".k4-stempel-nein").style.opacity = Math.max(0, Math.min(1, -dx / 36));
  }
  function greif(k) {
    if (k.greifbar) return; k.greifbar = 1;
    let x0 = null, dx = 0;
    k.addEventListener("pointerdown", (e) => { if (k !== karten[0]) return; x0 = e.clientX; dx = 0; k.classList.remove("k4-ruhe"); k.classList.add("k4-zieht"); try { k.setPointerCapture(e.pointerId); } catch (err) { /* egal */ } });
    k.addEventListener("pointermove", (e) => { if (x0 === null) return; dx = e.clientX - x0; zeig(k, dx); });
    const los = () => { if (x0 === null) return; x0 = null; k.classList.add("k4-ruhe"); k.classList.remove("k4-zieht"); if (Math.abs(dx) > 42) self.wisch(dx > 0 ? 1 : -1); else { zeig(k, 0); lege(); } };
    k.addEventListener("pointerup", los); k.addEventListener("pointercancel", los);
  }
  this.fuelle = function (liste) {
    el.textContent = ""; karten = [];
    liste.slice().reverse().forEach((d) => {
      const k = document.createElement("div");
      k.className = "k4-karte k4-ruhe"; k.daten = d;
      k.innerHTML = '<span class="k4-stempel k4-stempel-ja">' + esc(o.ja()) + '</span><span class="k4-stempel k4-stempel-nein">' + esc(o.nein()) + "</span>" + o.zeichne(d);
      el.appendChild(k); karten.unshift(k);
      if (o.danach) o.danach(k);
    });
    lege();
  };
  this.wisch = function (richtung) {
    const k = karten.shift(); if (!k) return;
    k.classList.add("k4-ruhe");
    k.querySelector(".k4-stempel-ja").style.opacity = richtung > 0 ? 1 : 0;
    k.querySelector(".k4-stempel-nein").style.opacity = richtung < 0 ? 1 : 0;
    k.style.transform = "translate(" + richtung * 150 + "%,40px) rotate(" + richtung * 24 + "deg)"; k.style.opacity = 0;
    setTimeout(() => k.remove(), 330);
    o.gewischt(k.daten, richtung, karten.length);
    lege();
  };
  this.zeige = function (h) { el.insertAdjacentHTML("beforeend", '<div class="k4-ende">' + h + "</div>"); };
  this.rest = () => karten.length;
  el.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { self.wisch(1); e.preventDefault(); }
    if (e.key === "ArrowLeft") { self.wisch(-1); e.preventDefault(); }
  });
}
function steinSetzen(k) {
  const d = k.daten, s = k.querySelector(".k4-stein"), im = k.querySelector(".k4-zoom img");
  if (!s || !im || !Array.isArray(d.funkeln)) return;
  const setz = () => {
    const W = im.clientWidth, H = im.clientHeight, iw = im.naturalWidth, ih = im.naturalHeight; if (!iw || !W) return;
    const sc = Math.max(W / iw, H / ih), dw = iw * sc, dh = ih * sc, pp = (ausschnitt(d.ausschnitt) || "50% 50%").split(" "), px = parseFloat(pp[0]) / 100, py = parseFloat(pp[1]) / 100;
    s.style.left = ((W - dw) * px + d.funkeln[0] * dw).toFixed(1) + "px"; s.style.top = ((H - dh) * py + d.funkeln[1] * dh).toFixed(1) + "px";
  };
  if (im.complete) setz();
  im.addEventListener("load", setz); window.addEventListener("resize", setz);
}
function stationen() {
  return (Array.isArray(C.INHALT.geschichte) ? C.INHALT.geschichte : []).filter((s) => s && C.L(s.titel));
}
function stationBild(d, gross) {
  if (bildDa(d.bild)) return fotoHtml(d.bild, C.L(d.alt) || C.L(d.titel), d.ausschnitt, gross && Array.isArray(d.funkeln));
  if (SZENEN[d.szene]) return SZENEN[d.szene]();
  return '<svg class="k4-mot" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M32 50S12 38 12 24a10 10 0 0 1 20-4 10 10 0 0 1 20 4c0 14-20 26-20 26z"/></svg>';
}
function punkte(n) {
  const liste = stationen();
  $("k4-punkte").innerHTML = liste.map((_, i) => '<i class="' + (i < n ? "k4-vorbei" : i === n ? "k4-da" : "") + '"></i>').join("");
}
function geschichteRendern() {
  const liste = stationen();
  if (!liste.length || !$("k4-stapel")) return;
  if (!stapel) {
    stapel = new Stapel($("k4-stapel"), {
      ja: () => C.t("k4.gefaellt"), nein: () => C.t("k4.weiter"), danach: steinSetzen,
      zeichne: (d) => {
        const l = stationen(), nr = l.indexOf(d) + 1;
        return '<div class="k4-bild">' + stationBild(d, true) + '</div><div class="k4-txt"><p class="k4-jahr">' + esc(C.t("k4.station", { n: nr, gesamt: l.length })) + (C.L(d.jahr) ? " · " + esc(C.L(d.jahr)) : "") + "</p><h3>" + esc(C.L(d.titel)) + "</h3><p>" + esc(C.L(d.text)) + "</p></div>";
      },
      gewischt: (d, richtung, rest) => {
        const l = stationen();
        if (richtung > 0) herzen++;
        punkte(l.length - rest);
        if (!rest) setTimeout(matchZeigen, 300);
      }
    });
    $("k4-ja").addEventListener("click", () => stapel.wisch(1));
    $("k4-nein").addEventListener("click", () => stapel.wisch(-1));
    $("k4-ansicht").addEventListener("click", () => { listenAnsicht = !listenAnsicht; ansichtSetzen(); });
  }
  herzen = 0;
  stapel.fuelle(liste);
  punkte(0);
  $("k4-liste").innerHTML = liste.map((d) => '<li><div class="k4-lb">' + stationBild(d, false) + '</div><div><p class="k4-jahr">' + esc(C.L(d.jahr)) + "</p><h3>" + esc(C.L(d.titel)) + "</h3><p>" + esc(C.L(d.text)) + "</p></div></li>").join("");
  ansichtSetzen();
}
function matchZeigen() {
  const l = stationen(), h = C.hochzeit();
  // alle gefallen = Match · ein Teil = „fast“ · keine = „wählerisch“
  const art = herzen >= l.length ? "match" : herzen ? "fast" : "waehlerisch";
  stapel.zeige(straussHtml() + "<h3>" + esc(C.t("k4." + art)) + "</h3><p>" +
    esc(C.t("k4." + art + "Text", { n: herzen, gesamt: l.length, datum: h ? C.datumMittel(h) : "" })) +
    '</p><button type="button" class="button button-sekundaer" id="k4-nochmal">' + esc(C.t("k4.nochmal")) + "</button>");
  const b = $("k4-nochmal");
  if (b) b.addEventListener("click", () => { herzen = 0; stapel.fuelle(stationen()); punkte(0); $("k4-stapel").focus(); });
}
function ansichtSetzen() {
  $("k4-liste").hidden = !listenAnsicht;
  $("k4-stapelwrap").hidden = listenAnsicht;
  $("k4-ansicht").textContent = C.t(listenAnsicht ? "k4.alsKarten" : "k4.alsListe");
}

/* =========================================================
   Tagesablauf: waagrechte Zeitleiste, Blütenblätter im Wind
   ========================================================= */
function ablaufStationen() {
  return (Array.isArray(C.INHALT.ablauf) ? C.INHALT.ablauf : []).filter((p) => p && (C.L(p.titel) || C.L(p.zeit)));
}
function bandRendern() {
  const band = $("k4-band"); if (!band) return;
  const liste = ablaufStationen();
  band.innerHTML = liste.map((p) => {
    const zeit = C.L(p.zeit), icon = String(p.icon || "").toLowerCase();
    let bild;
    if (bildDa(p.bild)) bild = fotoHtml(p.bild, C.L(p.bildAlt) || C.L(p.titel), p.ausschnitt, false) + effektHtml(p.effekt);
    else if (SZENEN[p.szene]) bild = SZENEN[p.szene]();
    else bild = '<div class="k4-zeichnung">' + (/^[a-z]+$/.test(icon) && $("icon-" + icon) ? '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="#icon-' + icon + '"/></svg>' : "") + "</div>";
    const unter = [C.L(p.ort), C.L(p.beschreibung)].filter(Boolean).join(" · ");
    return '<article class="k4-station' + (p.hervorheben === true ? " k4-hervor" : "") + '"><div class="k4-bild">' + bild + '</div><div class="k4-txt">' +
      (zeit ? '<p class="k4-zeit">' + (/^\d{1,2}[:.]\d{2}$/.test(zeit) ? "<time>" + esc(zeit) + "</time>" : esc(zeit)) + "</p>" : "") +
      "<h3>" + esc(C.L(p.titel)) + "</h3>" + (unter ? "<p>" + esc(unter) + "</p>" : "") + "</div></article>";
  }).join("");
  $("k4-bandpunkte").innerHTML = liste.map(() => "<i></i>").join("");
  pinLayout();
  bandPunkte();
}
function bandPunkte() {
  const band = $("k4-band"), ps = alle("#k4-bandpunkte i"); if (!band || !ps.length) return;
  const max = Math.max(1, band.scrollWidth - band.clientWidth);
  const p = band.scrollLeft / max;
  const n = Math.round(p * (ps.length - 1));
  ps.forEach((x, i) => x.classList.toggle("k4-da", i === n));
  const fo = $("k4-fortschritt"); if (fo) fo.style.transform = "scaleX(" + Math.max(0, Math.min(1, p)).toFixed(4) + ")";
}
function blattSchritt(z) {
  const w = $("k4-wehen"); if (!w) { blattLaeuft = false; return; }
  const W = w.clientWidth + 60; let noch = false;
  blaetter.forEach((p) => {
    if (p.x === null) p.x = p.fx * W;
    p.x += p.v; p.rot += p.v * 2.4 * p.dreh; p.v *= 0.94; if (Math.abs(p.v) > 0.03) noch = true;
    p.x = ((p.x % W) + W) % W;
    const y = p.y + Math.sin(z / 500 + p.ph) * Math.min(7, Math.abs(p.v) * 1.6);
    p.el.style.transform = "translate3d(" + (p.x - 30).toFixed(1) + "px," + y.toFixed(1) + "px,0) rotate(" + p.rot.toFixed(1) + "deg)";
  });
  if (noch) requestAnimationFrame(blattSchritt); else blattLaeuft = false;
}
function blattStoss(d) {
  if (ruhig() || !blaetter.length) return;
  blaetter.forEach((p) => { p.v = Math.max(-26, Math.min(26, p.v - d * 0.055 * p.t)); });
  if (!blattLaeuft) { blattLaeuft = true; requestAnimationFrame(blattSchritt); }
}
function blaetterAnlegen() {
  const w = $("k4-wehen"); if (!w || blaetter.length) return;
  const r = rng(9);
  ["oben", "unten"].forEach((str) => {
    const st = document.createElement("div"); st.className = "k4-blaetter k4-blaetter-" + str; st.setAttribute("aria-hidden", "true"); w.appendChild(st);
    for (let i = 0; i < 11; i++) {
      st.insertAdjacentHTML("beforeend", '<svg class="k4-bw" viewBox="-11 -21 22 23" focusable="false"><path d="M0,0C7,-3 8,-18 .7,-20C-8,-19 -7,-4 0,0Z" fill="url(#k4pr)" stroke="#CFA898" stroke-opacity=".5" stroke-width=".5"/></svg>');
      const g = 17 + r() * 15, el = st.lastChild; el.style.width = el.style.height = g + "px";
      blaetter.push({ el, fx: (i + r() * 0.8) / 11, x: null, y: 2 + r() * 16, v: 0, rot: r() * 360, t: 0.5 + r() * 0.9, ph: r() * 6, dreh: r() > .5 ? 1 : -1 });
    }
  });
  requestAnimationFrame(blattSchritt);
}
/* Die Zeitleiste wird nur seitlich gewischt (Finger, Maus-Ziehen, Pfeile). Senkrechtes Scrollen bleibt frei. */
function pinLayout() {
  const h = $("k4-bandhinweis"); if (h) h.textContent = C.t("k4.bandWisch");
}
function bandZiehen(band) {
  let start = null, bewegt = false;
  band.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    start = { x: e.clientX, l: band.scrollLeft }; bewegt = false;
  });
  window.addEventListener("pointermove", (e) => {
    if (!start) return;
    const d = e.clientX - start.x;
    if (!bewegt && Math.abs(d) < 5) return;
    if (!bewegt) { bewegt = true; band.classList.add("k4-zieht"); }
    band.scrollLeft = start.l - d;
  });
  const ende = () => { if (!start) return; start = null; setTimeout(() => band.classList.remove("k4-zieht"), 0); };
  window.addEventListener("pointerup", ende);
  window.addEventListener("pointercancel", ende);
  band.addEventListener("dragstart", (e) => e.preventDefault());
  band.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); bandSchritt(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); bandSchritt(-1); }
  });
}
function bandSchritt(richtung) {
  const band = $("k4-band"), karte = band.querySelector(".k4-station"); if (!karte) return;
  const weite = karte.getBoundingClientRect().width + 16;
  band.scrollBy({ left: richtung * weite, behavior: ruhig() ? "auto" : "smooth" });
}

/* =========================================================
   Kachel-Menü, Pille, Rückmelde-Status
   ========================================================= */
const ICONS = {
  geschichte: '<path d="M12 20s-7-4.4-7-9.6A4 4 0 0 1 12 8a4 4 0 0 1 7 2.4C19 15.6 12 20 12 20z"/>',
  ablauf: '<circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/>',
  orte: '<path d="M12 21s6-6.3 6-11a6 6 0 1 0-12 0c0 4.7 6 11 6 11z"/><circle cx="12" cy="10" r="2"/>',
  hotels: '<path d="M3 18v-9M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>',
  infos: '<path d="M9 3h6l-1 5 4 12H6l4-12z"/>',
  kontakt: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  fotos: '<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M9 7l1.5-3h3L15 7"/>',
  haken: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
};
const icon = (name) => '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICONS[name] + "</svg>";
function rsvpMoeglich() {
  const fr = C.fristen();
  return !!(fr.neuErlaubt || !fr.aenderungVorbei);
}
function fristText() { return C.ST.rueckmeldefrist ? C.tagText(C.ST.rueckmeldefrist) : ""; }
function kachelnRendern() {
  const nav = $("k4-kacheln"); if (!nav) return;
  const s = C.sichtbar(), fs = C.fotoStatus(), liste = [];
  const fotoZiel = s.galerie ? "galerie" : (s.fotos ? "fotos" : "");
  if (s.geschichte) liste.push(["geschichte", "geschichte", C.t("nav.geschichte"), C.t("k4.kachelGeschichte")]);
  if (s.ablauf) liste.push(["ablauf", "ablauf", C.t("nav.ablauf"), C.t("k4.kachelAblauf", { n: ablaufStationen().length })]);
  if (s.orte) liste.push(["orte", "orte", C.t("nav.orte"), C.L(C.INHALT.ortKurz)]);
  if (s.hotels) liste.push(["hotels", "hotels", C.t("nav.hotels"), C.t("k4.kachelHotels", { n: (C.INHALT.hotels || []).filter((h) => h && C.L(h.name)).length })]);
  if (s.infos) liste.push(["infos", "infos", C.t("nav.infos"), C.t("k4.kachelInfos")]);
  if (s.kontakt) liste.push(["kontakt", "kontakt", C.t("nav.kontakt"), C.t("k4.kachelKontakt")]);
  const fotoKachel = fotoZiel ? [fotoZiel, "fotos", C.t("nav.fotos"), C.t(fs && fs.hervorheben ? "k4.kachelFotosDa" : "k4.kachelFotos")] : null;
  if (fotoKachel) { if (fs && fs.hervorheben) liste.unshift(fotoKachel); else liste.push(fotoKachel); }
  nav.textContent = "";
  liste.forEach((q) => {
    nav.appendChild(html('<a class="k4-kachel k4-ein" href="#' + q[0] + '" data-k4-ziel="' + q[0] + '">' + icon(q[1]) + "<b>" + esc(q[2]) + "</b><span>" + esc(q[3]) + "</span></a>"));
  });
  if (rsvpMoeglich()) {
    const da = C.hatRueckmeldung();
    nav.appendChild(html('<a class="k4-kachel k4-kachel-rsvp k4-ein" href="#rueckmeldung" data-k4-ziel="rueckmeldung">' + icon(da ? "haken" : "geschichte") + "<b>" + esc(da ? C.t("k4.kachelRsvpDa") : C.t("nav.rueckmeldung")) + "</b><span>" + esc(C.t(da ? "k4.kachelRsvpDaSub" : "k4.kachelRsvp", { datum: fristText() })) + "</span></a>"));
  }
  einblendenBeobachten();
}
function pilleRendern() {
  const p = $("k4-pille"); if (!p) return;
  const da = C.hatRueckmeldung();
  p.innerHTML = icon(da ? "haken" : "geschichte") + "<span>" + esc(C.t(da ? "k4.pilleDa" : "k4.pille")) + "</span>";
  pilleZeigen();
}
let imRsvp = false;
function pilleZeigen() {
  const p = $("k4-pille"); if (!p) return;
  p.hidden = !(rsvpMoeglich() && !imRsvp && window.scrollY > 320);
}
/** Wird von app.js nach jedem Moduswechsel des Formulars aufgerufen. */
export function status(kontext) {
  if (kontext) C = kontext;
  if (!C || !$("k4-rsvp-auf")) return;
  const m = C.modus(), eingabe = m === "neu" || m === "bearbeiten";
  const zu = eingabe && !rsvpOffen;
  document.body.classList.toggle("k4-rsvp-zu", zu);
  $("k4-rsvp-auf-zeile").hidden = !zu;
  $("k4-rsvp-auf").textContent = C.t(C.hatRueckmeldung() ? "k4.rsvpAufDa" : "k4.rsvpAuf");
  kachelnRendern();
  pilleRendern();
}
function rsvpOeffnen(fokus) {
  if (rsvpOffen) return;
  rsvpOffen = true;
  status();
  if (fokus) { const erstes = document.querySelector("#rsvp-form input:not([type=hidden]):not([tabindex='-1'])"); if (erstes) erstes.focus({ preventScroll: true }); }
}

/* =========================================================
   Kalenderdatei, Countdown, Einblenden
   ========================================================= */
function kalenderLaden() {
  const h = C.hochzeit(); if (!h) return;
  const z = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const e = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\r?\n/g, "\\n");
  const paar = C.INHALT.paar || {}, ort = (C.INHALT.orte || [])[0] || {};
  const start = new Date(h.getTime() - 30 * 60000), ende = new Date(h.getTime() + 12 * 3600000);
  const titel = C.t("k4.kalenderTitel", { paar: [paar.name1, paar.name2].filter(Boolean).join(" & ") });
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Hochzeitswebsite//DE", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
    "UID:hochzeit-" + z(h) + "@" + window.location.hostname, "DTSTAMP:" + z(new Date()), "DTSTART:" + z(start), "DTEND:" + z(ende),
    "SUMMARY:" + e(titel), "LOCATION:" + e([C.text(ort.name), C.text(ort.adresse).replace(/\n/g, ", ")].filter(Boolean).join(", ")),
    "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = "hochzeit.ics"; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  $("k4-kalender-status").textContent = C.t("k4.kalenderOk");
}
function hochzaehlen() {
  if (ruhig()) return;
  const zahlen = alle("#countdown [data-cd]"); if (!zahlen.length || $("countdown").hidden) return;
  const ziele = zahlen.map((n) => parseInt(n.textContent, 10) || 0), t0 = performance.now();
  (function schritt(jetzt) {
    const k = Math.min(1, (jetzt - t0) / 1400), e = 1 - Math.pow(1 - k, 3);
    zahlen.forEach((n, i) => { n.textContent = String(Math.round(ziele[i] * e)); });
    if (k < 1) requestAnimationFrame(schritt);
  })(t0);
}
let einBeobachter = null;
function einblendenBeobachten() {
  if (!("IntersectionObserver" in window) || ruhig()) { alle(".k4-ein").forEach((n) => n.classList.add("k4-sicht")); return; }
  if (!einBeobachter) {
    einBeobachter = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("k4-sicht");
      if (e.target.classList.contains("k4-fl")) spiele(e.target);
      einBeobachter.unobserve(e.target);
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  }
  alle(".k4-ein:not([data-k4-b]),.k4-ranke:not([data-k4-b]),.k4-videokranz:not([data-k4-b])").forEach((n) => { n.setAttribute("data-k4-b", "1"); einBeobachter.observe(n); });
}
function einblendenMarkieren() {
  alle("main .abschnitt-kopf, main .karte, main .info-block, main .faq-liste > *, #galerie-liste > li, .ort, .k4-station").forEach((n) => n.classList.add("k4-ein"));
  einblendenBeobachten();
}
/* Ankunft nach einem Kachel-Tipp: Überschrift gleitet herein, Ranke zeichnet sich neu. */
function ankunft(id) {
  const sek = $(id); if (!sek || ruhig()) return;
  const kopf = sek.querySelector(".abschnitt-kopf"), ranke = sek.querySelector(".k4-ranke");
  setTimeout(() => {
    if (kopf) { kopf.classList.remove("k4-ankunft"); void kopf.offsetWidth; kopf.classList.add("k4-sicht", "k4-ankunft"); }
    spiele(ranke);
  }, 450);
}

/* =========================================================
   Einstieg
   ========================================================= */
export function rendern(kontext) {
  C = kontext;
  if (typeof document === "undefined" || !document.body.classList.contains("k4")) return;
  verlaeufe();
  const p = C.INHALT.paar || {};
  const a = String(p.name1 || "").charAt(0), b = String(p.name2 || "").charAt(0);
  const kr = $("k4-kranz");
  if (kr) {
    const war = kr.classList.contains("k4-spielt");
    kranz(kr, a, b);
    kr.setAttribute("aria-label", C.t("k4.kranz", { a, b }));
    if (!war) spiele(kr);
  }
  geschichteRendern();
  bandRendern();
  kachelnRendern();
  videoKranz();
  status();
  einblendenMarkieren();
}

export function init(kontext) {
  C = kontext;
  if (typeof document === "undefined" || !document.body.classList.contains("k4")) return;
  document.body.classList.add("k4-js");
  verlaeufe();

  // Ranken statt der alten Ornamente unter den Kapitelüberschriften
  alle("main .abschnitt-kopf .ornament.zier").forEach((alt, i) => {
    if (alt.closest(".hero")) return;
    alt.replaceWith(html('<svg class="k4-ranke k4-fl" viewBox="-170 -34 340 68" aria-hidden="true" focusable="false">' + rankeHtml(21 + i * 7) + "</svg>"));
  });

  const kal = $("k4-kalender"); if (kal) kal.addEventListener("click", kalenderLaden);
  const auf = $("k4-rsvp-auf"); if (auf) auf.addEventListener("click", () => rsvpOeffnen(true));
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href^='#']"); if (!a) return;
    const ziel = a.getAttribute("href").slice(1);
    if (ziel === "rueckmeldung") rsvpOeffnen(false);
    if (a.hasAttribute("data-k4-ziel")) ankunft(ziel);
  });
  if (window.location.hash === "#rueckmeldung" || /[?&]antwort=/.test(window.location.search)) rsvpOffen = true;

  // Zeitleiste
  blaetterAnlegen();
  const band = $("k4-band");
  if (band) {
    let alt = band.scrollLeft;
    band.addEventListener("scroll", () => { const d = band.scrollLeft - alt; alt = band.scrollLeft; blattStoss(d); bandPunkte(); }, { passive: true });
    $("k4-band-zurueck").addEventListener("click", () => bandSchritt(-1));
    $("k4-band-weiter").addEventListener("click", () => bandSchritt(1));
    bandZiehen(band);
  }
  let ticking = false;
  const beiScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      pilleZeigen();
      if (!ruhig()) {
        const bg = document.querySelector("#ort-hintergrund img");
        if (bg) { const r = bg.parentNode.getBoundingClientRect(); if (r.bottom > 0 && r.top < window.innerHeight) bg.style.transform = "translate3d(0," + ((r.top + r.height / 2 - window.innerHeight / 2) * -0.05).toFixed(1) + "px,0) scale(1.1)"; }
      }
    });
  };
  window.addEventListener("scroll", beiScroll, { passive: true });
  let rz = null;
  window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { pinLayout(); bandPunkte(); }, 150); });
  window.addEventListener("load", () => { pinLayout(); bandPunkte(); });

  // Pille im Rückmelde-Kapitel ausblenden; aktiven Chip in der Leiste in Sicht holen
  if ("IntersectionObserver" in window) {
    const rs = $("rueckmeldung");
    if (rs) new IntersectionObserver((es) => { es.forEach((e) => { imRsvp = e.isIntersecting; }); pilleZeigen(); }, { rootMargin: "-20% 0px -20% 0px" }).observe(rs);
    const nav = $("hauptnavigation");
    if (nav && "MutationObserver" in window) {
      new MutationObserver(() => {
        const akt = nav.querySelector("[aria-current]"), ul = nav.querySelector("ul");
        if (akt && ul && ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: akt.offsetLeft - (ul.clientWidth - akt.offsetWidth) / 2, behavior: ruhig() ? "auto" : "smooth" });
      }).observe(nav, { attributes: true, subtree: true, attributeFilter: ["aria-current"] });
    }
  }

  einblendenMarkieren();
  pinLayout();
  hochzaehlen();
  beiScroll();
}
