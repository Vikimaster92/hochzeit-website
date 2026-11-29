# Weiterleitung ohne www (Coolify)

Die Website läuft bei Cloudflare unter `www.hochzeit-zimmermann.de` (ADR 0004). Dieser Mini-Container auf dem Hetzner/Coolify-Server leitet `hochzeit-zimmermann.de` per 301 dorthin um.

In Coolify: **+ New → Application → (dieses GitHub-Repo) → Build Pack: Dockerfile**, Base Directory `/deploy/weiterleitung`, Port `80`, Domain `https://hochzeit-zimmermann.de`. Deploy. Coolify holt das HTTPS-Zertifikat, sobald der A-Eintrag `@ → 46.225.237.183` aktiv ist.

Test: `curl -I https://hochzeit-zimmermann.de/test?x=1` → `301`, `Location: https://www.hochzeit-zimmermann.de/test?x=1`.
