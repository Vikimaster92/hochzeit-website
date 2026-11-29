# Handover – Hochzeitswebsite Julia & Viktor

Stand: 29.11.2026, Abend. Für eine neue Unterhaltung: Dieses Dokument zuerst lesen, Details in den verlinkten Dateien nachschlagen statt hier zu wiederholen.

**Arbeitsbranch: `design-v2`** (enthält alles von `main` plus die Überarbeitung). `main` = Live-Seite.

## 1. Worum es geht

Passwortgeschützte, dreisprachige (DE/RO/EN) Hochzeitswebsite: Rückmeldeformular (Zusage/Absage pro Gast, Altersgruppe, Hauptgang, Unverträglichkeiten, Musikwunsch, Nachricht) und alle Infos (Ablauf, Ort, Hotels, Dresscode, Geschenke, FAQ, Trauzeugen, Fotos vom Standesamt, Fotoalbum-Link ab Hochzeitstag, Save-the-Date-Video). Login = animierter **Briefumschlag mit Wachssiegel „J & V“**.

- **Samstag, 12.06.2027**: 13:30 Ankunft · 14:00 freie Trauung unter dem Apfelbaum · 15:00 Sektempfang · 16:00 Torte mit Kaffee & Kuchen · 18:00 Platz nehmen · 18:30 Abendessen · 21:00 Eröffnungstanz, danach Party · später Mitternachtssnack · **02:00 Ende** (hartes Ende, kein „open end“)
- Ort: **Moarhof Samerberg**, Roßholzen 2, 83122 Samerberg („Moarhof unter Almen“ = Gästehaus, nicht erwähnen)
- **Eine Frist für alles: 12.04.2027** (danach Formular gesperrt, ADR 0003)
- Altersgruppen: Erwachsen (ab 11) · Kind (3–10, beim Caterer kostenfrei, Kindermenü) · Kleinkind (0–2, kein Gericht)
- Trauzeugen: Philipp Ghiță (ț U+021B, ă U+0103), Verena Reitzle, Elena Keller, Sarah Frick – Programmbeiträge laufen direkt über sie (nicht über die Website)
- Hotels: Hofwirt (Marktplatz 5, 83115 Neubeuern, ca. 7 Min.), Ariadne (Kirchenweg 38, 83026 Rosenheim), Holiday Inn Express (Gießereistraße 2, 83022 Rosenheim), TRYP by Wyndham (Brixstraße 3, 83022 Rosenheim, ca. 22 Min.), MyHotel (Rosenheim, Adresse unbestätigt). Nicht: Hotel zur Post (ausgebucht), Moarhof.

## 2. Gewählter Aufbau (ADR 0005) – nächster großer Schritt

**Konzept 4 „Mischung“ mit Animationsstufe „dezent“**, gewählt anhand der klickbaren Demo **`docs/konzept/hochzeit-konzepte.html`** (im Browser öffnen, `#k4-dezent`; Beschreibung in `docs/konzept/README.md`). Kurz:

1. **Startbereich**: Monogramm „J & V“ mit Kranz, „Wir heiraten“, Namen groß, Datum, Ort, Countdown (zählt beim ersten Anzeigen hoch), darunter überlappendes Hauptfoto.
2. **Kachel-Menü „Wohin möchtet ihr?“**: Icon-Kacheln je Bereich (Ablauf, Ort, Hotels, Infos, Trauzeugen, Fotos), Rückmeldung als hervorgehobene breite Kachel. Tipp → sanftes Scrollen zum Kapitel + kurze Ankunfts-Animation (Überschrift gleitet herein, Ornament zeichnet sich neu).
3. **Klebende Kapitel-Leiste** (Chips) unter der Hauptnavigation, aktives Kapitel markiert.
4. **Kapitel** (bildschirmfüllend, abwechselnd getönte Flächen): Tagesablauf als **waagrechte Zeitleiste** (Desktop: gepinnt, läuft beim vertikalen Scrollen seitwärts, mit Fortschrittslinie; Handy: Wisch-Karussell mit Punkten/Pfeilen) · Ort mit großem, sanft parallaxem Landschaftsbild und Karte darüber · Hotels · Infos (Dresscode/Geschenke mit großen Zeichnungen) · Trauzeugen · Fotos als sich auffächernde Polaroid-Galerie · Rückmelde-Kapitel · Video ganz unten · Fußzeile.
5. **Schwebende Pille „Zurückmelden“** unten rechts, sobald man scrollt (verschwindet im Rückmelde-Kapitel).
6. Bewegung „dezent“: Einblenden beim Scrollen, leichte Parallax, Ornamente zeichnen sich – nur `transform`/`opacity`, CSS scroll-driven animations mit IntersectionObserver-Fallback, keine Bibliothek. `prefers-reduced-motion` → nur kurze Überblendungen.

**Umsetzung**: auf `design-v2` (oder neuem Branch `design-v3` von `design-v2`) die bestehende Seite (`public/index.html`, `public/app.js`, `public/styles.css`) auf diesen Aufbau umbauen. Inhalte kommen weiter aus `public/inhalt.js`/`texte.js` (DE/RO/EN), Design-Tokens aus `styles.css` `:root` (siehe unten). Server, Login, API, Datenmodell bleiben unverändert. Danach dem Paar die Vorschau zeigen (`https://<branch>.hochzeit-website-2uf.pages.dev`, gleiches Passwort), Korrekturen, dann merge nach `main`.

## 3. Gestaltung (verbindlich)

- Klassisch-elegant, warm, romantisch, hochwertig – **nicht** „weiß auf weiß mit hingeklatschten Karten“.
- Grund cremeweiß `#FEFDF9` mit feiner Papierstruktur; Abschnitte abwechselnd zartes Salbei `#EEF2EA` / warmes Elfenbein `#F7F2E7`, geschwungene Kanten, botanische Zweige (Eukalyptus/Olive) als Inline-SVG.
- Gold `#B8975A` (Linien/Ornamente), Gold-Schrift `#7E5F28`; Salbei `#7E9672`; **Schrift dunkelgrün** (Überschriften `#2F4A3A`, Text `#33433A`, Nebentext `#55665B`) – nie bläulich.
- Cormorant Garamond **selbst gehostet** (`public/fonts/`), Fließtext System-Sans. Keine externen Schriften, Karten, Skripte, Tracker (DSGVO).
- **Kein Dunkelmodus** (ausdrücklicher Wunsch – nie wieder einbauen, auch nicht in Vorschauen). Immer `color-scheme: light`.
- Barrierefreiheit: Kontrast AA, Touch-Ziele ≥ 44 px, Fokus sichtbar, 360 px ohne horizontales Scrollen.
- Titelbild (offen): Steg-Foto (`steg-hund`, Ausschnitt mittig auf Viktor, Julia, Hund) oder Kuss am See (`kuss-see`) – Vorschau per `?hauptbild=kuss-see`.

## 4. Wo liegt was

| Was | Wo |
|---|---|
| Code | GitHub **`Vikimaster92/hochzeit-website`** (privat). `main` live, **`design-v2`** Arbeitsstand. Altes Repo `Vikimaster92/Hochzeit` nicht mehr verwenden (alter Commit mit Google-OAuth-Schlüssel; dort auf `main` ein separates Planungs-Dashboard). |
| Hosting | **Cloudflare Pages**, Projekt `hochzeit-website` (technisches Konto des Bräutigams). Live: **https://hochzeit-website-2uf.pages.dev** (Login vom Paar bestätigt). Branch-Vorschau: `https://<branch>.hochzeit-website-2uf.pages.dev`. `hochzeit-website.pages.dev` gehört einem anderen Paar. |
| Secrets (Typ **Secret**, Production) | `SITE_PASSWORD` (Vorschau-Passwort) ✅, `SESSION_SECRET` ✅; fehlen: `APPS_SCRIPT_URL`, `APPS_SCRIPT_TOKEN`. Wegen `wrangler.toml` nur Secrets, wirksam ab nächstem Deploy. Seit 29.11.2026 sind `SITE_PASSWORD` und `SESSION_SECRET` zusätzlich für **Preview** hinterlegt (Settings → Umgebung „Preview“), sonst zeigen Branch-Vorschauen „nicht eingerichtet“. Die Cloudflare-Access-Sperre für Vorschauen („Preview access“) ist entfernt; der eigene Umschlag-Login schützt auch die Vorschauen. Prüfen mit `/api/status`. Bremse gegen Passwort-Raten: KV-Speicher `hochzeit-zaehler` (Bindung `ZAEHLER` in `wrangler.toml`), aktiv wenn `/api/status` `ZAEHLER: true` zeigt. |
| Domain | `hochzeit-zimmermann.de` bei **Hetzner** ✅ · Zone in der Hetzner Console (Projekt „dancedesk“), `A @ → 46.225.237.183` ✅ · `www`-CNAME fehlt |
| Gästeliste | Google-Tabelle „Hochzeitsplanung“ (Konto `juvizimmermann@gmail.com`), Reiter „Gästeliste“ (nur lesen, ADR 0002), Reiter „Hotels“ |
| Fotos | `public/bilder/*.webp` (Standesamt + Moarhof; Metadaten entfernt; Originale nie ins Repo). Moarhof-Bilder von moarhof-samerberg.de, Nutzung vom Paar freigegeben, keine fremden Paare. Nachweise: „Fotos: hflaviusart“, „Fotos Location: Moarhof Samerberg“. |
| Artefakte | „Hochzeit Designvorschau“ (Farbpaletten), „Website-Konzepte Julia & Viktor“ (= `docs/konzept/`) |

## 5. Danach (Reihenfolge)

1. Konzept 4 umsetzen (siehe 2.), Vorschau zeigen, Korrekturen, merge nach `main`.
2. **Google-Tabelle anbinden** (README → „1. Google-Tabelle + Apps Script“, erst auf Kopie). Danach Secrets `APPS_SCRIPT_URL` + `APPS_SCRIPT_TOKEN`, Deploy, Test-Rückmeldung; Prüfadresse `GET /api/status` (zeigt nur ja/nein) danach entfernen (`functions/api/status.js` + Zeile in `functions/_middleware.js`).
3. **`www.hochzeit-zimmermann.de`** verbinden (`docs/anleitung-domain-hetzner.md`, Schritt E: erst Cloudflare → Custom domains, dann Hetzner `CNAME www → hochzeit-website-2uf.pages.dev.`).
4. Weiterleitung ohne www in Coolify (`deploy/weiterleitung/README.md`).
5. Offen (`docs/grilling.md` Runde 10 + „Noch offen“): Titelbild, Wasserzeichen im Landschaftsfoto, FAQ „Wie kommen wir zum Moarhof?“, Palette/Siegel final, Hauptgänge (`public/einstellungen.js`), Trauzeugen-Kontakte, Hotelkontingente, Video-Datei (`public/media/`), Fotoalbum-Link (`inhalt.js` → `fotos.link`).
6. Vor Versand: echtes Gästepasswort als `SITE_PASSWORD` + Deploy, `entwurf: false`, Google-OAuth-Schlüssel des Dashboard-Projekts erneuern.

## 6. Arbeitsweise, die sich bewährt hat

- Deutsch, echte Umlaute, keine AI-Stilmarker (sparsame Gedankenstriche, keine Emojis). Fragen als **Karten** mit nummerierten Optionen, Empfehlung zuerst.
- Ideen erst als klickbare Vorschau/Demo zeigen (Artefakt oder Branch-Vorschau), dann umsetzen. Nichts direkt auf `main`.
- Klick-Anleitungen (Cloudflare/Hetzner/Google): ein Schritt pro Nachricht, Screenshot anfordern, vor Kostenpflichtigem/Endgültigem stoppen. Keine Passwörter/Secrets in den Chat.
- Entscheidungen sofort in `docs/grilling.md`, Begriffe in `GLOSSARY.md`, harte Entscheidungen als ADR (`docs/adr/`).
- Tests: `npm test` (Backend, 73 grün); `npm run dev` + Playwright für die Oberfläche (Login über Umschlag, Passwort aus `.dev.vars`).
- Netzwerk der Cloud-Umgebung „Hochzeit“: freigegeben `hochzeit-website-2uf.pages.dev`, `www.hochzeit-zimmermann.de`, `hochzeit-zimmermann.de`, `moarhof-samerberg.de`, `www.moarhof-samerberg.de`. Branch-Vorschauen nicht freigegeben (lokal testen oder Host ergänzen). Google Drive lädt nur Dateien < 10 MB.

## 7. Wichtige Dateien

`docs/konzept/` (gewählte Demo) · `README.md` · `docs/schnittstelle.md` · `docs/grilling.md` · `GLOSSARY.md` · `docs/adr/` · `public/inhalt.js` · `public/texte.js` · `public/einstellungen.js` · `public/styles.css` · `public/app.js` · `functions/_lib/loginseite.js` · `apps-script/Code.gs` · `tools/bilder.py`
