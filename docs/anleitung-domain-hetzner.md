# Anleitung: Domain `hochzeit-zimmermann.de` bei Hetzner – DNS, Weiterleitung, Cloudflare Pages

Stand: 29.11.2026 · Grundlage: ADR 0004 (`docs/adr/0004-dns-bei-hetzner-mit-www.md`) und `deploy/weiterleitung/README.md`

> **Legende:** ⚠️ = hier sind wir uns nicht 100 % sicher, wie die Oberfläche heute genau aussieht. Dann stehen beide Varianten da. 🛑 = Stopp – wenn ihr das seht, nicht weiterklicken, sondern melden.

---

## 1. Überblick

Ihr registriert `hochzeit-zimmermann.de` bei Hetzner (genauso wie `dancedesk.de`) und verwaltet die DNS-Einträge ebenfalls bei Hetzner – inzwischen in der **Hetzner Console** (`console.hetzner.com` → **DNS**). Die alte „DNS Console“ (`dns.hetzner.com`) gibt es nicht mehr: Seit November 2025 konnten dort keine neuen Zonen mehr angelegt werden, im Frühjahr 2026 hat Hetzner alle Zonen automatisch in die Hetzner Console umgezogen und die alte Oberfläche abgeschaltet; `dns.hetzner.com` leitet nur noch auf `console.hetzner.com` weiter. (Eure `dancedesk.de`-Zone findet ihr deshalb jetzt auch dort.) Die Website selbst liegt später bei Cloudflare Pages unter **`www.hochzeit-zimmermann.de`**. Die Adresse **ohne www** zeigt auf euren Hetzner-Server und leitet dort mit einem Mini-Container (Coolify) auf `www` weiter.

| Was | Wo | Wer/was dort eingetragen wird |
|---|---|---|
| Domain-Registrierung (Vertrag, Inhaberdaten) | Hetzner **Robot** → **Domains** (`robot.hetzner.com`) | Inhaber-Handle, Nameserver |
| DNS-Zone (alle Einträge) | Hetzner **Console** → Projekt → **DNS** (`console.hetzner.com`) | A-Eintrag `@`, später CNAME `www` |
| Nameserver | Hetzner | `hydrogen.ns.hetzner.com`, `oxygen.ns.hetzner.com`, `helium.ns.hetzner.de` |
| `hochzeit-zimmermann.de` (ohne www) | Euer Hetzner-Server `46.225.237.183`, Coolify | App „weiterleitung“ → 301 auf www |
| `www.hochzeit-zimmermann.de` (Website) | Cloudflare **Workers & Pages** | Custom domain, Ziel `<projekt>.pages.dev` |

---

## 2. Vorab-Checkliste

- [ ] Login **Hetzner Account** funktioniert (gleiche Zugangsdaten für Robot und Console; Zwei-Faktor-App griffbereit).
- [ ] In **Robot** ist unter **Domains** eure `dancedesk.de` sichtbar → dann ist die Domain-Funktion („Domain Registration Robot“) bei euch schon freigeschaltet. 🛑 Wenn es den Menüpunkt **Domains** nicht gibt: melden.
- [ ] In der **Console** seht ihr unter **DNS** die Zone `dancedesk.de` (sie wurde automatisch umgezogen). Merkt euch, in welchem **Projekt** sie liegt – die neue Zone kommt sinnvollerweise ins selbe Projekt.
- [ ] **Wer wird Inhaber?** Entscheidet euch für **eine** Person (Name, Postanschrift, E-Mail, **Telefonnummer** – die Telefonnummer ist bei .de seit Dezember 2025 Pflicht). Die Daten müssen echt und aktuell sein (siehe DENIC-Hinweise unten).
- [ ] **Zahlungsmittel** im Hetzner-Account hinterlegt (Robot bzw. Console → Konto/Zahlungsdaten). Ohne Zahlungsmittel kann die Bestellung hängen bleiben.
- [ ] Login **Coolify** (euer Coolify-Dashboard) funktioniert.
- [ ] Login **Cloudflare** (`dash.cloudflare.com`) – erst für Schritt E nötig.
- [ ] Keine Passwörter/Codes in dieses Dokument oder in Chats schreiben.

### DENIC-Hinweise (.de)

- **Whois-Datenschutz ist bei .de automatisch:** Ist der Inhaber eine **natürliche Person**, zeigt die öffentliche DENIC-Domainabfrage **keine** Inhaberdaten – nur u. a. das Registrierungsdatum und das verwaltende DENIC-Mitglied (hier Hetzner). Einen extra „Whois-Schutz“ müsst ihr nicht buchen. Nur wer ein berechtigtes Interesse nachweist (z. B. Behörden, Markeninhaber), bekommt bei DENIC Auskunft.
- **Echte Daten angeben:** Seit 06.12.2025 (NIS-2-Umsetzung) prüft DENIC Name/Anschrift automatisiert und die E-Mail-Adresse aktiv; seit 14.04.2026 läuft für neue Aufträge eine Risikoprüfung. Bei Auffälligkeiten kommt über Hetzner eine **Verifizierungsanfrage** – ohne Nachweis kann die Domain nach Fristablauf deaktiviert werden. → Nach der Bestellung das Postfach (auch Spam) im Blick behalten.

---

## 3. Schritte

> **Wichtige Reihenfolge:** Bei .de prüft die Registry bei der Registrierung, ob die angegebenen Nameserver die Domain schon kennen. Deshalb legt ihr **zuerst die DNS-Zone an (B1)** und bestellt **danach** die Domain (A). Hetzner schreibt dazu: Sind Hetzner-Nameserver angegeben, muss es den passenden Eintrag in der Hetzner Console geben – sonst schlägt die Registrierung fehl.
>
> Empfohlener Ablauf: **B1 → A → B2 → C → D → (später) E → F**

### B1 – DNS-Zone anlegen (vor der Bestellung)

1. `console.hetzner.com` öffnen → euer **Projekt** wählen (dasselbe wie bei `dancedesk.de`).
2. Links im Menü **DNS** → Button **Add zone** (deutsch ggf. „Zone hinzufügen“).
3. Eintragen:

   | Feld | Wert |
   |---|---|
   | Domain / Zone name | `hochzeit-zimmermann.de` (ohne `www`, ohne `https://`) |
   | Zonentyp | **Primary** (nicht „Secondary“) |
   | Startinhalt | **leere Zone** (nicht „Zonendatei importieren“) |

   ⚠️ Hetzner beschreibt zusätzlich ein „Add records“/**Auto-Scan** (sucht vorhandene Einträge). Bei einer brandneuen Domain gibt es nichts zu finden → Auto-Scan **ausschalten**, falls angeboten.
4. **Continue** klicken → ihr landet auf der Seite der Zone.
5. Oben den Reiter **Name servers** öffnen. Dort sollten genau diese drei stehen:

   | Nameserver |
   |---|
   | `hydrogen.ns.hetzner.com` |
   | `oxygen.ns.hetzner.com` |
   | `helium.ns.hetzner.de` |

**Geklappt, wenn:** Die Zone erscheint in der DNS-Liste; sie enthält nur automatisch angelegte **SOA**- und drei **NS**-Einträge (Hetzner legt keine weiteren Standard-Einträge an).

🛑 **Stopp, wenn:** (a) eine Meldung verlangt, einen **TXT-Eintrag zur Bestätigung** bei einem „bisherigen DNS-Anbieter“ zu setzen (dann hat jemand die Zone schon angelegt), (b) im Reiter **Name servers** andere Namen stehen als oben, oder (c) das Anlegen für eine noch nicht registrierte Domain verweigert wird. ⚠️ Fall (c) ist nicht dokumentiert; Ausweichweg: in A die Domain mit den von Robot vorgeschlagenen Standard-Nameservern bestellen und danach in B2 auf die drei oben umstellen – aber erst nach Rücksprache.

---

### A – Domain registrieren (Hetzner Robot)

1. `robot.hetzner.com` öffnen → links **Domains**.
2. **Handle für den Inhaber prüfen/anlegen** (Handle = Kontaktdatensatz):
   - Falls für `dancedesk.de` schon ein Handle für dieselbe Person existiert, könnt ihr es wiederverwenden.
   - Sonst neues Handle anlegen (Inhaber/„Holder“; je nach Maske auch Admin-C, Tech-C, Zone-C – Hetzner nennt für .de mindestens Abuse-C und General-C, die Robot-Maske zeigt, was verlangt ist).
   - Ein neues Handle steht anfangs auf **gelb**. Erst bei **grün** kann registriert werden – kurz warten bzw. Bestätigungs-Mail abarbeiten.
3. **Domains → Neue Domain** (englisch **New domain**).
4. Eintragen:

   | Feld | Wert |
   |---|---|
   | Domain | `hochzeit-zimmermann.de` |
   | Inhaber / Holder | Handle der gewählten Person |
   | weitere Handles | wie von Robot verlangt (meist dieselbe Person) |
   | Nameserver 1 | `hydrogen.ns.hetzner.com` |
   | Nameserver 2 | `oxygen.ns.hetzner.com` |
   | Nameserver 3 | `helium.ns.hetzner.de` |

   Keine IP-Adressen („Glue“) eintragen – die braucht man nur, wenn die Nameserver *innerhalb* der neuen Domain liegen. ⚠️ Falls Robot statt Freitextfeldern eine Auswahl wie „Hetzner-Nameserver“ anbietet: Prüft, dass genau die drei Namen oben dahinterstehen (nicht `ns1.first-ns.de`/`robotns…` – das sind ältere Robot-Nameserver).
5. Bestellung absenden, Kosten bestätigen (Preis wird im Bestellprozess angezeigt).

**Geklappt, wenn:** Sofort eine Bestätigungs-Mail kommt und **einige Minuten später** eine Erfolgs-Mail („success“). Die Domain taucht unter **Domains** auf. Laut Hetzner ist sie spätestens 12–24 Stunden nach der Erfolgs-Mail erreichbar (DENIC aktualisiert die .de-Nameserver stündlich).

🛑 **Stopp, wenn:** eine Fehler-Mail kommt (z. B. Nameserver-/Zonenprüfung fehlgeschlagen, NS-Einträge passen nicht), die Domain „bereits vergeben“ ist, das Handle dauerhaft gelb bleibt, oder eine **Verifizierungsanfrage zu den Inhaberdaten** kommt. Hetzners Tipp bei Fehlern: Zone in der Console prüfen, dann in Robot **Domains → Domain auswählen → Domain ändern** („Change Domain“, kostenloses Update) erneut ausführen.

---

### B2 – Nameserver kontrollieren

1. Console → **DNS** → `hochzeit-zimmermann.de` → Reiter **Name servers**: Steht dort ein Hinweis, dass die Delegation stimmt bzw. kein Fehler-Hinweis? ⚠️ Die genaue Statusanzeige ist nicht dokumentiert.
2. Robot → **Domains** → `hochzeit-zimmermann.de`: Die drei Nameserver aus der Tabelle oben sind eingetragen.
3. Test (siehe F): `dig NS hochzeit-zimmermann.de +short` zeigt die drei Hetzner-Nameserver.

**Geklappt, wenn:** Der Test die drei Namen liefert (kann nach der Erfolgs-Mail noch etwas dauern; Hetzner nennt allgemein bis zu 48 h für Nameserver-Änderungen, meist geht es in wenigen Stunden).

🛑 **Stopp, wenn:** nach 24 h immer noch keine oder andere Nameserver erscheinen.

---

### C – A-Eintrag für die Adresse ohne www

1. Console → **DNS** → `hochzeit-zimmermann.de` → **Records** → **Add record** (deutsch ggf. „Eintrag hinzufügen“).
2. Eintragen:

   | Feld | Wert |
   |---|---|
   | Type | `A` |
   | Name / Host | `@` (steht für die Domain selbst) ⚠️ Falls `@` nicht angenommen wird: Feld leer lassen |
   | Value / IPv4 | `46.225.237.183` |
   | TTL | `300` (5 Minuten; während der Einrichtung praktisch, später egal – Minimum bei Hetzner: 60) |

3. **Add record** / Speichern.

**Nicht anlegen:** kein `AAAA`-Eintrag (IPv6), kein `A`-Eintrag für `www`, kein `*`. `www` bekommt später **nur** den CNAME aus Schritt E.

**Geklappt, wenn:** In der Liste steht genau ein A-Eintrag `@ → 46.225.237.183`, und `dig +short hochzeit-zimmermann.de A` liefert `46.225.237.183`.

🛑 **Stopp, wenn:** die Liste schon andere A-/AAAA-Einträge enthält, die ihr nicht angelegt habt, oder der Name nach dem Speichern als `@.hochzeit-zimmermann.de` bzw. `hochzeit-zimmermann.de.hochzeit-zimmermann.de` angezeigt wird.

---

### D – Weiterleitung in Coolify (ohne www → www)

Erst starten, wenn C funktioniert (sonst kann Coolify kein HTTPS-Zertifikat holen).

1. Coolify öffnen → **Projects** → euer Projekt → Umgebung (meist **production**) → **+ New**.
2. Quelle wählen:
   - Repo ist **öffentlich**: **Public Repository** → URL `https://github.com/Vikimaster92/Hochzeit` → **Check repository**.
   - Repo ist **privat**: **Private Repository (with GitHub App)** → eure GitHub-App wählen → Repository `Hochzeit` → **Load Repository**.
   - Falls gefragt: Server wählen (euer Server bzw. **localhost**).
3. Build-Einstellungen:

   | Feld | Wert |
   |---|---|
   | Branch | `main` (bzw. euer Hauptzweig) |
   | **Build pack** | **Dockerfile** |
   | **Base Directory** | `/deploy/weiterleitung` |
   | **Dockerfile Location** | `/Dockerfile` |
   | **Ports Exposes** | `80` |

4. **Continue** → die App-Einstellungen öffnen sich.
5. Domain eintragen – ⚠️ je nach Coolify-Version:
   - **Neuere Coolify-Version** (aktuelle Doku): links in der App **Domains** → **Add domain** → **Protocol** = `https`, **Domain** = `hochzeit-zimmermann.de`, **Port** leer lassen → **Add domain**.
   - **Ältere Coolify-Version**: unter **General** im Feld **Domains** `https://hochzeit-zimmermann.de` eintragen → **Save**.
   - Die Coolify-eigene Option **www redirect** **nicht** benutzen – die setzt voraus, dass auch `www` auf euren Server zeigt; bei uns zeigt `www` aber zu Cloudflare.
6. **Deploy** klicken → **Deployment Logs** beobachten, bis „finished/success“.

**Geklappt, wenn:**
- Der Status der App **Running** ist,
- `curl -I http://hochzeit-zimmermann.de` bzw. `https://…` eine **301**/**308** mit `Location: https://www.hochzeit-zimmermann.de/…` liefert (Coolify leitet http zuerst auf https um, dann kommt die 301 auf www),
- der Browser bei `https://hochzeit-zimmermann.de` **keine** Zertifikatswarnung zeigt.
- Hinweis: Solange Schritt E nicht erledigt ist, landet der Browser danach auf `www…`, das **noch nicht erreichbar** ist. Das ist normal.

🛑 **Stopp, wenn:** das Deployment rot wird, bei der Domain **DNS mismatch** steht, der Browser eine Zertifikatswarnung („nicht sicher“, selbstsigniertes Zertifikat) zeigt, oder **No available server** erscheint.

---

### E – Cloudflare Pages: `www` als Custom Domain (SPÄTER, wenn das Pages-Projekt existiert)

**Reihenfolge ist wichtig:** Erst in Cloudflare die Domain hinzufügen, **dann** bei Hetzner den CNAME setzen. Cloudflare warnt: Wer den CNAME setzt, ohne die Domain vorher im Pages-Projekt zu verknüpfen, bekommt **Fehler 522**.

E1 – In Cloudflare:
1. `dash.cloudflare.com` → **Workers & Pages** → euer Pages-Projekt → Reiter **Custom domains**.
2. **Set up a domain** → `www.hochzeit-zimmermann.de` eingeben → **Continue**.
3. Cloudflare erkennt, dass die Domain nicht bei Cloudflare liegt, und zeigt an, welchen CNAME ihr beim DNS-Anbieter setzen sollt. ⚠️ Der genaue Folge-Button (z. B. „Begin CNAME setup“/„Activate domain“) ist in der Doku nicht beschrieben – den Anweisungen auf dem Bildschirm folgen und den angezeigten Zielwert notieren. Status steht danach auf **Verifying** (o. ä. „Pending“).

E2 – Bei Hetzner (Console → **DNS** → `hochzeit-zimmermann.de` → **Records** → **Add record**):

| Feld | Wert |
|---|---|
| Type | `CNAME` |
| Name / Host | `www` (nur `www`, **nicht** `www.hochzeit-zimmermann.de`) |
| Value / Alias | `<projekt>.pages.dev.` – genau der Wert aus Cloudflare, **mit Punkt am Ende** ⚠️ (siehe G4) |
| TTL | `300` |

E3 – Warten und zurück zu Cloudflare: Cloudflare prüft per HTTP und stellt das Zertifikat selbst aus. Normal sind wenige Minuten; Cloudflare sagt: Steht es nach **15 Minuten** immer noch auf **Verifying**, ist etwas falsch.

**Geklappt, wenn:** In **Custom domains** bei `www.hochzeit-zimmermann.de` **Active** steht und `https://www.hochzeit-zimmermann.de` die Hochzeitsseite mit gültigem Schloss zeigt. Jetzt funktioniert auch die Weiterleitung von der Adresse ohne www durchgehend.

🛑 **Stopp, wenn:** nach 15 Minuten noch **Verifying**, Fehler **522**, oder eine Meldung zu **CAA**/Zertifikat erscheint.

Wichtig für später: Den `www`-CNAME **nicht** „mal kurz“ woanders hinzeigen lassen – dann wird die Custom Domain inaktiv und muss sich neu aktivieren (Besucher sehen in der Zeit Fehler).

---

### F – Prüfen

Mac/Linux: Programm **Terminal**. Windows: **Eingabeaufforderung** (dort `nslookup` statt `dig`).

| Was prüfen | Befehl | Erwartet |
|---|---|---|
| Nameserver | `dig NS hochzeit-zimmermann.de +short` | `hydrogen.ns.hetzner.com.`, `oxygen.ns.hetzner.com.`, `helium.ns.hetzner.de.` |
| …unter Windows | `nslookup -type=NS hochzeit-zimmermann.de` | dieselben drei |
| Direkt bei Hetzner (ohne Cache) | `dig @hydrogen.ns.hetzner.com hochzeit-zimmermann.de A +short` | `46.225.237.183` |
| A-Eintrag öffentlich | `dig @1.1.1.1 +short hochzeit-zimmermann.de A` (Windows: `nslookup hochzeit-zimmermann.de 1.1.1.1`) | `46.225.237.183` |
| Kein IPv6 | `dig +short hochzeit-zimmermann.de AAAA` | leer |
| www (nach E) | `dig +short www.hochzeit-zimmermann.de CNAME` | `<projekt>.pages.dev.` |
| CAA (nur bei Zertifikatsproblemen) | `dig CAA hochzeit-zimmermann.de +short` | leer (= alle Zertifizierungsstellen erlaubt) |
| Weiterleitung | `curl -I https://hochzeit-zimmermann.de/test?x=1` | `301`, `location: https://www.hochzeit-zimmermann.de/test?x=1` |
| Website (nach E) | `curl -I https://www.hochzeit-zimmermann.de` | `HTTP/2 200` |

**Ohne Terminal:** Google Public DNS im Browser (`https://dns.google`) → Name `hochzeit-zimmermann.de`, Typ `NS`, `A` bzw. für www `CNAME` abfragen. Registrierungsstatus: DENIC-Domainabfrage auf `denic.de`.

---

### G – Typische Fehler & Lösungen

| # | Problem | Ursache | Lösung |
|---|---|---|---|
| G1 | Domain „geht noch nicht“, `dig` zeigt nichts | Registrierung/Propagation läuft noch, alte Antwort im Cache | Bis 24 h nach Erfolgs-Mail warten; mit `dig @hydrogen.ns.hetzner.com …` direkt fragen – stimmt es dort, ist nur Geduld nötig. |
| G2 | Registrierung schlägt fehl (Nameserver-Fehler) | Zone fehlt oder NS passen nicht | B1 prüfen (Zone existiert, drei Hetzner-NS), dann Robot → Domain → **Domain ändern** erneut. |
| G3 | A-Eintrag steht als `@.hochzeit-zimmermann.de` o. ä. | Falsche Eingabe im Namensfeld | Eintrag löschen, neu mit Name `@` (bzw. leer, wenn `@` nicht geht). Niemals den vollen Domainnamen ins Namensfeld. |
| G4 | `www` zeigt auf `<projekt>.pages.dev.hochzeit-zimmermann.de` | Beim CNAME fehlt der Punkt am Ende → Ziel wird als Teil eurer Domain gelesen | CNAME-Wert mit Punkt am Ende eintragen: `<projekt>.pages.dev.` ⚠️ Manche Oberflächen ergänzen den Punkt selbst – maßgeblich ist, was `dig` anzeigt. |
| G5 | CNAME für `www` lässt sich nicht speichern | Es gibt schon einen anderen Eintrag namens `www` (CNAME verträgt keinen zweiten Eintrag mit gleichem Namen) | Alten `www`-Eintrag löschen, dann CNAME anlegen. Für `@` ist CNAME grundsätzlich nicht erlaubt – dort nur A. |
| G6 | Coolify-Zertifikat kommt nicht, Browser warnt | A-Eintrag noch nicht aktiv, ein alter/falscher **AAAA**-Eintrag (Let's Encrypt prüft dann ggf. über IPv6), Port 80/443 in der Hetzner-Firewall zu | `dig … A` und `dig … AAAA` prüfen, AAAA löschen, Firewall prüfen, dann in Coolify **Redeploy**. Proxy-Logs: Coolify → **Servers** → Server → **Proxy**. |
| G7 | Coolify zeigt **DNS mismatch** | A-Eintrag fehlt/zeigt woanders hin oder ist noch nicht verbreitet | `dig @1.1.1.1 +short hochzeit-zimmermann.de A` muss `46.225.237.183` liefern; sonst C prüfen und warten. |
| G8 | Cloudflare hängt bei **Verifying** | CNAME fehlt/falsch, blockierende CAA-Einträge, Cloudflare-Regel blockiert `/.well-known/acme-challenge/` | CNAME mit `dig` prüfen; `dig CAA hochzeit-zimmermann.de` – falls Einträge da sind, die CAA-Einträge aus der Cloudflare-Doku ergänzen (`letsencrypt.org`, `pki.goog; cansignhttpexchanges=yes`, `ssl.com`, jeweils `issue` und `issuewild`); nach 15 min melden. |
| G9 | Fehler **522** auf `www` | CNAME wurde gesetzt, bevor die Domain im Pages-Projekt hinzugefügt war | In Pages **Custom domains → Set up a domain** nachholen; ggf. CNAME kurz entfernen und danach neu setzen. |
| G10 | Ohne-www-Adresse leitet auf www, dort Fehler | Schritt E noch nicht erledigt | Normal bis E erledigt ist. QR-Code/Einladung nutzen ohnehin direkt `www`. |
| G11 | Ihr sucht die alte DNS Console | Abgeschaltet (2026) | Alles läuft jetzt über `console.hetzner.com` → Projekt → **DNS**. |

---

## 4. Quellen (abgerufen am 29.11.2026)

Hinweis zur Recherche: In der Arbeitsumgebung waren `docs.hetzner.com`, `status.hetzner.com`, `developers.cloudflare.com` und `coolify.io` nicht direkt abrufbar. Cloudflare- und Coolify-Inhalte wurden deshalb aus den **offiziellen Doku-Quelltexten auf GitHub** gelesen (gleicher Inhalt wie die Webseiten: `cloudflare/cloudflare-docs`, Branch `production`; `coollabsio/coolify-docs`, Stand 27.11.2026). Hetzner- und DENIC-Inhalte stammen aus **Suchmaschinen-Auszügen** der unten genannten offiziellen Seiten – deshalb die ⚠️-Markierungen bei genauen Button-Texten.

**Hetzner**
- DNS Überblick (Hetzner Console): https://docs.hetzner.com/networking/dns/overview
- Zone anlegen: https://docs.hetzner.com/networking/dns/getting-started/creating-a-zone/
- Nameserver verwalten: https://docs.hetzner.com/networking/dns/getting-started/managing-name-servers/
- Nameserver bei externen Domains ändern: https://docs.hetzner.com/networking/dns/getting-started/delegate-to-hetzner/
- FAQ Nameserver / Zonen / Records: https://docs.hetzner.com/networking/dns/faq/nameservers/ · https://docs.hetzner.com/networking/dns/faq/zones/ · https://docs.hetzner.com/networking/dns/faq/records/
- Autoritative Nameserver: https://docs.hetzner.com/dns-console/dns/general/authoritative-name-servers/
- CNAME-Record: https://docs.hetzner.com/de/networking/dns/record-types/cname-record/ · https://docs.hetzner.com/dns-console/dns/manage-records/managing-cname-records/
- A-Record: https://docs.hetzner.com/dns-console/dns/manage-records/managing-a-records/
- Migration in die Hetzner Console: https://docs.hetzner.com/networking/dns/migration-to-hetzner-console/process
- Beta-Ankündigung DNS in der Hetzner Console: https://www.hetzner.com/news/dns-beta/
- Status: Abschaltung DNS Console (Mai 2026): https://status.hetzner.com/incident/c2146c42-6dd2-4454-916a-19f07e0e5a44
- Status: Keine neuen Zonen in dns.hetzner.com: https://status.hetzner.com/incident/6c173f57-b7c6-4cd7-8554-51ca21b5ada8
- Status: Automatische Migration ab 13.04.2026: https://status.hetzner.com/incident/cb3df19d-280c-4a51-916e-b44410ff0197
- Robot Domainregistrierung – Getting started: https://docs.hetzner.com/robot/domain-registration-robot/getting-started/
- Robot Domain FAQ / Error FAQ: https://docs.hetzner.com/robot/domain-registration-robot/faq/ · https://docs.hetzner.com/robot/domain-registration-robot/error-faq/
- Inhaberdatenverifizierung: https://docs.hetzner.com/de/managed/domain-and-dns/domain-owner-verification/

**Cloudflare**
- Pages Custom domains: https://developers.cloudflare.com/pages/configuration/custom-domains/
- Debugging Pages (Domain stuck in verification, CAA): https://developers.cloudflare.com/pages/configuration/debugging-pages/

**Coolify**
- Dockerfile-Build: https://coolify.io/docs/applications/builds/dockerfile
- Domains: https://coolify.io/docs/core/networking/domains
- DNS: https://coolify.io/docs/core/networking/dns
- Public Repository / GitHub App: https://coolify.io/docs/applications/sources/public-repositories · https://coolify.io/docs/applications/sources/github/app
- Let's Encrypt not working: https://coolify.io/docs/troubleshoot/dns-and-domains/lets-encrypt-not-working

**DENIC**
- Inhaberdatenverifizierung (NIS-2): https://www.denic.de/en/products/knowledge-about-de/nis2-verification/
- Neue Vorgaben Domainabfrage (Whois): https://blog.denic.de/neue-gesetzliche-vorgaben-zur-denic-domainabfrage-whois/
- Was ändert sich bei der Registrierung: https://blog.denic.de/neue-gesetzgebung-was-andert-sich-bei-der-registrierung-von-de-domains/
- Wie lässt sich herausfinden, auf wen eine .de-Domain registriert ist: https://blog.denic.de/policy-erklart-wie-lasst-sich-herausfinden-auf-wen-eine-de-domain-registriert-ist/
