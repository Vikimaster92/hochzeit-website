# Konzept-Demo (Referenz)

`hochzeit-konzepte.html` ist die klickbare Demo, mit der das Brautpaar den Aufbau der Website gewählt hat (Platzhalter statt Fotos, gekürzte Texte). Im Browser öffnen; oben zwischen Konzept 1–4 und den Animationsstufen umschalten. URL-Hash z. B. `#k4-dezent`.

**Gewählt: Konzept 4 „Mischung“, Animationsstufe „dezent“** (ADR 0005). Für die Umsetzung zählen Konzept 4 und alles, was Konzept 4 aus Konzept 1 übernimmt (Kapitel, waagrechte Zeitleiste, Parallax, Fächer-Galerie, schwebende Rückmelde-Pille). Konzept 2 und 3 sowie die Stufen „verspielt“/„wenig“ sind nur Vergleich – „wenig“ bleibt aber als Verhalten bei `prefers-reduced-motion` erhalten.

Die Demo-Leiste oben, die Platzhalterflächen, die Demo-Schriften (Jost von Google Fonts) und das Demo-Formular gehören **nicht** in die echte Seite (dort: selbst gehostete Schriften, echte Fotos, echtes Formular).

## Ideen-Vorschau Runde 11

`ideen-runde-11.html` zeigt die Details aus `docs/grilling.md` Runde 11 zum Anklicken: heller Startbereich mit wachsendem Blumenkranz, eine gemeinsame Leiste, Zeitleiste mit Fotos, Wisch-Karten für „Unsere Geschichte“ und die Essenswahl, Kalender-Knopf, Rückmelde-Status, Countdown am und nach dem Hochzeitstag. Die gestrichelten „Vorschau-Schalter“ gehören nicht in die echte Seite. Schriften und Bilder kommen direkt aus `public/`.

Die Vorschau beginnt mit dem Umschlag. Er ist eine Kopie aus `functions/_lib/loginseite.js` (Stand dieser Runde); das Passwort wird in der Vorschau nicht geprüft und steht nirgends in der Datei.

Fotos für „Unsere Geschichte“ kommen aus dem Drive-Ordner „Website-Fotos / Unsere Geschichte“ (Dateinamen siehe `docs/grilling.md` R11.17) und werden mit `tools/bilder.py --name geschichte` aufbereitet.

`public/vorschau/index.html` ist eine Kopie dieser Vorschau für die passwortgeschützte Branch-Vorschau (`/vorschau/`), damit das Paar sie mit dem Website-Passwort ansehen kann. Vor dem Zusammenführen nach `main` wieder löschen.

**Stand 05.12.2026:** Konzept 4 samt Runde 11 ist in der echten Website umgesetzt (`public/k4.js`, `public/k4.css`, siehe `docs/grilling.md` Runde 12). Die Dateien hier sind nur noch Referenz; `public/vorschau/` leitet auf die Startseite weiter.
