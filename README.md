# AutoVerse · Computer Grafik

Zwischenstand für den 20.12.2026 · HTW Berlin

## Start

Das Projektverzeichnis in VS Code öffnen und index.html mit Live Server starten.
Alternativ im Projektordner `py -m http.server 8765` (Windows) oder
`python3 -m http.server 8765` ausführen und http://localhost:8765 öffnen.
Ein Browser mit WebGL 2 ist erforderlich. ES-Module benötigen einen lokalen
Webserver. Alle Laufzeitdateien liegen im Repository.

## Rundgang

![Eingang, Empfang, Autos und Galerie](docs/views.jpg)

1. Mit **W** auf den Eingang zugehen. Die Glastüren öffnen automatisch. Mit WASD bewegen und mit gedrückter linker Maustaste umsehen.
2. Links am Empfang **E** drücken. Der Manager zeigt einen kurzen Wegweiser. **M** öffnet die gleiche Zielauswahl von überall im Gehmodus.
3. Im Erdgeschoss stehen je fünf Sportwagen links und rechts. An einen Wagen herangehen und **E** drücken. Außenansicht mit der Maus drehen und mit dem Rad zoomen.
4. Eine Farbe und Metallic oder Matte wählen. Mit **F** beide Türen öffnen, mit **C** einsteigen und mit **Q** zwischen Fahrer und Beifahrer wechseln.
5. Mit **C** zurück, mit **F** schließen und mit **E** oder **Escape** die Inspektion verlassen. Die Einstellungen bleiben pro Fahrzeug bis zum Neuladen erhalten.
6. Am Ende des Mittelgangs führt eine beleuchtete Treppe auf die Galerie. Dort stehen zwei Formelwagen und zwei Sportmotorräder. Zum Ausblick über die Halle an die Glasbrüstung gehen und umdrehen oder mit **M** den Eintrag **Balcony** auswählen.

## Was passiert beim Rendern?

- **main.js** steuert die Zustände Gehen, Außenansicht und Innenansicht. Die Kamera bewegt sich außen auf einer Kugel um das Fahrzeug. Innen wechselt das Vorzeichen des seitlichen Abstands. Die Gehposition bleibt separat gespeichert.
- **shapes.js** verbindet benachbarte Punkte zweier Querschnitte mit je zwei Dreiecken. UV-Koordinaten ordnen der Oberfläche eine Textur zu. Normalen bestimmen den Lichteinfall.
- **car.js** baut zehn Ausführungen in drei Grundformen eines parametrischen Sportwagens. Die Front zeigt entlang der negativen X-Achse. Jede Tür hat eine eigene Gruppe mit Ursprung am Scharnier. Die Animation nähert die Drehung pro Frame dem Zielwinkel an. Die Zeitdifferenz fließt in die Berechnung ein.
- **gallery.js** erzeugt Architektur, Podeste, Schilder und eine Umgebungstextur für Reflexionen. Ein radialer Farbverlauf simuliert den Kontaktschatten. Höhere Rauheit streut die Reflexionen des Lacks.

- **hall.js** baut Empfang, Schiebetüren, Etage und Treppe. Die Stufen sind einzelne Quader. Für die Kamera steigt die Höhe auf dem Treppenlauf kontinuierlich um sechs Meter an. Kollisionsgrenzen verhindern einen seitlichen Sprung zwischen den Stockwerken.
- **motorsport.js** setzt die Ausstellungsstücke auf der Galerie aus geometrischen Grundkörpern zusammen.

## Umfang

Stilisierte Eigenmodelle mit vereinfachtem Cockpit und rechteckigen Kollisionsbereichen. Zwei Etagen. Die zehn Sportwagen haben je zwei Sitzkameras. Die vier Motorsport-Exponate im Obergeschoss sind reine Schauobjekte. Der Manager bietet vorgegebene Informationen und Schnellnavigation. Keine Probefahrt. Die Bedienelemente sind für Desktop ausgelegt. Die Türen sind animiert, die Motorhauben fest.

## Realistische Modelle

[13 Sketchfab-Kandidaten mit Quellen und Prüfpunkten](MODELS.md). Es wurden keine dieser externen Fahrzeugdateien eingebunden.

## Quellen und Lizenz

Three.js Authors. *three 0.170.0*, 31.10.2024, Three.js-Projekt über npm.
https://registry.npmjs.org/three/-/three-0.170.0.tgz (Abruf 15.12.2026).
Die Dateien vendor/three.module.min.js und vendor/LICENSE stammen unverändert aus diesem Paket (MIT).

Fahrzeuge, Felgen, Innenräume, Texturen, Typenschilder, Umgebung und Schatten werden im Projektcode erzeugt. Keine externen Modelle, Bilder oder Schriftdateien. Der Prototyp wurde mit Unterstützung von OpenAI Codex entwickelt.

## Browser-Test



Am 15.12.2026 mit Chromium 133 und SwiftShader getestet. Bei laufendem Server auf Port 8765 in einem zweiten Terminal ausführen:

```sh
python -m pip install playwright
python -m playwright install chromium
python smoke.py
python tour.py
```

smoke.py prüft Eingang, Empfang, Fahrzeuginteraktion und Treppenauf- und -abstieg im Browser. Screenshots landen im temporären Verzeichnis. tour.py prüft zusätzlich die Auswahl, die Türsteuerung und beide Sitzzustände für alle zehn Wagen. Der zweite Test prüft UI-Zustände, keine Bildinhalte.
