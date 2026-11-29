/**
 * Hochzeit – Speicher für Rückmeldungen (Google Apps Script, gebunden an die Tabelle „Hochzeitsplanung“:
 * Tabelle öffnen → Erweiterungen → Apps Script → diesen Code einfügen).
 *
 * Einrichtung:
 * 1. Projekteinstellungen → Script-Properties: TOKEN = gleicher Wert wie APPS_SCRIPT_TOKEN.
 *    Optional (Defaults in KONFIG unten): NOTIFY_EMAIL, GAESTE_BLATT, GAESTE_KOPFZEILE, GAESTE_NAME_SPALTEN,
 *    GAESTE_SPALTE_HAUSHALT, GAESTE_SPALTE_KINDER, GAESTE_SPALTE_HOTEL.
 * 2. Funktion einrichten() einmal ausführen (legt fehlende Blätter an, fragt Berechtigungen ab).
 * 3. Bereitstellen → Web-App: Ausführen als „Ich“, Zugriff „Jeder“. URL = APPS_SCRIPT_URL.
 *
 * Die Gästeliste wird NUR GELESEN, nie verändert. Eigene Blätter:
 * - Rohdaten:                    ID | Aktualisiert | JSON  → Quelle für „get“ und den Neuaufbau.
 * - Antworten:                   eine Zeile pro Person (Protokoll aller Rückmeldungen).
 * - Gästeliste (Rückmeldungen):  parallele Liste – Gästeliste + Rückmeldungen, wird komplett neu aufgebaut.
 * - Bitte zuordnen:              offene Fälle + manuelle Zuordnungen (Dropdown „Gast in Gästeliste“).
 * - Übersicht:                   Zählungen per Formel.
 */

const ROH = 'Rohdaten';
const BLATT = 'Antworten';
const PARALLEL = 'Gästeliste (Rückmeldungen)';
const ZUORDNEN = 'Bitte zuordnen';
const UEBERSICHT = 'Übersicht';
const UE_TITEL = 'Übersicht der Rückmeldungen'; // Kennzeichen: dieses Blatt gehört dem Script
const P_TITEL = 'Gästeliste mit Rückmeldungen (automatisch – bitte nicht von Hand bearbeiten)';
const ROH_KOPF = ['ID', 'Aktualisiert', 'JSON'];
const KOPF = ['ID', 'Aktualisiert', 'Einladung', 'E-Mail', 'Telefon', 'Person', 'Kommt', 'Altersgruppe',
  'Hauptgang', 'Unverträglichkeiten', 'Hinweise', 'Musikwunsch', 'Programmbeitrag', 'Nachricht', 'Zuordnung'];
const ZU_KOPF = ['Aktualisiert', 'Rückmeldungs-ID', 'Einladung', 'Person', 'Kommt', 'Grund', 'Gast in Gästeliste'];
const P_KOPF = ['Vorname', 'Nachname', 'Haushalt (Gäste)', 'Kinder', 'Hotel', 'Antwort', 'Altersgruppe', 'Hauptgang',
  'Ernährungswünsche', 'Unverträglichkeiten', 'Hinweise', 'Rückmeldung von', 'Aktualisiert', 'Zeile in Gästeliste'];
const P_KOPFZEILE = 4;
const NICHT = '– nicht in der Gästeliste –';
const ALLE = '(alle)'; // Rückmeldungs-ID für allgemeine Hinweise in „Bitte zuordnen“
const FARBE = { kopf: '#2f4a3a', kopfText: '#faf7f2', schatten: '#f6f3ed', weiss: '#ffffff',
  Zusage: '#e7ede8', Absage: '#f6e3e0', ausstehend: '#eeeeee' };
// Nur für die Übersicht (Labels wie von der Website geschickt).
const UNV_LABELS = ['Gluten', 'Laktose', 'Nüsse', 'Meeresfrüchte', 'Ei'];
const ID_MUSTER = /^[0-9a-f]{32}$/;

const KONFIG = {
  GAESTE_BLATT: 'Gästeliste',
  GAESTE_KOPFZEILE: '5',
  GAESTE_NAME_SPALTEN: '', // leer = automatisch: „Vorname“ + „Nachname“ (sonst „Name“)
  GAESTE_SPALTE_HAUSHALT: 'Gäste',
  GAESTE_SPALTE_KINDER: 'Kinder',
  GAESTE_SPALTE_HOTEL: 'Hotel', // auch in der Gruppenzeile über der Kopfzeile gesucht
};

function konfig() {
  const props = PropertiesService.getScriptProperties();
  const k = {};
  Object.keys(KONFIG).forEach(function (n) {
    const v = props.getProperty(n);
    k[n] = v === null || v === undefined || String(v).trim() === '' ? KONFIG[n] : String(v).trim();
  });
  return k;
}

/* ---------- Web-App ---------- */

function doPost(e) {
  let anfrage;
  try {
    anfrage = JSON.parse(e.postData.contents);
  } catch (err) {
    return antwort({ ok: false, error: 'bad_request' });
  }
  const token = PropertiesService.getScriptProperties().getProperty('TOKEN');
  if (!token || !gleich(String(anfrage.token || ''), token)) return antwort({ ok: false, error: 'unauthorized' });

  if (anfrage.action === 'get') {
    if (!ID_MUSTER.test(String(anfrage.id))) return antwort({ ok: false, error: 'not_found' });
    const treffer = rohSuchen(blatt(ROH, ROH_KOPF), anfrage.id);
    return antwort(treffer ? { ok: true, rsvp: ohneAnzeige(treffer.rsvp) } : { ok: false, error: 'not_found' });
  }
  if (anfrage.action === 'upsert') {
    const r = anfrage.rsvp;
    if (!r || !ID_MUSTER.test(String(r.id)) || !Array.isArray(r.personen)) return antwort({ ok: false, error: 'bad_request' });
    const ergebnis = speichern(r);
    benachrichtigen(r, ergebnis.vorher, ergebnis.zuordnung);
    return antwort({ ok: true });
  }
  return antwort({ ok: false, error: 'unknown_action' });
}

function antwort(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Tokenvergleich ohne frühes Abbrechen.
function gleich(a, b) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

/* ---------- Hilfen ---------- */

// Eigenes Blatt holen bzw. anlegen; fehlende Kopfzellen ergänzen.
// Ein gleichnamiges fremdes Blatt (andere Kopfzeile) wird nie überschrieben.
function blatt(name, kopf) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  const ist = sh.getRange(1, 1, 1, kopf.length).getValues()[0];
  let ergaenzen = false;
  kopf.forEach(function (k, i) {
    const v = String(ist[i]).trim();
    if (v === '') ergaenzen = true;
    else if (v !== k) throw new Error('Blatt „' + name + '“ gehört nicht zu diesem Script (Spalte ' + (i + 1) + ' heißt „' + v + '“). Bitte umbenennen.');
  });
  if (ergaenzen) {
    sh.getRange(1, 1, 1, kopf.length).setValues([kopf]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

// Text immer als Text speichern (Schutz vor Formel-Injection, Zahlen-Umwandlung, verlorenen Nullen).
function alsText(v) {
  v = v == null ? '' : String(v);
  return v === '' ? '' : "'" + v;
}

// Werte aus der Gästeliste: Text geschützt, Zahlen bleiben Zahlen.
function wert(v) {
  return typeof v === 'string' ? alsText(v) : v;
}

function ohneAnzeige(rsvp) {
  const r = JSON.parse(JSON.stringify(rsvp));
  (r.personen || []).forEach(function (p) { delete p.anzeige; });
  return r;
}

// { zeile, rsvp } aus „Rohdaten“ oder null.
function rohSuchen(sh, id) {
  const letzte = sh.getLastRow();
  if (letzte < 2) return null;
  const werte = sh.getRange(2, 1, letzte - 1, 3).getValues();
  for (let i = 0; i < werte.length; i++) {
    if (String(werte[i][0]) === id) return { zeile: i + 2, rsvp: JSON.parse(String(werte[i][2])) };
  }
  return null;
}

function rohAlle() {
  const sh = blatt(ROH, ROH_KOPF);
  const letzte = sh.getLastRow();
  if (letzte < 2) return [];
  const liste = [];
  sh.getRange(2, 1, letzte - 1, 3).getValues().forEach(function (z) {
    try {
      if (String(z[0])) liste.push(JSON.parse(String(z[2])));
    } catch (err) {
      console.error('Rohdaten-Zeile unlesbar: ' + z[0]);
    }
  });
  return liste;
}

// Löscht alle Zeilen, deren Spalte `spalte` gleich `wert` ist (zusammenhängende Blöcke auf einmal).
function zeilenLoeschen(sh, spalte, w) {
  const letzte = sh.getLastRow();
  if (letzte < 2) return;
  const werte = sh.getRange(2, spalte, letzte - 1, 1).getValues();
  let i = werte.length - 1;
  while (i >= 0) {
    if (String(werte[i][0]) !== w) { i--; continue; }
    const ende = i;
    while (i >= 0 && String(werte[i][0]) === w) i--;
    sh.deleteRows(i + 3, ende - i);
  }
}

/* ---------- Speichern ---------- */

// Upsert in Rohdaten und Antworten, danach Neuaufbau (alles im selben Lock).
// Gibt { vorher (null = neu), zuordnung: [Text je Person] } zurück.
function speichern(r) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const zeit = new Date(r.aktualisiert || Date.now());

    // Rohdaten: komplette Fassung inkl. Anzeige-Labels, eine Zeile pro ID
    const roh = blatt(ROH, ROH_KOPF);
    const alt = rohSuchen(roh, r.id);
    const ziel = alt ? alt.zeile : roh.getLastRow() + 1;
    roh.getRange(ziel, 1, 1, 3).setValues([[alsText(r.id), zeit, alsText(JSON.stringify(r))]]);
    roh.getRange(ziel, 2, 1, 1).setNumberFormat('dd.MM.yyyy HH:mm');

    // Antworten: alte Zeilen der ID löschen, neue anhängen
    const sh = blatt(BLATT, KOPF);
    zeilenLoeschen(sh, 1, r.id);
    const k = r.kontakt || {};
    const zeilen = r.personen.map(function (p, i) {
      const a = p.anzeige || {};
      const erste = i === 0; // Einladungs-Felder nur in der ersten Zeile
      return [
        alsText(r.id), zeit, alsText(k.name), alsText(k.email), alsText(k.telefon),
        alsText(p.name), p.kommt ? 'ja' : 'nein',
        alsText(a.altersgruppe || p.altersgruppe), alsText(a.hauptgang || p.hauptgang),
        alsText(a.unvertraeglichkeiten || (p.unvertraeglichkeiten || []).join(', ')),
        alsText(p.hinweise),
        erste ? alsText(r.musikwunsch) : '',
        erste ? alsText(r.programmbeitrag) : '',
        erste ? alsText(r.nachricht) : '',
        '',
      ];
    });
    if (zeilen.length) {
      const start = sh.getLastRow() + 1;
      sh.getRange(start, 1, zeilen.length, KOPF.length).setValues(zeilen);
      sh.getRange(start, 2, zeilen.length, 1).setNumberFormat('dd.MM.yyyy HH:mm');
    }

    // Neuaufbau darf das Speichern nie verhindern
    let zuordnung;
    try {
      zuordnung = aufbauen().status[r.id];
    } catch (err) {
      console.error('Neuaufbau fehlgeschlagen: ' + err);
      zuordnung = r.personen.map(function () { return 'Fehler beim Abgleich'; });
      try {
        allgemeinVermerken('Fehler beim Abgleich: ' + err.message, zeit);
      } catch (err2) {
        console.error('Vermerk fehlgeschlagen: ' + err2);
      }
    }
    SpreadsheetApp.flush();
    return { vorher: alt ? alt.rsvp : null, zuordnung: zuordnung };
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Gästeliste lesen (nur lesen!) ---------- */

// Name → Vergleichsschlüssel (Token-Menge, ohne Diakritika, Reihenfolge egal).
function namensSchluessel(name) {
  const s = String(name == null ? '' : name).toLowerCase()
    .replace(/ß/g, 'ss').replace(/[șş]/g, 's').replace(/[țţ]/g, 't')
    .replace(/ł/g, 'l').replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/œ/g, 'oe')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[\s\-‐-―_.,'’]+/g, ' ')
    .trim();
  if (!s) return '';
  return s.split(' ').filter(function (t, i, a) { return a.indexOf(t) === i; }).sort().join(' ');
}

function spaltenIndex(kopf, name) {
  const n = String(name).trim().toLowerCase();
  for (let i = 0; i < kopf.length; i++) if (String(kopf[i]).trim().toLowerCase() === n) return i;
  return -1;
}

function gastName(g) {
  return (g.vorname + ' ' + g.nachname).trim();
}

function gastLabel(g) {
  return gastName(g) + ' (Zeile ' + g.zeile + ')';
}

// → { gaeste: [{ zeile, vorname, nachname, schluessel, haushalt, kinder, hotel, haushaltNr }] } oder { fehler }
function gaesteLesen(kf) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(kf.GAESTE_BLATT);
  if (!sh) return { fehler: 'Gäste-Blatt „' + kf.GAESTE_BLATT + '“ nicht gefunden' };
  const kz = Math.max(1, parseInt(kf.GAESTE_KOPFZEILE, 10) || 1);
  const breite = sh.getLastColumn();
  if (breite < 1 || sh.getLastRow() < kz) return { fehler: 'Gäste-Blatt „' + kf.GAESTE_BLATT + '“ ist leer' };
  const kopf = sh.getRange(kz, 1, 1, breite).getValues()[0];
  const gruppe = kz > 1 ? sh.getRange(kz - 1, 1, 1, breite).getValues()[0] : [];

  let namen;
  if (kf.GAESTE_NAME_SPALTEN) {
    namen = kf.GAESTE_NAME_SPALTEN.split(',').map(function (n) { return spaltenIndex(kopf, n); });
  } else {
    namen = [spaltenIndex(kopf, 'Vorname'), spaltenIndex(kopf, 'Nachname')];
    if (namen.indexOf(-1) > -1 && spaltenIndex(kopf, 'Name') > -1) namen = [spaltenIndex(kopf, 'Name')];
  }
  if (namen.indexOf(-1) > -1) return { fehler: 'Namensspalten im Gäste-Blatt (Zeile ' + kz + ') nicht gefunden' };
  const finde = function (n) { const i = spaltenIndex(kopf, n); return i > -1 ? i : spaltenIndex(gruppe, n); };
  const sp = { haushalt: finde(kf.GAESTE_SPALTE_HAUSHALT), kinder: finde(kf.GAESTE_SPALTE_KINDER), hotel: finde(kf.GAESTE_SPALTE_HOTEL) };
  const zelle = function (z, i) { return i > -1 ? z[i] : ''; };

  const gaeste = [];
  let haushaltNr = 0;
  const anzahl = sh.getLastRow() - kz;
  if (anzahl > 0) {
    sh.getRange(kz + 1, 1, anzahl, breite).getValues().forEach(function (z, i) {
      const teile = namen.map(function (n) { return String(z[n]).trim(); });
      if (!teile.join('')) return; // Leer- und Summenzeilen
      // Neuer Haushalt ab einer Zeile mit gesetzter Personenzahl
      if (haushaltNr === 0 || String(zelle(z, sp.haushalt)).trim() !== '') haushaltNr++;
      gaeste.push({
        zeile: kz + 1 + i,
        vorname: teile[0],
        nachname: teile.slice(1).join(' ').trim(),
        schluessel: namensSchluessel(teile.join(' ')),
        haushalt: zelle(z, sp.haushalt), kinder: zelle(z, sp.kinder), hotel: zelle(z, sp.hotel),
        haushaltNr: haushaltNr,
      });
    });
  }
  return { gaeste: gaeste };
}

/* ---------- Zuordnung (reine Logik) ---------- */

function schluesselManuell(id, name) {
  return id + '|' + namensSchluessel(name);
}

// Auswahl „Vorname Nachname (Zeile N)“ → Gast; robust gegen verschobene Zeilen (dann per Name).
function auswahlAufloesen(auswahl, gaeste) {
  const m = /^(.*) \(Zeile (\d+)\)$/.exec(auswahl);
  if (!m) return null;
  const name = m[1].trim();
  const exakt = gaeste.filter(function (g) { return g.zeile === Number(m[2]) && gastName(g) === name; });
  if (exakt.length) return exakt[0];
  const perName = gaeste.filter(function (g) { return gastName(g) === name; });
  return perName.length === 1 ? perName[0] : null;
}

// rsvps + Gästeliste + manuelle Auswahl → Zuordnung.
// Ergebnis: { status: {id: [Text je Person]}, zuGast: {zeile: {r, p}}, ohne: [{r, p}], eintraege: [...] }
function zuordnen(gaeste, rsvps, manuell) {
  const status = {};
  const eintraege = [];
  const eintragVon = {};
  const ohne = [];
  const belegt = {};
  const eintrag = function (r, p, i, grund, auswahl) {
    const key = r.id + '#' + i;
    if (eintragVon[key]) { eintragVon[key].grund = grund; return; }
    eintragVon[key] = { r: r, p: p, i: i, grund: grund, auswahl: auswahl || '' };
    eintraege.push(eintragVon[key]);
  };

  // älteste zuerst → die neueste Rückmeldung gewinnt
  const sortiert = rsvps.slice().sort(function (a, b) {
    return String(a.aktualisiert) < String(b.aktualisiert) ? -1 : String(a.aktualisiert) > String(b.aktualisiert) ? 1 : 0;
  });
  sortiert.forEach(function (r) {
    status[r.id] = [];
    r.personen.forEach(function (p, i) {
      const wahl = manuell[schluesselManuell(r.id, p.name)];
      let gast = null;
      if (wahl === NICHT) {
        eintrag(r, p, i, 'manuell: nicht in der Gästeliste', NICHT);
      } else if (wahl) {
        gast = auswahlAufloesen(wahl, gaeste);
        if (gast) eintrag(r, p, i, 'manuell zugeordnet', gastLabel(gast));
        else eintrag(r, p, i, 'manuelle Auswahl passt nicht mehr zur Gästeliste – bitte neu wählen', '');
      } else {
        const s = namensSchluessel(p.name);
        const t = s ? gaeste.filter(function (g) { return g.schluessel === s; }) : [];
        if (t.length === 1) gast = t[0];
        else eintrag(r, p, i, t.length ? 'mehrdeutig (' + t.length + ' Treffer)' : 'nicht gefunden', '');
      }
      if (gast) {
        (belegt[gast.zeile] = belegt[gast.zeile] || []).push({ r: r, p: p, i: i, gast: gast });
        status[r.id][i] = 'Zeile ' + gast.zeile;
      } else {
        ohne.push({ r: r, p: p });
        status[r.id][i] = wahl === NICHT ? 'nicht in der Gästeliste' : 'bitte zuordnen';
      }
    });
  });

  const zuGast = {};
  Object.keys(belegt).forEach(function (zeile) {
    const liste = belegt[zeile];
    const neu = liste[liste.length - 1];
    zuGast[zeile] = neu;
    liste.slice(0, -1).forEach(function (alt) {
      status[alt.r.id][alt.i] = 'bitte zuordnen';
      eintrag(alt.r, alt.p, alt.i, 'Konflikt: ' + gastLabel(alt.gast) + ' steht auch in der neueren Rückmeldung von „' +
        ((neu.r.kontakt || {}).name || '') + '“ – diese Angabe wird ignoriert', manuell[schluesselManuell(alt.r.id, alt.p.name)]);
    });
  });
  return { status: status, zuGast: zuGast, ohne: ohne, eintraege: eintraege };
}

/* ---------- Neuaufbau ---------- */

// Menüpunkt bzw. manuell ausführbar.
function paralleleListeAktualisieren() {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    aufbauen();
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

// Baut „Bitte zuordnen“, „Gästeliste (Rückmeldungen)“ und die Spalte „Zuordnung“ neu auf.
function aufbauen() {
  const jetzt = new Date();
  const g = gaesteLesen(konfig());
  const rsvps = rohAlle();
  const zu = blatt(ZUORDNEN, ZU_KOPF);

  if (g.fehler) {
    // Manuelle Auswahl bleibt unangetastet; nur einmal allgemein vermerken.
    allgemeinVermerken('Abgleich übersprungen: ' + g.fehler, jetzt);
    const status = {};
    rsvps.forEach(function (r) { status[r.id] = r.personen.map(function () { return 'kein Abgleich'; }); });
    zuordnungSpalteSchreiben(status);
    return { status: status };
  }

  const erg = zuordnen(g.gaeste, rsvps, manuelleLesen(zu));
  zuordnenSchreiben(zu, erg.eintraege, g.gaeste);
  paralleleSchreiben(g.gaeste, erg, jetzt);
  zuordnungSpalteSchreiben(erg.status);
  return erg;
}

// Manuelle Auswahl aus „Bitte zuordnen“: { "id|namensschlüssel": Auswahl }
function manuelleLesen(zu) {
  const letzte = zu.getLastRow();
  const m = {};
  if (letzte < 2) return m;
  zu.getRange(2, 1, letzte - 1, ZU_KOPF.length).getValues().forEach(function (z) {
    const auswahl = String(z[6]).trim();
    if (auswahl && String(z[1]) !== ALLE) m[schluesselManuell(String(z[1]), z[3])] = auswahl;
  });
  return m;
}

function allgemeinVermerken(text, zeit) {
  const zu = blatt(ZUORDNEN, ZU_KOPF);
  const letzte = zu.getLastRow();
  const gruende = letzte > 1 ? zu.getRange(2, 6, letzte - 1, 1).getValues() : [];
  if (gruende.some(function (x) { return String(x[0]) === text; })) return;
  zu.getRange(letzte + 1, 1, 1, ZU_KOPF.length).setValues([[zeit, ALLE, '', '', '', alsText(text), '']]);
}

function zuordnenSchreiben(zu, eintraege, gaeste) {
  const letzte = zu.getLastRow();
  if (letzte > 1) zu.getRange(2, 1, letzte - 1, ZU_KOPF.length).clearContent().clearDataValidations();
  if (!eintraege.length) return;
  const zeilen = eintraege.map(function (e) {
    return [new Date(e.r.aktualisiert), alsText(e.r.id), alsText((e.r.kontakt || {}).name), alsText(e.p.name),
      e.p.kommt ? 'ja' : 'nein', alsText(e.grund), e.auswahl];
  });
  zu.getRange(2, 1, zeilen.length, ZU_KOPF.length).setValues(zeilen);
  zu.getRange(2, 1, zeilen.length, 1).setNumberFormat('dd.MM.yyyy HH:mm');
  const optionen = gaeste.map(gastLabel).concat([NICHT]);
  const regel = SpreadsheetApp.newDataValidation().requireValueInList(optionen, true).setAllowInvalid(false).build();
  zu.getRange(2, 7, zeilen.length, 1).setDataValidation(regel);
}

// „Zuordnung“ in Antworten für alle Zeilen neu schreiben.
function zuordnungSpalteSchreiben(status) {
  const sh = blatt(BLATT, KOPF);
  const letzte = sh.getLastRow();
  if (letzte < 2) return;
  const zaehler = {};
  const werte = sh.getRange(2, 1, letzte - 1, 1).getValues().map(function (z) {
    const id = String(z[0]);
    const i = zaehler[id] = (zaehler[id] === undefined ? 0 : zaehler[id] + 1);
    return [(status[id] && status[id][i]) || ''];
  });
  sh.getRange(2, KOPF.length, werte.length, 1).setValues(werte);
}

// Ernährungswünsche wie in der Gästeliste: Allergie > Vegetarisch/Vegan > Keine Wünsche.
function ernaehrungswunsch(p) {
  if (!p || !p.kommt) return '';
  if ((p.unvertraeglichkeiten || []).length || String(p.hinweise || '').trim()) return 'Allergie';
  if (p.hauptgang === 'vegetarisch') return 'Vegetarisch';
  if (p.hauptgang === 'vegan') return 'Vegan';
  return 'Keine Wünsche';
}

function personSpalten(treffer) {
  if (!treffer) return ['ausstehend', '', '', '', '', '', '', ''];
  const p = treffer.p;
  const a = p.anzeige || {};
  const kommt = p.kommt === true;
  return [
    kommt ? 'Zusage' : 'Absage',
    alsText(a.altersgruppe || p.altersgruppe),
    kommt ? alsText(a.hauptgang || p.hauptgang) : '',
    ernaehrungswunsch(p),
    kommt ? alsText(a.unvertraeglichkeiten || (p.unvertraeglichkeiten || []).join(', ')) : '',
    kommt ? alsText(p.hinweise) : '',
    alsText((treffer.r.kontakt || {}).name),
    treffer.r.aktualisiert ? new Date(treffer.r.aktualisiert) : '',
  ];
}

function paralleleSchreiben(gaeste, erg, jetzt) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(PARALLEL);
  if (sh && sh.getLastRow() > 0 && String(sh.getRange(1, 1, 1, 1).getValues()[0][0]) !== P_TITEL) {
    throw new Error('Blatt „' + PARALLEL + '“ gehört nicht zu diesem Script. Bitte umbenennen.');
  }
  if (!sh) sh = ss.insertSheet(PARALLEL);
  const B = P_KOPF.length;
  const leer = function () { return P_KOPF.map(function () { return ''; }); };

  const daten = [];
  const hintergrund = [];
  const zaehl = { Zusage: 0, Absage: 0, ausstehend: 0 };
  gaeste.forEach(function (g) {
    const pers = personSpalten(erg.zuGast[g.zeile]);
    zaehl[pers[0]]++;
    daten.push([wert(g.vorname), wert(g.nachname), wert(g.haushalt), wert(g.kinder), wert(g.hotel)].concat(pers, [g.zeile]));
    const basis = g.haushaltNr % 2 === 0 ? FARBE.schatten : FARBE.weiss;
    hintergrund.push(P_KOPF.map(function (_, i) { return i === 5 ? FARBE[pers[0]] : basis; }));
  });

  // Personen ohne Gast in der Gästeliste
  const unten = [leer(), [ 'Aus Rückmeldungen, nicht in der Gästeliste gefunden' ].concat(leer().slice(1))];
  const untenFarben = [leer().map(function () { return FARBE.weiss; }), leer().map(function () { return FARBE.weiss; })];
  if (!erg.ohne.length) {
    unten.push(['– keine –'].concat(leer().slice(1)));
    untenFarben.push(leer().map(function () { return FARBE.weiss; }));
  }
  erg.ohne.forEach(function (o) {
    const t = String(o.p.name || '').trim().split(/\s+/);
    const nach = t.length > 1 ? t.pop() : '';
    const pers = personSpalten(o);
    zaehl[pers[0]]++;
    unten.push([alsText(t.join(' ')), alsText(nach), '', '', ''].concat(pers, ['']));
    untenFarben.push(P_KOPF.map(function (_, i) { return i === 5 ? FARBE[pers[0]] : FARBE.weiss; }));
  });

  const stand = 'Stand: ' + Utilities.formatDate(jetzt, Session.getScriptTimeZone(), 'dd.MM.yyyy HH:mm') +
    '  ·  Zusagen: ' + zaehl.Zusage + '  ·  Absagen: ' + zaehl.Absage + '  ·  ausstehend: ' + zaehl.ausstehend;
  const alle = [[P_TITEL].concat(leer().slice(1)), [stand].concat(leer().slice(1)), leer(), P_KOPF]
    .concat(daten, unten);

  // komplett neu schreiben
  const filter = sh.getFilter();
  if (filter) filter.remove();
  sh.clear();
  sh.getRange(1, 1, alle.length, B).setValues(alle);

  sh.getRange(1, 1, 1, 1).setFontSize(14).setFontWeight('bold').setFontColor(FARBE.kopf);
  sh.getRange(2, 1, 1, 1).setFontStyle('italic').setFontColor('#6f6a62');
  sh.getRange(P_KOPFZEILE, 1, 1, B).setFontWeight('bold').setBackground(FARBE.kopf).setFontColor(FARBE.kopfText)
    .setVerticalAlignment('middle');
  const start = P_KOPFZEILE + 1;
  const farben = hintergrund.concat(untenFarben);
  sh.getRange(start, 1, farben.length, B).setBackgrounds(farben).setVerticalAlignment('top');
  sh.getRange(start, 13, farben.length, 1).setNumberFormat('dd.MM.yyyy HH:mm');
  sh.getRange(start, 10, farben.length, 2).setWrap(true);
  sh.getRange(start + daten.length + 1, 1, 1, 1).setFontWeight('bold').setFontColor(FARBE.kopf);
  sh.setFrozenRows(P_KOPFZEILE);
  sh.getRange(P_KOPFZEILE, 1, daten.length + 1, B).createFilter();
  [110, 130, 90, 70, 110, 95, 150, 130, 130, 160, 220, 170, 120, 80].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  sh.setTabColor(FARBE.kopf);
}

/* ---------- Benachrichtigung ---------- */

// Optionale E-Mail an NOTIFY_EMAIL; Fehler dürfen das Speichern nicht verhindern.
function benachrichtigen(r, vorher, zuordnung) {
  const an = PropertiesService.getScriptProperties().getProperty('NOTIFY_EMAIL');
  if (!an) return;
  try {
    const k = r.kontakt || {};
    const kontakt = [k.email ? 'E-Mail: ' + k.email : '', k.telefon ? 'Telefon: ' + k.telefon : '']
      .filter(function (s) { return s; }).join('\n');
    const art = vorher ? 'Geänderte' : 'Neue';
    const zusagen = r.personen.filter(function (p) { return p.kommt; }).length;
    const personen = r.personen.map(function (p, i) {
      const a = p.anzeige || {};
      const extra = [a.altersgruppe, a.hauptgang, a.unvertraeglichkeiten, p.hinweise]
        .filter(function (s) { return s; }).join('; ');
      const z = zuordnung && zuordnung[i] ? ' – Gästeliste: ' + zuordnung[i] : '';
      return '- ' + p.name + ': ' + (p.kommt ? 'kommt' : 'kommt nicht') + (extra ? ' (' + extra + ')' : '') + z;
    });
    const text = [art + ' Rückmeldung von ' + k.name, 'Zusagen: ' + zusagen + ' von ' + r.personen.length, '']
      .concat(personen, ['', kontakt,
        r.musikwunsch ? '\nMusikwunsch: ' + r.musikwunsch : '',
        r.programmbeitrag ? '\nProgrammbeitrag:\n' + r.programmbeitrag : '',
        r.nachricht ? '\nNachricht:\n' + r.nachricht : '',
        zuordnung && zuordnung.indexOf('bitte zuordnen') > -1 ? '\nHinweis: Bitte das Blatt „' + ZUORDNEN + '“ prüfen.' : ''])
      .join('\n');
    MailApp.sendEmail(an, art + ' Rückmeldung: ' + k.name, text);
  } catch (err) {
    console.error('NOTIFY_EMAIL fehlgeschlagen: ' + err);
  }
}

/* ---------- Menü, Trigger, Einrichtung ---------- */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Hochzeit')
    .addItem('Parallele Liste aktualisieren', 'paralleleListeAktualisieren')
    .addItem('Einrichten', 'einrichten')
    .addToUi();
}

// Auswahl im Dropdown „Gast in Gästeliste“ → sofort neu aufbauen.
function onEdit(e) {
  try {
    if (e && e.range && e.range.getSheet().getName() === ZUORDNEN && e.range.getColumn() <= 7 && e.range.getLastColumn() >= 7) {
      paralleleListeAktualisieren();
    }
  } catch (err) {
    console.error('onEdit: ' + err);
  }
}

function blattRef(name) {
  return "'" + String(name).replace(/'/g, "''") + "'!";
}

// Einmal manuell ausführen. Legt nur Fehlendes an; fremde Blätter bleiben unverändert.
function einrichten() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const meldungen = [];

  blatt(ROH, ROH_KOPF).setColumnWidth(3, 600);
  const sh = blatt(BLATT, KOPF);
  sh.getRange(1, 1, 1, KOPF.length).setFontWeight('bold').setBackground('#f3eee6');
  sh.setColumnWidth(1, 120);
  sh.setColumnWidth(3, 180);
  sh.setColumnWidths(8, 3, 170);
  sh.setColumnWidths(11, 4, 260);
  const zu = blatt(ZUORDNEN, ZU_KOPF);
  zu.setColumnWidths(3, 2, 180);
  zu.setColumnWidth(6, 360);
  zu.setColumnWidth(7, 260);

  try {
    paralleleListeAktualisieren();
  } catch (err) {
    meldungen.push('Parallele Liste nicht aufgebaut: ' + err.message);
  }

  let ue = ss.getSheetByName(UEBERSICHT);
  if (ue && ue.getLastRow() > 0 && String(ue.getRange(1, 1, 1, 1).getValues()[0][0]) !== UE_TITEL) {
    meldungen.push('Blatt „' + UEBERSICHT + '“ existiert bereits mit anderem Inhalt – nicht verändert.');
  } else {
    if (!ue) ue = ss.insertSheet(UEBERSICHT);
    uebersichtSchreiben(ue);
  }
  meldungen.forEach(function (m) { console.log(m); });
  return meldungen;
}

function uebersichtSchreiben(ue) {
  ue.clear();
  const A = blattRef(BLATT);
  const P = blattRef(PARALLEL);
  const Z = blattRef(ZUORDNEN);
  const query = function (sql) { return '=IFERROR(QUERY(' + A + 'A2:O,"' + sql + '",0),"–")'; };

  // Spalte A/B: Kennzahlen und Unverträglichkeiten
  const links = [
    [UE_TITEL, ''],
    ['Rückmeldungen (Einladungen)', '=COUNTA(' + blattRef(ROH) + 'A2:A)'],
    ['Zusagen (Personen)', '=COUNTIF(' + A + 'G2:G,"ja")'],
    ['Absagen (Personen)', '=COUNTIF(' + A + 'G2:G,"nein")'],
    ['Noch keine Antwort (Gästeliste)', '=COUNTIF(' + P + 'F5:F,"ausstehend")'],
    ['Personen laut Gästeliste (Spalte Gäste)', '=SUM(' + P + 'C5:C)'],
    ['Personen mit Rückmeldung', '=COUNTA(' + A + 'A2:A)'],
    ['Bitte zuordnen (offen)', '=COUNTIFS(' + Z + 'B2:B,"<>",' + Z + 'G2:G,"")'],
    ['', ''],
    ['Unverträglichkeiten (Zusagen)', ''],
  ];
  const unvZeile = links.length;
  UNV_LABELS.forEach(function (l) {
    links.push([l, '=COUNTIFS(' + A + 'G2:G,"ja",' + A + 'J2:J,"*' + l + '*")']);
  });
  ue.getRange(1, 1, links.length, 2).setValues(links);

  // Dynamische Listen (neue Altersgruppen/Gerichte erscheinen automatisch)
  const bloecke = [
    ['D', 'Altersgruppen (Zusagen)', query("select H, count(A) where G = 'ja' group by H label H 'Altersgruppe', count(A) 'Anzahl'")],
    ['G', 'Hauptgänge (Zusagen)', query("select I, count(A) where G = 'ja' and I <> '' group by I label I 'Hauptgang', count(A) 'Anzahl'")],
    ['J', 'Programmbeiträge', query("select C, M where M <> '' label C 'Einladung', M 'Programmbeitrag'")],
    ['M', 'Musikwünsche', query("select C, L where L <> '' label C 'Einladung', L 'Musikwunsch'")],
  ];
  bloecke.forEach(function (b) {
    ue.getRange(b[0] + '1').setValue(b[1]).setFontWeight('bold');
    ue.getRange(b[0] + '2').setFormula(b[2]);
  });

  ue.getRange('A1').setFontSize(14).setFontWeight('bold');
  ue.getRange(unvZeile, 1, 1, 1).setFontWeight('bold');
  ue.setColumnWidth(1, 280);
  [4, 7, 10, 13].forEach(function (c) { ue.setColumnWidth(c, 200); });
  [11, 14].forEach(function (c) { ue.setColumnWidth(c, 320); });
  ue.setFrozenRows(1);
}
