# Handover – Hochzeitswebsite Julia & Viktor

Stand: 29.11.2026 (Abend). Dieses Dokument reicht, um in einer neuen Unterhaltung nahtlos weiterzumachen. Details stehen in den verlinkten Dateien – dort nachlesen statt hier wiederholen.

## 1. Worum es geht

Passwortgeschützte, dreisprachige (DE/RO/EN) Hochzeitswebsite mit Rückmeldeformular (Zusage/Absage pro Gast, Altersgruppe, Hauptgang, Unverträglichkeiten, Musikwunsch) und allen Infos (Ablauf, Ort, Hotels, Dresscode, Geschenke, FAQ, Trauzeugen, Fotos vom Standesamt, Fotoalbum-Link ab Hochzeitstag, Save-the-Date-Video). Login ist ein animierter **Briefumschlag mit Wachssiegel „J & V“**.

- Hochzeit: **Samstag, 12.06.2027**, 13:30 Ankunft, 14:00 freie Trauung, **hartes Ende 02:00 Uhr** – alles im **Moarhof Samerberg** (Roßholzen 2, 83122 Samerberg; „Moarhof unter Almen“ ist nur das Gästehaus und wird nicht erwähnt)
- **Eine Frist für alles: 12.04.2027** (danach Formular gesperrt, ADR 0003)
- Altersgruppen: Erwachsen (ab 11) · Kind (3–10, beim Caterer kostenfrei, Kindermenü) · Kleinkind (0–2, kein Gericht)
- Trauzeugen: Philipp Ghiță (ț U+021B, ă U+0103), Verena Reitzle, Elena Keller, Sarah Frick
- Hotels: Hofwirt (Neubeuern), Ariadne (Kirchenweg 38, 83026 Rosenheim), Holiday Inn Express (Gießereistraße 2, 83022 Rosenheim), TRYP by Wyndham (Brixstraße 3, 83022 Rosenheim), MyHotel (Rosenheim, Adresse unbestätigt). Nicht: Hotel zur Post (ausgebucht), Moarhof.

## 2. Wo liegt was

| Was | Wo |
|---|---|
| Code (maßgeblich) | GitHub **`Vikimaster92/hochzeit-website`** (privat). `main` = Live-Seite (jeder Push wird automatisch veröffentlicht). Branch **`design-v2`** = Überarbeitung nach Feedback (siehe 4.). |
| Altes Repo (nicht mehr verwenden) | `Vikimaster92/Hochzeit` – Branch `claude/focused-hopper-hmphfs` hat einen alten Commit mit Google-OAuth-Schlüssel; auf dessen `main` liegt ein separates Planungs-Dashboard (Next.js). |
| Hosting | **Cloudflare Pages**, Projekt `hochzeit-website` (technisches Konto des Bräutigams). Live: **https://hochzeit-website-2uf.pages.dev** – Login vom Brautpaar bestätigt ✅. Vorschau eines Branches: `https://<branch>.hochzeit-website-2uf.pages.dev` (gleiches Passwort). Achtung: `hochzeit-website.pages.dev` gehört einem anderen Paar. |
| Secrets in Cloudflare (Typ **Secret**, Production) | `SITE_PASSWORD` (Vorschau-Passwort) ✅, `SESSION_SECRET` ✅ · fehlen: `APPS_SCRIPT_URL`, `APPS_SCRIPT_TOKEN`. Wegen `wrangler.toml` werden nur Secrets übernommen, wirksam erst ab dem nächsten Deploy. Neue Deploys werden automatisch aktiv. |
| Domain | `hochzeit-zimmermann.de` bei **Hetzner** registriert ✅ · Zone in der **Hetzner Console** (Projekt „dancedesk“): `A @ → 46.225.237.183` ✅ · **`www`-CNAME fehlt noch** |
| Gästeliste | Google-Tabelle **„Hochzeitsplanung“** im Konto `juvizimmermann@gmail.com`, Reiter „Gästeliste“ (Kopfzeile Zeile 5) – wird nur gelesen (ADR 0002). Reiter „Hotels“ enthält die Hotelplanung. |
| Fotos | Standesamt: verarbeitete WebP in `public/bilder/` (Originale nicht im Repo). Moarhof-Bilder: von moarhof-samerberg.de, Nutzung vom Paar freigegeben (private Seite, Kunden des Moarhofs); keine Bilder mit fremden Paaren. Fotograf-Credit „Fotos: hflaviusart“. |
| Designvorschau | Claude-Artefakt „Hochzeit Designvorschau“ (Paletten-/Siegel-Vergleich) |

## 3. Was fertig ist (auf `main`, live)

- Website komplett inkl. Formular, Bearbeitungslink, Fristen, Datenschutz-Seite, Fotos (Hauptbild im Bogen, Bildbänder, Galerie mit Lightbox), Umschlag-Login, 73 Tests grün (`npm test`).
- Design hell, cremeweiß, Gold + Salbei, Buttons Palette 1, Siegel Salbei. **Kein Dunkelmodus** (ausdrücklicher Wunsch – nie wieder einbauen).
- Apps Script `apps-script/Code.gs` fertig, aber **noch nicht in Google eingerichtet**.
- Domain registriert, Zone + A-Eintrag. Weiterleitung ohne www: `deploy/weiterleitung/` (Coolify, noch nicht deployt). QR-Code: `docs/qr/www-hochzeit-zimmermann.svg`.
- Prüfadresse `GET /api/status` (zeigt nur ja/nein, ob Variablen ankommen) – **nach Einrichtung der Google-Tabelle entfernen** (`functions/api/status.js` + Zeile in `functions/_middleware.js`).

## 4. In Arbeit: Branch `design-v2` (Feedback des Brautpaars)

Ein Agent setzt auf `design-v2` um (Vorschau: https://design-v2.hochzeit-website-2uf.pages.dev). **Zuerst prüfen, was davon schon auf dem Branch ist** (`git log origin/design-v2`), fehlende Punkte nachziehen, dann dem Paar zeigen und nach Freigabe in `main` mergen:

1. Titelbild: Ausschnitt so, dass Viktor, Julia und Hund mittig im Bogen sind; Alternative „Kuss am See“ (`kuss-see`) per `?hauptbild=kuss-see` zum Vergleich – **Paar entscheidet**.
2. „Zu weiß, lieblos, Karten hingeklatscht“: zusammenhängende Gestaltung (getönte Abschnitte, Papierstruktur, botanische Zweige, weniger Karten), Desktop + Handy.
3. Schrift **dunkelgrün** (nicht bläulich).
4. Save-the-Date-Video ganz nach unten.
5. Tagesablauf mit Illustrationen je Punkt (Ankunft, Ringe, Sektgläser, Torte, Tisch, Teller, Tanz, Mond) + neuer Punkt **02:00 Ende der Feier**, „open end“ überall entfernen.
6. Ort: Anfahrt-Unterpunkte (Auto/Bahn/Parken) raus; Landschaftsbild Samerberg als Hintergrund; Bildleiste Hofscheune, Trauplatz unter dem Apfelbaum, Tenne, Apfelbaumgarten, Stubn. (Eine Drohnenaufnahme „von oben“ wünscht sich Julia – gibt es auf der Moarhof-Seite nicht; ggf. vom Paar nachliefern lassen.)
7. Infos (Dresscode/Geschenke) bebildern statt reinem Text.
8. FAQ Fotos: „Unser Fotograf ist vor Ort … eigene Fotos erlaubt, während der Trauung bitte nur vom Platz aus.“
9. Hotels (5, siehe 1.) und Trauzeugen mit Nachnamen.
10. **Programmbeitrag komplett entfernen** (Formular, Server, Apps Script, Mail, Doku) – läuft direkt über die Trauzeugen; Musikwunsch bleibt.

## 5. Danach (Reihenfolge)

1. `design-v2` dem Paar zeigen → Korrekturen → merge in `main`.
2. **Google-Tabelle anbinden** (README → „1. Google-Tabelle + Apps Script“, erst auf Kopie). Danach Secrets `APPS_SCRIPT_URL` + `APPS_SCRIPT_TOKEN` in Cloudflare, Deploy, Test-Rückmeldung, `/api/status` entfernen.
3. **`www.hochzeit-zimmermann.de`** verbinden (`docs/anleitung-domain-hetzner.md`, Schritt E: erst Cloudflare → Custom domains, dann Hetzner `CNAME www → hochzeit-website-2uf.pages.dev.`).
4. Weiterleitung ohne www in Coolify (`deploy/weiterleitung/README.md`).
5. Offen (`docs/grilling.md` → „Noch offen“): Palette/Siegel final, Hauptgänge (`public/einstellungen.js`), Trauzeugen-Kontaktdaten, Hotelkontingente, Save-the-Date-Videodatei (`public/media/`), Fotoalbum-Link (`inhalt.js` → `fotos.link`).
6. Vor Versand: echtes Gästepasswort als `SITE_PASSWORD` + Deploy, `entwurf: false` in `public/inhalt.js`, Google-OAuth-Schlüssel des Dashboard-Projekts erneuern.

## 6. Arbeitsweise, die sich bewährt hat

- Deutsch, echte Umlaute, keine AI-Stilmarker; Fragen als **Karten** (nummerierte Optionen, Empfehlung zuerst).
- Klick-Anleitungen (Cloudflare/Hetzner/Google): **ein Schritt pro Nachricht**, Screenshot anfordern, vor Kostenpflichtigem/Endgültigem stoppen. Keine Passwörter/Secrets in den Chat.
- Änderungen erst auf einem Vorschau-Branch zeigen, dann nach `main`.
- Entscheidungen sofort in `docs/grilling.md`, Begriffe in `GLOSSARY.md`, harte Entscheidungen als ADR.
- Netzwerk der Cloud-Umgebung „Hochzeit“ erlaubt: `hochzeit-website-2uf.pages.dev`, `www.hochzeit-zimmermann.de`, `hochzeit-zimmermann.de`, `moarhof-samerberg.de`, `www.moarhof-samerberg.de` (Branch-Vorschauen wie `design-v2.…` sind nicht freigegeben – lokal mit `npm run dev` testen oder Host ergänzen). Picdrop und DNS-Abfragen gesperrt; Google Drive lädt nur Dateien < 10 MB (Fotos sonst direkt in den Chat hochladen lassen).

## 7. Wichtige Dateien

`README.md` · `docs/schnittstelle.md` · `docs/grilling.md` · `GLOSSARY.md` · `docs/adr/` · `public/inhalt.js` (Texte) · `public/einstellungen.js` (Frist, Hauptgänge, Altersgruppen) · `functions/_lib/loginseite.js` (Umschlag-Login) · `apps-script/Code.gs` · `tools/bilder.py` (Fotos verkleinern, Metadaten entfernen)
