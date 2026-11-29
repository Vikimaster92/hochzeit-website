# Hochzeitswebsite

Passwortgeschützte Website für unsere Hochzeit: Tagesablauf, Orte & Anfahrt, Hotels, Infos, FAQ – und ein Rückmeldeformular (Zusage/Absage, Ernährung, Unverträglichkeiten). Alle Rückmeldungen landen automatisch in einer Google-Tabelle.

- **Texte ändern:** nur `public/inhalt.js` bearbeiten (Kommentare in der Datei erklären alles). `entwurf: false` setzen, wenn alles stimmt.
- **Begriffe:** siehe [GLOSSARY.md](GLOSSARY.md). **Entscheidungen:** [docs/adr/](docs/adr/). **Technischer Vertrag:** [docs/schnittstelle.md](docs/schnittstelle.md). **Offene Fragen:** [docs/grilling.md](docs/grilling.md).

## Aufbau

```
public/            Website (HTML/CSS/JS, keine Build-Pipeline)
  inhalt.js        ← alle Texte, Zeiten, Orte, Hotels, FAQ
functions/         Cloudflare Pages Functions: Passwortschutz + Rückmelde-API
apps-script/       Google Apps Script, schreibt in die Google-Tabelle
dev/               lokaler Ersatz für das Apps Script (nur Entwicklung)
tests/             automatische Tests
```

## Lokal starten

```bash
npm install
```

```bash
cp .dev.vars.example .dev.vars
```

```bash
npm run dev
```

Dann <http://localhost:8788> öffnen, Passwort laut `.dev.vars` (Standard `hochzeit2027`). Rückmeldungen gehen lokal an einen Ersatz-Server im Speicher, nicht an Google.

```bash
npm test
```

## Einrichten (einmalig, ca. 20 Minuten)

### 1. Google-Tabelle + Apps Script

1. In Google Drive eine neue Tabelle anlegen, z. B. „Hochzeit – Gästeliste“.
2. **Erweiterungen → Apps Script** öffnen, den Inhalt von `apps-script/Code.gs` hineinkopieren, speichern.
3. **Projekteinstellungen → Skripteigenschaften**:
   - `TOKEN` = ein langer Zufallswert (z. B. von einem Passwortgenerator, 40+ Zeichen). Merken für Schritt 2.
   - optional `NOTIFY_EMAIL` = eure E-Mail-Adresse(n), kommagetrennt → Mail bei jeder Rückmeldung.
4. Im Editor die Funktion `einrichten` auswählen und **Ausführen** (legt Kopfzeile und Blatt „Übersicht“ an; Google fragt einmal nach Berechtigungen).
5. **Bereitstellen → Neue Bereitstellung → Typ: Web-App**, „Ausführen als: Ich“, „Zugriff: Jeder“. Die URL (`https://script.google.com/macros/s/…/exec`) kopieren.
   „Jeder“ ist nötig, damit Cloudflare schreiben kann; ohne das `TOKEN` lehnt das Script jede Anfrage ab.

> Nach Änderungen an `Code.gs`: **Bereitstellen → Bereitstellungen verwalten → Bearbeiten → Neue Version**, sonst läuft die alte Version weiter.

### 2. Cloudflare Pages

1. Kostenloses Konto bei Cloudflare anlegen → **Workers & Pages → Erstellen → Pages → Mit Git verbinden** → dieses GitHub-Repo wählen.
2. Build-Einstellungen: Framework „Keins“, Build-Befehl leer, Ausgabeverzeichnis `public`.
3. **Einstellungen → Variablen und Geheimnisse** (für „Production“), jeweils als *Secret*:

   | Name | Wert |
   |---|---|
   | `SITE_PASSWORD` | euer Gästepasswort |
   | `SESSION_SECRET` | langer Zufallswert (40+ Zeichen) |
   | `APPS_SCRIPT_URL` | URL aus Schritt 1.5 |
   | `APPS_SCRIPT_TOKEN` | derselbe Wert wie `TOKEN` aus Schritt 1.3 |
   | `SITE_TITLE` | optional, z. B. `Vorname & Vorname` |

4. Neu bereitstellen. Die Seite läuft unter `https://<projekt>.pages.dev`.

### 3. Domain bei Hetzner (`www.hochzeit-zimmermann.de`)

Entscheidung siehe [ADR 0004](docs/adr/0004-dns-bei-hetzner-mit-www.md): Domain und DNS bleiben bei Hetzner, die Website läuft unter **www**.

1. `hochzeit-zimmermann.de` bei Hetzner registrieren (wie `dancedesk.de`), DNS-Zone in der Hetzner-DNS-Konsole.
2. In Cloudflare Pages → Projekt → **Benutzerdefinierte Domains** → `www.hochzeit-zimmermann.de` hinzufügen. Cloudflare zeigt das CNAME-Ziel an (`<projekt>.pages.dev`).
3. In der Hetzner-DNS-Zone: `CNAME  www  →  <projekt>.pages.dev.` (TTL z. B. 3600). Nach einigen Minuten meldet Cloudflare „Aktiv“ inkl. HTTPS-Zertifikat.
4. Adresse ohne www: `A  @  →  <IP eures Hetzner/Coolify-Servers>` und dort eine Weiterleitung `hochzeit-zimmermann.de → https://www.hochzeit-zimmermann.de` (301) einrichten, z. B. in Coolify als Redirect-Regel/Dienst mit eigener Domain. QR-Code und Einladung nutzen ohnehin direkt die www-Adresse (`docs/qr/`).

### 4. Testen vor dem Versand

- Seite in einem privaten Fenster öffnen → Passwortabfrage erscheint.
- Eine Test-Rückmeldung absenden → Zeile erscheint in der Tabelle → Bearbeitungslink öffnen, ändern, speichern → Zeilen werden ersetzt.
- Test-Zeilen in der Tabelle löschen.

## Passwort ändern

`SITE_PASSWORD` in Cloudflare ändern und neu bereitstellen. Alle bisher angemeldeten Gäste müssen das neue Passwort eingeben.

## Datenschutz

- Keine externen Schriften, Karten oder Tracker; Karten sind nur Links.
- Unverträglichkeiten sind Gesundheitsdaten: Gästeliste nur mit Location/Catering teilen, die sie brauchen, und nach der Hochzeit löschen.
- Die Seite ist für Suchmaschinen gesperrt (`noindex`).
