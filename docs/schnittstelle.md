# Schnittstellenvertrag (verbindlich für Frontend und Backend)

Stand: Grilling-Runde 1 abgeschlossen (siehe `docs/grilling.md`).

## Architektur

- Hosting: **Cloudflare Pages** (statische Dateien aus `public/`) + **Pages Functions** (`functions/`).
- Keine Build-Pipeline, kein Framework. Reines HTML/CSS/JS im Frontend.
- Speicher: **Google-Tabelle** über ein **Google Apps Script** Web-App-Endpunkt (`apps-script/Code.gs`).
- Lokal: `npm run dev` startet `wrangler pages dev public` (Port 8788) **und** einen Mock des Apps-Script-Endpunkts (`dev/mock-apps-script.mjs`, Port 8790).

## Dateibesitz (wer darf was anfassen)

| Bereich | Dateien | Besitzer |
|---|---|---|
| Backend | `functions/**`, `apps-script/**`, `dev/**`, `package.json`, `package-lock.json`, `wrangler.toml`, `.dev.vars.example`, `tests/backend/**` | Backend-Agent |
| Frontend | `public/**`, `tools/bilder.py` | Frontend-Agent |
| Doku | `README.md`, `GLOSSARY.md`, `docs/**`, `.gitignore`, `CLAUDE.md` | Orchestrator |

## Umgebungsvariablen (Cloudflare Pages → Settings → Variables, lokal `.dev.vars`)

| Name | Pflicht | Bedeutung |
|---|---|---|
| `SITE_PASSWORD` | ja | Das Passwort, das das Brautpaar vorgibt. |
| `SESSION_SECRET` | ja | Langer Zufallswert zum Signieren des Login-Cookies. |
| `APPS_SCRIPT_URL` | ja | URL der Apps-Script-Web-App (`https://script.google.com/macros/s/…/exec`). Lokal: `http://localhost:8790`. |
| `APPS_SCRIPT_TOKEN` | ja | Gemeinsames Geheimnis zwischen Function und Apps Script. |
| `SITE_TITLE` | nein | Seitentitel (`<title>`) der Login-Seite; Default „Julia & Viktor · Unsere Hochzeit“ (übersetzt). Namen/Datum/Ort der Umschlag-Karte stehen als Konstante `HOCHZEIT` in `functions/_lib/loginseite.js`. |

## Passwortschutz (`functions/_middleware.js`)

- Jede Anfrage läuft durch die Middleware.
- Ohne gültigen Login frei erreichbar: `POST /api/login`, `/fonts/*`, `/favicon.svg`, `/robots.txt`.
- Cookie `hz_session`: Wert `<ablauf-unix-sekunden>.<hmac-sha256-base64url>`; HMAC über den Ablaufzeitpunkt mit Schlüssel `SESSION_SECRET + ":" + SITE_PASSWORD` (Passwortwechsel macht alte Logins ungültig). `HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=7776000` (90 Tage). Lokal über http: `Secure` weglassen, wenn Host `localhost`/`127.0.0.1`.
- Nicht eingeloggt + `GET`/`HEAD` auf Nicht-API-Pfad → **Login-Seite** (HTTP 401, HTML, inline CSS, nutzt nur `/fonts/*`). Formular `POST /api/login` mit Feldern `password` und verstecktem `next` (= ursprünglicher Pfad + Query).
- Nicht eingeloggt + `/api/*` → `401 {"ok":false,"error":"Nicht angemeldet."}`.
- Alle Antworten bekommen `X-Robots-Tag: noindex, nofollow`.

### `POST /api/login`
- Body `application/x-www-form-urlencoded` (`password`, `next`) **oder** JSON `{ "password": "...", "next": "/..." }`.
- Passwortvergleich in konstanter Zeit.
- Erfolg: Cookie setzen. Formular → `303` auf `next` (nur relative Pfade, die mit `/` beginnen und nicht mit `//`; sonst `/`). JSON → `200 {"ok":true}`.
- Fehler: Formular → Login-Seite mit Fehlermeldung „Das Passwort stimmt leider nicht.“ (401). JSON → `401 {"ok":false,"error":"Das Passwort stimmt leider nicht."}`.

### `POST /api/logout`
- Löscht Cookie, `303` auf `/`.

## Sprachen

- Deutsch (Standard), Rumänisch, Englisch. Wahl: `?lang=de|ro|en` > Cookie `hz_lang` (Path=/, 1 Jahr, SameSite=Lax, nicht HttpOnly) > `Accept-Language`/`navigator.language` (ro→ro, de→de, sonst en).
- Gilt für Login-Seite (Server) und Website (Client) gleichermaßen.
- Korrekte Schreibweise: deutsche Umlaute/ß, rumänische Diakritika mit Komma unten (ș U+0219, ț U+021B), ă, â, î.

## Fehlercodes

Jede JSON-Fehlerantwort: `{ "ok": false, "code": "…", "error": "deutscher Text", "feld"?: "…" }`. Das Frontend übersetzt anhand von `code`:
`nicht_angemeldet` (401), `passwort_falsch` (401), `validierung` (400, ggf. `feld`), `nicht_gefunden` (404), `aenderung_gesperrt` (403), `methode` (405), `nicht_eingerichtet` (500), `speichern_fehlgeschlagen` / `laden_fehlgeschlagen` (502).

## Fristen (`public/einstellungen.js`)

ES-Modul, einzige Quelle für Website und Server: `export const EINSTELLUNGEN = { rueckmeldefrist, aenderungsfrist, neueNachFrist, hauptgaenge, altersgruppen }`. Daten `JJJJ-MM-TT`, gemeint ist das Ende des Tages in Europe/Berlin. **Entscheidung (ADR 0003): eine Frist für alles** → beide Daten gleich, `neueNachFrist: false`.
- POST mit `id` nach `aenderungsfrist` → 403 `aenderung_gesperrt`.
- POST ohne `id` nach `rueckmeldefrist`, wenn `neueNachFrist === false` → 403 `aenderung_gesperrt`.
- `GET /api/rsvp` liefert zusätzlich `aenderbar` (oberste Ebene).

## Rückmeldung (`functions/api/rsvp.js`)

### Datentyp `Rueckmeldung`

```json
{
  "id": "32 Hex-Zeichen (nur beim Bearbeiten vom Client mitgeschickt)",
  "kontakt": { "name": "Familie Muster", "email": "optional", "telefon": "optional" },
  "personen": [
    {
      "name": "Erika Muster",
      "kommt": true,
      "altersgruppe": "erwachsen | 3-10 | 0-2  (ids aus EINSTELLUNGEN.altersgruppen)",
      "hauptgang": "id aus EINSTELLUNGEN.hauptgaenge, z. B. fisch",
      "unvertraeglichkeiten": ["gluten", "laktose", "nuesse", "meeresfruechte", "ei"],
      "hinweise": "optional, Freitext, z. B. weitere Allergien"
    }
  ],
  "musikwunsch": "optional",
  "programmbeitrag": "optional, wird an die Trauzeugen weitergegeben",
  "nachricht": "optional, an das Brautpaar",
  "website": "Honeypot – muss leer sein"
}
```

Validierung (Server ist maßgeblich, Client prüft zusätzlich):
- `kontakt.name` 1–120 Zeichen (getrimmt). `email` optional, falls gesetzt grob gültig, ≤ 200. `telefon` optional ≤ 50.
- `personen`: 1–12 Einträge. `name` 1–80. `kommt` boolean. `altersgruppe` aus der Liste (Default `erwachsen`). `hauptgang` Pflicht, wenn `kommt` und Altersgruppe ≠ `0-2`, sonst `""`. `unvertraeglichkeiten` nur erlaubte Werte, dedupliziert. `hinweise` ≤ 300. (`ernaehrung`/`kind` entfallen.)
- `musikwunsch` ≤ 200, `programmbeitrag` ≤ 500, `nachricht` ≤ 1000.
- Ist `website` nicht leer → so tun als ob erfolgreich (`200`, zufällige id), nichts speichern.
- `id` falls vorhanden muss `^[0-9a-f]{32}$` sein und existieren, sonst `404 {"ok":false,"error":"Diese Rückmeldung wurde nicht gefunden."}`.

### `POST /api/rsvp`
- Antwort `200 {"ok":true,"id":"…","aktualisiert":"ISO-8601"}`.
- Fehler `400 {"ok":false,"error":"verständliche deutsche Meldung","feld":"personen[0].name"}`.
- Backend-Fehler (Apps Script nicht erreichbar) → `502 {"ok":false,"error":"Speichern hat gerade nicht geklappt. Bitte versucht es gleich noch einmal."}`.

### `GET /api/rsvp?id=<32hex>`
- `200 {"ok":true,"rsvp":Rueckmeldung (mit id, ohne website, plus "aktualisiert")}` oder `404`.

## Protokoll Function ⇄ Apps Script

`POST APPS_SCRIPT_URL`, `Content-Type: text/plain;charset=utf-8` (vermeidet CORS-Preflight-Probleme), Body JSON, Redirects folgen (Apps Script antwortet mit 302).

- `{ "token": "...", "action": "upsert", "rsvp": Rueckmeldung (normalisiert, mit id und aktualisiert; pro Person zusätzlich `anzeige: { altersgruppe, hauptgang }` als deutsche Labels) }` → `{ "ok": true }`
- `{ "token": "...", "action": "get", "id": "..." }` → `{ "ok": true, "rsvp": … }` oder `{ "ok": false, "error": "not_found" }`
- Falscher Token → `{ "ok": false, "error": "unauthorized" }`

Blätter (Apps Script an Tabelle „Hochzeitsplanung“ gebunden; Reiter `Gästeliste` wird **nur gelesen**, Kopfzeile 5, Spalten Vorname/Nachname/…/Gäste/Kinder, Haushalt = Zeilen ab gesetzter Spalte „Gäste“):
- `Rohdaten` (`ID | Aktualisiert | JSON`) – Quelle für `get`.
- `Antworten` – eine Zeile pro Person: `ID | Aktualisiert | Einladung | E-Mail | Telefon | Person | Kommt | Altersgruppe | Hauptgang | Unverträglichkeiten | Hinweise | Musikwunsch | Programmbeitrag | Nachricht | Zuordnung`.
- `Gästeliste (Rückmeldungen)` – parallele Liste, bei jedem upsert neu aufgebaut: `Vorname | Nachname | Haushalt (Gäste) | Kinder | Hotel | Antwort | Altersgruppe | Hauptgang | Ernährungswünsche | Unverträglichkeiten | Hinweise | Rückmeldung von | Aktualisiert | Zeile in Gästeliste`, darunter nicht zugeordnete Personen.
- `Bitte zuordnen` – offene Fälle + manuelle Zuordnung per Dropdown (Schlüssel: Rückmeldungs-ID + normalisierter Name; Vorrang vor Automatik).
- `Übersicht` – Zählungen.
Script Properties: `TOKEN`, `NOTIFY_EMAIL`, `GAESTE_BLATT`, `GAESTE_KOPFZEILE`, `GAESTE_NAME_SPALTEN`, `GAESTE_SPALTE_HAUSHALT`, `GAESTE_SPALTE_KINDER`, `GAESTE_SPALTE_HOTEL` (siehe README).

## Frontend-Inhalte (`public/inhalt.js`)

Setzt `window.INHALT` – die **einzige** Datei, die das Brautpaar für Texte anfassen muss:

```js
window.INHALT = {
  entwurf: true,                       // zeigt Hinweisband „Entwurf – Inhalte folgen“
  paar: { name1: "Vorname", name2: "Vorname" },
  datum: "2027-06-19T14:00:00+02:00",  // für Anzeige + Countdown
  ortKurz: "Ort",
  begruessung: "…",
  ablauf: [{ zeit: "14:00", titel: "…", ort: "…", beschreibung: "…" }],
  orte: [{ name: "…", adresse: "…", hinweis: "…", karteUrl: "https://www.google.com/maps/search/?api=1&query=…" }],
  anfahrt: { auto: "…", bahn: "…", parken: "…" },
  hotels: [{ name: "…", adresse: "…", entfernung: "…", preis: "…", stichwort: "…", buchenBis: "…", url: "…", telefon: "…" }],
  dresscode: "…",
  geschenke: "…",
  faq: [{ frage: "…", antwort: "…" }],
  kontakte: [{ rolle: "Trauzeugin", name: "…", telefon: "…", email: "…" }],
  rsvp: { hinweis: "…", maxPersonen: 8 },                       // Fristen: siehe einstellungen.js
  fotos: { text: "…", link: "https://photos.app.goo.gl/…", abDatum: "2027-06-19" }, // Link aktiv ab Hochzeitstag
  bilder: {                                                     // eigene Fotos (z. B. Standesamt), alles optional
    titel: { de: "Unser Standesamt", ro: "…", en: "…" },        // Überschrift der Galerie (Fallback: „Galerie“)
    text: "…",                                                  // Einleitung unter der Überschrift
    nachweis: "Fotos: …",                                       // Fotografen-Hinweis unter der Galerie
    hauptbild: { datei: "standesamt-01", alt: "…" },            // im Startbereich
    zwischen: [{ datei: "…", alt: "…", nachAbschnitt: "ablauf" }], // Bildbänder
    galerie: [{ datei: "…", alt: "…", ausschnitt: "oben" }]
  }
};
```

Jeder sichtbare Text darf ein String (alle Sprachen) oder `{ de: "…", ro: "…", en: "…" }` sein. UI-Texte stehen in `public/texte.js` (`window.TEXTE = { de, ro, en }`).

### Fotos (`bilder`)

- `datei` = Dateistamm in `public/bilder/` ohne Endung und Größe; die Seite lädt `/bilder/<datei>-800.webp` und `/bilder/<datei>-1600.webp` (`<picture>`, `srcset` 800w/1600w). Erlaubt: Buchstaben, Ziffern, `-`, `_`; versehentliche Endungen (`.webp`, `-800.webp`) werden ignoriert. Erzeugt werden die Dateien mit `tools/bilder.py` (dreht nach EXIF, entfernt alle Metadaten inkl. GPS, rechnet nach sRGB um). Originale liegen in `bilder-original/` (gitignored, nie committen).
- Leeres `datei` → Eintrag wird übersprungen; fehlende Datei (Fehler beim Laden) → Element wird wieder entfernt. Ohne Fotos sieht die Seite exakt aus wie ohne `bilder`.
- `alt` = Bildbeschreibung in der aktiven Sprache; leer → „Foto von Name & Name“ bzw. „Foto 3 von 12“.
- `ausschnitt` (optional, jedes Foto) = sichtbarer Bereich beim Zuschneiden: `"oben"`, `"mitte"`, `"unten"` oder `"x% y%"` (CSS `object-position`).
- `hauptbild`: im Goldrahmen des Startbereichs, Hochformat mit Bogen oben; mobil über den Namen, ab 900 px links daneben (Monogramm-Wappen entfällt). Lädt sofort (`loading="eager"`, `fetchpriority="high"`), alle anderen Fotos `loading="lazy"`, `decoding="async"`.
- `zwischen[].nachAbschnitt` = ID eines Abschnitts (`start`, `begruessung`, `galerie`, `ablauf`, `orte`, `hotels`, `infos`, `faq`, `fotos`, `kontakt`, …). Das Band (3:2, ab 720 px 2:1, max. Inhaltsbreite, Doppelrahmen wie der Startbereich) steht am Ende dieses Abschnitts (gleicher Hintergrund) und erscheint nur, wenn der Abschnitt sichtbar ist; bei `start` direkt unter dem Startbereich. Unbekannte IDs → `console.warn`, kein Band.
- `galerie`: Abschnitt `#galerie` direkt nach der Begrüßung, Navigationseintrag `nav.galerie` nur bei mindestens einem Foto. Raster 4:5, mobil 2 / ab 720 px 3 Spalten, letzte Reihe mittig. Klick öffnet die Lightbox (`<dialog id="lightbox">`): Pfeiltasten, Pos1/Ende, Wischen, Escape bzw. Klick neben das Foto schließt, Fokus kehrt zur Kachel zurück, Zähler „3 von 12“ + Ansage für Screenreader; Texte in `texte.js` → `galerie.*`.
- Mit Galerie bekommt die Desktop-Navigation einen Eintrag mehr: Abstände etwas enger, bis 1279 px entfällt „Start“ (Monogramm führt nach oben). Auf Rumänisch entfällt „Start“ zwischen 1100 und 1199 px auch ohne Galerie (sonst seitliches Scrollen).
- `/bilder/*` liegt hinter dem Passwortschutz (Middleware), ist also nur für angemeldete Gäste abrufbar.


## Gestaltung (gemeinsame Tokens, auch für die Login-Seite)

Designrichtung „A hell“: cremeweißer Grund, Gold für Linien/Rahmen, Salbei als feiner Akzent; immer hell (`color-scheme: light`, kein Dunkelmodus). Alle Farben stehen ausschließlich als Custom Properties in `:root` von `public/styles.css` (bzw. im `:root`-Block von `functions/_lib/loginseite.js`); Regeln verwenden keine Hexwerte.

```css
/* Flächen & Linien */
--cream: #fefdf9;  --paper: #ffffff;  --linen: #fcfaf5;          /* Seitengrund, Karten, Bänder */
--line: #e8dcc2;   --line-soft: #f1ebdd;  --field-border: #9a927f; /* Ränder; Eingabefelder ≥ 3:1 */
/* Schrift */
--ink: #2a2b26;  --muted: #5d5f57;
/* Gold */
--gold: #b8975a;        /* Linien, Rahmen, Rauten – nie Schrift */
--gold-text: #7e5f28;   /* Gold als Schrift (Labels, Uhrzeiten, „&“), Fokusrahmen */
--note-bg: #fbf5e6;     /* Hinweisflächen (Frist) */
/* Salbei */
--sage: #7e9672;  --sage-deep: #6e8466;  --sage-text: #56684f;     /* Rahmen/Blätter, Häkchen/Icons, Schrift */
--sage-mist: #f2f5ef;  --sage-ring: #cbd5c3;                      /* Icon-Kreise */
/* Buttons (Palette 1) */
--btn-bg: #ffffff;  --btn-bg-hover: #fbf5e6;  --btn-border: #a07f42;  --btn-inner-line: #b8975a;  --btn-text: var(--ink);
/* Auswahlzustände */
--sel-bg: #ffffff;  --sel-border: var(--sage) /* 2px */;  --check: var(--sage-deep);  --on-check: #ffffff;
/* Status */
--error: #9b2f25;  --error-soft: #fbefed;  --error-line: #e8c2bd;
```
- Umschlag/Siegel (Login, physische Objekte): Papier `#fbf6ea` / Schattierung `#eee4cf` / Kante `#d3c29c`; Futter `#f3ead3`, Muster `#a3a77a`, Punkte `#b8975a`; Wachssiegel „Salbei“ Licht `#d6dbb0` / Grund `#8a9a6b` / Schatten `#46512e` / Schimmer `#f3d98f` (Alternative „Gold“ als Kommentar hinterlegt); Karte `#fffcf4`, Kartenlinie `#c9a96a`.
- Ornamente: Goldlinie mit Raute und zwei Salbeiblättern (SVG-Symbol `#ornament`) unter Namen und Abschnittsüberschriften; Startbereich im doppelten Goldrahmen mit Salbei-Zweigen und Monogramm-Wappen; Ablauf an Goldachse mit Rauten, `hervorheben: true` (inhalt.js) = gefüllte Salbei-Raute.
- Buttons: Versalien, Letterspacing 0,16em, Ecken 2px; Hauptbutton mit Goldrahmen und innerer Goldlinie, Zweitbutton hell mit Goldrahmen.
- Überschriften: „Cormorant Garamond“ (selbst gehostet, keine Google-Server wegen DSGVO): `/fonts/cormorant-garamond-latin-500-normal.woff2`, `/fonts/cormorant-garamond-latin-600-normal.woff2`, `/fonts/cormorant-garamond-latin-500-italic.woff2`.
- Fließtext: System-Sans (`system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`).
- Keine eingebetteten Karten oder externen Skripte (DSGVO); nur Links zu Karten.
- Fotos: weißer Abstand + feine Goldlinie (`--gold`), Ladefläche `--bild-platz`; Lightbox hell (`--lightbox-bg`), keine externe Bibliothek.
