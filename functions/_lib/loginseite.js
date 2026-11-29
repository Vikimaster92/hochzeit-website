// Dreisprachige Login-Seite (de, ro, en) und Sprachwahl.
// Die Login-Seite ist der Briefumschlag mit Wachssiegel: Siegel antippen → Lasche klappt auf →
// Karte gleitet heraus → unten auf der Karte steht das (echte) Passwortformular.
// Progressive Enhancement: Ohne JavaScript ist sofort die offene Karte mit Formular zu sehen;
// das Skript baut den geschlossenen Umschlag nur auf, wenn er in dieser Sitzung noch nicht geöffnet wurde.
import { sicheresZiel } from "./auth.js";

// Angaben auf Umschlag und Karte. Das Backend kann public/inhalt.js nicht lesen –
// ändern sich Namen, Datum oder Ort dort, bitte auch hier anpassen.
export const HOCHZEIT = {
  monogramm: ["J", "V"], // Initialen im Wachssiegel
  namen: ["Julia", "Viktor"], // groß auf der Karte, verbunden mit „&“
  datum: { de: "12. Juni 2027", ro: "12 iunie 2027", en: "12 June 2027" },
  ort: "Moarhof Samerberg",
};

export const SPRACHEN = ["de", "ro", "en"];
export const LANG_COOKIE = "hz_lang";
// sessionStorage-Schlüssel: Umschlag in dieser Browser-Sitzung schon geöffnet → nicht erneut animieren.
export const UMSCHLAG_KEY = "hz_umschlag";

export const TEXTE = {
  de: {
    titel: "Unsere Hochzeit",
    einladung: "Einladung zur Hochzeit",
    hinweis: "Bitte gebt das Passwort aus eurer Einladung ein.",
    label: "Passwort",
    button: "Einladung öffnen",
    fehler: "Das Passwort stimmt leider nicht.",
    zuViele: "Zu viele Versuche. Bitte probiert es in {min} Minuten noch einmal.",
    sprache: "Sprache",
    siegel: "Siegel brechen und Einladung öffnen",
    tippen: "Tippt auf das Siegel, um die Einladung zu öffnen",
    ueberspringen: "Überspringen",
  },
  ro: {
    titel: "Nunta noastră",
    einladung: "Invitație la nuntă",
    hinweis: "Vă rugăm să introduceți parola din invitație.",
    label: "Parolă",
    button: "Deschideți invitația",
    fehler: "Parola nu este corectă.",
    zuViele: "Prea multe încercări. Vă rugăm să încercați din nou peste {min} minute.",
    sprache: "Limba",
    siegel: "Rupeți sigiliul și deschideți invitația",
    tippen: "Atingeți sigiliul pentru a deschide invitația",
    ueberspringen: "Săriți peste",
  },
  en: {
    titel: "Our Wedding",
    einladung: "Wedding invitation",
    hinweis: "Please enter the password from your invitation.",
    label: "Password",
    button: "Open invitation",
    fehler: "Sorry, that password is not correct.",
    zuViele: "Too many attempts. Please try again in {min} minutes.",
    sprache: "Language",
    siegel: "Break the seal and open the invitation",
    tippen: "Tap the seal to open the invitation",
    ueberspringen: "Skip",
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

// ---------- Wachssiegel (einmal beim Laden des Moduls als SVG erzeugt) ----------

// Welliger Wachsrand: deterministisch „zufällige“ Ausbuchtungen um einen Kreis.
function siegelPfad(cx, cy, r, seed) {
  const N = 40;
  const rnd = (i) => {
    const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const pts = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    let k = 1 + 0.028 * Math.sin(3 * a + seed) + 0.02 * Math.sin(7 * a + seed * 2) + (rnd(i) - 0.5) * 0.05;
    if (i % 9 === 3) k += 0.045;
    pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]);
  }
  const f = (n) => n.toFixed(2);
  const l = pts[N - 1];
  let d = `M${f((l[0] + pts[0][0]) / 2)} ${f((l[1] + pts[0][1]) / 2)}`;
  for (let j = 0; j < N; j++) {
    const p = pts[j];
    const q = pts[(j + 1) % N];
    d += ` Q${f(p[0])} ${f(p[1])} ${f((p[0] + q[0]) / 2)} ${f((p[1] + q[1]) / 2)}`;
  }
  return d + "Z";
}

const SIEGEL_SVG = (() => {
  const rand = siegelPfad(60, 60, 54, 2.3);
  const rand2 = siegelPfad(60, 60, 50, 4.1);
  const [a, b] = HOCHZEIT.monogramm.map(escapeHtml);
  const mono = (farbe, dx, dy, op) =>
    `<g transform="translate(${dx} ${dy})" style="fill:var(${farbe})" opacity="${op}">` +
    `<text x="47" y="74" text-anchor="middle" class="wachs-text" font-size="44">${a}</text>` +
    `<text x="60" y="58" text-anchor="middle" class="wachs-text" font-size="17">&amp;</text>` +
    `<text x="74" y="74" text-anchor="middle" class="wachs-text" font-size="44">${b}</text></g>`;
  return (
    '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">' +
    `<path d="${rand}" style="fill:var(--schatten)" opacity=".35" transform="translate(1.5 3)" filter="url(#waxBlur)"/>` +
    `<path d="${rand}" fill="url(#waxG)"/>` +
    `<path d="${rand2}" fill="none" style="stroke:var(--wachs-hell)" stroke-width="1.2" opacity=".4"/>` +
    '<circle cx="60" cy="60" r="41.5" fill="none" style="stroke:var(--wachs-glanz)" stroke-width="1.4" opacity=".75" transform="translate(-.6 -.8)"/>' +
    '<circle cx="60" cy="60" r="41" fill="none" style="stroke:var(--wachs-dunkel)" stroke-width="2" opacity=".7"/>' +
    '<circle cx="60" cy="60" r="40" fill="url(#waxPress)"/>' +
    '<circle cx="60" cy="60" r="35.5" fill="none" style="stroke:var(--wachs-glanz)" stroke-width="1.6" stroke-dasharray=".1 4.2" stroke-linecap="round" opacity=".8"/>' +
    mono("--wachs-glanz", 0.9, 1.1, 0.85) +
    mono("--wachs-dunkel", -0.7, -0.9, 0.9) +
    mono("--wachs", 0, 0, 1) +
    `<path d="${rand}" fill="url(#waxSheen)" style="opacity:var(--glanz-staerke)"/>` +
    '<ellipse cx="38" cy="30" rx="16" ry="7" fill="url(#waxGloss)" transform="rotate(-35 38 30)" style="opacity:var(--glanz-staerke)"/>' +
    "</svg>"
  );
})();

// ---------- Seite ----------

const FONTS = [
  ["latin", "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"],
  ["latin-ext", "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF"],
]
  .flatMap(([satz, bereich]) =>
    [["500", "normal"], ["600", "normal"], ["500", "italic"]].map(
      ([w, s]) =>
        `@font-face{font-family:"Cormorant Garamond";font-weight:${w};font-style:${s};font-display:swap;src:url(/fonts/cormorant-garamond-${satz}-${w}-${s}.woff2) format("woff2");unicode-range:${bereich}}`,
    ),
  )
  .join("\n");

const CSS = `${FONTS}
:root{
  /* ===== Farben der Login-Seite – alle an dieser einen Stelle (zum Austauschen) ===== */
  /* Regeln weiter unten verwenden nur diese Custom Properties (keine Hexwerte). */
  --seite:#fcfaf4;            /* Hintergrund (cremeweiß, wie --cream der Website) */
  --seite-licht:#ffffff;      /* heller Schein in der Mitte */
  --text:#2f4a3a;             /* Schrift: Dunkelgrün (wie --heading der Website) */
  --text-leise:#55665b;       /* Nebentext, gedämpftes Grüngrau, ≥ 5,8:1 auf Karte */
  --gold:#b8975a;             /* feine Linien/Ornamente (nicht für Text) */
  --gold-text:#7a5a24;        /* Gold als Schrift, ≥ 6:1 auf Karte */
  --fokus:#7a5a24;            /* Fokusrahmen, ≥ 3:1 auf Creme */
  --fehler:#9b2f25;
  --schatten:#2a2414;         /* Schattenfarbe für Umschlag, Siegel, Karte */
  --blatt:#7e9672;            /* Salbeiblätter im Ornament auf der Karte */
  /* Umschlag */
  --env-papier:#fbf6ea;
  --env-schatten:#eee4cf;
  --env-kante:#d3c29c;
  /* Futter (Innenseite): Champagner mit feinem Salbeimuster und Goldpunkten */
  --futter-grund:#f3ead3;
  --futter-linie:#a3a77a;
  --futter-punkt:#b8975a;
  /* Wachssiegel „Salbei“ (Licht / Grund / Schatten / Schimmer)
     Alternative „Gold“: --wachs-hell:#f7e6b4; --wachs:#c6a55e; --wachs-dunkel:#6b6630; --wachs-glanz:#fff4d2; --glanz-staerke:.55 */
  --wachs-hell:#d6dbb0;
  --wachs:#8a9a6b;
  --wachs-dunkel:#46512e;
  --wachs-glanz:#f3d98f;
  --glanz-staerke:.75;
  /* Karte */
  --karte:#fffcf4;
  --karte-linie:#c9a96a;
  --feld:#ffffff;
  --feld-rand:#9a927f;        /* ≥ 3:1 zu Weiß */
  /* Button – Palette 1 der Website: weiß, Goldrahmen + innere Goldlinie, dunkle Schrift */
  --btn-grund:#ffffff;
  --btn-grund-hover:#fbf5e6;
  --btn-rand:#a07f42;
  --btn-innenlinie:#b8975a;
  --btn-text:#2f4a3a;
  /* ===== Maße ===== */
  --env-w:min(88vw,500px,max(280px,calc((100vh - 150px) * .73)));
  --env-h:calc(var(--env-w) / 1.4211);
  --serif:"Cormorant Garamond","Cormorant",Garamond,"Times New Roman",serif;
  --sans:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  color-scheme:light;
}
@supports (height:100dvh){:root{--env-w:min(88vw,500px,max(280px,calc((100dvh - 150px) * .73)))}}
*,*::before,*::after{box-sizing:border-box}
[hidden]{display:none!important}
html{background:var(--seite);-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;min-height:100vh;min-height:100dvh;color:var(--text);font:16px/1.6 var(--sans);-webkit-font-smoothing:antialiased;overflow-x:hidden;
  background:radial-gradient(120% 80% at 50% 40%,var(--seite-licht),var(--seite) 70%) no-repeat,var(--seite)}
p{margin:0}
h1{margin:0;font-weight:500}
a{color:inherit}
:focus-visible{outline:2px solid var(--fokus);outline-offset:3px}

/* Szene: Umschlag und Karte liegen in derselben Rasterzelle, die Seite selbst scrollt. */
.szene{min-height:100vh;min-height:100dvh;display:grid;place-items:center;
  padding:56px max(16px,env(safe-area-inset-right)) calc(72px + env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left))}
.umschlag,.dock{grid-area:1/1;min-width:0;max-width:100%}
.umschlag,.skip,.sprachen-oben{display:none}
.zu .umschlag{display:flex;flex-direction:column;align-items:center;gap:26px;transition:opacity .35s ease}
.zu .skip,.zu .sprachen-oben{display:block}
.szene.blende .umschlag{opacity:0}
.zu .szene:not(.lifted) .dock .letter{visibility:hidden} /* bis das Skript die Karte in den Umschlag gelegt hat */

/* Umschlag */
.stage{position:relative;width:var(--env-w);max-width:100%;aspect-ratio:162/114;transition:transform .7s cubic-bezier(.45,.05,.25,1),opacity .6s ease}
.env-shadow{position:absolute;left:4%;right:4%;bottom:-6%;height:16%;border-radius:50%;background:var(--schatten);opacity:.22;filter:blur(14px)}
.env-back,.env-front,.flap{position:absolute;left:0;width:100%}
.env-back{top:0;height:100%;z-index:1;border-radius:6px;overflow:hidden}
.env-back svg,.env-front svg{display:block;width:100%;height:100%}
.env-front{top:0;height:100%;z-index:4;pointer-events:none}
.flap{top:0;height:68.4%;z-index:5;transform-origin:50% 0;transform-style:preserve-3d;transform:perspective(1400px) rotateX(0deg);transition:transform .7s cubic-bezier(.5,0,.25,1);pointer-events:none}
.flap .face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.flap .face svg{display:block;width:100%;height:100%;overflow:visible}
.flap .face.in{transform:rotateX(180deg)}
.flap-open .flap{transform:perspective(1400px) rotateX(180deg)}
.flap-behind .flap{z-index:1}
.p-shade{fill:var(--env-schatten)}
.p-edge{fill:none;stroke:var(--env-kante);stroke-width:.5}

/* Siegel */
.seal{position:absolute;z-index:8;left:50%;top:66%;width:24%;aspect-ratio:1;max-width:132px;min-width:76px;transform:translate(-50%,-50%);
  border:0;padding:0;margin:0;background:none;cursor:pointer;border-radius:50%;-webkit-tap-highlight-color:transparent}
.seal:focus-visible{outline:2px solid var(--fokus);outline-offset:6px}
.seal .half{position:absolute;inset:0;transition:transform .2s}
.seal .half svg{width:100%;height:100%;display:block;overflow:visible}
.seal .half.r{clip-path:polygon(52% 0,100% 0,100% 100%,53% 100%,47% 79%,54% 63%,45% 49%,55% 31%,47% 17%)}
.cracking .seal .half.l{clip-path:polygon(0 0,52% 0,47% 17%,55% 31%,45% 49%,54% 63%,47% 79%,53% 100%,0 100%)}
.seal-shadow{position:absolute;inset:10% 8% -2% 8%;border-radius:50%;background:var(--schatten);opacity:.3;filter:blur(7px);transform:translateY(6%)}
.seal:hover .half{transform:scale(1.03)}
.seal:active .half{transform:scale(.97)}
.wachs-text{font-family:var(--serif);font-style:italic;font-weight:500}
.cracking .seal{pointer-events:none;outline:none}
.cracking .seal .half.l{animation:crackL .65s cubic-bezier(.4,0,.7,.4) forwards}
.cracking .seal .half.r{animation:crackR .65s cubic-bezier(.4,0,.7,.4) forwards}
.cracking .seal-shadow{animation:ausblenden .4s forwards}
@keyframes crackL{0%{transform:none}14%{transform:scale(.95)}26%{transform:translate(-2px,0) rotate(-2deg);opacity:1}100%{transform:translate(-34%,70%) rotate(-32deg);opacity:0}}
@keyframes crackR{0%{transform:none}14%{transform:scale(.95)}26%{transform:translate(2px,0) rotate(2deg);opacity:1}100%{transform:translate(34%,78%) rotate(28deg);opacity:0}}
@keyframes ausblenden{to{opacity:0}}
@keyframes einblenden{from{opacity:0}}

/* Karte */
.letter{position:absolute;z-index:2;left:5%;top:5%;width:90%;transition:transform .8s cubic-bezier(.3,.1,.2,1),opacity .4s ease;color:var(--text)}
.letter-sheet{position:relative;--lr:3px;filter:drop-shadow(0 1px 1px color-mix(in srgb,var(--schatten) 10%,transparent)) drop-shadow(0 14px 22px color-mix(in srgb,var(--schatten) 20%,transparent))}
.letter-top,.letter-fold{background-color:var(--karte)}
.letter-top{position:relative;min-height:calc(var(--env-h) * .86);display:grid;align-content:center;justify-items:center;gap:6px;text-align:center;padding:16px 18px;
  border-radius:var(--lr) var(--lr) 0 0;background-image:radial-gradient(140% 100% at 50% 0%,color-mix(in srgb,var(--seite-licht) 70%,transparent),transparent 60%)}
.stage .letter-top{border-radius:var(--lr)}
.letter-top::before{content:"";position:absolute;inset:8px;border:1px solid var(--karte-linie);pointer-events:none}
.l-eyebrow{font-size:clamp(.62rem,1.8vw,.72rem);letter-spacing:.22em;text-transform:uppercase;font-weight:600;color:var(--gold-text)}
.l-names{font-family:var(--serif);font-size:calc(var(--env-w) * .1);line-height:1.05;font-weight:500;letter-spacing:.005em}
.l-names .amp{font-style:italic;color:var(--gold-text);padding:0 .04em}
.l-sprig{width:120px;height:auto;aspect-ratio:240/20;margin:2px 0;--orn-bg:var(--karte)}
.l-date{font-family:var(--serif);font-size:max(1rem,calc(var(--env-w) * .044));letter-spacing:.05em;font-weight:500}
.l-place{font-size:clamp(.72rem,1.9vw,.8rem);color:var(--text-leise);letter-spacing:.04em}
.letter-fold{border-radius:0 0 var(--lr) var(--lr);border-top:1px dashed color-mix(in srgb,var(--gold-text) 40%,transparent);padding:10px clamp(16px,4vw,28px) 22px;display:grid;gap:12px;
  background-image:linear-gradient(180deg,color-mix(in srgb,var(--schatten) 5%,transparent),transparent 26px);
  transform-origin:50% 0;transform:perspective(900px) rotateX(-90deg);opacity:0;visibility:hidden;
  transition:transform .55s cubic-bezier(.3,.1,.2,1) .25s,opacity .3s ease .25s,visibility 0s linear .25s}
.letter.docked .letter-fold{transform:none;opacity:1;visibility:visible}
.l-lang{display:flex;justify-content:center;align-items:center;font-size:.8rem;font-weight:600;letter-spacing:.1em;color:var(--text-leise)}
.l-lang a,.l-lang [aria-current]{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 6px;text-decoration:none}
.l-lang a{color:var(--text-leise)}
.l-lang a:hover{color:var(--text);text-decoration:underline;text-underline-offset:4px}
.l-lang [aria-current]{color:var(--text);position:relative}
.l-lang [aria-current]::after{content:"";position:absolute;width:22px;height:1px;background:var(--gold-text);transform:translateY(11px)}
.l-lang .punkt{opacity:.6}
form{display:grid;gap:10px;margin:0}
label{font-weight:600;font-size:.9rem;color:var(--text)}
.l-hint{font-size:.875rem;color:var(--text-leise);margin-top:-6px;line-height:1.45}
.pw{width:100%;min-height:48px;padding:12px 14px;border:1px solid var(--feld-rand);border-radius:2px;background:var(--feld);color:var(--text);font:inherit;font-size:1rem}
.pw:focus{outline:2px solid var(--fokus);outline-offset:1px}
.pw[aria-invalid="true"]{border-color:var(--fehler)}
.l-error{color:var(--fehler);font-size:.875rem;font-weight:600;display:flex;gap:6px;align-items:flex-start;line-height:1.4}
.l-error svg{width:16px;height:16px;flex:none;margin-top:1px}
.l-submit{margin-top:4px;min-height:48px;width:100%;border:1px solid var(--btn-rand);border-radius:2px;background:var(--btn-grund);color:var(--btn-text);
  font:inherit;font-size:.82rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:10px 16px;
  box-shadow:inset 0 0 0 3px var(--btn-grund),inset 0 0 0 4px var(--btn-innenlinie);transition:background-color .2s,box-shadow .2s}
.l-submit:hover{background:var(--btn-grund-hover);box-shadow:inset 0 0 0 3px var(--btn-grund-hover),inset 0 0 0 4px var(--btn-innenlinie)}
.l-submit svg{width:18px;height:18px;flex:none}
.letter.sendet .letter-sheet{opacity:.6;transform:scale(.985);transition:opacity .3s ease,transform .3s ease}
.letter.fehler .letter-sheet{animation:shake .45s .15s}
.letter.ein{animation:einblenden .4s ease both}
@keyframes shake{20%{transform:translateX(-6px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}80%{transform:translateX(2px)}}

/* Ablauf */
.opening .stage{transform:translateY(calc(var(--env-h) * .45))}
.rise .stage .letter{transform:translateY(calc(var(--env-h) * -.97))}
.lifted .stage{transform:translateY(calc(var(--env-h) * .9));opacity:0}
.dock .letter{position:relative;left:auto;top:auto;width:calc(var(--env-w) * .9);max-width:100%}

.hinweis{color:var(--text);font-size:.95rem;text-align:center;max-width:min(100%,46ch);text-wrap:balance;animation:puls 2.6s ease-in-out infinite;transition:opacity .3s}
.opening .hinweis{opacity:0!important;animation:none}
@keyframes puls{0%,100%{opacity:.7}50%{opacity:1}} /* auch bei .7 noch AA-Kontrast */
.skip{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:calc(12px + env(safe-area-inset-bottom));z-index:20;min-height:44px;padding:10px 10px;
  background:transparent;border:0;color:var(--text-leise);font:inherit;font-size:.9rem;font-weight:600;cursor:pointer;text-decoration:underline;text-underline-offset:4px}
.skip:hover{color:var(--text)}
.sprachen-oben{position:absolute;top:max(6px,env(safe-area-inset-top));right:max(8px,env(safe-area-inset-right));font-size:.8rem;font-weight:600;letter-spacing:.1em;color:var(--text-leise)}
.sprachen-oben a,.sprachen-oben [aria-current]{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;text-decoration:none}
.sprachen-oben a:hover{text-decoration:underline;text-underline-offset:4px;color:var(--text)}
.sprachen-oben [aria-current]{color:var(--text)}
.blende .seal{pointer-events:none}
.szene.lifted~.sprachen-oben,.szene.lifted~.skip,.szene.cracking~.skip,.szene.blende~.skip{visibility:hidden}

@media (max-width:420px){.letter-fold{padding-left:16px;padding-right:16px}}
@media (prefers-reduced-motion:reduce){
  .stage,.letter,.flap,.letter-fold,.seal .half,.l-submit{transition:none!important}
  .hinweis{animation:none;opacity:1}
  .letter.fehler .letter-sheet{animation:none}
  .letter.sendet .letter-sheet{transform:none}
}`;

// SVG-Definitionen (Farben über die Custom Properties oben).
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<filter id="paperTex" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.32 0 0 0 -0.1" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="tex"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="tex"/></feMerge></filter>
<filter id="flapShadow" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="1.6" stdDeviation="1.6" style="flood-color:var(--schatten)" flood-opacity=".2"/></filter>
<filter id="edgeShadow" x="-10%" y="-20%" width="120%" height="140%"><feDropShadow dx="0" dy="-.6" stdDeviation=".9" style="flood-color:var(--schatten)" flood-opacity=".14"/></filter>
<linearGradient id="gSideL" x1="0" x2="1" y1="0" y2="0"><stop offset="0" style="stop-color:var(--env-papier)"/><stop offset="1" style="stop-color:var(--env-schatten)"/></linearGradient>
<linearGradient id="gSideR" x1="1" x2="0" y1="0" y2="0"><stop offset="0" style="stop-color:var(--env-papier)"/><stop offset="1" style="stop-color:var(--env-schatten)"/></linearGradient>
<linearGradient id="gBottom" x1="0" x2="0" y1="1" y2="0"><stop offset="0" style="stop-color:var(--env-papier)"/><stop offset=".85" style="stop-color:var(--env-papier)"/><stop offset="1" style="stop-color:var(--env-schatten)"/></linearGradient>
<linearGradient id="gFlap" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:var(--env-schatten)"/><stop offset=".25" style="stop-color:var(--env-papier)"/><stop offset="1" style="stop-color:var(--env-papier)"/></linearGradient>
<pattern id="futter" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" style="fill:var(--futter-grund)"/><path d="M0 0H8M0 0V8" style="stroke:var(--futter-linie)" stroke-width=".35" opacity=".8"/><circle cx="4" cy="4" r=".7" style="fill:var(--futter-punkt)" opacity=".9"/></pattern>
<radialGradient id="waxG" cx="36%" cy="30%" r="75%"><stop offset="0" style="stop-color:var(--wachs-hell)"/><stop offset=".5" style="stop-color:var(--wachs)"/><stop offset="1" style="stop-color:var(--wachs-dunkel)"/></radialGradient>
<radialGradient id="waxPress" cx="62%" cy="68%" r="70%"><stop offset="0" style="stop-color:var(--wachs-hell)" stop-opacity=".55"/><stop offset=".6" style="stop-color:var(--wachs)"/><stop offset="1" style="stop-color:var(--wachs-dunkel)"/></radialGradient>
<linearGradient id="waxSheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--wachs-glanz)" stop-opacity="1"/><stop offset=".3" style="stop-color:var(--wachs-glanz)" stop-opacity=".35"/><stop offset=".55" style="stop-color:var(--wachs-glanz)" stop-opacity="0"/><stop offset=".8" style="stop-color:var(--wachs-glanz)" stop-opacity="0"/><stop offset="1" style="stop-color:var(--wachs-glanz)" stop-opacity=".6"/></linearGradient>
<radialGradient id="waxGloss" cx="50%" cy="50%" r="50%"><stop offset="0" style="stop-color:var(--seite-licht)" stop-opacity=".6"/><stop offset="1" style="stop-color:var(--seite-licht)" stop-opacity="0"/></radialGradient>
<filter id="waxBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.4"/></filter>
<symbol id="blatt" viewBox="0 -6 24 12"><path d="M0 0C5-6 17-7 24 0C17 7 5 6 0 0Z"/></symbol>
<symbol id="ornament" viewBox="0 0 240 20"><path d="M0 10H84M156 10H240" style="fill:none;stroke:var(--gold);stroke-width:1"/><use href="#blatt" x="88" y="4.5" width="17" height="8.5" transform="rotate(-24 96 9)" style="fill:var(--blatt)"/><use href="#blatt" x="135" y="4.5" width="17" height="8.5" transform="rotate(204 144 10)" style="fill:var(--blatt)"/><rect x="116" y="6" width="8" height="8" transform="rotate(45 120 10)" style="fill:var(--orn-bg);stroke:var(--gold);stroke-width:1"/></symbol>
</defs></svg>`;

const UMSCHLAG_TEILE = {
  hinten: `<div class="env-shadow"></div>
<div class="env-back"><svg viewBox="0 0 162 114" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect width="162" height="114" class="p-shade"/><rect x="4" y="3" width="154" height="70" fill="url(#futter)"/><rect x="4" y="3" width="154" height="10" style="fill:var(--schatten)" opacity=".08"/></svg></div>`,
  vorn: `<div class="env-front" aria-hidden="true"><svg viewBox="0 0 162 114" preserveAspectRatio="none" focusable="false"><g filter="url(#paperTex)"><path d="M0 0 L77 59 Q81 62 77 65 L0 114 Z" fill="url(#gSideL)"/><path d="M162 0 L85 59 Q81 62 85 65 L162 114 Z" fill="url(#gSideR)"/><path d="M0 114 L73 66 Q81 60 89 66 L162 114 Z" fill="url(#gBottom)" filter="url(#edgeShadow)"/></g><path d="M0 0 L77 59 Q81 62 77 65 L0 114 M162 0 L85 59 Q81 62 85 65 L162 114" class="p-edge" opacity=".7"/></svg></div>
<div class="flap" aria-hidden="true"><div class="face out"><svg viewBox="0 0 162 78" preserveAspectRatio="none" focusable="false"><g filter="url(#flapShadow)"><path d="M0 0 H162 L86 74 Q81 78 76 74 Z" fill="url(#gFlap)" filter="url(#paperTex)"/></g><path d="M0 0 L76 74 Q81 78 86 74 L162 0" class="p-edge"/></svg></div><div class="face in"><svg viewBox="0 0 162 78" preserveAspectRatio="none" focusable="false"><path d="M0 78 H162 L86 4 Q81 0 76 4 Z" class="p-shade"/><path d="M9 78 H153 L84.5 12 Q81 9 77.5 12 Z" fill="url(#futter)"/></svg></div></div>`,
};

// Läuft im <head>, vor dem ersten Zeichnen: entscheidet, ob der geschlossene Umschlag gezeigt wird.
// offen = true bei der Fehlerseite (falsches Passwort): Karte startet immer offen.
const skriptKopf = (offen) =>
  `(function(){var d=document.documentElement,s=null;d.className+=" js";try{s=sessionStorage.getItem("${UMSCHLAG_KEY}")}catch(e){}if(${!offen}&&s!=="1")d.className+=" zu"})();`;

// Läuft am Ende von <body>: Umschlag aufbauen und öffnen.
const SKRIPT = `(function(){
"use strict";
var d=document.documentElement;
function $(id){return document.getElementById(id)}
var szene=$("szene"),stage=$("stage"),dock=$("dock"),karte=$("karte"),siegel=$("siegel"),pw=$("password"),skip=$("ueberspringen"),form=$("login");
var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)");
function ruhig(){return !!(reduce&&reduce.matches)}
function merken(){try{sessionStorage.setItem("${UMSCHLAG_KEY}","1")}catch(e){}}
var timers=[];function later(fn,ms){timers.push(setTimeout(fn,ms))}
function fokus(){try{pw.focus()}catch(e){}}
function offenZeigen(){d.classList.remove("zu");szene.className="szene";karte.style.transition="";karte.style.transform="";fokus()}
function andocken(animiert){
  var vorher=karte.querySelector(".letter-top").getBoundingClientRect();
  dock.appendChild(karte);
  szene.classList.add("lifted");
  if(animiert){
    var nachher=karte.querySelector(".letter-top").getBoundingClientRect();
    karte.style.transition="none";
    karte.style.transform="translate("+(vorher.left-nachher.left)+"px,"+(vorher.top-nachher.top)+"px)";
    void karte.offsetWidth;
    karte.style.transition="transform .7s cubic-bezier(.3,.1,.2,1)";
    karte.style.transform="";
  }
  karte.classList.add("docked");
  later(offenZeigen,animiert?850:50);
}
// Ohne Bewegung: Umschlag ausblenden, Karte einblenden.
function direkt(){
  if(szene.classList.contains("blende"))return;
  merken();
  szene.classList.add("blende");
  later(function(){dock.appendChild(karte);karte.classList.add("docked","ein");offenZeigen()},ruhig()?350:250);
}
function oeffnen(){
  if(szene.classList.contains("cracking")||szene.classList.contains("blende"))return;
  merken();
  if(ruhig()){direkt();return}
  szene.classList.add("cracking");                                   // 1. Siegel bricht
  later(function(){szene.classList.add("opening","flap-open")},420);  // 2. Lasche klappt auf
  later(function(){szene.classList.add("flap-behind")},780);
  later(function(){szene.classList.add("rise")},1100);                // 3. Karte gleitet heraus
  later(function(){andocken(true)},1950);                             // 4. Karte legt sich nach vorn, Formular klappt auf
}
try{
  if(d.classList.contains("zu")){
    stage.insertBefore(karte,stage.querySelector(".env-front"));
    karte.classList.remove("docked");
    siegel.addEventListener("click",oeffnen);
    skip.addEventListener("click",direkt);
  }else{
    fokus();
  }
  form.addEventListener("submit",function(){merken();karte.classList.add("sendet")});
  window.addEventListener("pageshow",function(e){if(e.persisted)karte.classList.remove("sendet")});
}catch(e){
  // Im Zweifel: offene Karte mit Formular zeigen.
  dock.appendChild(karte);karte.classList.add("docked");d.classList.remove("zu");
}
})();`;

export function loginSeite({ sprache = "de", siteTitel, next = "/", fehler = false, gesperrtMinuten = 0, status = 401, head = false, headers = {} } = {}) {
  const lang = gueltigeSprache(sprache) || "de";
  const tx = TEXTE[lang];
  const fehlerText = gesperrtMinuten > 0 ? tx.zuViele.replace("{min}", String(Math.ceil(gesperrtMinuten))) : tx.fehler;
  const [name1, name2] = HOCHZEIT.namen.map(escapeHtml);
  const titel = escapeHtml(siteTitel || `${HOCHZEIT.namen.join(" & ")} · ${tx.titel}`);
  const ziel = ohneLang(sicheresZiel(next));
  const umschalter = SPRACHEN.map((s) =>
    s === lang
      ? `<span aria-current="true">${s.toUpperCase()}</span>`
      : `<a href="${escapeHtml(mitLang(ziel, s))}" hreflang="${s}" lang="${s}">${s.toUpperCase()}</a>`,
  ).join('<span class="punkt" aria-hidden="true">·</span>');

  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#fcfaf4">
<meta name="color-scheme" content="light">
<title>${titel}</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/cormorant-garamond-latin-500-italic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/cormorant-garamond-latin-500-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>${skriptKopf(fehler)}</script>
<style>
${CSS}
</style>
</head>
<body>
${DEFS}
<main class="szene" id="szene" data-umschlag="${fehler ? "offen" : "zu"}">
<div class="umschlag">
<div class="stage" id="stage">
${UMSCHLAG_TEILE.hinten}
${UMSCHLAG_TEILE.vorn}
<button class="seal" id="siegel" type="button" aria-label="${tx.siegel}"><span class="seal-shadow" aria-hidden="true"></span><span class="half l" aria-hidden="true">${SIEGEL_SVG}</span><span class="half r" aria-hidden="true">${SIEGEL_SVG}</span></button>
</div>
<p class="hinweis">${tx.tippen}</p>
</div>
<div class="dock" id="dock">
<div class="letter docked${fehler ? " fehler" : ""}" id="karte">
<div class="letter-sheet">
<div class="letter-top">
<p class="l-eyebrow">${tx.einladung}</p>
<h1 class="l-names">${name1} <span class="amp">&amp;</span> ${name2}</h1>
<svg class="l-sprig" viewBox="0 0 240 20" aria-hidden="true" focusable="false"><use href="#ornament"/></svg>
<p class="l-date">${HOCHZEIT.datum[lang]}</p>
<p class="l-place">${escapeHtml(HOCHZEIT.ort)}</p>
</div>
<div class="letter-fold">
<nav class="l-lang" aria-label="${tx.sprache}">${umschalter}</nav>
<form method="post" action="/api/login" id="login">
<input type="hidden" name="next" value="${escapeHtml(ziel)}">
<input type="hidden" name="lang" value="${lang}">
<label for="password">${tx.label}</label>
<p class="l-hint" id="pw-hinweis">${tx.hinweis}</p>
<input class="pw" id="password" name="password" type="password" autocomplete="current-password" enterkeyhint="go" required autofocus ${fehler ? 'aria-describedby="pw-hinweis fehler" aria-invalid="true"' : 'aria-describedby="pw-hinweis"'}>
${fehler ? `<p class="l-error" id="fehler" role="alert"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/></svg>${fehlerText}</p>` : ""}
<button class="l-submit" type="submit">${tx.button}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
</form>
</div>
</div>
</div>
</div>
</main>
<nav class="sprachen-oben" aria-label="${tx.sprache}">${umschalter}</nav>
<button class="skip" id="ueberspringen" type="button">${tx.ueberspringen}</button>
<script>${SKRIPT}</script>
</body>
</html>`;
  return new Response(head ? null : html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Content-Language": lang, ...headers },
  });
}
