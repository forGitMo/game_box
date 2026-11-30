# Spielebox (GitHub Pages, ohne Backend)

Würfelreise (Hauptspiel), Jeopardy, Werwolf und Higher or Lower im Minecraft-Stil. Reine statische Website: HTML, CSS, JavaScript. Kein eigener Server, kein Supabase/Firebase.

## Veröffentlichen auf GitHub Pages (das musst du selbst tun)

1. Auf github.com einloggen → **New repository** → Name z. B. `spielebox`. Bei GitHub Free muss das Repository **Public** sein.
2. **Add file → Upload files**: den **Inhalt** dieses Ordners hochziehen (`index.html`, `css/`, `js/` (inkl. `js/wr.js`), `assets/`, `manifest.webmanifest`, `sw.js`, `.nojekyll`, `README.md`; `tests/` wird für die Seite nicht gebraucht). `index.html` muss direkt im Hauptverzeichnis liegen. Mit **Commit changes** bestätigen.
3. **Settings → Pages**: unter *Build and deployment* → *Source*: **Deploy from a branch**, Branch **main**, Ordner **/ (root)** → **Save**.
4. Nach 1–2 Minuten erscheint oben die Adresse `https://DEINNAME.github.io/spielebox/`. Diesen Link testen.
5. Updates: Dateien erneut hochladen (überschreiben). Alle Pfade sind relativ, die Seite läuft auch in einem Unterordner.

Lokal testen: im Ordner `python3 -m http.server` starten und `http://localhost:8000` öffnen (nicht per Doppelklick, wegen Schriften).

## Neu in dieser Version

- **Handy:** Brett mit lesbaren Kategorien und Wisch-Hinweis, aufgeräumte Knopfleiste mit „⋯ Mehr“-Menü, farbige Hauptknöpfe, Tastaturhinweis.
- **Lobby:** QR-Code und „Teilen“-Knopf, Verbindungsstatus pro Spieler (🟢/🔴, offline seit …), Vermittler-Status, Code-Feld nimmt auch ganze Links (Großbuchstaben automatisch).
- **Wiederherstellung:** Lädt der Spielleiter die Seite neu, bietet der Hub „Lobby wiederherstellen“ an (Spieler, Einstellungen, Jeopardy-Teams/Punkte). Spieler verbinden sich automatisch neu. Eine laufende **Werwolf-Runde** wird ebenfalls fortgesetzt: Rollen, Lebende, Tränke, Liebespaar usw. werden an jeder Schrittgrenze gespeichert. Nach dem Neuladen beginnt der aktuelle Schritt (z. B. Nachtschritt oder Abstimmung) neu; angefangene Stimmen müssen wiederholt werden. Eine laufende **Würfelreise** und **Higher or Lower**-Runde gehen genau an der Stelle weiter, an der sie waren (Positionen, Zug, laufendes Minispiel mit bereits gesendeten Antworten bzw. Zahlenstrahl, Leben und Punkte).
- **Jeopardy:** Fragetypen Multiple Choice und Schätzfrage (Editor, Spielerantworten auf dem Handy, Auto-Wertung), Fragenpakete (Filme, Musik, Tiere, Sport, Essen, Technik, Multiple Choice, Schätzen), Fragen/Kategorien verschieben und kopieren, Fragensets als Datei exportieren/importieren.
- **Werwolf:** neue Rollen Beschützer, Mädchen, Bürgermeister (doppelte Stimme), Urwolf, Dieb; Diskussions-Timer; Totenchat; Tag/Nacht-Look mit Rollenkarten; Spielleiter-Werkzeuge (Pause, Rolle ändern, töten, wiederbeleben, entfernen, Protokoll, „wartet auf …“); „Neue Runde“ mit denselben Spielern.
- **Werwolf an einem Gerät:** ohne Spielleiter, Rollen reihum, das Gerät ist nachts der Erzähler. Details im Abschnitt unten.
- **Higher or Lower (Zahlenstrahl):** neues Spiel für ein Gerät oder die Online-Lobby. Wörter per Drag & Drop auf einem Zahlenstrahl einsortieren, 3 Leben pro Strahl, steigende Punkte pro Strahl, eigene Listen. Details im Abschnitt unten.
- **Installierbar/Offline:** als App zum Startbildschirm hinzufügbar (PWA). Die Seite lädt neue Versionen zuerst aus dem Netz und fällt ohne Netz auf den Cache zurück. Online-Spiele brauchen weiterhin Internet.

## Würfelreise (Hauptspiel)

Würfel-Brettspiel für die Online-Lobby (2 bis 8 Spieler empfohlen). Hub → **🎲 Würfelreise** erstellt direkt eine Lobby; der Spielleiter-Bildschirm (TV/Laptop) zeigt das Brett, jeder würfelt und antwortet auf dem eigenen Handy.

- **Brett:** 42 Felder als Schlangenpfad von 🏁 Start bis 🏰 Ziel durch Wiese, Wald, Höhle und Berg. Wer zuerst das Ziel erreicht, gewinnt (keine exakte Augenzahl nötig). Kommen mehrere gleichzeitig an, teilen sie sich den Sieg.
- **Felder:** 🎯 Quiz und 📈 Zahlenstrahl (Minispiel für alle), 🐺 Wolf (der Spieler schickt jemanden 3 Felder zurück; ohne Wahl trifft es den Führenden), ⏩ +3, ⏪ −3, 🌀 Abkürzung, 🎲 nochmal würfeln. Felder, auf die man durch eine Feldwirkung oder ein Minispiel kommt, lösen nichts weiter aus.
- **Minispiele:** eine Runde = eine Frage, 25 Sekunden. Richtig = 2 Felder vor, wer auf dem Feld steht, bekommt +1 extra. 🎯 nimmt eine Frage aus dem gewählten Jeopardy-Set und allen Fragenpaketen (ohne Bild/Audio): Multiple Choice und Schätzfragen (am nächsten dran gewinnt) werden automatisch gewertet, bei freien Antworten tippt der Spielleiter an, wer richtig lag. 📈 zeigt eine Karte mit Wert aus den Higher-or-Lower-Listen und fragt, ob eine zweite höher oder niedriger ist; der Wert wird erst nach dem Aufdecken gesendet.
- Ist ein Spieler offline, kann der Spielleiter für ihn würfeln. Wer die Lobby verlässt, wird aus der Reise entfernt. Lädt der Spielleiter neu, geht die Reise nach „Lobby wiederherstellen“ an derselben Stelle weiter.

## Werwolf an einem Gerät

Hub → **An einem Gerät → 🐺 Werwolf**. Kein Spielleiter nötig: Namen eintippen (4 bis 20), Rollen zählen, optional Diskussionszeit und vorgelesene Ansagen.

- **Rollen verteilen:** Das Gerät geht reihum. Jede Person tippt „Ich bin …“, sieht ihre Rolle (Werwölfe auch ihr Rudel) und verbirgt sie wieder.
- **Nacht:** Das Gerät liegt in der Mitte und ist der Erzähler. Es ruft jede Rolle einzeln auf („Seherin, wach auf und nimm das Gerät“), erst nach „Ich bin wach“ erscheinen Auswahl und Ergebnis, danach „Gerät zurücklegen, Augen zu“. Die Werwölfe wachen gemeinsam auf, einer tippt das Opfer.
- **Geheimpost am Morgen:** Spielen Mädchen oder Urwolf mit (oder hat Amor in der ersten Nacht ein Paar gewählt), geht das Gerät vor der Ansage reihum. Jede Person sieht ihre Nachricht (Hinweis des Mädchens, Infektion, Verliebt) oder „Nichts Neues“. Weil alle dran sind, verrät die Runde nichts.
- **Tag:** Tote werden mit Rolle angesagt, das Dorf stimmt ab und tippt gemeinsam den Namen. „🔒 Rolle nachsehen“ zeigt einer Person geheim ihre Rolle und Notizen.
- Spielleiter-Werkzeuge, „Rollen zeigen“ und Protokoll gibt es in diesem Modus nicht. Eine laufende Runde übersteht das Neuladen der Seite noch nicht.

## Higher or Lower (Zahlenstrahl)

Pro Kategorie gibt es einen **Zahlenstrahl** (x-Achse, links niedrig, rechts hoch). Zu Beginn liegt eine Karte mit Wert (der Wert nahe dem Median) als Anker auf der Achse. Unter dem Strahl liegen alle noch nicht einsortierten Wörter (ohne Werte). Reihum sucht sich das Team am Zug **selbst ein Wort aus** und zieht es per Drag & Drop an die richtige Stelle zwischen den bekannten Karten. Der Startwert ist immer der Mittelwert der Kategorie und liegt mittig. **Falsch = 1 von 3 Leben weg**, das Wort bleibt im Deck und wird nicht aufgedeckt (auch nicht seine richtige Stelle). Der Strahl endet, wenn nur noch ein Team übrig ist (bei einem einzelnen Team: wenn es keine Leben mehr hat) oder der Kartenstapel leer ist. Wer zuletzt steht bzw. die meisten Leben hat (Gleichstand: mehr richtige Karten, sonst teilen sich die Teams die Punkte), bekommt die Punkte des Strahls: **Basispunkte × Nummer des Strahls** (1. Strahl 100, 2. Strahl 200 …). Danach folgt der nächste Strahl mit der nächsten Kategorie und wieder 3 Leben für alle. Einzelnes Team: Punkte anteilig nach übrigen Leben.

**Ein Gerät:** Teams in der Setup-Ansicht eintragen. **Online-Lobby:** jeder Spieler ist ein eigenes Team und zieht auf seinem Handy die Karte per Drag & Drop an die richtige Stelle; der Wert der verdeckten Karte wird nie vorab gesendet. Verlässt jemand das Spiel, verliert er alle Leben. Eigene Listen (Name; Zahl pro Zeile, mind. 5 Zeilen) lassen sich in der Setup-Ansicht anlegen. Die eingebauten Werte sind gerundete Näherungen aus dem Gedächtnis des Entwicklers und nicht extern geprüft.

## Punkte-Regel

Falsche Antwort: **halber Abzug** (z. B. −50 bei 100). Klauen: Antwortet ein anderes Team richtig, nachdem ein Team falsch lag, gibt es **halbe Punkte** (+50). Beim Finale gelten weiter die eingetragenen Einsätze.

## So spielt man online

- **Spielleiter**: Hub → *Spiel leiten* → Lobby (Jeopardy oder Werwolf) erstellen → Code oder Einladungslink verschicken → Einstellungen → *Spiel starten*. **Die Seite muss während des Spiels offen bleiben.** Der Spielleiter-Browser ist der Host und die einzige Autorität.
- **Spieler**: Link öffnen (oder Hub → *Mitspielen*), Profil anlegen (einmalig), Code eingeben. Rolle und Aktionen erscheinen auf dem eigenen Gerät.
- Verbindungsabbruch: Spieler verbinden sich automatisch neu (Status wird angezeigt), der Spielleiter sieht „offline“ (📴).
- Manueller Modus (Copy-Paste), falls der Vermittler nicht erreichbar ist: Spielleiter → *Spieler manuell hinzufügen*, Text an den Spieler schicken, Antwort zurückkopieren.

## Daten & Speicher

Alles liegt im Browser (localStorage für Einstellungen/Profile/Statistik/Fragensets, IndexedDB für Bilder und Audio). Es bleibt nach Neuladen erhalten.
⚙ Einstellungen → **Export/Backup (JSON)**, **Import**, **Alles zurücksetzen** und Speicherstatus (belegt, dauerhaft gesichert, Alter des letzten Backups).

## Verbindungsprobleme

Bleibt ein Spieler bei „Verbinde …“, zeigt die Seite darunter den Grund (Vermittler nicht erreichbar / Direktverbindung gescheitert). Hilft nichts: anderes Netz probieren (mobile Daten) oder unter ⚙ Einstellungen → Verbindung einen eigenen TURN-Server eintragen (z. B. kostenloses Konto bei einem TURN-Anbieter). Der Eintrag wird nur lokal gespeichert, nicht im Code.

## Ehrliche Einschränkungen

1. **Keine echte Admin-Sicherheit.** Ohne Server kann niemand Rechte durchsetzen. „Spielleiter“ ist, wer die Lobby erstellt hat und deren Host ist. Spieler können nur Nachrichten an den Host senden, der sie prüft (Vote-IDs, Lebend-Status, Team-Zuordnung, Sperrliste). Wer aber die Entwicklertools bedient, kann seinen **eigenen** Browser verändern (z. B. eigene Statistik, eigene Anzeige). Für Freundesrunden okay, nicht für Wettbewerbe.
2. **Geheimnisse:** Rollen und Antworten werden nur Punkt-zu-Punkt an den jeweiligen Spieler gesendet. Der Spielleiter sieht alles (gewollt). Wer die Rolle seines eigenen Geräts anzeigt, kann sie natürlich weitererzählen.
3. **Signalisierung ist nötig.** Für Online-Multiplayer braucht WebRTC einen Vermittler. Verwendet wird der kostenlose öffentliche **PeerJS-Cloud-Dienst** (nur zum Verbindungsaufbau) sowie Google-STUN und PeerJS-TURN-Relay. Das sind externe Dienste ohne Garantie. Fällt PeerJS-Cloud aus, hilft nur der manuelle Modus (nur STUN, funktioniert nicht in jedem Netz).
4. **Netzwerke:** Manche Mobilfunk-/Firmen-/Schul-Netze blockieren WebRTC. Dann klappt die Verbindung evtl. nicht.
5. **Hostverlust:** Lädt der Spielleiter die Seite neu oder schließt sie, sind alle Spieler kurz getrennt. Über „Lobby wiederherstellen“ im Hub geht es weiter (Jeopardy-Punkte und Werwolf-Runde werden fortgesetzt, der aktuelle Werwolf-Schritt beginnt neu; Würfelreise und Higher or Lower laufen an derselben Stelle weiter).
6. **Profile/Statistiken** gelten nur im jeweiligen Browser, werden nicht synchronisiert. Backup nutzen. Safari kann Daten bei längerer Nichtnutzung löschen. Im Privatmodus gehen Daten verloren.
7. **Gemeinsamer Speicher:** Alle `*.github.io`-Seiten desselben Kontos teilen sich den Browser-Ursprung; die Schlüssel sind deshalb mit `jeopardy-minecraft-v1` präfixiert.
8. Daten aus dem alten Claude-Artefakt werden nicht automatisch übernommen. Dort Fragen als Text exportieren („Text erzeugen“) und hier mit „Text laden“ einfügen.
9. Bilder werden verkleinert in IndexedDB gespeichert. Der Text-Export enthält nur Verweise; für Bilder/Audio das JSON-Backup nutzen. Spieler-Geräte erhalten Bilder bis ca. 150 KB.
10. Manuelles Töten durch den Spielleiter löst keinen Jäger-Schuss aus. Das Mädchen bekommt nur unsichere Hinweise. Beim Dieb gibt es keine Sonderfälle über die Grundregel hinaus.
11. Das TURN-Passwort (Metered) steht im öffentlichen Code und kann von Fremden verbraucht werden; im Metered-Dashboard erneuerbar.
12. Schutz beim Spielleiter: pro Verbindung höchstens ca. 20 Nachrichten/s (wer dauerhaft flutet, wird getrennt), Nachrichten über 8 KB werden verworfen, Verbindungen ohne Anmeldung nach 30 s geschlossen, höchstens 60 gleichzeitig. Totenchat: max. 1 Nachricht/s und 5 in 10 s. Importierte Fragensets werden geprüft (max. 10 Zeilen, 30 Kategorien, Texte bis 2000 Zeichen, nur eingebettete Bilder/Audio, Datei bis 20 MB).
13. Nicht umgesetzt: lokale PIN für den Spielleiterbereich (wäre ohnehin nur Scheinschutz), Werwolf an einem Gerät.

## Entwicklung/Tests

`npm install jsdom fake-indexeddb`, dann die Testskripte einzeln starten (alle nutzen `tests/harness.js` mit Mock-Netzwerk für PeerJS):

- `node tests/run.js`: Lobby, Beitritt, Rollen-Geheimhaltung, ganzes Werwolf-Spiel, Kick/Sperre, Wiederverbinden, Buzzer, Statistik, Export/Import.
- `node tests/run2.js`: neue Werwolf-Rollen, ganze Runden damit, „Neue Runde“ mit denselben Spielern.
- `node tests/run3.js`: Jeopardy-Punkte-Regel (halber Abzug, Klauen mit halben Punkten).
- `node tests/run4.js`: Higher or Lower an einem Gerät (Start-Karte, Leben, falsche Karte bleibt verdeckt, Punkte pro Strahl, Endstand) und online (nur der Spieler am Zug darf ziehen, Werte werden nicht vorab gesendet).
- `node tests/run5.js`: Werwolf-Runde nach Neuladen des Spielleiters fortsetzen (in der Nacht und während der Abstimmung).
- `node tests/run6.js`: Ratelimiting und Eingabeprüfungen (Nachrichtenflut, zu große Nachrichten, Anmeldefrist, Namen/Chat bereinigen, Fragenset-, Backup- und TURN-Eingaben prüfen).
- `node tests/run7.js`: Würfelreise (Brett, Würfeln nur durch den Spieler am Zug, alle Feldwirkungen, Wolf, Quiz/Schätzfrage/freie Antwort, Zahlenstrahl, Lösung nicht vorab gesendet, Ziel, Statistik, Spieler verlässt das Spiel).
- `node tests/run8.js`: Würfelreise und Higher or Lower nach Neuladen des Spielleiters fortsetzen (während Minispiel, Würfeln, Zug und Auflösung; Spielende und Zurücksetzen löschen den Spielstand).
- `node tests/run9.js`: Werwolf an einem Gerät (Einstellungen, Rollen reihum, Nachtaufrufe, Geheimpost mit Mädchen/Urwolf/Amor, Rolle nachsehen, Abstimmung, Ende, Online-Runde unberührt).

**Echte WebRTC-Verbindungen und der manuelle Copy-Paste-Modus sind in dieser Umgebung nicht testbar** und sollten nach dem Veröffentlichen mit zwei echten Geräten geprüft werden.

PeerJS 1.5.5 (MIT), qrcode-generator (MIT) liegt lokal in `js/vendor/`, Schriften (Press Start 2P, VT323; OFL) in `assets/fonts/`.
