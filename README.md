# Hochzeitswebsite

Passwortgeschützte Website für unsere Hochzeit: Tagesablauf, Orte & Anfahrt, Hotels, Infos, FAQ – und ein Rückmeldeformular (Zusage/Absage, Ernährung, Unverträglichkeiten). Alle Rückmeldungen landen automatisch in einer Google-Tabelle.

- **Texte ändern:** nur `public/inhalt.js` bearbeiten (Kommentare in der Datei erklären alles). `entwurf: false` setzen, wenn alles stimmt.
- **Begriffe:** siehe [GLOSSARY.md](GLOSSARY.md). **Entscheidungen:** [docs/adr/](docs/adr/). **Technischer Vertrag:** [docs/schnittstelle.md](docs/schnittstelle.md). **Offene Fragen:** [docs/grilling.md](docs/grilling.md).

## Aufbau

```
public/            Website (HTML/CSS/JS, keine Build-Pipeline)
  inhalt.js        ← alle Texte, Zeiten, Orte, Hotels, FAQ, Fotos
  bilder/          Fotos als WebP (erzeugt von tools/bilder.py)
tools/bilder.py    Fotos verkleinern + Metadaten entfernen (siehe „Fotos einbauen“)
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

Das Script hängt an eurer bestehenden Tabelle **„Hochzeitsplanung“** (Konto `juvizimmermann@gmail.com`). Euren Reiter **„Gästeliste“ liest es nur, verändert ihn nie** (ADR 0002). Es legt eigene Reiter an:

| Reiter | Inhalt |
|---|---|
| **Gästeliste (Rückmeldungen)** | Eure Gästeliste im gleichen Aufbau + Zusage/Absage/ausstehend, Altersgruppe, Hauptgang, Ernährungswünsche, Unverträglichkeiten. Wird bei jeder Rückmeldung neu geschrieben – **nicht von Hand bearbeiten**. |
| **Bitte zuordnen** | Personen, deren Name nicht eindeutig in der Gästeliste steht. In der letzten Spalte per Dropdown den passenden Gast wählen → Liste aktualisiert sich sofort. |
| **Übersicht** | Zusagen, Absagen, ausstehend, je Hauptgang/Altersgruppe/Unverträglichkeit, Musikwünsche, Programmbeiträge. |
| **Antworten**, **Rohdaten** | Alle Rückmeldungen im Detail (Rohdaten = technische Quelle, nicht ändern). |

**Erst mit einer Kopie testen:** Datei → Kopie erstellen, alle Schritte dort durchspielen (inkl. Test-Rückmeldung und Dropdown in „Bitte zuordnen“), dann für das Original wiederholen.

1. Tabelle „Hochzeitsplanung“ öffnen → **Erweiterungen → Apps Script**, den Inhalt von `apps-script/Code.gs` hineinkopieren, speichern.
2. **Projekteinstellungen → Skripteigenschaften**:

   | Eigenschaft | Wert |
   |---|---|
   | `TOKEN` | langer Zufallswert (Passwortgenerator, 40+ Zeichen) – merken für Schritt 2 |
   | `NOTIFY_EMAIL` | optional, z. B. `juvizimmermann@gmail.com` → Mail bei jeder Rückmeldung |
   | `GAESTE_BLATT` | optional, Default `Gästeliste` |
   | `GAESTE_KOPFZEILE` | optional, Default `5` |
   | `GAESTE_NAME_SPALTEN` | optional, Default `Vorname` + `Nachname` |
   | `GAESTE_SPALTE_HAUSHALT` / `_KINDER` / `_HOTEL` | optional, Defaults `Gäste` / `Kinder` / `Hotel` |

3. Im Editor die Funktion `einrichten` auswählen und **Ausführen** (Google fragt einmal nach Berechtigungen). Danach gibt es in der Tabelle das Menü **„Hochzeit“** (Einrichten, Parallele Liste aktualisieren).
4. **Bereitstellen → Neue Bereitstellung → Typ: Web-App**, „Ausführen als: Ich“, „Zugriff: Jeder“. Die URL (`https://script.google.com/macros/s/…/exec`) kopieren.
   „Jeder“ ist nötig, damit Cloudflare schreiben kann; ohne das `TOKEN` lehnt das Script jede Anfrage ab.

> Nach Änderungen an `Code.gs`: **Bereitstellen → Bereitstellungen verwalten → Bearbeiten → Neue Version**, sonst läuft die alte Version weiter.

### 2. Cloudflare Pages

1. Kostenloses Konto bei Cloudflare anlegen → **Workers & Pages → Erstellen → Pages → Mit Git verbinden** → dieses GitHub-Repo wählen.
2. Build-Einstellungen: Framework „Keins“, Build-Befehl leer, Ausgabeverzeichnis `public`.
3. **Settings → Variables and Secrets** (für „Production“), **jeweils als Typ „Secret“** – wegen der `wrangler.toml` im Repo übernimmt Cloudflare normale Text-Variablen aus dem Dashboard nicht. Nach dem Speichern greifen die Werte erst mit dem **nächsten Deploy**:

   | Name | Wert |
   |---|---|
   | `SITE_PASSWORD` | euer Gästepasswort |
   | `SESSION_SECRET` | langer Zufallswert (40+ Zeichen) |
   | `APPS_SCRIPT_URL` | URL aus Schritt 1.5 |
   | `APPS_SCRIPT_TOKEN` | derselbe Wert wie `TOKEN` aus Schritt 1.3 |
   | `SITE_TITLE` | optional, z. B. `Vorname & Vorname` |

4. Neu bereitstellen. Die Seite läuft unter `https://hochzeit-website-2uf.pages.dev` (der Name `hochzeit-website.pages.dev` war schon vergeben). Neue Commits auf `main` werden automatisch veröffentlicht.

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

## Fotos einbauen

Fotos (z. B. vom Standesamt) erscheinen als Hauptbild im Startbereich, als breite Bildbänder zwischen den Abschnitten und in einer Galerie mit Vergrößerung.

1. Einmalig Pillow installieren (für iPhone-Fotos im HEIC-Format zusätzlich `pillow-heif`):

   ```bash
   pip install pillow
   ```

2. Originalfotos (JPG, PNG, WebP; HEIC mit `pillow-heif`) in den Ordner `bilder-original/` legen. Dieser Ordner wird **nie** committet (`.gitignore`).
3. Fotos umwandeln – dreht sie richtig herum, entfernt alle Metadaten (EXIF, GPS-Standort, Kamera) und legt je Foto zwei WebP-Größen in `public/bilder/` ab:

   ```bash
   python3 tools/bilder.py
   ```

   Mit `--name standesamt` heißen die Dateien `standesamt-01`, `standesamt-02`, … statt wie die Originale.
4. Die am Ende ausgegebene `galerie: [...]`-Liste in `public/inhalt.js` unter `bilder` einfügen, `alt`-Texte (kurze Bildbeschreibungen in DE/RO/EN) ausfüllen und bei Bedarf `hauptbild` und `zwischen` mit einem der Dateinamen belegen.
5. Lokal prüfen (`npm run dev`), dann `public/bilder/` und `public/inhalt.js` committen.

## Passwort ändern

`SITE_PASSWORD` in Cloudflare ändern und neu bereitstellen. Alle bisher angemeldeten Gäste müssen das neue Passwort eingeben.

## Datenschutz

- Keine externen Schriften, Karten oder Tracker; Karten sind nur Links.
- Unverträglichkeiten sind Gesundheitsdaten: Gästeliste nur mit Location/Catering teilen, die sie brauchen, und nach der Hochzeit löschen.
- Die Seite ist für Suchmaschinen gesperrt (`noindex`).
