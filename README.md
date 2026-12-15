# AutoVerse · Computer Grafik

Zwischenstand für den 20.12.2026 · HTW Berlin

## Start

Das Projektverzeichnis in VS Code öffnen und index.html mit Live Server starten.
Alternativ im Projektordner `py -m http.server 8765` (Windows) oder
`python3 -m http.server 8765` ausführen und http://localhost:8765 öffnen.
Ein Browser mit WebGL 2 ist erforderlich. ES-Module benötigen einen lokalen
Webserver. Alle Laufzeitdateien liegen im Repository.

## Demo in einer Minute

1. Mit WASD durch die Halle gehen und mit gedrückter linker Maustaste umsehen.
2. Beim Vela S mit E die Außenansicht öffnen. Mit der Maus drehen und mit dem Rad zoomen.
3. Eine Lackfarbe wählen. Auf Metallic klicken, um matte Oberflächen zu vergleichen.
4. Mit F beide Türen öffnen. Mit C einsteigen und mit Q den Sitz wechseln.
5. Mit C zurück zur Außenansicht, F zum Schließen und E oder Escape zum Aussteigen.
6. Zum blauen Ion GT links oder zum Apex R mit Heckflügel rechts gehen. Jedes Auto behält seine Einstellungen bis zum Neuladen.

## Was passiert beim Rendern?

- **main.js** steuert die Zustände Gehen, Außenansicht und Innenansicht. Die Kamera bewegt sich außen auf einer Kugel um das Fahrzeug. Innen wechselt das Vorzeichen des seitlichen Abstands. Die Gehposition bleibt separat gespeichert.
- **shapes.js** verbindet benachbarte Punkte zweier Querschnitte mit je zwei Dreiecken. UV-Koordinaten ordnen der Oberfläche eine Textur zu. Normalen bestimmen den Lichteinfall.
- **car.js** baut drei Varianten eines parametrischen Sportwagens. Die Front zeigt entlang der negativen X-Achse. Jede Tür hat eine eigene Gruppe mit Ursprung am Scharnier. Die Animation nähert die Drehung pro Frame dem Zielwinkel an. Die Zeitdifferenz fließt in die Berechnung ein.
- **gallery.js** erzeugt Architektur, Podeste, Schilder und eine Umgebungstextur für Reflexionen. Ein radialer Farbverlauf simuliert den Kontaktschatten. Höhere Rauheit streut die Reflexionen des Lacks.

## Umfang

Stilisierte Eigenmodelle mit vereinfachtem Cockpit und rechteckigen Kollisionsbereichen. Eine Etage, keine Probefahrt. Die Bedienelemente sind für Desktop ausgelegt. Die Türen sind animiert, die Motorhauben fest.

## Quellen und Lizenz

Three.js Authors. *three 0.170.0*, 31.10.2024, Three.js-Projekt über npm.
https://registry.npmjs.org/three/-/three-0.170.0.tgz (Abruf 15.12.2026).
Die Dateien vendor/three.module.min.js und vendor/LICENSE stammen unverändert aus diesem Paket (MIT).

Fahrzeuge, Felgen, Innenräume, Texturen, Typenschilder, Umgebung und Schatten werden im Projektcode erzeugt. Keine externen Modelle, Bilder oder Schriftdateien. Der Prototyp wurde mit Unterstützung von OpenAI Codex entwickelt.

## Browser-Test

![Galerie, Türen, Fahrer- und Beifahrersitz](docs/views.jpg)

Am 15.12.2026 mit Chromium 133 und SwiftShader getestet. Bei laufendem Server auf Port 8765 in einem zweiten Terminal ausführen:

```sh
python -m pip install playwright
python -m playwright install chromium
python smoke.py
```

Der Test öffnet die Inspektion, ändert Farbe und Material, bedient die Türen, wechselt die Sitze und geht aus dem Interaktionsbereich. Er prüft UI-Zustände und Browserfehler. Vier Screenshots zur Sichtkontrolle landen im temporären Verzeichnis.
