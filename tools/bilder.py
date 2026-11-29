#!/usr/bin/env python3
"""Fotos für die Hochzeitswebsite vorbereiten.

Liest alle Fotos aus bilder-original/ (JPG, PNG, WebP; HEIC nur mit pillow-heif),
dreht sie nach der EXIF-Ausrichtung, entfernt ALLE Metadaten (EXIF, GPS, Kamera,
XMP, Farbprofil – Farben werden vorher nach sRGB umgerechnet) und speichert je Foto
zwei WebP-Größen nach public/bilder/:

    <name>-800.webp   (lange Kante 800 px)
    <name>-1600.webp  (lange Kante 1600 px)

Am Ende wird eine fertige `galerie: [...]`-Liste zum Einfügen in public/inhalt.js ausgegeben.

Installation (einmalig):  pip install pillow        (für iPhone-HEIC zusätzlich: pip install pillow-heif)
Aufruf:                   python3 tools/bilder.py
Optionen:                 --name standesamt   → Dateien heißen standesamt-01, standesamt-02, …
                          --quelle ORDNER --ziel ORDNER --qualitaet 80
"""

import argparse
import io
import re
import sys
import unicodedata
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit("Pillow fehlt. Bitte installieren:  pip install pillow")

try:
    from PIL import ImageCms
except ImportError:  # Pillow ohne LittleCMS – Farbprofile werden dann nur entfernt
    ImageCms = None

HEIC = False
try:
    from pillow_heif import register_heif_opener

    register_heif_opener()
    HEIC = True
except ImportError:
    pass

WURZEL = Path(__file__).resolve().parent.parent
BREITEN = (800, 1600)
ENDUNGEN = {".jpg", ".jpeg", ".png", ".webp"}
HEIC_ENDUNGEN = {".heic", ".heif"}
UMLAUTE = {"ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss", "Ä": "ae", "Ö": "oe", "Ü": "ue"}


def dateiname(text):
    """„Standesamt Kuss (1).JPG“ → „standesamt-kuss-1“: klein, ohne Umlaute/Leerzeichen."""
    for alt, neu in UMLAUTE.items():
        text = text.replace(alt, neu)
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    text = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return text or "bild"


def natuerlich(pfad):
    """Sortierung wie im Dateimanager: bild-2 vor bild-10."""
    return [int(t) if t.isdigit() else t for t in re.split(r"(\d+)", pfad.name.lower())]


def nach_srgb(bild):
    """Farbprofil (z. B. Display P3 vom iPhone) nach sRGB umrechnen, damit die Farben ohne Profil stimmen."""
    icc = bild.info.get("icc_profile")
    if not icc or ImageCms is None:
        return bild
    try:
        quelle = ImageCms.ImageCmsProfile(io.BytesIO(icc))
        ziel = ImageCms.createProfile("sRGB")
        modus = "RGBA" if bild.mode == "RGBA" else "RGB"
        return ImageCms.profileToProfile(bild, quelle, ziel, outputMode=modus)
    except Exception:  # defektes Profil → Bild unverändert lassen
        return bild


def ohne_metadaten(bild):
    """Nur die Pixel übernehmen – neues Bild ohne info/EXIF/XMP/ICC."""
    sauber = Image.new(bild.mode, bild.size)
    sauber.paste(bild)
    return sauber


def vorbereiten(pfad):
    with Image.open(pfad) as roh:
        roh.load()
        bild = ImageOps.exif_transpose(roh)  # nach EXIF-Ausrichtung drehen
        bild.info = dict(roh.info)
    if bild.mode in ("RGBA", "LA") or (bild.mode == "P" and "transparency" in bild.info):
        bild = bild.convert("RGBA")
    elif bild.mode != "RGB":
        bild = bild.convert("RGB")
    bild = nach_srgb(bild)
    return ohne_metadaten(bild)


def speichern(bild, ziel, lange_kante, qualitaet):
    b = bild.copy()
    b.thumbnail((lange_kante, lange_kante), Image.LANCZOS)  # verkleinert nur, vergrößert nie
    b.save(ziel, "WEBP", quality=qualitaet, method=6, exif=b"")  # b hat keine info → kein ICC/XMP
    pruefen(ziel)
    return b.size


def pruefen(ziel):
    """Sicherheitsnetz: die geschriebene Datei darf keinerlei Metadaten enthalten."""
    with Image.open(ziel) as kontrolle:
        reste = [k for k in ("exif", "xmp", "icc_profile", "XML:com.adobe.xmp") if kontrolle.info.get(k)]
        if len(kontrolle.getexif()):
            reste.append("exif")
    roh = ziel.read_bytes()[:4096]
    for chunk in (b"EXIF", b"XMP ", b"ICCP"):
        if chunk in roh:
            reste.append(chunk.decode().strip())
    if reste:
        ziel.unlink(missing_ok=True)
        raise RuntimeError(f"{ziel.name}: Metadaten gefunden ({', '.join(sorted(set(reste)))}) – Datei gelöscht")


def main():
    ap = argparse.ArgumentParser(description="Fotos verkleinern, Metadaten entfernen, WebP für die Website erzeugen.")
    ap.add_argument("--quelle", default=str(WURZEL / "bilder-original"), help="Ordner mit den Originalen (Standard: bilder-original/)")
    ap.add_argument("--ziel", default=str(WURZEL / "public" / "bilder"), help="Ausgabeordner (Standard: public/bilder/)")
    ap.add_argument("--name", default="", help="gemeinsamer Name, z. B. standesamt → standesamt-01, standesamt-02, …")
    ap.add_argument("--qualitaet", type=int, default=80, help="WebP-Qualität 1–100 (Standard 80)")
    args = ap.parse_args()

    quelle, ziel = Path(args.quelle), Path(args.ziel)
    if not quelle.is_dir():
        quelle.mkdir(parents=True, exist_ok=True)
        sys.exit(f"Ordner {quelle} war nicht da und wurde angelegt. Bitte die Originalfotos hineinlegen und erneut starten.")
    ziel.mkdir(parents=True, exist_ok=True)

    dateien, uebersprungen = [], []
    for p in sorted((p for p in quelle.iterdir() if p.is_file()), key=natuerlich):
        endung = p.suffix.lower()
        if endung in ENDUNGEN or (HEIC and endung in HEIC_ENDUNGEN):
            dateien.append(p)
        elif endung in HEIC_ENDUNGEN:
            uebersprungen.append(f"{p.name}: HEIC braucht pillow-heif (pip install pillow-heif) – übersprungen")
        elif not p.name.startswith("."):
            uebersprungen.append(f"{p.name}: kein unterstütztes Bildformat – übersprungen")

    if not dateien:
        for u in uebersprungen:
            print("Hinweis:", u)
        sys.exit(f"Keine Fotos in {quelle} gefunden (JPG, PNG, WebP{', HEIC' if HEIC else ''}).")

    praefix = dateiname(args.name) if args.name else ""
    stellen = max(2, len(str(len(dateien))))
    namen, fertig = set(), []
    for nr, pfad in enumerate(dateien, 1):
        name = f"{praefix}-{nr:0{stellen}d}" if praefix else dateiname(pfad.stem)
        basis, zaehler = name, 2
        while name in namen:  # gleiche Namen (z. B. foto.jpg und foto.png) unterscheiden
            name, zaehler = f"{basis}-{zaehler}", zaehler + 1
        namen.add(name)
        try:
            bild = vorbereiten(pfad)
            groessen = [speichern(bild, ziel / f"{name}-{b}.webp", b, args.qualitaet) for b in BREITEN]
        except Exception as fehler:  # ein kaputtes Foto soll die anderen nicht aufhalten
            uebersprungen.append(f"{pfad.name}: {fehler}")
            continue
        hinweis = "  (Original kleiner als 1600 px – größere Fassung nicht vergrößert)" if max(bild.size) < BREITEN[-1] else ""
        print(f"✓ {pfad.name} → {name}-800.webp {groessen[0][0]}×{groessen[0][1]}, "
              f"{name}-1600.webp {groessen[1][0]}×{groessen[1][1]}{hinweis}")
        fertig.append(name)

    for u in uebersprungen:
        print("Hinweis:", u)
    if not fertig:
        sys.exit("Es konnte kein Foto verarbeitet werden.")

    print(f"\n{len(fertig)} Foto(s) in {ziel} – ohne EXIF/GPS/Kameradaten.")
    print("Diese Liste in public/inhalt.js bei bilder → galerie einfügen und die alt-Texte ausfüllen:\n")
    print("    galerie: [")
    for i, name in enumerate(fertig):
        komma = "," if i < len(fertig) - 1 else ""
        print(f'      {{ datei: "{name}", alt: {{ de: "", ro: "", en: "" }} }}{komma}')
    print("    ]")


if __name__ == "__main__":
    main()
