# Mein React-Portfolio

Hi, ich bin Hannah! Ich mache eine Ausbildung zur Fachinformatikerin für Anwendungsentwicklung und interessiere mich sehr für Grafikdesign. In diesem Portfolio bringe ich beides zusammen. Hier zeige ich meine Projekte und erzähle, wie ich arbeite und was ich in meiner Ausbildung lerne.

## Was du hier findest

Auf der Startseite findest du meinen Namen aus lauter kleinen Buchstaben, meine Projekte als Stofffetzen zum Ziehen und Knittern, meinen Lebenslauf, meine Kenntnisse, den Bereich „Über mich“ und ein Blatt zum Kritzeln, das als Papierflieger davonfliegt. Zu jedem Projekt gibt es eine eigene Seite mit den verwendeten Technologien und meinen Lernerfahrungen.

- **React-Portfolio** – die Website aus diesem Repository. Hier habe ich mein eigenes Design mit React und TypeScript umgesetzt.
- **brainly** – drei Rätselspiele im Browser mit einem gemeinsamen XP-System. Du kannst Sudoku lösen, in Mudoku einen Fall klären oder in Wordle eine Wortleiter bauen.
- **Währungsrechner** – ein Java-Projekt, bei dem ich mit SQL und einer REST-Schnittstelle gearbeitet habe.

Die Oberfläche gibt es auf Deutsch und Englisch. Oben rechts neben DE/EN schaltet ein Punkt zwischen hellem und dunklem Modus um. Unten rechts steht eine zweite feste Leiste: Mit – und + mache ich die Schrift kleiner oder größer, mit ø halte ich alle Bewegungen der Seite an (dann steht dort ein o, ein Klick startet sie wieder). Alle drei Einstellungen merkt sich der Browser für den nächsten Besuch.

Impressum, Datenschutz, go deeper und die Projektseiten sind gerade in Arbeit. Bis sie fertig sind, leite ich sie auf die Seite `/construction` weiter.

## Wie ich das Portfolio aufgebaut habe

Mit **React** baue ich wiederverwendbare Komponenten wie die Projektfetzen und die Navigation. **TypeScript** hilft mir dabei, die Daten für diese Komponenten zu typisieren. Die Projektinfos liegen in einer eigenen Datei, sodass ich zum Beispiel eine Beschreibung oder einen Link direkt dort ändern kann.

**React Router** zeigt je nach Adresse die Startseite oder eine andere Seite an. Die Footer-Seiten `/impressum` und `/datenschutz` sind fertig. Die Projektseiten (`/projekte/…`) und `/go-deeper` führen im Moment noch zur Baustellen-Seite `/construction`. Die Menüpunkte im Header springen nur zu den Bereichen der Startseite. Für das Layout und die Animationen verwende ich **CSS**. Meine Hauptschrift ist Outfit (SIL Open Font License). Sie liegt als `assets/Outfit-Variable.ttf` bei, ihre Lizenz steht in `assets/Outfit-OFL.txt`. **Vite** startet die Entwicklungsumgebung und erstellt den Build.

| Ordner | Inhalt |
| --- | --- |
| [`index.html`](index.html) | Die einzige HTML-Datei. React setzt darin die Website ein. |
| [`homepage/`](homepage) | Ein Bereich der Startseite pro Datei: `hero` (ashwite), `greeting`, `projects`, `cv`, `skills`, `about`, `contact`; `home` setzt sie zusammen. Dazu `footer`, den `pages/start.tsx` unter jede Seite setzt |
| [`pages/`](pages) | `start.tsx` ist der Einstieg mit den Routen (welche Adresse welche Seite zeigt). Dazu die eigenen Seiten: `construction` (Baustelle), `go-deeper`, `privacy` (Datenschutz), `imprint` (Impressum) und die Projektdetailseite `project` |
| [`projects/`](projects) | Ein Projekt pro Datei; `all.ts` legt den Typ fest und sammelt sie in der Reihenfolge der Startseite |
| [`shared/`](shared) | Was überall gebraucht wird: `language` (Übersetzungen, DE/EN, heller/dunkler Modus, Bewegung an/aus), `layout` (Header, Menü), `corner` (Leiste unten rechts mit –, + und ø), `effects` (Scroll-Effekte) |
| [`style.css`](style.css) | Layout, Animationen und Schriftdefinitionen |
| [`json/package.json`](json/package.json) | npm-Befehle und Pakete |
| [`json/tsconfig.json`](json/tsconfig.json) | TypeScript-Konfiguration |
| [`vite.config.mts`](vite.config.mts) | Vite-Konfiguration für Entwicklung und Build |
| [`assets/`](assets) | Bilder, Logo und die Schrift Outfit, alle direkt im Ordner |

## Lokal starten

Der Build läuft mit **Node.js 24.22.0** und **npm 11.19.1**. Nach dem Klonen installierst du im Projektordner die Abhängigkeiten und startest den Entwicklungsserver.

```sh
npm --prefix json install
npm --prefix json run dev
```

Mit `--prefix json` gebe ich npm den Ordner mit den Paketdateien an. Die Installation legt die Pakete in `json/node_modules/` ab. Vite und TypeScript greifen direkt auf diese Installation zu.

Danach kannst du die Adresse öffnen, die Vite im Terminal anzeigt. Standardmäßig ist das `http://localhost:5173`.

Mit `npm --prefix json run build` prüfe ich die TypeScript-Dateien und erstelle den Build im Ordner `dist/`. Mit `npm --prefix json run preview` kann ich mir diesen Build lokal ansehen.

### Die Projektdateien verstehen

Ich beginne bei `index.html`. Die Datei legt den leeren Bereich an, in den React meine Website einsetzt. Das Einstiegsmodul `pages/start.tsx` verbindet die Adressen mit den Ansichten aus `homepage/` und `pages/`. `style.css` bestimmt, wie diese Ansichten aussehen.

In `json/package.json` stehen die npm-Befehle und die Pakete, auf denen das Projekt aufbaut. Die Datei ist reines JSON und erlaubt keine Kommentare.

`json/tsconfig.json` legt fest, welche Dateien TypeScript prüft. `vite.config.mts` stellt die Werkzeuge für Entwicklung und Build ein. Meine Schriftlizenzen bleiben dabei im erzeugten Stylesheet erhalten.

### Wie ich die npm-Dateien lese

JSON speichert Daten als Schlüssel und Werte. Geschweifte Klammern umfassen ein Objekt, eckige Klammern eine Liste. In `"private": true` ist `private` der Name des Felds und `true` ein Wahrheitswert. In `"name": "block-6-hb"` ist der Wert ein Text. Ein leeres Paar Anführungszeichen `""` steht für einen Text ohne Zeichen. Ein Doppelpunkt verbindet den Schlüssel mit seinem Wert und Kommas trennen die Einträge.

#### Was ich in `json/package.json` festlege

| Feld | Was es in meinem Projekt bedeutet |
| --- | --- |
| `name` | Ich verwende `block-6-hb` als technischen Projektnamen für npm. Die Überschrift im Browser kommt aus der Website. |
| `version` | Ich führe das Projekt bei npm als Version `0.0.0`. Versionsnummern bestehen üblicherweise aus Haupt-, Neben- und Korrekturversion. |
| `private` | Mit `true` sperre ich das Veröffentlichen dieses Pakets über `npm publish`. Den fertigen Website-Build kann ich weiterhin veröffentlichen. |
| `type` | Mit `module` liest Node die JavaScript-Dateien dieses Projekts als ES-Module. Ein Modul kann mit `import` Funktionen oder Werte aus anderen Dateien laden. |
| `scripts` | Ich vergebe kurze Namen für Terminalbefehle. `npm --prefix json run build` führt den Text aus, den ich unter `build` eingetragen habe. |
| `dependencies` | Hier führe ich React, React DOM und React Router auf. React beschreibt die Oberfläche, React DOM setzt sie im Browser ein und der Router ordnet URLs den Ansichten zu. |
| `devDependencies` | Hier stehen meine Entwicklungswerkzeuge. Vite verarbeitet den Quellcode, TypeScript prüft Typen und Prettier steht zur Formatierung bereit. Die Pakete mit `@types/` liefern Typinformationen zu Node und React. |

Bei `npm --prefix json run build` wechsle ich zuerst mit `cd ..` von `json/` in den Projektstamm. Dort führt npm `tsc -b json/tsconfig.json` aus. Das ist die TypeScript-Prüfung für dieses Projekt. Das `&&` startet `vite build` nur, wenn die Prüfung erfolgreich war. Die Option `--config vite.config.mts` gibt an, welche Vite-Konfiguration den Build steuert.

#### Wie ich eine Versionsangabe nachvollziehe

Für Vite steht in `json/package.json` der Bereich `^8.2.2`. Das Dach erlaubt hier passende Versionen innerhalb der Hauptversion 8 ab 8.2.2. Welche Version npm tatsächlich installiert hat, zeigt `npm --prefix json ls vite`. Bei TypeScript erlaubt `~6.0.2` passende Korrekturversionen innerhalb von 6.0. Prettier ist mit `3.9.10` als exakte Version eingetragen.

Wenn ich das Projekt frisch installiere, verwende ich `npm --prefix json install`. npm holt dann die neuesten Versionen, die zu den Bereichen in `json/package.json` passen.
