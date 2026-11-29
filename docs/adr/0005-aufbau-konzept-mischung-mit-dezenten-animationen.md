---
status: accepted
---

# Aufbau: Startseite mit Kachel-Menü plus animierte Kapitel („Mischung“), dezente Animationen

Die Website ist keine schlicht nach unten laufende Seite mehr: Oben steht ein Startbereich (Monogramm, Namen, Datum, Countdown, Foto) mit einem Kachel-Menü „Wohin möchtet ihr?“, darunter folgen animierte, bildschirmfüllende Kapitel mit klebender Kapitel-Leiste; ein Kachel-Tipp scrollt sanft zum Kapitel und spielt dort eine kurze Ankunfts-Animation. Animationen sind „dezent“ (sanftes Einblenden, leichte Parallax, Ornamente zeichnen sich, Countdown zählt hoch, waagrechte Zeitleiste) – rein im Frontend, ohne Bibliotheken; bei `prefers-reduced-motion` nur kurze Überblendungen. Gewählt vom Brautpaar anhand der klickbaren Demo `docs/konzept/hochzeit-konzepte.html` (Konzept 4).

## Considered Options

- Konzept 1 „Kapitel“ (eine animierte Seite ohne Kachel-Einstieg), Konzept 2 „Story“ (Instagram-artige Vollbild-Karten – Nachschlagen umständlich), Konzept 3 „Kacheln“ (App-artige Einzelansichten). Animationsstufe „verspielt“ (schwebende Blätter, Vorhang) wurde als zu viel verworfen.

## Consequences

- Server, Login, API, Google-Tabelle und Datenmodell bleiben unverändert – nur `public/` (Markup, CSS, JS) wird umgebaut.
