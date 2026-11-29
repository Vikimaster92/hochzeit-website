# Handover – Hochzeitswebsite Julia & Viktor

Stand: 29.11.2026. Dieses Dokument reicht, um in einer neuen Unterhaltung nahtlos weiterzumachen. Details stehen in den verlinkten Dateien – nicht alles hier wiederholen, sondern dort nachlesen.

## 1. Worum es geht

Passwortgeschützte, dreisprachige (DE/RO/EN) Hochzeitswebsite mit Rückmeldeformular (Zusage/Absage pro Gast, Altersgruppe, Hauptgang, Unverträglichkeiten, Musikwunsch, Programmbeitrag) und allen Infos (Ablauf, Ort & Anfahrt, Hotels, Dresscode, Geschenke, FAQ, Trauzeugen, Fotos vom Standesamt, Fotoalbum-Link ab Hochzeitstag). Login ist ein animierter **Briefumschlag mit Wachssiegel „J & V“**.

- Hochzeit: **Samstag, 12.06.2027, 14:00 Uhr**, freie Trauung + Feier im **Moarhof Samerberg** (Roßholzen 2, 83122 Samerberg)
- **Eine Frist für alles: 12.04.2027** (danach Formular gesperrt, ADR 0003)
- Altersgruppen: Erwachsen (ab 11) · Kind (3–10, beim Caterer kostenfrei, Kindermenü) · Kleinkind (0–2, kein Gericht)

## 2. Wo liegt was

| Was | Wo |
|---|---|
| Code (maßgeblich) | GitHub **`Vikimaster92/hochzeit-website`**, Branch `main` (privat). Jeder Push auf `main` wird automatisch veröffentlicht. |
| Altes Repo (nicht mehr verwenden) | `Vikimaster92/Hochzeit`, Branch `claude/focused-hopper-hmphfs` – enthält einen alten Commit mit Google-OAuth-Schlüssel; auf `main` dort liegt ein separates Planungs-Dashboard (Next.js). |
| Hosting | **Cloudflare Pages**, Projekt `hochzeit-website` (Konto: technisches Konto des Bräutigams). Live: **https://hochzeit-website-2uf.pages.dev** (`hochzeit-website.pages.dev` gehört einem anderen Paar!) |
| Secrets in Cloudflare (Typ **Secret**, Production) | `SITE_PASSWORD` (aktuell Vorschau-Passwort), `SESSION_SECRET` ✅ · **fehlen noch:** `APPS_SCRIPT_URL`, `APPS_SCRIPT_TOKEN`. Wegen `wrangler.toml` werden nur Secrets übernommen, und erst ab dem nächsten Deploy. |
| Domain | `hochzeit-zimmermann.de` bei **Hetzner** registriert (Robot, Inhaber-Handle Viktor) ✅ · DNS-Zone in der **Hetzner Console** (Projekt „dancedesk“) mit `A @ → 46.225.237.183` (Coolify-Server) ✅ · **`www`-CNAME fehlt noch** |
| Gästeliste | Google-Tabelle **„Hochzeitsplanung“** im gemeinsamen Konto `juvizimmermann@gmail.com`, Reiter **„Gästeliste“** (Kopfzeile Zeile 5, Spalten ab B). Wird von der Website **nur gelesen** (ADR 0002). |
| Fotos (Originale) | Drive-Ordner „Website-Fotos“ (juvizimmermann) bzw. Fotograf-Galerie; verarbeitete WebP in `public/bilder/` |
| Designvorschau | Claude-Artefakt „Hochzeit Designvorschau“ (3 Paletten, 2 Siegel) |

## 3. Was fertig ist

- Website komplett (Inhalte, 3 Sprachen, Formular, Bearbeitungslink, Fristen, Datenschutz-Seite, Fotos: Hauptbild, 2 Bildbänder, Galerie mit Lightbox) – live und passwortgeschützt, von Claude per curl geprüft.
- Design „A“ hell: cremeweiß `#FEFDF9`, Gold, Salbei, Buttons Palette 1 (weiß mit Goldrahmen), Siegel Salbei. **Kein Dunkelmodus** (ausdrücklicher Wunsch).
- Backend: Login (HMAC-Cookie), RSVP-API mit Validierung, Fehlercodes, Fristen; 73 Tests grün (`npm test`).
- Apps Script `apps-script/Code.gs` fertig geschrieben und gegen Nachbildung getestet (paralleler Reiter „Gästeliste (Rückmeldungen)“, „Bitte zuordnen“ mit Dropdown, Übersicht, Mail an `NOTIFY_EMAIL`) – **noch nicht in Google eingerichtet**.
- Domain registriert, Zone + A-Eintrag angelegt. Weiterleitungs-Container für Coolify: `deploy/weiterleitung/`.
- QR-Code für die Einladung: `docs/qr/www-hochzeit-zimmermann.svg` (zeigt auf https://www.hochzeit-zimmermann.de).

## 4. Nächste Schritte (in dieser Reihenfolge)

1. **Login mit echtem Passwort testen** (Brautpaar, auf dem Handy) – falls noch nicht bestätigt.
2. **Google-Tabelle anbinden** – Anleitung README → „1. Google-Tabelle + Apps Script“. Erst auf einer **Kopie** testen. Danach in Cloudflare die Secrets `APPS_SCRIPT_URL` + `APPS_SCRIPT_TOKEN` anlegen, Deploy auslösen, Test-Rückmeldung senden, Zeilen prüfen. Prüfadresse: `GET /api/status` zeigt nur ja/nein, ob Variablen ankommen – **nach erfolgreicher Einrichtung wieder entfernen** (`functions/api/status.js` + Zeile in `functions/_middleware.js`).
3. **`www.hochzeit-zimmermann.de` verbinden** – `docs/anleitung-domain-hetzner.md` Schritt E: zuerst in Cloudflare Pages → Custom domains `www.hochzeit-zimmermann.de` hinzufügen, dann bei Hetzner `CNAME www → hochzeit-website-2uf.pages.dev.` Prüfen, ob die Hetzner-Warnung „Fehlerhafte Zonen-Delegierung“ verschwunden ist.
4. **Weiterleitung ohne www** in Coolify (`deploy/weiterleitung/README.md`), Test mit `curl -I https://hochzeit-zimmermann.de`.
5. Offene Entscheidungen/Inhalte (siehe `docs/grilling.md` → „Noch offen“): finale Palette 1/2/3 + Siegel Salbei/Gold (nur Tokens tauschen), Hauptgänge (`public/einstellungen.js`), Anfahrt/Parken, Trauzeugen-Kontakte, Hotelkontingente, Save-the-Date-Video (`public/media/`), Fotoalbum-Link (`inhalt.js` → `fotos.link`).
6. Vor Versand der Einladungen: echtes Gästepasswort als `SITE_PASSWORD` setzen + Deploy, `entwurf: false` in `public/inhalt.js`, Google-OAuth-Schlüssel des Dashboard-Projekts in der Google Cloud Console erneuern (lag im alten Repo).

## 5. Arbeitsweise, die sich bewährt hat

- Antworten auf **Deutsch**, Fragen an das Brautpaar als **Karten** (AskUserQuestion) mit Empfehlung zuerst.
- Bei Klick-Anleitungen (Hetzner/Cloudflare): **ein Schritt pro Nachricht**, Screenshot anfordern, bevor etwas Kostenpflichtiges oder Endgültiges bestätigt wird. Keine Passwörter/Secrets in den Chat.
- Entscheidungen sofort in `docs/grilling.md` (Protokoll), Begriffe in `GLOSSARY.md`, harte Entscheidungen als ADR in `docs/adr/`.
- Technische Konten laufen über das technische Konto des Bräutigams, Hochzeitsthemen über `juvizimmermann@gmail.com`.
- Netzwerk der Cloud-Umgebung „Hochzeit“: freigegeben sind `hochzeit-website-2uf.pages.dev`, `www.hochzeit-zimmermann.de`, `hochzeit-zimmermann.de` (für Live-Tests per curl). Picdrop/DNS-Abfragen sind gesperrt; Google Drive lädt nur Dateien < 10 MB.

## 6. Wichtige Dateien

`README.md` (Einrichtung) · `docs/schnittstelle.md` (API-, Daten- und Design-Vertrag) · `docs/grilling.md` (alle Entscheidungen) · `GLOSSARY.md` · `docs/adr/` · `public/inhalt.js` (alle Texte) · `public/einstellungen.js` (Frist, Hauptgänge, Altersgruppen) · `functions/_lib/loginseite.js` (Umschlag-Login, Farben oben) · `apps-script/Code.gs` · `tools/bilder.py` (Fotos verkleinern, Metadaten entfernen)
