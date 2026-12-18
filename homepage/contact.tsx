// Bereich Kontakt: E-Mail zum Kopieren, meine Profile und der Doodle-Papierflieger.

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import paperImage from "../assets/paper.jpg";
import { usePreferences, translate, T } from "../shared/language";

// ---------- Kontakt ----------

// Meine Kontaktdaten. Einen leeren Eintrag ("") lasse ich auf der Seite einfach weg.
export const contact = {
  email: "awite@mail.de",
  github: "https://github.com/ashwite",
  gitlab: "https://gitlab.com/ashwite",
  linkedin: "",
  instagram: "https://www.instagram.com/ashw1te/",
};
// So lange (ms) lasse ich die Blase „Kopiert!“ stehen.
const COPIED_TIME = 1400;
// Ich kopiere Text in die Zwischenablage. Erst versuche ich den modernen Weg (navigator.clipboard). Verweigert der Browser ihn,
// nehme ich den alten über ein unsichtbares Textfeld und den Befehl „copy“. Ich gebe zurück, ob es geklappt hat.
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = text;
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.append(field);
    field.select();
    const done = document.execCommand("copy");
    field.remove();
    return done;
  }
}
// Mein Kontaktbereich: „Say hi,“, darunter groß meine E-Mail zum Kopieren, das Blatt zum Kritzeln und unten rechts meine Profile.
export function Contact() {
  const { language } = usePreferences();
  const bubble = useRef<HTMLSpanElement>(null);
  const timer = useRef(0);
  // Ich räume den Timer der Blase auf, wenn der Bereich verschwindet.
  useEffect(() => () => clearTimeout(timer.current), []);

  // Ich zeige meine Profile in fester Reihenfolge, aber nur die ausgefüllten.
  const profiles = [
    { label: "GitHub", href: contact.github },
    { label: "GitLab", href: contact.gitlab },
    { label: "LinkedIn", href: contact.linkedin },
    { label: "Instagram", href: contact.instagram },
  ].filter((profile) => profile.href);

  // Ein Klick kopiert die Adresse und zeigt an der Klickstelle eine Blase wie bei den Projektfetzen.
  // Klappt das Kopieren gar nicht, öffne ich stattdessen das Mail-Programm.
  async function copy(event: ReactMouseEvent<HTMLButtonElement>) {
    const tip = bubble.current;
    const box = event.currentTarget.parentElement!.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    if (!(await copyText(contact.email))) {
      location.href = `mailto:${contact.email}`;
      return;
    }
    if (!tip) return;
    tip.style.translate = `${x}px ${y}px`;
    tip.classList.add("is-shown");
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => tip.classList.remove("is-shown"), COPIED_TIME);
  }

  return (
    <div className="contact">
      <p className="contact-label">
        Say hi,
      </p>
      {contact.email && (
        <div className="contact-mail">
          <button
            type="button"
            className="contact-address"
            onClick={copy}
            aria-label={`${contact.email}, ${translate("Klick zum Kopieren", language)}`}
          >
            {contact.email}
          </button>
          <p className="contact-note">leave with a memory!</p>
          {/* Mit aria-live sage ich Screenreadern an, sobald „Kopiert!“ erscheint. */}
          <span ref={bubble} className="project-bubble contact-bubble" aria-live="polite">
            <T>Kopiert!</T>
          </span>
        </div>
      )}
      {/* In den freien Platz lege ich ein Blatt zum Kritzeln, das als Papierflieger davonfliegt. */}
      <DoodlePlane />
      {/* Ich setze meine Profile unten rechts in den Kontaktbereich. */}
      <nav className="contact-socials" aria-label="Social Media">
        {profiles.map((profile) => (
          <a key={profile.label} href={profile.href} target="_blank" rel="noreferrer">
            {profile.label}
          </a>
        ))}
      </nav>
    </div>
  );
}
// ---------- Kontakt: Doodle-Papierflieger ----------

// Ich lege in den Kontaktbereich ein Blatt Papier. Man kritzelt mit Maus oder Finger darauf. Dann falte ich das Blatt
// Schritt für Schritt wie einen echten Papierflieger, drehe es und lasse es mit dem Doodle nach rechts oben davonfliegen.
// Danach kann man den Flieger teilen oder mit „senden an anni“ per Mail an mich schicken (siehe mailPlane).
// Ich sammle alle Stellschrauben dafür in PLANE.
const PLANE = {
  line: 3, // Meine Strichstärke (px) für den Filzstift.
  fold: 340, // So lange (ms) lasse ich jeden der vier ersten Faltschritte dauern.
  half: 420, // So lange (ms) lasse ich das Zusammenklappen in der Mitte dauern.
  wings: 420, // So lange (ms) lasse ich das Runterfalten der Flügel dauern.
  turn: 520, // So lange (ms) drehe ich den fertigen Flieger in Flugrichtung.
  flight: 1700, // So lange (ms) lasse ich den Flieger fliegen.
  thanks: 2200, // So lange (ms) zeige ich danach „Danke für dein Doodle!“.
  share: 15000, // So lange (ms) lasse ich „Flieger teilen“ und „senden an anni“ nach dem Flug stehen.
  cols: 60, // So viele Kästchen pro Zeile hat mein Papiernetz. Ein Kästchen ist 1/20 der Blatthöhe groß.
  rows: 40, // So viele Kästchen pro Spalte.
  wingAt: 0.3, // Hier (Anteil der halben Blatthöhe) knicke ich den Flügel vom Rumpf ab.
  depth: 9, // Mein Abstand der Kamera in Blatteinheiten. Kleiner = stärkere Perspektive.
};
// Meine drei Sticker links neben dem Blatt: Herz, Stern und Smiley. Jeder ist ein SVG-Pfad in einem 24 × 24 großen Feld.
// Denselben Pfad zeige ich im Knopf und male ihn mit Path2D aufs Blatt. So sieht der Sticker auf dem Blatt genau aus wie im Knopf.
const STICKERS = [
  {
    name: "Herz",
    path: "M12 20.5C7 16.6 3.5 13.4 3.5 9.3 3.5 6.6 5.6 4.5 8.1 4.5c1.6 0 3 .8 3.9 2.1.9-1.3 2.3-2.1 3.9-2.1 2.5 0 4.6 2.1 4.6 4.8 0 4.1-3.5 7.3-8.5 11.2z",
  },
  { name: "Stern", path: "M12 3.2l2.6 5.6 6.1.7-4.5 4.2 1.2 6.1L12 16.8l-5.4 3 1.2-6.1-4.5-4.2 6.1-.7z" },
  {
    name: "Smiley",
    path: "M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 1 1 0-17z M9.2 9.8v1.2 M14.8 9.8v1.2 M8.3 14.2c1 1.5 2.2 2.2 3.7 2.2s2.7-.7 3.7-2.2",
  },
];
// So groß (px) male ich einen Sticker aufs Blatt, und so weit (Grad) drehe ich ihn höchstens zufällig.
const STICKER = { size: 38, tilt: 22 };
// Ich beschreibe einen Punkt im Raum als Liste aus drei Zahlen: x, y und z.
type Vec3 = [number, number, number];
// Ich drehe den Punkt (x, y, z) um eine Achse durch a mit der Richtung u (Länge 1) um angle. Dafür nutze ich die Rodrigues-Formel.
function rotateAround(x: number, y: number, z: number, a: Vec3, u: Vec3, angle: number): Vec3 {
  const vx = x - a[0], vy = y - a[1], vz = z - a[2];
  const c = Math.cos(angle), s = Math.sin(angle);
  const dot = (u[0] * vx + u[1] * vy + u[2] * vz) * (1 - c);
  return [
    a[0] + vx * c + (u[1] * vz - u[2] * vy) * s + u[0] * dot,
    a[1] + vy * c + (u[2] * vx - u[0] * vz) * s + u[1] * dot,
    a[2] + vz * c + (u[0] * vy - u[1] * vx) * s + u[2] * dot,
  ];
}
// Ein Faltschritt bewegt bei mir eine oder zwei Gruppen von Punkten gleichzeitig um je eine Achse.
// moving markiert mit 1, welche Punkte sich bewegen, a/u/angle beschreiben die Drehung, time die Dauer.
// PlaneModel speichert das ganze vorberechnete Falten: Punkte, Bildkoordinaten (uv), alle Zwischenstände und die Dreiecke.
type FoldGroup = { moving: Uint8Array; a: Vec3; u: Vec3; angle: number };
type FoldStep = { groups: FoldGroup[]; time: number };
type PlaneModel = { count: number; uv: Float32Array; states: Float32Array[]; steps: FoldStep[]; indices: Uint16Array };
// Das Blatt ist ein Netz aus Punkten: x von -1,5 bis 1,5, y von -1 bis 1, die Spitze des Fliegers zeigt nach +x.
// Ich falte es einmal im Voraus durch und merke mir nach jedem Schritt alle Positionen (states).
// Beim Abspielen drehe ich dann nur die bewegten Punkte vom letzten zum nächsten Zustand.
let planeModel: PlaneModel | null = null;
function buildPlane(): PlaneModel {
  if (planeModel) return planeModel;
  const { cols, rows, wingAt } = PLANE;
  const stride = cols + 1;
  const count = stride * (rows + 1);
  const flat = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const n = j * stride + i;
      flat[n * 3] = -1.5 + (3 * i) / cols;
      flat[n * 3 + 1] = 1 - (2 * j) / rows;
      uv[n * 2] = i / cols;
      uv[n * 2 + 1] = j / rows;
    }
  // Die schrägen 22,5°-Faltkanten laufen nicht durch die Gitterpunkte. Damit sie trotzdem glatt statt gezackt
  // werden, schiebe ich die Punkte, die knapp neben einer solchen Kante liegen, genau auf die Kante.
  // Die Kanten gibt es zweimal: auf dem Blatt selbst und auf den Ecken, die vorher schon umgeklappt wurden.
  const k = Math.tan(Math.PI / 8); // Die Steigung meiner zweiten Faltkante (22,5°).
  const creases: [number, number, (x: number, y: number) => boolean][] = [
    [-1, k, (x, y) => y > 0 && x + y <= 1.5],
    [-1, -k, (x, y) => y < 0 && x - y <= 1.5],
    [-k, 1, (x, y) => x + y > 1.5],
    [-k, -1, (x, y) => x - y > 1.5],
  ];
  const reach = (1 / rows) * 0.8;
  for (let n = 0; n < count; n++) {
    const x = flat[n * 3], y = flat[n * 3 + 1];
    for (const [dx, dy, inside] of creases) {
      if (!inside(x, y)) continue;
      const length = Math.hypot(dx, dy);
      const ux = dx / length, uy = dy / length;
      const along = (x - 1.5) * ux + y * uy;
      const px = 1.5 + ux * along, py = uy * along;
      if (Math.hypot(x - px, y - py) < reach && along > 0.02) {
        flat[n * 3] = px;
        flat[n * 3 + 1] = py;
      }
    }
  }
  // Ich speichere den flachen Zustand als ersten und hänge nach jedem Faltschritt den neuen an.
  const states = [flat];
  const steps: FoldStep[] = [];
  const layer = 0.004; // So dick mache ich eine Papierlage. Damit liegen gefaltete Lagen sichtbar übereinander.
  type Spec = { test: (x: number, y: number, n: number) => boolean; a: [number, number]; u: [number, number]; up: boolean; angle: number };

  // Ich falte einen Schritt: Ich suche mit test die Punkte, die sich bewegen, drehe sie um ihre Achse und merke mir den neuen Zustand.
  function fold(specs: Spec[], time: number) {
    const current = states[states.length - 1];
    const next = current.slice();
    let low = Infinity, high = -Infinity;
    for (let n = 0; n < count; n++) {
      low = Math.min(low, current[n * 3 + 2]);
      high = Math.max(high, current[n * 3 + 2]);
    }
    const groups = specs.map((spec) => {
      const moving = new Uint8Array(count);
      let sum = 0, first = -1, total = 0;
      for (let n = 0; n < count; n++)
        if (spec.test(current[n * 3], current[n * 3 + 1], n)) {
          moving[n] = 1;
          sum += current[n * 3 + 2];
          total++;
          if (first < 0) first = n;
        }
      // Bei einer ganzen Faltung (180°) lege ich die Achse knapp über (oder unter) alle Lagen.
      // So landet die umgeklappte Klappe als neue oberste (oder unterste) Lage. Beim Flügel (90°) lege ich sie in die Mitte der Lagen.
      const h = spec.angle === Math.PI ? (spec.up ? high + layer / 2 : low - layer / 2) : sum / Math.max(1, total);
      const length = Math.hypot(spec.u[0], spec.u[1]);
      const u: Vec3 = [spec.u[0] / length, spec.u[1] / length, 0];
      const a: Vec3 = [spec.a[0], spec.a[1], h];
      // Ich probiere eine kleine Drehung am ersten bewegten Punkt: Geht er in die falsche Richtung (nach unten statt
      // nach oben), drehe ich andersherum.
      const p = first * 3;
      const probe = rotateAround(current[p], current[p + 1], current[p + 2], a, u, 0.1);
      const angle = (probe[2] > current[p + 2]) === spec.up ? spec.angle : -spec.angle;
      for (let n = 0; n < count; n++)
        if (moving[n]) next.set(rotateAround(current[n * 3], current[n * 3 + 1], current[n * 3 + 2], a, u, angle), n * 3);
      return { moving, a, u, angle };
    });
    steps.push({ groups, time });
    states.push(next);
  }

  const flatY = (n: number) => flat[n * 3 + 1];
  // 1. und 2.: Ich falte die Ecken an der Spitze zur Mittellinie.
  fold([{ test: (x, y) => x + y > 1.5 + 1e-6, a: [1.5, 0], u: [-1, 1], up: true, angle: Math.PI }], PLANE.fold);
  fold([{ test: (x, y) => x - y > 1.5 + 1e-6, a: [1.5, 0], u: [-1, -1], up: true, angle: Math.PI }], PLANE.fold);
  // 3. und 4.: Ich falte die neuen schrägen Kanten noch einmal zur Mitte.
  fold([{ test: (x, y) => y > k * (1.5 - x) + 1e-6, a: [1.5, 0], u: [-1, k], up: true, angle: Math.PI }], PLANE.fold);
  fold([{ test: (x, y) => y < -k * (1.5 - x) - 1e-6, a: [1.5, 0], u: [-1, -k], up: true, angle: Math.PI }], PLANE.fold);
  // 5.: Ich klappe die untere Hälfte nach hinten weg, die Mittellinie wird zum Kiel.
  fold([{ test: (_x, _y, n) => flatY(n) < -1e-6, a: [0, 0], u: [1, 0], up: false, angle: Math.PI }], PLANE.half);
  // 6.: Ich knicke beide Flügel gleichzeitig ab, einen nach vorn, einen nach hinten.
  fold(
    [
      { test: (_x, y, n) => flatY(n) > 1e-6 && y > wingAt + 1e-6, a: [0, wingAt], u: [1, 0], up: true, angle: Math.PI / 2 },
      { test: (_x, y, n) => flatY(n) < -1e-6 && y > wingAt + 1e-6, a: [0, wingAt], u: [1, 0], up: false, angle: Math.PI / 2 },
    ],
    PLANE.wings,
  );

  // Ich teile jedes Kästchen in zwei Dreiecke, weil WebGL nur Dreiecke zeichnet. Die Teilungslinie zeigt in der oberen Hälfte wie „\“ und unten
  // wie „/“. So laufen die ersten beiden Faltkanten (45°) genau an Dreieckskanten entlang und bleiben glatt.
  const indices = new Uint16Array(cols * rows * 6);
  let t = 0;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const n = j * stride + i;
      const quad = j < rows / 2
        ? [n, n + stride, n + stride + 1, n, n + stride + 1, n + 1]
        : [n, n + stride, n + 1, n + 1, n + stride, n + stride + 1];
      indices.set(quad, t);
      t += 6;
    }
  planeModel = { count, uv, states, steps, indices };
  return planeModel;
}
// Ich lasse Bewegungen weich anfangen und weich enden: easeInOut macht aus 0 bis 1 eine S-Kurve.
// mix liefert den Wert zwischen a und b, der zum Anteil t passt.
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
// Mein Vertex-Shader läuft auf der Grafikkarte für jeden Punkt: Er rechnet die Bildschirm-Pixel in WebGL-Koordinaten (-1 bis 1) um
// und gibt Bildkoordinate und Helligkeit an den Fragment-Shader weiter.
const FOLD_VERTEX = `
attribute vec3 aPos; attribute vec2 aUv; attribute float aLight;
uniform vec2 uSize; varying vec2 vUv; varying float vLight;
void main() {
  vec2 clip = aPos.xy / uSize * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, clamp(-aPos.z * 0.15, -1.0, 1.0), 1.0);
  vUv = aUv; vLight = aLight;
}`;
// Mein Fragment-Shader färbt jeden Pixel. Vorderseite: Papier mit Doodle. Rückseite: dasselbe Papier, das Doodle scheint nur schwach durch.
const FOLD_FRAGMENT = `
precision mediump float;
uniform sampler2D uTex; varying vec2 vUv; varying float vLight;
void main() {
  vec3 color = texture2D(uTex, vUv).rgb;
  if (!gl_FrontFacing) color = mix(color, vec3(0.92), 0.75);
  gl_FragColor = vec4(min(color * vLight, vec3(1.0)), 1.0);
}`;
// Ich spiele Falten, Drehen und Flug in einer Zeichenfläche ab, die über dem ganzen Fenster liegt.
// Am Ende gebe ich ein PNG des fertigen Fliegers zum Teilen zurück, oder null, wenn der Browser kein WebGL kann.
// Dann tausche ich einfach nur das Blatt aus.
async function foldAndFly(sheet: HTMLElement, doodle: HTMLCanvasElement, stage: HTMLCanvasElement) {
  const gl = stage.getContext("webgl", { antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const model = buildPlane();
  const { count, uv, states, steps, indices } = model;
  const { cols, rows, depth } = PLANE;
  const stride = cols + 1;

  // Ich baue die Textur: das Papierbild, darüber das Doodle, in der Größe der Zeichenfläche.
  const image = new Image();
  image.src = paperImage;
  await image.decode();
  const print = document.createElement("canvas");
  print.width = doodle.width;
  print.height = doodle.height;
  const ctx = print.getContext("2d")!;
  ctx.drawImage(image, 0, 0, print.width, print.height);
  ctx.drawImage(doodle, 0, 0);

  function compile(type: number, source: string) {
    const shader = gl!.createShader(type)!;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    return shader;
  }
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, FOLD_VERTEX));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FOLD_FRAGMENT));
  gl.linkProgram(program);
  gl.useProgram(program);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, print);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const vertices = new Float32Array(count * 6);
  const buffer = gl.createBuffer();
  const indexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const aPos = gl.getAttribLocation(program, "aPos");
  const aUv = gl.getAttribLocation(program, "aUv");
  const aLight = gl.getAttribLocation(program, "aLight");
  gl.enableVertexAttribArray(aPos);
  gl.enableVertexAttribArray(aUv);
  gl.enableVertexAttribArray(aLight);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  const uSize = gl.getUniformLocation(program, "uSize");

  // Ich mache die Zeichenfläche so groß wie das Fenster und scharf auf Retina-Bildschirmen (höchstens doppelte Pixeldichte).
  const ratio = Math.min(devicePixelRatio || 1, 2);
  stage.width = Math.round(innerWidth * ratio);
  stage.height = Math.round(innerHeight * ratio);
  gl.viewport(0, 0, stage.width, stage.height);
  gl.uniform2f(uSize, innerWidth, innerHeight);
  stage.style.display = "block";
  sheet.style.opacity = "0";

  const positions = new Float32Array(count * 3);
  const view = new Float32Array(count * 3);
  const light = [-0.35, 0.55, 0.76];
  const foldTime = steps.reduce((sum, step) => sum + step.time, 0);
  const total = foldTime + PLANE.turn + PLANE.flight;

  // Ich berechne den Faltzustand zum Zeitpunkt t (ms): alle fertigen Schritte ganz, den laufenden Schritt anteilig.
  function shape(t: number) {
    let index = 0;
    while (index < steps.length && t >= steps[index].time) t -= steps[index++].time;
    if (index >= steps.length) return positions.set(states[steps.length]);
    const from = states[index];
    positions.set(from);
    const e = easeInOut(t / steps[index].time);
    for (const group of steps[index].groups)
      for (let n = 0; n < count; n++)
        if (group.moving[n]) positions.set(rotateAround(from[n * 3], from[n * 3 + 1], from[n * 3 + 2], group.a, group.u, group.angle * e), n * 3);
  }

  return new Promise<Blob | null>((resolve) => {
    const begin = performance.now();
    const box = sheet.getBoundingClientRect();
    const scale = sheet.offsetWidth / 3; // Pixel pro Blatteinheit
    const away = innerWidth - box.left + 200;

    // Zeichnet den Zustand zum Zeitpunkt t. Mit pose lege ich Mitte und Größe selbst fest (für das Foto zum Teilen).
    function render(t: number, pose?: { cx: number; cy: number; size: number }) {
      shape(t);
      // Ich drehe das Ganze: erst flach wie das Blatt auf der Seite (2° schräg), dann wie einen Flieger von schräg oben.
      const turn = easeInOut(Math.min(1, Math.max(0, (t - foldTime) / PLANE.turn)));
      const flight = Math.max(0, (t - foldTime - PLANE.turn) / PLANE.flight);
      const rx = mix(0, 1.15, turn);
      const ry = mix(0, -0.3, turn);
      const rz = mix(0.035, 0.35, turn) + flight * 0.3 + Math.sin(flight * 9) * 0.06 * flight;
      const size = pose ? pose.size : mix(1, 0.5, turn) * mix(1, 0.6, flight);
      const center: Vec3 = [0, mix(0, PLANE.wingAt, turn), 0];
      // Mein Ankerpunkt auf dem Bildschirm ist die Mitte des Blatts. Im Flug bewege ich ihn entlang einer kubischen Bézierkurve:
      // erst etwas nach links unten für Schwung, dann im Bogen nach rechts oben aus dem Fenster.
      const rect = sheet.getBoundingClientRect();
      const ax = rect.left + rect.width / 2, ay = rect.top + rect.height / 2;
      const f = flight, g = 1 - f;
      const px = 3 * g * g * f * -70 + 3 * g * f * f * (away * 0.55) + f * f * f * away;
      const py = 3 * g * g * f * 70 + 3 * g * f * f * 30 + f * f * f * -380;
      const cx = pose ? pose.cx : ax + px, cy = pose ? pose.cy : ay + py;

      const [cX, sX, cY, sY, cZ, sZ] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
      for (let n = 0; n < count; n++) {
        const p = n * 3;
        let x = positions[p] - center[0], y = positions[p + 1] - center[1], z = positions[p + 2] - center[2];
        // Ich drehe erst um x (nach hinten kippen), dann um y, dann um z (in Flugrichtung).
        [y, z] = [y * cX - z * sX, y * sX + z * cX];
        [x, z] = [x * cY + z * sY, -x * sY + z * cY];
        [x, y] = [x * cZ - y * sZ, x * sZ + y * cZ];
        view[p] = x * size;
        view[p + 1] = y * size;
        view[p + 2] = z * size;
      }
      for (let j = 0; j <= rows; j++)
        for (let i = 0; i <= cols; i++) {
          const n = j * stride + i, p = n * 3;
          // Ich rechne das Licht aus der Flächenneigung: Die Nachbarn links/rechts und oben/unten spannen die Fläche auf.
      // Je mehr die Fläche zum Licht zeigt, desto heller male ich sie.
          const l = (j * stride + Math.max(0, i - 1)) * 3, r = (j * stride + Math.min(cols, i + 1)) * 3;
          const u = (Math.max(0, j - 1) * stride + i) * 3, d = (Math.min(rows, j + 1) * stride + i) * 3;
          const ax2 = view[r] - view[l], ay2 = view[r + 1] - view[l + 1], az2 = view[r + 2] - view[l + 2];
          const bx = view[d] - view[u], by = view[d + 1] - view[u + 1], bz = view[d + 2] - view[u + 2];
          const nx = ay2 * bz - az2 * by, ny = az2 * bx - ax2 * bz, nz = ax2 * by - ay2 * bx;
          const shade = Math.abs(nx * light[0] + ny * light[1] + nz * light[2]) / (Math.hypot(nx, ny, nz) || 1);
          // Ich rechne Perspektive ein: Was näher kommt, wird größer.
          const persp = depth / (depth - view[p + 2]);
          vertices[n * 6] = cx + view[p] * scale * persp;
          vertices[n * 6 + 1] = cy - view[p + 1] * scale * persp;
          vertices[n * 6 + 2] = view[p + 2];
          vertices[n * 6 + 3] = uv[n * 2];
          vertices[n * 6 + 4] = uv[n * 2 + 1];
          vertices[n * 6 + 5] = 0.62 + 0.42 * shade;
        }
      gl!.clearColor(0, 0, 0, 0);
      gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
      gl!.bufferData(gl!.ARRAY_BUFFER, vertices, gl!.DYNAMIC_DRAW);
      gl!.vertexAttribPointer(aPos, 3, gl!.FLOAT, false, 24, 0);
      gl!.vertexAttribPointer(aUv, 2, gl!.FLOAT, false, 24, 12);
      gl!.vertexAttribPointer(aLight, 1, gl!.FLOAT, false, 24, 20);
      gl!.drawElements(gl!.TRIANGLES, indices.length, gl!.UNSIGNED_SHORT, 0);
    }

    // Das Foto: der fertige Flieger in Flughaltung, groß in der Mitte. Ich zeichne ihn und schneide ihn sofort aus,
    // noch in derselben Aufgabe. Danach würde der Browser die WebGL-Zeichenfläche leeren.
    function photo() {
      render(foldTime + PLANE.turn, { cx: innerWidth / 2, cy: innerHeight / 2, size: 0.95 });
      let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
      for (let n = 0; n < count; n++) {
        left = Math.min(left, vertices[n * 6]);
        right = Math.max(right, vertices[n * 6]);
        top = Math.min(top, vertices[n * 6 + 1]);
        bottom = Math.max(bottom, vertices[n * 6 + 1]);
      }
      // Ich nehme einen hellen Hintergrund statt Durchsichtigkeit: In vielen Chats würde ein durchsichtiges PNG schwarz erscheinen.
      // Der Flieger wirft darauf einen weichen Schatten.
      const pad = 70;
      const shot = document.createElement("canvas");
      shot.width = Math.round((right - left + pad * 2) * ratio);
      shot.height = Math.round((bottom - top + pad * 2) * ratio);
      const ctx = shot.getContext("2d")!;
      ctx.fillStyle = "#f3f2ef";
      ctx.fillRect(0, 0, shot.width, shot.height);
      ctx.shadowColor = "rgb(0 0 0 / 0.2)";
      ctx.shadowBlur = 26 * ratio;
      ctx.shadowOffsetY = 18 * ratio;
      ctx.drawImage(stage, (left - pad) * ratio, (top - pad) * ratio, shot.width, shot.height, 0, 0, shot.width, shot.height);
      return shot;
    }

    function frame(now: number) {
      const t = Math.min(now - begin, total);
      render(t);
      if (t < total) return void requestAnimationFrame(frame);
      const shot = photo();
      // Ich räume auf: Zeichenfläche ausblenden und WebGL-Daten freigeben.
      gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
      stage.style.display = "none";
      gl!.deleteBuffer(buffer);
      gl!.deleteBuffer(indexBuffer);
      gl!.deleteTexture(texture);
      gl!.deleteProgram(program);
      shot.toBlob(resolve, "image/png");
    }
    requestAnimationFrame(frame);
  });
}
// Steht die Bewegung still, gibt es keinen Flug und damit kein Foto vom Flieger. Dann fotografiere ich das flache Blatt:
// Papier unten, Doodle darüber, auf demselben hellen Hintergrund wie das Fliegerfoto.
async function flatShot(layer: HTMLCanvasElement) {
  const paper = new Image();
  paper.src = paperImage;
  await paper.decode().catch(() => {});
  const shot = document.createElement("canvas");
  shot.width = layer.width;
  shot.height = layer.height;
  const ctx = shot.getContext("2d")!;
  ctx.fillStyle = "#f3f2ef";
  ctx.fillRect(0, 0, shot.width, shot.height);
  if (paper.naturalWidth) ctx.drawImage(paper, 0, 0, shot.width, shot.height);
  ctx.drawImage(layer, 0, 0);
  return new Promise<Blob | null>((resolve) => shot.toBlob(resolve, "image/png"));
}

// „senden an anni“: Die Seite hat keinen eigenen Server, darum kann sie selbst keine Mail verschicken.
// Ich lade das Bild herunter und öffne danach eine fertige Mail an mich im Mailprogramm. Das Bild hängt man selbst an.
// Ein mailto-Link kann keine Anhänge mitgeben, nur Empfänger, Betreff und Text.
function mailPlane(url: string, language: "de" | "en") {
  const link = document.createElement("a");
  link.href = url;
  link.download = "papierflieger.png";
  link.click();
  const subject = translate("Ein Papierflieger für dich", language);
  const body = translate(
    "Hi Anni,\n\nhier kommt mein Papierflieger! Das Bild papierflieger.png ist gerade heruntergeladen worden, ich hänge es an.\n\n",
    language,
  );
  // encodeURIComponent macht Leerzeichen, Umlaute und Zeilenumbrüche für die Adresse lesbar.
  // Ich warte kurz, damit der Download nicht vom Öffnen des Mailprogramms abgebrochen wird.
  window.setTimeout(() => {
    location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, 300);
}

// Mein Blatt zum Kritzeln mit den Knöpfen darunter. Ich merke mir, ob schon gezeichnet wurde (drawn), ob der Flieger gerade fliegt (flying)
// und ob das Danke gerade zu sehen ist (thanks). Die Refs halten die Zeichenflächen, den letzten Punkt und die Timer.
function DoodlePlane() {
  const { language, still } = usePreferences();
  const paper = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const timer = useRef(0);
  const shareTimer = useRef(0);
  const [drawn, setDrawn] = useState(false);
  const [flying, setFlying] = useState(false);
  const [thanks, setThanks] = useState(false);
  // Wahr, nachdem „senden an anni“ geklickt wurde. Dann erkläre ich kurz, dass das Bild angehängt werden muss.
  const [mailed, setMailed] = useState(false);
  // Ich merke mir das Foto des letzten Fliegers: die Datei zum Teilen und eine Adresse für die Vorschau.
  // Kommt ein neues Foto oder verschwindet der Bereich, gebe ich die alte Adresse mit revokeObjectURL wieder frei.
  const [shot, setShot] = useState<{ blob: Blob; url: string } | null>(null);
  useEffect(() => () => void (shot && URL.revokeObjectURL(shot.url)), [shot]);

  // Ich gebe der Zeichenfläche so viele Pixel wie das Papier mal Bildschirmdichte, damit der Strich scharf bleibt.
  // Ändert sich die Größe, fange ich mit einem leeren Blatt neu an.
  function prepare() {
    const layer = canvas.current;
    if (!layer) return;
    const ratio = devicePixelRatio || 1;
    layer.width = Math.round(layer.offsetWidth * ratio);
    layer.height = Math.round(layer.offsetHeight * ratio);
    const ctx = layer.getContext("2d")!;
    ctx.scale(ratio, ratio);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = PLANE.line;
    // Ich zeichne fast schwarz und leicht durchscheinend, damit die Knitterfalten unter dem Strich noch zu ahnen sind.
    ctx.strokeStyle = "rgb(20 20 20 / 0.88)";
    setDrawn(false);
  }

  useEffect(() => {
    const layer = canvas.current;
    if (!layer) return;
    const resize = new ResizeObserver(prepare);
    resize.observe(layer);
    return () => {
      resize.disconnect();
      clearTimeout(timer.current);
      clearTimeout(shareTimer.current);
    };
  }, []);

  // Ein Klick auf einen Sticker malt ihn an eine zufällige Stelle des Blatts, leicht gedreht, mit demselben Stift wie beim Kritzeln.
  // Ich halte ihn vom Rand fern (15 % bis 85 %), damit er ganz aufs Blatt passt.
  function stamp(path: string) {
    const layer = canvas.current;
    if (!layer || flying) return;
    const ctx = layer.getContext("2d")!;
    const x = layer.offsetWidth * (0.15 + Math.random() * 0.7);
    const y = layer.offsetHeight * (0.18 + Math.random() * 0.64);
    const scale = STICKER.size / 24;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(((Math.random() * 2 - 1) * STICKER.tilt * Math.PI) / 180);
    ctx.scale(scale, scale);
    ctx.translate(-12, -12);
    // Die Strichstärke wird mitskaliert. Darum teile ich sie durch scale, dann ist sie auf dem Blatt so dick wie der Stift.
    ctx.lineWidth = PLANE.line / scale;
    ctx.stroke(new Path2D(path));
    ctx.restore();
    if (!drawn) setDrawn(true);
  }

  // Ich ziehe einen Strich vom letzten zum aktuellen Punkt. offsetX/offsetY liegen schon im Koordinatensystem des Blatts,
  // auch wenn es leicht schräg liegt.
  function draw(event: ReactPointerEvent<HTMLCanvasElement>) {
    const ctx = event.currentTarget.getContext("2d")!;
    const point = { x: event.nativeEvent.offsetX, y: event.nativeEvent.offsetY };
    const from = last.current ?? point;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(point.x + 0.01, point.y);
    ctx.stroke();
    last.current = point;
    if (!drawn) setDrawn(true);
  }

  async function fly() {
    const sheet = paper.current;
    const layer = canvas.current;
    const flight = stage.current;
    if (!sheet || !layer || !flight || flying || !drawn) return;
    setFlying(true);
    // Steht die Bewegung still, überspringe ich Falten und Flug, fotografiere das flache Blatt und lasse das neue Blatt erscheinen.
    const blob = still ? await flatShot(layer) : await foldAndFly(sheet, layer, flight);
    setMailed(false);
    // Ich lasse die Vorschau mit „Flieger teilen“ nur ein paar Sekunden stehen, dann verschwindet sie von selbst.
    clearTimeout(shareTimer.current);
    if (blob) {
      setShot({ blob, url: URL.createObjectURL(blob) });
      shareTimer.current = window.setTimeout(() => setShot(null), PLANE.share);
    }
    // Ich lasse ein neues, leeres Blatt hereinrutschen.
    prepare();
    sheet.style.opacity = "";
    await sheet.animate(
      [
        { transform: "translateY(14px)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: still ? 1 : 400, easing: "ease-out" },
    ).finished;
    setFlying(false);
    setThanks(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setThanks(false), PLANE.thanks);
  }

  // Teilen: Wo der Browser Dateien teilen kann (vor allem Handys), öffnet sich das Teilen-Menü des Systems.
  // Sonst lade ich das PNG einfach herunter.
  async function share() {
    if (!shot) return;
    const file = new File([shot.blob], "papierflieger.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: translate("Mein Papierflieger", language) });
      } catch {
        // Wurde das Teilen abgebrochen, muss ich nichts tun.
      }
      return;
    }
    const link = document.createElement("a");
    link.href = shot.url;
    link.download = "papierflieger.png";
    link.click();
  }

  return (
    <div className="doodle-spot">
      {/* Die Hülle hält Blatt und Sticker zusammen. Die Sticker hängen links daneben, das Blatt bleibt so in der Mitte. */}
      <div className="doodle-sheet">
        <div className="doodle-stickers">
          {STICKERS.map((sticker) => (
            <button
              key={sticker.name}
              type="button"
              onClick={() => stamp(sticker.path)}
              disabled={flying}
              aria-label={translate(`${sticker.name} aufs Blatt malen`, language)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={sticker.path} />
              </svg>
            </button>
          ))}
        </div>
        <div ref={paper} className="doodle-paper" style={{ backgroundImage: `url(${paperImage})` }}>
          <canvas
            ref={canvas}
            className="doodle-canvas"
            aria-label={translate("Hinterlass mir ein Doodle", language)}
            onPointerDown={(event) => {
              if (event.button !== 0 || flying) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              last.current = null;
              draw(event);
            }}
            onPointerMove={(event) => {
              // Ich zeichne nur, solange Taste oder Finger unten sind (last ist dann gesetzt).
              if (flying || last.current === null) return;
              draw(event);
            }}
            onPointerUp={() => (last.current = null)}
            onPointerCancel={() => (last.current = null)}
          />
          {/* Ich lege den Hinweis grau auf das leere Blatt. Beim ersten Strich verschwindet er. */}
          {!drawn && (
            <p className="doodle-hint" aria-live="polite">
              <T>{thanks ? "Danke für dein Doodle!" : "Hinterlass mir ein Doodle"}</T>
            </p>
          )}
        </div>
      </div>
      <div className="doodle-actions">
        <button type="button" onClick={fly} disabled={!drawn || flying}>
          <T>Falten & losfliegen</T>
        </button>
        <button type="button" onClick={prepare} disabled={!drawn || flying}>
          <T>Wegwischen</T>
        </button>
      </div>
      {/* Nach dem Flug zeige ich eine kleine Vorschau des Fliegers und den Knopf zum Teilen. */}
      {shot && !flying && (
        <div className="doodle-share">
          <img src={shot.url} alt={translate("Dein Papierflieger", language)} />
          <button type="button" onClick={share}>
            <T>Flieger teilen</T>
          </button>
          <button
            type="button"
            onClick={() => {
              mailPlane(shot.url, language);
              setMailed(true);
              // Solange man gerade mailt, soll die Vorschau nicht verschwinden. Ich starte die Zeit neu.
              clearTimeout(shareTimer.current);
              shareTimer.current = window.setTimeout(() => setShot(null), PLANE.share);
            }}
          >
            <T>senden an anni</T>
          </button>
        </div>
      )}
      {shot && mailed && (
        <p className="doodle-mail-note" aria-live="polite">
          <T>Dein Mailprogramm öffnet sich. Häng einfach papierflieger.png aus deinen Downloads an.</T>
        </p>
      )}
      {/* Ich lege die 3D-Bühne für Falten und Flug mit createPortal direkt in den body über das ganze Fenster. Läge sie im Abschnitt,
          würde ein transform eines Elternelements position: fixed aushebeln. */}
      {createPortal(<canvas ref={stage} className="doodle-stage" aria-hidden="true" />, document.body)}
    </div>
  );
}
