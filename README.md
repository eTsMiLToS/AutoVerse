# AutoVerse · HTW Berlin

Interaktives Automobilmuseum · Zwischenstand für den 20.12.2026

![BMW M4 im Konfigurator](docs/hero.jpg)

**Lizenzhinweis** Die BMW-Datei steht unter CC BY-NC 4.0. Das Museum mit diesem Exponat ist für nichtkommerzielle Lehre und Demonstration vorgesehen. Vor einer Weitergabe die [Quellen und Bearbeitungen](credits.html) sowie die Lizenztexte im Ordner vendor beibehalten. Die Fahrzeugmodelle haben eigene Lizenzen.

## Start

Das Projektverzeichnis in VS Code öffnen und index.html mit Live Server starten.
Alternativ im Projektordner `py -m http.server 8765` (Windows) oder `python3 -m http.server 8765` ausführen und http://localhost:8765 öffnen.
Ein Desktop-Browser mit WebGL 2 ist erforderlich. Ein Doppelklick auf index.html reicht wegen der ES-Module nicht aus. Alle Laufzeitdateien liegen im Repository. Für GitHub Pages eignet sich der Stammordner des Branches main. Alle Importe und Modellpfade sind relativ.

## Vorführung in zwei Minuten

1. Mit **W** auf die Glastüren zugehen. Mit WASD bewegen und mit gedrückter linker Maustaste umsehen. Hinter dem Eingang befinden sich links der Empfang und rechts die Lounge.
2. Am Empfang **E** drücken oder im Gehmodus mit **M** das Zielmenü öffnen. **1 · BMW M4** wählen. Warten, bis **GLB / 4 SEATS** erscheint.
3. Mit **E** die Inspektion starten. Kamera mit der Maus drehen und mit dem Rad zoomen. Lack, Glanzgrad, Innenfarbe und Felgenfarbe ändern. Beim BMW und Mustang lässt sich der Heckspoiler abnehmen.
4. Mit **F** beide Türen öffnen. Mit **C** einsteigen und mit **Q** durch die Sitzplätze wechseln. Die Maus dreht die Kamera frei. WASD verschiebt den Blickpunkt in Sitznähe, **R** und **V** ändern die Höhe.
5. Mit **C** zurück, mit **F** schließen und mit **Escape** oder **E** aussteigen. Die Einstellungen bleiben pro Fahrzeug bis zum Neuladen erhalten.
6. Zum Vergleich den **Centenario** mit Scherentüren zeigen. Am Ende des Mittelgangs führt die beleuchtete Treppe zu zwei stilisierten Formelwagen und zwei Sportmotorrädern. Für den Ausblick über die Halle umdrehen oder **M → Balcony** wählen.

![Rundgang durch das Museum](docs/views.jpg)

## Fahrzeugbestand

| Platz | Modell | Sitze | Besonderheit |
|---|---|---:|---|
| 01 | BMW M4 Competition | 4 | Rückbank, abnehmbarer Spoiler, teilweise unfertiger Innenraum |
| 02 | Ford Mustang Shelby GT500 | 2 | Überrollkäfig vor der Rückbank, abnehmbarer Flügel |
| 03 | Chevrolet Corvette C8 | 2 | Geschlossene Ausgangspose aus der Animation |
| 04 | Lamborghini Centenario | 2 | Scherentüren |
| 05–10 | Sechs eigene Varianten | je 2 | Parametrische Modelle mit vereinfachtem Cockpit |

Die vier GLBs belegen zusammen rund 4,8 MB. Bis zum Laden erscheinen einfache Ersatzmodelle. Bei einem Ladefehler bleibt das Ersatzmodell mit dem Hinweis **SUBSTITUTE MODEL** bedienbar. Oben stehen reine Schauobjekte. Der Manager bietet vorgegebene Informationen und Schnellnavigation. Es gibt keine Fahrphysik.

## Wie funktioniert die Grafik?

- **main.js** steuert Gehen, Außenansicht und Kabine. Die Außenkamera bewegt sich auf einer Kugel um das Fahrzeug. Sitze sind lokale Punkte, die mit der Fahrzeugrotation in Weltkoordinaten transformiert werden. Sobald Kamera und Scharniere stillstehen, entfallen weitere WebGL-Zeichenaufrufe bis zur nächsten Änderung.
- **vehicles.js** lädt GLTFLoader und Meshopt erst in der Nähe eines Exponats. Das Modell wird mit seiner Bounding Box skaliert und zentriert. Die Front zeigt nach −X. Pro Fahrzeug ordnet eine Konfiguration die benannten Teile Lack, Sitzen, Felgen und Türen zu. Object3D.attach erhält beim Wechsel zum Scharnier die Welttransformation. Die Drehung nähert sich zeitabhängig dem Zielwinkel.
- **car.js** und **shapes.js** erzeugen die eigenen Fahrzeuge. Querschnitte werden mit Dreiecken verbunden. UV-Koordinaten ordnen Texturen zu, Normalen bestimmen den Lichteinfall.
- **gallery.js** erzeugt Podeste, Schilder und eine synthetische Umgebung für Metallreflexionen. Eine gerichtete Lichtquelle erzeugt Schatten auf dem Boden und den Podesten. Ein radialer Farbverlauf verstärkt den Kontaktschatten. Es gibt keine dynamischen Spiegelbilder der ganzen Halle.
- **hall.js** und **lounge.js** bauen die Architektur. Die Kamera steigt auf dem Treppenlauf kontinuierlich um sechs Meter. Einfache Kollisionsbereiche begrenzen die Bewegung, auch an der Brüstung. Bei stärkeren Kameraverschiebungen können Innenflächen sichtbar werden.
- **motorsport.js** setzt die vier Exponate im Obergeschoss aus Grundkörpern zusammen.

## Tests

Bei laufendem Server auf Port 8765 in einem zweiten Terminal ausführen. Für den letzten Test Node.js 22 oder neuer verwenden.

```sh
python -m pip install playwright
python -m playwright install chromium
python smoke.py
python tour.py
python models.py
node navigation.mjs
```

Der Rundgang in smoke.py prüft Eingang, Empfang, Interaktion und beide Treppenrichtungen. tour.py prüft die Bedienzustände an allen zehn Stationen und den Quellenlink. models.py prüft die vier GLBs einschließlich Scharnierwinkeln, Materialfarben, Sitzwechsel und Kamerabewegung. Screenshots werden im temporären Verzeichnis gespeichert. navigation.mjs prüft Kollisionsgrenzen und Treppenhöhen. Die Tests ersetzen keine Leistungsprüfung auf dem Präsentationsrechner.

## Quellen und nächste Schritte

Die [Modellprüfung](credits.html) enthält die sechs gelieferten Dateien und fünf weitere recherchierte Modelle. Die [frühere Vorauswahl](MODELS.md) enthält weitere Ideen. Für Februar stehen weitere lizenzierte Modelle, detailliertere Motorsport-Exponate und Tests am Vorführrechner im Vordergrund. Entwicklung mit Unterstützung von OpenAI Codex.
