# Handover – Hochzeitswebsite Julia & Viktor

Stand: 05.12.2026. Für eine neue Unterhaltung: Dieses Dokument zuerst lesen, Details in den verlinkten Dateien nachschlagen statt hier zu wiederholen.

**Arbeitsbranch: `design-v2`** (enthält alles von `main` plus die Überarbeitung). `main` = Live-Seite.

## 1. Worum es geht

Passwortgeschützte, dreisprachige (DE/RO/EN) Hochzeitswebsite: Rückmeldeformular (Zusage/Absage pro Gast, Altersgruppe, Hauptgang, Unverträglichkeiten, Musikwunsch, Nachricht) und alle Infos (Ablauf, Ort, Hotels, Dresscode, Geschenke, FAQ, Trauzeugen, Fotos vom Standesamt, Fotoalbum-Link ab Hochzeitstag, Save-the-Date-Video). Login = animierter **Briefumschlag mit Wachssiegel „J & V“**.

- **Samstag, 12.06.2027**: 13:30 Ankunft · 14:00 freie Trauung unter dem Apfelbaum · 15:00 Sektempfang · 16:00 Torte mit Kaffee & Kuchen · 18:00 Platz nehmen · 18:30 Abendessen · 21:00 Eröffnungstanz, danach Party · später Mitternachtssnack · **02:00 Ende** (hartes Ende, kein „open end“)
- Ort: **Moarhof Samerberg**, Roßholzen 2, 83122 Samerberg („Moarhof unter Almen“ = Gästehaus, nicht erwähnen)
- **Eine Frist für alles: 12.03.2027** (am 05.12.2026 vom 12.04. vorverlegt) (danach Formular gesperrt, ADR 0003)
- Altersgruppen: Erwachsen (ab 11) · Kind (3–10, beim Caterer kostenfrei, Kindermenü) · Kleinkind (0–2, kein Gericht)
- Trauzeugen: Philipp Ghiță (ț U+021B, ă U+0103), Verena Reitzle, Elena Keller, Sarah Frick – Programmbeiträge laufen direkt über sie (nicht über die Website)
- Hotels: Hofwirt (Marktplatz 5, 83115 Neubeuern, ca. 7 Min., 8 Zimmer optional reserviert, 260–288 € für zwei Nächte), Ariadne (Kirchenweg 38, 83026 Rosenheim), My Home My Hotel Rosenheim (Am Oberfeld 25, 83026 Rosenheim; laut Mail des Hotels vom 01.12.2026 Abrufkontingent (laut Paar 35 Zimmer) bis 01.04.2027, 142 €; Formular unter public/media/). Holiday Inn Express und TRYP sind raus (Runde 13). Nicht: Hotel zur Post (ausgebucht), Moarhof.

## 2. Aufbau (ADR 0005, Runde 11 und 12) – umgesetzt

**Konzept 4 „Mischung“ im Glas-Look ist in der echten Website umgesetzt** (seit 05.12.2026 auf `main` und damit live; Arbeitsbranch `claude/great-newton-7uul0t`). Entscheidungen: `docs/grilling.md` Runde 11 (Details) und Runde 12 (Umsetzung).

- **Dateien**: `public/k4.js` (Kranz, Kachel-Menü, „Unsere Geschichte“, Zeitleiste, gemalte Teller, Pille, Kalender) und `public/k4.css` (Glas-Look, eine Leiste) bauen auf `index.html` / `app.js` / `styles.css` auf. `app.js` ruft `K4.init()` einmal und `K4.rendern()` nach jedem Sprachwechsel auf.
- **Kapitel**: Start (Kranz wächst, Countdown, „Termin speichern“, Foto im Bogen) · Kachel-Menü · Unsere Geschichte (Wisch-Karten oder Liste) · Tagesablauf (überall seitlich wischen/ziehen/Pfeile, kein Festhalten beim Scrollen) · Der Ort · Übernachten · Gut zu wissen + FAQ · Trauzeugen & Kontakt · Fotos (Polaroids) · Rückmeldung (Knopf öffnet das Formular) · Video.
- **Inhalte pflegen**: alles in `public/inhalt.js` (`geschichte`, `ablauf` mit `bild`/`effekt`, `hotels`, `kontakte` …), Oberflächentexte in `public/texte.js` (Gruppe `k4`), Hauptgänge in `public/einstellungen.js`. Fotos über `tools/bilder.py`.
- **Prüfen**: `npm test` (88 grün). Oberfläche lokal mit einem statischen Server auf `public/` plus Playwright; `npm run dev` braucht `npm install` (wrangler).
- **Runde 13 (05.12.2026)**: Rückmeldungen des Paars eingearbeitet (Sprachwahl, Tagesablauf nur seitlich wischen, Ort-Bild, Hotelkarten mit Kontingenten und Buchungsformular, Trauzeugen-Porträts als Platzhalter, Fotos und Texte für Geschichte und Tagesablauf). Einzelheiten: `docs/grilling.md`, R13.1–R13.16. Hängt ein Cloudflare-Build, blockiert er alle folgenden: im Dashboard abbrechen und den neuesten Commit neu deployen.
- **Vorschau für das Paar**: `https://claude-great-newton-7uul0t.hochzeit-website-2uf.pages.dev/` (eigener Umschlag-Login, Passwort der Vorschau-Umgebung).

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
| Domain | `hochzeit-zimmermann.de` bei **Hetzner** ✅ · Zone in der Hetzner Console (Projekt „dancedesk“), `A @ → 46.225.237.183` ✅ · `www`-CNAME → `hochzeit-website-2uf.pages.dev.` ✅ (05.12.2026) · in Cloudflare Pages als Custom Domain aktiv: **https://www.hochzeit-zimmermann.de** ✅ · Weiterleitung ohne www fehlt noch |
| Gästeliste | Google-Tabelle „Hochzeitsplanung“ (Konto `juvizimmermann@gmail.com`), Reiter „Gästeliste“ (nur lesen, ADR 0002), Reiter „Hotels“ |
| Fotos | `public/bilder/*.webp` (Standesamt + Moarhof; Metadaten entfernt; Originale nie ins Repo). Moarhof-Bilder von moarhof-samerberg.de, Nutzung vom Paar freigegeben, keine fremden Paare. Nachweise: „Fotos: hflaviusart“, „Fotos Location: Moarhof Samerberg“. |
| Artefakte | „Hochzeit Designvorschau“ (Farbpaletten), „Website-Konzepte Julia & Viktor“ (= `docs/konzept/`) |

## 5. Danach (Reihenfolge)

1. ✅ Runde 13 vom Paar freigegeben und am 05.12.2026 nach `main` übernommen (live, inkl. Schutz-Kopfzeilen und Bremse gegen Passwort-Raten).
2. **Google-Tabelle anbinden** (README → „1. Google-Tabelle + Apps Script“, erst auf Kopie). Danach Secrets `APPS_SCRIPT_URL` + `APPS_SCRIPT_TOKEN` (Production **und** Preview), Deploy, Test-Rückmeldung; Prüfadresse `GET /api/status` danach entfernen (`functions/api/status.js` + Zeile in `functions/_middleware.js`).
3. ✅ `www.hochzeit-zimmermann.de` verbunden (05.12.2026).
4. Weiterleitung ohne www in Coolify (`deploy/weiterleitung/README.md`).
5. Offene Inhalte (`docs/grilling.md` → „Noch offen“): Hotelkontingente, Kontaktdaten der Trauzeugen, echte Gerichte vom Caterer (dann Teller in `k4.js` anpassen), Foto Eröffnungstanz, Fotos `1-match` / `4-wohnung` (optional, sonst bleiben die Szenen), Video-Datei, Fotoalbum-Link, Bildnachweis für die drei Tagesablauf-Fotos (Sektempfang, Tenne, Abendessen: Quelle klären), Titelbild/Wasserzeichen/FAQ „Wie kommen wir zum Moarhof?“ aus Runde 10.
6. Vor Versand: echtes Gästepasswort als `SITE_PASSWORD` (lang, nicht das Beispiel aus `.dev.vars.example`) + Deploy, `entwurf: false`, Google-OAuth-Schlüssel des Dashboard-Projekts erneuern.

## 6. Arbeitsweise, die sich bewährt hat

- Deutsch, echte Umlaute, keine AI-Stilmarker (sparsame Gedankenstriche, keine Emojis). Fragen als **Karten** mit nummerierten Optionen, Empfehlung zuerst.
- Ideen erst als klickbare Vorschau/Demo zeigen (Artefakt oder Branch-Vorschau), dann umsetzen. Nichts direkt auf `main`.
- Klick-Anleitungen (Cloudflare/Hetzner/Google): ein Schritt pro Nachricht, Screenshot anfordern, vor Kostenpflichtigem/Endgültigem stoppen. Keine Passwörter/Secrets in den Chat.
- Entscheidungen sofort in `docs/grilling.md`, Begriffe in `GLOSSARY.md`, harte Entscheidungen als ADR (`docs/adr/`).
- Tests: `npm test` (Backend, 73 grün); `npm run dev` + Playwright für die Oberfläche (Login über Umschlag, Passwort aus `.dev.vars`).
- Netzwerk der Cloud-Umgebung „Hochzeit“: freigegeben `hochzeit-website-2uf.pages.dev`, `www.hochzeit-zimmermann.de`, `hochzeit-zimmermann.de`, `moarhof-samerberg.de`, `www.moarhof-samerberg.de`. Branch-Vorschauen nicht freigegeben (lokal testen oder Host ergänzen). Google Drive lädt nur Dateien < 10 MB.

## 7. Wichtige Dateien

`docs/konzept/` (gewählte Demo) · `README.md` · `docs/schnittstelle.md` · `docs/grilling.md` · `GLOSSARY.md` · `docs/adr/` · `public/inhalt.js` · `public/texte.js` · `public/einstellungen.js` · `public/styles.css` · `public/app.js` · `functions/_lib/loginseite.js` · `apps-script/Code.gs` · `tools/bilder.py`
