# GEMBA 2027 – Mission Zeitrettung · Version 3.0

Testversion (Branch `gemba-3.0`), ohne Build-System oder kostenpflichtige KI-API. Die bisherigen Funktionen wurden neu organisiert: Dashboard, Schnellmeldung, Bearbeiten/Archivieren, Such- und Sortierfilter, Kanban/Liste, Zeitrechner, Teamziel, 12 Bingo-Missionen, Meeting-Agenda/Timer/Vollbild/Abstimmung, Ergebnisprotokoll, Wissensbibliothek, Druckcheckliste, vier Druckvorlagen, CSV- und JSON-Export sowie geprüfter Import. Installation als PWA mit lokalem Offline-Modus. Fiktive Demo separat.

## Lokal ausprobieren

```sh
python3 -m http.server 8000
# http://localhost:8000/
node --test tests/*.test.mjs
```

Der Hauptbranch und GitHub Pages werden von diesem PR nicht geändert. Die Demo benötigt keinen Server außer statischem Hosting und lädt keine Firebase-Skripte. Das Demo-JSON ist ebenfalls nur fiktiv. Die App verwendet lokal `gemba-v3-local`, nicht den Originalschlüssel.

## Datenübernahme (bewusst manuell)

1. Vor dem späteren Umstieg in V1 ein aktuelles JSON-Backup exportieren, sicher und intern verwahren. Bei mehreren Geräten den abgestimmten aktuellen Teamstand sichern.
2. V3 öffnen und im Bereich **Vorlagen & Daten** JSON importieren. V1-Backups mit `logs`, `bingo`, `prints` werden akzeptiert. Auf demselben Ursprung kann außerdem ein noch vorhandener Browser-Altbestand (`zeitfresserState`) gelesen werden; er kann veraltet sein.
3. Vorschau prüfen und zusammenführen. Identische IDs werden nicht überschrieben; abweichende Duplikate werden gezählt und müssen bei Bedarf manuell nachgeführt werden. Alte Ersparnisse gelten ausdrücklich als **Potenzial**, nicht als gemessen. Keine automatische Löschung, kein Zugriff auf den V1-Firebase-Pfad.
4. Übernommene Einträge und Summen prüfen. Für neue bestätigte Zeitgewinne in Bearbeiten den Status Gelöst, gemessene Minuten und Bestätigung setzen. Die 2027-Grafik zeigt die neu bestätigte monatliche Rate je Bestätigungsmonat, keine rückwirkend errechneten Ist-Stunden. Jahreszahl im Dashboard ist die laufende monatliche Rate × 12, keine Prognose unter Berücksichtigung von Urlaub.
5. Cloud-Übernahme nur nach Freischaltung: V3 im Team-Modus anmelden, abgestimmtes Backup importieren, Synchronisierung und Daten prüfen. Lokale Daten werden nicht beim Login übertragen. Vor jeder Migration eine Sicherung behalten. Demo nie als Team-Daten importieren.

## Team-Firebase (optional, **nicht produktiv eingerichtet**)

Die Webkonfiguration des bestehenden Firebase-Projekts steht in `sync.js`, lädt das Firebase-SDK erst bei bewusst bestätigter Anmeldung und verwendet ausschließlich `gemba_v3/team`. Keine produktiven Daten wurden gelesen, geschrieben oder migriert. Der öffentliche Firebase-Webschlüssel ist keine Zugriffsberechtigung. Sicherheit hängt von Authentifizierung, tatsächlichen serverseitigen Regeln, zugelassenen Konten und der internen Freigabe ab.

- Vor dem beruflichen Einsatz IT/Datenschutz und ggf. Mitbestimmung einbeziehen; keine personenbezogenen oder betrieblich sensiblen Inhalte in einer nicht freigegebenen Umgebung erfassen. Lokale Speicherung ist ebenfalls nicht verschlüsselt, auf geteilten Geräten vermeiden.
- In einer **separaten Test-Firebase-Instanz** (Konfiguration in sync.js ersetzen) E-Mail/Passwort-Authentifizierung aktivieren, Testkonten administrativ anlegen, UID pro berechtigtem Mitglied unter `gembaV3Members/<UID>` auf `true` setzen. Keine öffentliche Selbstregistrierung in der App.
- `firebase.rules.example.json` ist ein **Beispiel für eine isolierte Testdatenbank**, keine direkt einzuspielende Produktionsdatei. Es enthält standardmäßig keine Rechte für V1. Bestehende Regeln separat sichern; ein breit erlaubender Elternknoten kann Kindregeln unwirksam machen. Regeln müssen fachkundig geprüft, validiert und mit Emulator/Testkonten getestet werden. Anonymen und nicht zugelassenen Zugriff, Löschen, unzulässige Revisionen, fehlerhafte Felder und konkurrierende Updates testen. Erst danach die benötigten Pfade in genehmigte Regeln übernehmen und die produktive V1-Übergangsregel separat entscheiden. Team-Mitglieder haben gemeinsame Bearbeitungsrechte, keine Adminrollen oder manipulationssichere Abstimmung; kein Leistungsmonitoring.
- Firebase-Konsole: autorisierte Hosting-Domain, Auth-Berechtigungen, Quoten und Datenstandort organisatorisch prüfen. Die Live-Regeln wurden nicht eingesehen und dürfen nicht als sicher angenommen werden.
- Synchronisation: optimistische Transaktion mit Revision und Drei-Wege-Vergleich. Änderungen verschiedener Einträge werden zusammengeführt. Konflikte am selben Datensatz bleiben im Arbeitsspeicher, statt automatisch Daten zu überschreiben. Zuerst JSON exportieren, dann Serverstand ausdrücklich neu laden und die Konflikte manuell abgleichen. Kein Webserver erforderlich. Team-Offline-Änderungen bleiben bis zur Bestätigung im offenen Tab; Backup sichern. Das lokale Datenkonto bleibt unabhängig; die Team-Anmeldung wird beim Neuladen nicht persistent gespeichert.
- Die Firebase-Integration muss vor Freigabe mit zwei echten **Testkonten** und Netzunterbrechung geprüft werden. Keine automatische Veröffentlichung oder Produktionsmigration.

## Technische Hinweise

- Statische Dateien, ES-Module, relative Pfade für GitHub Pages. Keine externen Fonts oder Bilder. App-Cache enthält nur das eigene App-Gerüst; beim Aktualisieren Cache-Version in sw.js erhöhen. Browser unterstützen PWA-Installation/Vollbild unterschiedlich.
- Nutzereingaben werden escaped oder als Text verarbeitet. CSV-Zellen werden gegen Formelinterpretation maskiert, JSON-Import validiert und begrenzt. Backups enthalten Nutzerdaten; weder ins öffentliche Repository noch in öffentliche KI-Tools hochladen.
- Team-Auswertungen sind aggregiert. Eine Abstimmungsstimme pro Konto/Browser & Datum; keine geheime, revisionssichere Abstimmung. Die UI zeigt nur aggregierte Stimmen.
- Kein echtes KI-Modell wird eingebunden: Vorlagen und Lösungsdaten sind Wissensmanagement.
- Visueller Stil: Pastell, klare Navigation, Kategorie-Emojis als kleine Zeitfresser-Maskottchen, dezente Konfetti-Animation bei Erfolgen. Reduzierte Bewegung wird respektiert.

## Prüfstand vor dem Pull Request

- Node-Tests: Datenmigration, Zeitrechner, Status, Archiv, Importlogik, Eingabe- und CSV-Escaping, Render-Ausgaben aller sechs Ansichten sowie Firebase-Synchronisation mit einer simulierten Datenbank.
- `tests/browser_test.py` enthält den End-to-End-Smoke-Test für Desktop/Mobil, Bearbeiten, Abstimmen, Export/Import, lokale Wiederherstellung und Offline. Er benötigt Playwright, Chromium und den lokalen HTTP-Server; in der Entwicklungsumgebung war Chromium nicht startbar. Deshalb wurde dieser Test **nicht erfolgreich ausgeführt** und keine tatsächliche visuelle Browserabnahme behauptet.
- Firebase-Regel-Emulator, echte Mehrgeräte-Synchronisation, Safari/iOS, Druckvorschau und Accessibility-Audit stehen vor dem Produktiveinsatz noch aus.
