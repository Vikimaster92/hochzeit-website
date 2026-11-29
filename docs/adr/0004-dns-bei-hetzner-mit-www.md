---
status: accepted
---

# Domain und DNS bei Hetzner, Website unter www

`hochzeit-zimmermann.de` wird – wie die bestehende Domain des Bräutigams – bei Hetzner registriert, und auch das DNS bleibt bei Hetzner. Weil Cloudflare Pages eine Adresse ohne `www` nur bedienen kann, wenn die Nameserver bei Cloudflare liegen, läuft die Website unter **`www.hochzeit-zimmermann.de`** (CNAME auf `<projekt>.pages.dev`). Die Adresse ohne `www` zeigt per A-Eintrag auf den vorhandenen Hetzner/Coolify-Server, der nur auf `www` weiterleitet. QR-Code und gedruckte Einladung verwenden direkt die `www`-Adresse, damit sie auch ohne diese Weiterleitung funktionieren.

## Considered Options

- Nameserver auf Cloudflare umstellen (Domain bleibt bei Hetzner): einfacher, kein Server nötig – vom Brautpaar bewusst nicht gewählt, um alles bei einem Anbieter zu halten.
- Subdomain von `dancedesk.de`: kostenlos, aber Firmenmarke auf der Hochzeitseinladung.
