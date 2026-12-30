# Mai-Marsch · Affalterbach

Version **1.1.0** · mobiles Retro-RPG · kein Build, keine Abhängigkeiten

## Spielen

`index.html` direkt öffnen (auch ohne Webserver). Die Datei enthält Spiel, Grafiken und Sound. Für die installierbare Offline-App das vollständige Projekt über HTTPS (oder lokal über localhost) ausliefern.

## GitHub Pages

Die Dateien samt `.nojekyll` in die oberste Ebene des Branches `main` committen. Unter **Settings → Pages → Build and deployment** `Deploy from a branch`, `main` und `/(root)` auswählen und speichern. Die tatsächliche Spieladresse steht nach der Veröffentlichung in den Pages-Einstellungen.

## Lokal als PWA testen

```sh
python -m http.server 8000
```

Im Browser `http://localhost:8000/` öffnen. Einmal online laden, dann kann die App nach erfolgreicher Service-Worker-Installation offline starten. Browsermenü: „App installieren“ oder „Zum Home-Bildschirm“.

## Bedienung

- Touch-Steuerkreuz bzw. WASD/Pfeiltasten; **E** Aktion, **Q** Gruppenmenü, **R** Sprüche, **Esc** Menü.
- PENNY-Parkplatz → Dorffest → Bauernhoffest → Reiterhoffest → AVL → PENNY-Parkplatz. Vier Etappen mit insgesamt 7,0 fiktiven Spielkilometern.
- An jeder Station: beide Wagen parken, Ortsaufgabe erledigen, zwei Bänke sichern, Pommes holen, Wagen abholen. Auf dem Feldweg den Etappenpfeil beachten.
- Vier Minispiele: Bierbank-Tetris, Vorrücken in der Schlange (Pommes/Klo), DJ-Rhythmus, Brotzeit-Memory. Bei Pflichtaufgaben gibt es einen schlechter gewerteten Ausweg statt eines Softlocks.
- Schorle, Brotzeit und Wagenplätze für die Kinder; Bier und Limes nur für die erwachsenen Spielfiguren. Wasser und Sammelpausen halten die Gruppe zusammen. Alkohol ist keine Siegbedingung.
- Menü: drei Schwierigkeitsgrade, Fortsetzen, Einstellungen, Credits, Installationshilfe, Exit. Fortschritt und Bestwert bleiben im lokalen Browserspeicher.

## Neu in 1.1.0

- PENNY ist ein reiner Parkplatz mit Supermarkt und Autos. Das Dorffest bleibt ein eigener Ort. Der Bauernhof hat Scheune, Silo und Trecker; der Reiterhof hat eine Koppel mit Pferden.
- Vier Ortsaufgaben: Maibaum-Girlande, Hofkisten, Koppeltor, AVL-Mülltrennung. Bank- und Pommes-Aufgaben bleiben erhalten.
- Inge legt synthetischen Techno mit 136 BPM auf und läuft hinten. Hans trägt Lederhose und zieht vorn den Technowagen. Wenn die Gruppe zu lange auseinanderläuft, bricht Bluetooth ab.
- Die Gruppe tanzt im Stand bei eingeschalteter Musik. Kommentare werden eingeblendet und nach Möglichkeit mit der deutschen Systemstimme vorgelesen. Unter Einstellungen lassen sich Sprache, Sound und Animationen anpassen.
- NPCs gehen auch selbst zur Toilette oder kurz hinter einen Busch; Hans macht gelegentlich seine eigene Vesper- und Bierpause. Bier, Limes, Schorle, Vesper und Klo haben eigene Animationen bzw. Zustandsanzeigen.
- 1.1.0 verwendet wegen der neuen Start- und Aufgabenstruktur einen separaten Speicherstand. Eine noch laufende 1.0.0-Runde kann weiter mit der älteren HTML-Datei gespielt werden.

## Versionierung

Bei einer neuen Version die sichtbare und interne Versionsnummer in `index.html` sowie `VERSION` in `sw.js` erhöhen. Der Service Worker entfernt bei Aktivierung nur ältere Caches dieses Projekts. Das Spiel prüft die Spielstandversion; bei kompatiblen Änderungen kann man ältere Versionen in `valid()` zulassen oder per Migration aktualisieren.

## Credits

Konzept: deine Affalterbacher Maiwanderung. Umsetzung: Perplexity. Eigene Pixelgrafik und synthetischer Sound. Karte, Figuren und Festbetrieb sind fiktiv.
