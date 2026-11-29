# QR-Code für die Einladung

`www-hochzeit-zimmermann.svg` (Vektor, transparent – für den Druck bevorzugen) und `.png` öffnen **https://www.hochzeit-zimmermann.de** (direkt mit www, damit der Code auch ohne die Weiterleitung der Adresse ohne www funktioniert, siehe ADR 0004). Das Gästepasswort steht bewusst **nicht** im Code, sondern gedruckt daneben (ADR 0001).

Neu erzeugen (z. B. bei anderer Domain):

```bash
pip install segno && python3 -c "import segno; segno.make('https://www.hochzeit-zimmermann.de', error='q').save('docs/qr/www-hochzeit-zimmermann.svg', scale=10, border=4, dark='#2f4a3a', light=None)"
```

Vor dem Druck mit mehreren Handys testen; Mindestgröße auf der Karte ca. 2 × 2 cm, dunkle Farbe auf hellem Grund.
