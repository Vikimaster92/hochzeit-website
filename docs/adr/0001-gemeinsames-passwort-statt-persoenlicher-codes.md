---
status: accepted
---

# Ein gemeinsames Gästepasswort statt persönlicher Codes

Alle Gäste öffnen die Seite mit demselben, vom Brautpaar vorgegebenen Passwort; das Passwort wird serverseitig (Cloudflare Pages Middleware) geprüft, nicht nur im Browser. Persönliche Codes pro Einladung hätten vorausgefüllte Namen erlaubt, setzen aber eine fertige Gästeliste und Code-Verteilung voraus. Den Nachteil (jeder kann beliebige Namen eintragen, keine eingebaute Änderungsmöglichkeit) gleichen wir mit einem persönlichen Bearbeitungslink nach dem Absenden aus.

## Consequences

- Das Passwort wird vom Brautpaar einmal festgelegt und bewusst nie geändert (es steht auf den gedruckten Einladungen). Technisch würde ein Wechsel alle Gäste abmelden.
- Doppelte Rückmeldungen sind möglich und müssen in der Gästeliste von Hand bereinigt werden.
