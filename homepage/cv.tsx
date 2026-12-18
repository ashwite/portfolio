// Mein Bereich Lebenslauf: meine Stationen, die ich beim Scrollen wie mit Filzstift markieren lasse.

import { T } from "../shared/language";
import { setStyle } from "../shared/style-cache";

// Wie lang ein Strich wirklich auf dem Bildschirm ist (px). Die SVGs sind gedehnt (preserveAspectRatio="none")
// und der Strich bleibt gleich dick (non-scaling-stroke). Dadurch misst das Strichmuster in Bildschirm-Pixeln,
// nicht in SVG-Einheiten. Ich taste den Pfad darum ab und rechne jede Teilstrecke mit der Dehnung um.
function screenLength(path: SVGPathElement) {
  const svg = path.ownerSVGElement!;
  const box = svg.getBoundingClientRect();
  const view = svg.viewBox.baseVal;
  const sx = box.width / view.width;
  const sy = box.height / view.height;
  const total = path.getTotalLength();
  let length = 0;
  let prev = path.getPointAtLength(0);
  for (let i = 1; i <= 80; i++) {
    const point = path.getPointAtLength((total * i) / 80);
    length += Math.hypot((point.x - prev.x) * sx, (point.y - prev.y) * sy);
    prev = point;
  }
  return length;
}
// Ich lasse die Kritzeleien im Lebenslauf mit dem Scrollen zeichnen. Jede Station bekommt --draw von 0 bis 1:
// 0, solange sie unten bei 85 % der Fensterhöhe ist, 1, sobald sie bei 45 % angekommen ist. shared/effects.tsx ruft das bei jedem Scrollen auf.
export function drawCvDoodles() {
  // Ich speichere die Länge jedes Strichs als --len. Ich messe nur neu, wenn sich die Größe des SVGs geändert hat,
  // und merke mir die letzte Größe dafür in data-size.
  document.querySelectorAll<SVGPathElement>(".cv-doodles path").forEach((path) => {
    const box = path.ownerSVGElement!.getBoundingClientRect();
    const size = `${Math.round(box.width)}x${Math.round(box.height)}`;
    if (path.dataset.size === size) return;
    path.dataset.size = size;
    path.style.setProperty("--len", `${Math.ceil(screenLength(path))}px`);
  });
  document.querySelectorAll<HTMLElement>(".cv-doodles .cv-row").forEach((row) => {
    const top = row.getBoundingClientRect().top;
    const draw = Math.min(1, Math.max(0, (innerHeight * 0.85 - top) / (innerHeight * 0.4)));
    // Nur schreiben, wenn sich etwas geändert hat. Fertig gezeichnete Zeilen kosten beim Scrollen so nichts mehr.
    setStyle(row, "--draw", draw.toFixed(2));
  });
}
// ---------- Lebenslauf ----------

// Ich beschreibe eine Station mit drei Texten: period steht links grau, title ist die Station, place sagt, wo es war.
export type CvEntry = { period: string; title: string; place: string };
// Die Stationen meines Lebenslaufs, von früher nach heute.
export const cvEntries: CvEntry[] = [
  { period: "2022", title: "Realschulabschluss", place: "Albert-Schweitzer-Schule · Böblingen" },
  { period: "Praktikum", title: "Fachinformatik", place: "Iteratec GmbH · Stuttgart" },
  { period: "Praktikum", title: "Grafikdesign", place: "Siegel Konzeption Gestaltung · Stuttgart" },
  { period: "Heute", title: "Ausbildung zur Fachinformatikerin", place: "Anwendungsentwicklung · Stuttgart" },
];
// Meine Kritzeleien wie mit Filzstift, eine Art pro Station. Das CSS zeichnet jeden Strich mit stroke-dashoffset
// von seiner ganzen Länge (unsichtbar) bis 0 (fertig). Die Länge misst drawCvDoodles().
// Mit viewBox 0 0 100 100 und preserveAspectRatio="none" dehne ich die Form auf die Größe des Titels.
type Doodle = "circle" | "wave" | "zigzag" | "double";
// Ich schreibe jede Form als SVG-Pfad: M setzt den Stift an, C und Q zeichnen Kurven, T setzt eine Kurve fort, L zieht eine Gerade.
const doodlePaths: Record<Doodle, string> = {
  // Eine schiefe Ellipse, die sich am Ende ein Stück überlappt. So sieht es aus, als hätte ich schnell von Hand eingekreist.
  circle: "M 10 12 C 35 -6, 90 -4, 98 30 C 104 62, 80 98, 48 96 C 16 94, -4 72, 2 44 C 6 22, 22 8, 40 6",
  // Ich ziehe eine Wellenlinie unter den Titel.
  wave: "M 0 50 Q 6 10 12 50 T 24 50 T 36 50 T 48 50 T 60 50 T 72 50 T 84 50 T 96 50",
  // Ich ziehe ein Zickzack unter den Titel.
  zigzag: "M 0 70 L 5 20 L 10 70 L 15 20 L 20 70 L 25 20 L 30 70 L 35 20 L 40 70 L 45 20 L 50 70 L 55 20 L 60 70 L 65 20 L 70 70 L 75 20 L 80 70 L 85 20 L 90 70 L 95 20 L 100 70",
  // Ich ziehe zwei schnelle Striche untereinander, in einem Zug: hin, schräg nach unten, zurück.
  // Ich setze dabei nicht ab (kein zweites M), sonst würde sich der zweite Teil zu früh zeichnen.
  double: "M 1 30 C 30 18, 70 40, 99 22 L 92 72 C 62 88, 35 68, 6 80",
};
// Ich lege fest, welche Station welche Kritzelei bekommt (gleiche Reihenfolge wie cvEntries).
const cvDoodles: Doodle[] = ["circle", "wave", "zigzag", "double"];
// Ich verpacke einen Pfad in ein SVG. aria-hidden versteckt die Kritzelei vor Screenreadern, weil sie nur Schmuck ist.
function DoodleSvg({ className, d, viewBox = "0 0 100 100" }: { className: string; d: string; viewBox?: string }) {
  return (
    <svg className={className} viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
// Ich zeige meinen Lebenslauf als ruhige Liste. Die Kritzeleien lege ich als SVG über die Titel. Zwischen den Stationen zeigt ein
// geschwungener Pfeil zur nächsten, und neben „Heute“ setze ich einen kleinen Stern.
export function CvDoodles() {
  return (
    <ol className="cv-doodles">
      {cvEntries.map((entry, i) => {
        const doodle = cvDoodles[i % cvDoodles.length];
        const last = i === cvEntries.length - 1;
        return (
          <li key={entry.title} className="cv-row">
            <span className="cv-period">
              <T>{entry.period}</T>
            </span>
            <div>
              <p className="cv-title">
                <span className="cv-mark">
                  <T>{entry.title}</T>
                  <DoodleSvg className={`cv-doodle cv-doodle-${doodle}`} d={doodlePaths[doodle]} />
                  {last && (
                    <DoodleSvg
                      className="cv-star"
                      viewBox="0 0 40 40"
                      d="M 20 3 L 24 15 L 37 15 L 26 23 L 30 36 L 20 28 L 10 36 L 14 23 L 3 15 L 16 15 Z"
                    />
                  )}
                </span>
              </p>
              <p className="cv-place">
                <T>{entry.place}</T>
              </p>
            </div>
            {!last && <DoodleSvg className="cv-arrow" viewBox="0 0 40 100" d="M 12 2 C 34 22, -4 46, 18 70 C 22 76, 24 84, 24 94 L 14 82 L 24 94 L 33 81" />}
          </li>
        );
      })}
    </ol>
  );
}
