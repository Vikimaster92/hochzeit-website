---
status: accepted
---

# Google-Tabelle über Apps Script als Speicher für Rückmeldungen

Rückmeldungen werden nicht in einer eigenen Datenbank gespeichert, sondern über ein Google-Apps-Script direkt in eine Google-Tabelle geschrieben (eine Zeile pro Gast). Das Brautpaar kann die Gästeliste so ohne Admin-Oberfläche ansehen, filtern, teilen und an Location/Catering weitergeben. Apps Script statt Service-Konto, weil kein Schlüsselmaterial in Cloudflare liegen muss und Mail-Benachrichtigungen gratis dabei sind; abgesichert über ein gemeinsames Token. Das Script hängt an der bestehenden Tabelle „Hochzeitsplanung“ des Brautpaars, **liest** deren Reiter „Gästeliste“ aber nur und verändert ihn nie. Stattdessen baut es daneben eine parallele, gleich aufgebaute **Gästeliste mit Rückmeldungen** (per Namensabgleich, nicht eindeutige Namen ordnet das Brautpaar im Blatt „Bitte zuordnen“ per Dropdown zu). Persönliche Codes pro Einladung wurden dafür bewusst nicht eingeführt (siehe ADR 0001).

## Considered Options

- Cloudflare D1/KV + eigener Admin-Bereich: mehr Code, Brautpaar braucht eigene Oberfläche.
- Google Sheets API mit Service-Konto: privater Schlüssel müsste als Secret in Cloudflare liegen, JWT-Signierung im Worker.
- Hochzeits-Baukästen (Zola, WithJoy): wenig Kontrolle, Daten bei Dritten.
