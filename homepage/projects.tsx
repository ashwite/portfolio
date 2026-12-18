// Mein Bereich Projekte: die Projektfetzen aus Seidenstoff, die man ziehen, knittern und anklicken kann.

import { useEffect, useRef, useState, type CSSProperties, type RefObject, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import { usePreferences, translate, T } from "../shared/language";
import { projects, type Project } from "../projects/all";

// Ich zeige alle Projekte als Fetzen auf einer Fläche.
// Über die id springt der Menüpunkt „Projekte“ direkt hierher, zu den Stofffetzen statt zur Begrüßung davor.
// data-jump="center" sagt shared/effects.tsx, dass der Bereich in der Fenstermitte landen soll.
export function Projects() {
  return (
    <section className="work section-wrap projects-page" id="seiten-projektfetzen" data-jump="center">
      <ProjectWindows projects={projects} />
    </section>
  );
}
// ---------- Projektfenster ----------

// Ich zeige jedes Projekt als sein Bild. Jede Stelle im Array beschreibt Position, Breite und Schräglage eines Fetzens.
// Ich lege die Fetzen so, dass der Text in der Mitte von Anfang an frei bleibt, mit und ohne Bewegung:
// einen links, einen rechts daneben und einen mittig darunter. Den Platz des Texts legt style.css fest (.project-windows-hint).
// Platz 4 und 5 liegen in einer zweiten Reihe darunter, die Fläche wird dafür höher (data-rows="2" in style.css).
// Gibt es mehr Projekte als Plätze, fange ich mit % (Rest der Division) wieder vorne an.
// Die Höhe (top) rechne ich nicht in festen Pixeln, sondern in cqw: 1cqw ist 1 % der Breite der Fläche (.project-windows).
// Die Fläche ist am PC 1000px breit, darum steht hier z. B. 100cqw * 30 / 1000 für 30px. Auf dem Handy wird alles im selben
// Verhältnis kleiner, die Collage sieht also genau so aus wie am PC.
const windowSpots: CSSProperties[] = [
  { left: "2%", top: "calc(100cqw * 30 / 1000)", width: "25%", rotate: "-4deg" },
  { left: "73%", top: "calc(100cqw * 170 / 1000)", width: "25%", rotate: "3deg" },
  { left: "37.5%", top: "calc(100cqw * 430 / 1000)", width: "25%", rotate: "-1.5deg" },
  { left: "8%", top: "calc(100cqw * 560 / 1000)", width: "25%", rotate: "2deg" },
  { left: "67%", top: "calc(100cqw * 600 / 1000)", width: "25%", rotate: "-2.5deg" },
];
// Neben jedem Fetzen steht sein Name mit einem kleinen gekritzelten Pfeil. Der Platz gehört zum selben Platz in windowSpots.
// point sagt, wohin der Pfeil zeigt: "up"/"down" = der Fetzen liegt darüber/darunter, "left"/"right" = er liegt links/rechts daneben.
// Die Höhen rechne ich wie oben mit 1000 (Breite der Fläche am PC).
type LabelSpot = { left: string; top: string; point: "up" | "down" | "left" | "right"; tilt: string };
const labelSpots: LabelSpot[] = [
  { left: "9%", top: "calc(100cqw * 395 / 1000)", point: "up", tilt: "-3deg" },
  // Der zweite Name steht über seinem Fetzen. Bei "down" ist top die Unterkante (Pfeilspitze), der Name wächst nach oben.
  // So rutscht er nie in den Fetzen, egal wie groß die Schrift im Verhältnis zur Fläche ist (am Handy ist sie größer).
  { left: "80%", top: "calc(100cqw * 175 / 1000)", point: "down", tilt: "2deg" },
  { left: "62%", top: "calc(100cqw * 600 / 1000)", point: "left", tilt: "-2deg" },
  { left: "35%", top: "calc(100cqw * 760 / 1000)", point: "left", tilt: "2deg" },
  { left: "47%", top: "calc(100cqw * 900 / 1000)", point: "right", tilt: "-2deg" },
];
// Mein Doodle-Pfeil: eine geschwungene Linie mit zwei kurzen Strichen als Spitze. Er zeigt nach links oben.
// Für die anderen Richtungen drehe oder spiegele ich ihn in style.css (Klassen is-up, is-left, is-right).
function DoodleArrow() {
  return (
    <svg className="project-label-arrow" viewBox="0 0 64 40" aria-hidden="true">
      <path d="M58 32 C44 36 24 32 9 13" />
      <path d="M9 13 L10.5 24 M9 13 L19.5 16" />
    </svg>
  );
}
// ---------- Seidenstoff: die Projektfenster hängen wie Stoff, der Mauszeiger zieht daran ----------

// Die echten Fenster bleiben als Links im HTML: klickbar, mit Tastatur erreichbar und für Screenreader lesbar.
// Ich male jedes Fenster einmal in ein Bild und lege dieses Bild mit WebGL auf ein Netz aus Punkten.
// Die Punkte verhalten sich wie ein loser Stofffetzen, der zerknittert auf dem Tisch liegt.
// Das läuft auch auf Handys: Ein Finger zieht und knittert den Stoff wie die Maus. Bei „Bewegung reduzieren“ liegen die Fetzen
// zerknittert still da. Ohne WebGL oder auf sehr schwachen Geräten bleibt es bei den glatten Bildern.
const SILK = {
  cols: 16, // So viele Kästchen pro Zeile hat mein Netz. Fein genug für kleine Knitterfalten.
  rows: 16, // So viele Kästchen pro Spalte.
  margin: 56, // Mein leerer Rand um jedes Fenster im Stoffbild, damit der Stoff beim Knittern Platz hat.
  radius: 120, // So weit lasse ich den Mauszeiger am Stoff ziehen.
  pull: 0.55, // So stark nimmt der Zeiger die Punkte mit.
};
// Ich lasse den Stoff beim Herumschieben knittern: Er wehrt sich gegen Dehnen, aber kaum gegen Stauchen.
// Wird er gestaucht, weicht er nach vorn und hinten aus und wirft Falten. Das Licht macht sie sichtbar.
const CRUMPLE = {
  give: 0.08, // So stark lasse ich gestauchten Stoff wieder auseinanderdrücken (1 = gar nicht knittern).
  fold: 0.45, // So stark lasse ich gestauchten Stoff nach vorn und hinten in Falten ausweichen.
  damping: 0.93, // Ich gebe wenig Schwung: Der Fetzen schleift, statt zu pendeln.
  memoryHeld: 0.0015, // Beim Ziehen zieht es den Fetzen kaum zurück in Form, darum knautscht er frei.
  memoryRest: 0.01, // Nach dem Loslassen lasse ich ihn langsam in seine zerknitterte Ruhelage zurücksinken.
  iterations: 12, // So viele Durchgänge rechne ich pro Bild beim Ziehen, damit sich der Fetzen am Griffpunkt nicht wie Gummi dehnt.
  iterationsLoose: 4, // Ohne Griff reichen mir weniger Durchgänge, das spart Rechenzeit.
  // So zerknittert lasse ich die Fetzen von Anfang an liegen:
  squeeze: 0.68, // Auf diesen Anteil schiebe ich den glatten Stoff zusammen (plus etwas Zufall).
  depth: 58, // So tief gehen die Beulen nach vorn und hinten.
  wobble: 13, // So wellig mache ich die Ränder.
  rounds: 90, // So viele Runden lasse ich die Physik die Falten legen, bevor ich den Fetzen zeige.
};
// ---------- Poster verschieben ----------

// Ich stelle das Ziehen ein. reach: So weit darf man ein Poster über den Projektbereich hinaus ziehen. So weit reicht auch die Stoff-Zeichenfläche.
// threshold: Erst ab so vielen Pixeln Bewegung wird aus einem Klick ein Ziehen. returnAfter/glide: Nach 25 s gleitet es in 1,4 s zurück.
const POSTER = { reach: 300, threshold: 6, returnAfter: 25000, glide: 1400 };
// Ich speichere für jedes Poster, wie weit es gerade von seinem Platz weggezogen ist.
// Das echte Fenster und der Seidenstoff lesen beide aus dieser einen Quelle. Eine WeakMap vergisst ein Poster von selbst, wenn es verschwindet.
const posterOffsets = new WeakMap<HTMLElement, { x: number; y: number }>();
// Ich mache ein Poster mit Maus oder Finger verschiebbar. Ein kurzer Klick öffnet weiter das Projekt,
// erst ab ein paar Pixeln Bewegung wird daraus ein Ziehen. 25 Sekunden nach dem Loslassen gleitet es zurück.
function usePosterDrag() {
  const ref = useRef<HTMLAnchorElement>(null);
  // Ich merke mir den Zustand des Ziehens: welcher Finger oder Zeiger zieht, wo er angefangen hat, ob schon gezogen wurde und die Timer.
  const drag = useRef({ pointer: -1, startX: 0, startY: 0, fromX: 0, fromY: 0, moved: false, timer: 0, glide: 0 });

  useEffect(() => {
    const state = drag.current;
    return () => {
      clearTimeout(state.timer);
      cancelAnimationFrame(state.glide);
    };
  }, []);

  // Ich verschiebe das echte Fenster mit transform. offsetLeft und offsetTop bleiben dabei gleich,
  // darum kennt der Seidenstoff weiter den ursprünglichen Platz und rechnet nur den Versatz dazu.
  function place(x: number, y: number) {
    const el = ref.current;
    if (!el) return;
    posterOffsets.set(el, { x, y });
    el.style.transform = x || y ? `translate(${x}px, ${y}px)` : "";
    el.dispatchEvent(new Event("poster-move", { bubbles: true }));
  }

  // Ich lasse das Poster zurückgleiten: schnell los und sanft ankommen (ease-out mit (1 - t)³).
  function glideHome() {
    const el = ref.current;
    if (!el) return;
    const from = posterOffsets.get(el) ?? { x: 0, y: 0 };
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / POSTER.glide);
      const rest = (1 - t) ** 3;
      place(from.x * rest, from.y * rest);
      if (t < 1) drag.current.glide = requestAnimationFrame(tick);
    };
    drag.current.glide = requestAnimationFrame(tick);
  }

  // Ich halte das Poster in der Nähe des Projektbereichs, sonst könnte es aus der Stoff-Zeichenfläche oder der Seite rutschen.
  function clamp(el: HTMLElement, x: number, y: number) {
    const area = el.parentElement!.getBoundingClientRect();
    const old = posterOffsets.get(el) ?? { x: 0, y: 0 };
    const box = el.getBoundingClientRect();
    const left = box.left - old.x;
    const top = box.top - old.y;
    const minX = Math.max(0, area.left - POSTER.reach) - left;
    const maxX = Math.min(document.documentElement.clientWidth, area.right + POSTER.reach) - box.width - left;
    const minY = area.top - POSTER.reach - top;
    const maxY = area.bottom + POSTER.reach - box.height - top;
    return { x: Math.max(minX, Math.min(maxX, x)), y: Math.max(minY, Math.min(maxY, y)) };
  }

  // Beim Drücken merke ich mir den Startpunkt. setPointerCapture sorgt dafür, dass ich den Zeiger auch außerhalb des Posters weiter bekomme.
  // Beim Bewegen verschiebe ich das Poster, beim Loslassen starte ich den Timer fürs Zurückgleiten.
  const handlers = {
    onPointerDown(event: ReactPointerEvent<HTMLAnchorElement>) {
      if (event.button !== 0) return;
      const state = drag.current;
      const offset = posterOffsets.get(event.currentTarget) ?? { x: 0, y: 0 };
      Object.assign(state, { pointer: event.pointerId, startX: event.clientX, startY: event.clientY, fromX: offset.x, fromY: offset.y, moved: false });
      clearTimeout(state.timer);
      cancelAnimationFrame(state.glide);
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove(event: ReactPointerEvent<HTMLAnchorElement>) {
      const state = drag.current;
      if (event.pointerId !== state.pointer) return;
      const dx = event.clientX - state.startX;
      const dy = event.clientY - state.startY;
      if (!state.moved && Math.hypot(dx, dy) < POSTER.threshold) return;
      // Beim ersten Ziehen sage ich dem Seidenstoff mit einem eigenen Ereignis, wo das Poster gepackt wurde.
      if (!state.moved)
        event.currentTarget.dispatchEvent(new CustomEvent("poster-grab", { bubbles: true, detail: { x: state.startX, y: state.startY } }));
      state.moved = true;
      event.currentTarget.classList.add("is-dragging");
      const next = clamp(event.currentTarget, state.fromX + dx, state.fromY + dy);
      place(next.x, next.y);
    },
    onPointerUp(event: ReactPointerEvent<HTMLAnchorElement>) {
      const state = drag.current;
      if (event.pointerId !== state.pointer) return;
      state.pointer = -1;
      event.currentTarget.classList.remove("is-dragging");
      if (!state.moved) return;
      event.currentTarget.dispatchEvent(new Event("poster-drop", { bubbles: true }));
      state.timer = window.setTimeout(glideHome, POSTER.returnAfter);
    },
    // Nach einem Ziehen verhindere ich, dass das Loslassen zusätzlich das Projekt öffnet.
    onClick(event: ReactMouseEvent<HTMLAnchorElement>) {
      if (!drag.current.moved) return;
      event.preventDefault();
      drag.current.moved = false;
    },
  };
  return { ref, handlers: { ...handlers, onPointerCancel: handlers.onPointerUp } };
}
// Ich lasse den Stoff nur laufen, wo er flüssig laufen kann. Sonst bleibt es bei den echten Bildern.
// Ich prüfe: mehr als zwei Prozessorkerne. Maus oder Finger ist egal, beide schicken Pointer-Ereignisse an den Stoff.
// Ob sich etwas bewegt, entscheidet SilkLayer selbst (still). Läuft es trotzdem zu langsam, schaltet SilkLayer sich selbst ab.
function silkAllowed() {
  if ((navigator.hardwareConcurrency ?? 8) <= 2) return false;
  return true;
}
// ---------- Stoffstruktur über den Projektbildern ----------

// Ich lege fest, wie das Gewebe aussieht: thread = Fadenbreite (px), tile = Größe des Musterstücks (px), strength = Deckkraft.
// CSS und der Seidenstoff lesen beide diese Werte.
const FABRIC = { thread: 6, tile: 72, strength: 1 };
// Ich webe ein kleines Musterstück: Fäden laufen abwechselnd waagrecht und senkrecht oben (Leinwandbindung).
// Mittelgrau verändert das Bild nicht, hellere und dunklere Stellen formen die Fäden. Etwas Rauschen macht es weniger glatt.
let fabricCache: HTMLCanvasElement | null = null;
// Ich male das Musterstück nur einmal und merke es mir in fabricCache.
function fabricTile() {
  if (fabricCache) return fabricCache;
  const { thread, tile } = FABRIC;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = tile;
  const ctx = canvas.getContext("2d")!;
  const data = ctx.createImageData(tile, tile);
  const random = rng(5);
  for (let y = 0; y < tile; y++)
    for (let x = 0; x < tile; x++) {
      const across = (Math.floor(x / thread) + Math.floor(y / thread)) % 2 === 0;
      // Quer über einen Faden mache ich ihn in der Mitte hell und an den Rändern dunkel, wie einen runden Faden im Licht.
      const offset = across ? y % thread : x % thread;
      const round = Math.sin((Math.PI * (offset + 0.5)) / thread);
      const value = 128 + 170 * (round - 0.62) + (random() - 0.5) * 60;
      const i = (y * tile + x) * 4;
      data.data[i] = data.data[i + 1] = data.data[i + 2] = value;
      data.data[i + 3] = 255;
    }
  ctx.putImageData(data, 0, 0);
  fabricCache = canvas;
  return canvas;
}
// Mein einfacher Zufallsgenerator mit festem Startwert: So sieht das Gewebe bei jedem Laden gleich aus.
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

// Dasselbe Musterstück gebe ich auch dem CSS, für die echten Fenster ohne Seidenstoff (z. B. ohne WebGL).
document.documentElement.style.setProperty("--fabric", `url(${fabricTile().toDataURL()})`);
document.documentElement.style.setProperty("--fabric-strength", String(FABRIC.strength));
// Ein schräges Fenster drehe ich zum Abmalen kurz gerade, sonst läge das Bild schief im Stoffbild.
function paintStraight(win: HTMLElement, scale: number, margin: number) {
  const turn = win.style.rotate;
  win.style.rotate = "0deg";
  const image = paintWindow(win, scale, margin);
  win.style.rotate = turn;
  return image;
}
// Ich male ein Fenster so ab, wie es gerade im Browser steht. Ein Fenster ist nur sein Projektbild,
// darum male ich das Bild an seine Stelle und lege das Gewebe darüber. Die Maße lese ich aus dem fertigen Layout.
// margin ist ein leerer Rand um das Bild, damit der Stoff beim Knittern Platz hat.
function paintWindow(win: HTMLElement, scale: number, margin: number) {
  const base = win.getBoundingClientRect();
  const width = win.offsetWidth + margin * 2;
  const height = win.offsetHeight + margin * 2;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  ctx.translate(margin, margin);

  for (const el of win.querySelectorAll("img")) {
    // Ein noch nicht geladenes Bild überspringe ich, das load-Ereignis baut später neu.
    if (!el.complete || !el.naturalWidth) continue;
    const r = el.getBoundingClientRect();
    const x = r.left - base.left;
    const y = r.top - base.top;
    // object-fit: cover schneidet das Bild mittig zu. Ich nehme dafür nur den passenden Ausschnitt der Quelle.
    const cover = getComputedStyle(el).objectFit === "cover" ? Math.max(r.width / el.naturalWidth, r.height / el.naturalHeight) : 0;
    if (cover) {
      const sw = r.width / cover;
      const sh = r.height / cover;
      ctx.drawImage(el, (el.naturalWidth - sw) / 2, (el.naturalHeight - sh) / 2, sw, sh, x, y, r.width, r.height);
    } else ctx.drawImage(el, x, y, r.width, r.height);
    // Darüber lege ich das Gewebe, genauso gemischt wie im CSS (overlay).
    ctx.save();
    ctx.globalAlpha = FABRIC.strength;
    ctx.globalCompositeOperation = "overlay";
    ctx.fillStyle = ctx.createPattern(fabricTile(), "repeat")!;
    ctx.fillRect(x, y, r.width, r.height);
    ctx.restore();
  }
  return canvas;
}
// Ich speichere pro Projektfetzen alles, was die Stoff-Physik braucht.
type Cloth = {
  el: HTMLElement;
  shift: { x: number; y: number }; // Der Versatz durch Ziehen, den ich schon ins Netz eingerechnet habe.
  grab: { n: number; x: number; y: number } | null; // Der Punkt unter der Hand und wo er ohne Versatz läge.
  quiet: number; // So viele Bilder liegt der Fetzen schon still. Dann rechne ich ihn nicht mehr.
  dirty: boolean; // Wahr, wenn sich das Netz seit dem letzten Hochladen auf die Grafikkarte bewegt hat.
  touched: boolean; // Wahr, wenn der Mauszeiger in diesem Bild auf dem Fetzen liegt und sich bewegt hat.
  wrinkle: Float32Array; // Je Punkt: in welche Richtung und wie stark er beim Knittern ausweicht.
  pos: Float32Array; // x, y, z je Punkt.
  prev: Float32Array; // Die Positionen im letzten Bild. Aus dem Unterschied ergibt sich der Schwung.
  rest: Float32Array; // Die Ruhelage, in die der Fetzen zurücksinkt.
  links: Uint16Array; // Paare von Punkten, die ich zusammenhalte.
  lengths: Float32Array; // Die Länge jeder Verbindung im glatten Stoff: Weiter lasse ich ihn nicht dehnen.
  natural: Float32Array; // Die Länge im zerknitterten Ruhezustand: Erst wenn er kürzer gestaucht wird, wirft er neue Falten.
  vertices: Float32Array; // x, y, u, v, Licht je Punkt für WebGL.
  buffer: WebGLBuffer; // Der Speicher auf der Grafikkarte für vertices.
  texture: WebGLTexture; // Das abgemalte Projektbild auf der Grafikkarte.
};
// Mein Vertex-Shader rechnet jeden Punkt von Pixeln in WebGL-Koordinaten (-1 bis 1) um und reicht Bildkoordinate und Licht weiter.
const SILK_VERTEX = `
attribute vec2 aPos; attribute vec2 aUv; attribute float aLight;
uniform vec2 uSize; varying vec2 vUv; varying float vLight;
void main() {
  vec2 clip = aPos / uSize * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  vUv = aUv; vLight = aLight;
}`;
// Mein Fragment-Shader nimmt die Farbe aus dem Bild. Das Licht hellt Wölbungen zum Licht hin auf und dunkelt Falten ab.
const SILK_FRAGMENT = `
precision mediump float;
uniform sampler2D uTex; varying vec2 vUv; varying float vLight;
void main() {
  vec4 color = texture2D(uTex, vUv);
  gl_FragColor = vec4(min(color.rgb * vLight, vec3(color.a)), color.a);
}`;
// Ich gebe jedem Poster ein eigenes Faltenmuster: zwei schräge Wellen und etwas Zufall. Benachbarte Punkte weichen ähnlich aus,
// darum entstehen zusammenhängende Falten statt Rauschen.
function wrinkleField(seed: number) {
  const { cols, rows } = SILK;
  const random = rng(seed * 97 + 13);
  const a = [random() * 0.9 + 0.4, random() * 0.9 + 0.4, random() * 6, random() * 1.2 + 0.5, random() * 1.2 + 0.5, random() * 6];
  const field = new Float32Array((cols + 1) * (rows + 1));
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++)
      field[j * (cols + 1) + i] =
        Math.sin(i * a[0] + j * a[1] + a[2]) * 0.6 + Math.sin(i * a[3] - j * a[4] + a[5]) * 0.4 + (random() - 0.5) * 0.5;
  return field;
}
// Meine Stoff-Zeichenfläche: Ich male alle Projektfetzen mit WebGL als Stoff und lasse sie auf Maus und Ziehen reagieren.
// Geht etwas nicht (kein WebGL, zu schwaches Gerät), steige ich früh aus, und die echten Bilder bleiben sichtbar.
function SilkLayer({ host }: { host: { current: HTMLDivElement | null } }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { still } = usePreferences();

  useEffect(() => {
    const container = host.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    // Klappt der Stoff nicht, nehme ich silk-wait weg. Dann erscheinen als Ersatz die echten Bilder.
    const giveUp = () => container.classList.remove("silk-wait");
    if (!silkAllowed()) return giveUp();
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: true });
    if (!gl) return giveUp();
    // Falls der Stoff nach 4 Sekunden noch nicht steht (Bilder laden ewig), zeige ich lieber die echten Bilder als nichts.
    const fallback = window.setTimeout(() => {
      if (!container.classList.contains("silk-on")) giveUp();
    }, 4000);

    // Ich übersetze beide Shader für die Grafikkarte und verbinde sie zu einem Programm. Klappt das nicht, steige ich aus.
    const shader = (type: number, source: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      return s;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, shader(gl.VERTEX_SHADER, SILK_VERTEX));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, SILK_FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      clearTimeout(fallback);
      return giveUp();
    }
    gl.useProgram(program);
    const aPos = gl.getAttribLocation(program, "aPos");
    const aUv = gl.getAttribLocation(program, "aUv");
    const aLight = gl.getAttribLocation(program, "aLight");
    const uSize = gl.getUniformLocation(program, "uSize");
    gl.enableVertexAttribArray(aPos);
    gl.enableVertexAttribArray(aUv);
    gl.enableVertexAttribArray(aLight);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

    // Ich lasse alle Netze dieselbe Einteilung in Dreiecke nutzen.
    const { cols, rows, margin } = SILK;
    const stride = cols + 1;
    const count = stride * (rows + 1);
    const triangles: number[] = [];
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const a = j * stride + i;
        triangles.push(a, a + 1, a + stride, a + 1, a + stride + 1, a + stride);
      }
    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(triangles), gl.STATIC_DRAW);

    let cloths: Cloth[] = [];
    let padX = 0;
    let padY = 0;
    let scale = 1;
    let frame = 0;
    let quietFrames = 0;
    let active = false;
    const mouse = { x: -9999, y: -9999, px: -9999, py: -9999, moved: false };

    function free() {
      for (const cloth of cloths) {
        gl!.deleteTexture(cloth.texture);
        gl!.deleteBuffer(cloth.buffer);
      }
      cloths = [];
    }

    // Ich baue Bilder und Netze neu, sobald sich Größe, Inhalt oder Sprache der Fenster ändern.
    function build() {
      free();
      const box = container!.getBoundingClientRect();
      // Ich lasse die Zeichenfläche über den Bereich hinausragen, so weit man ein Poster ziehen darf (POSTER.reach).
      // Sie bleibt aber im Fenster, damit kein seitlicher Scrollbalken entsteht.
      padX = Math.max(0, Math.min(POSTER.reach, box.left, document.documentElement.clientWidth - box.right));
      padY = POSTER.reach;
      // Höchstens 1,5 Bildpunkte pro CSS-Pixel: Auf Retina (2) wären es fast doppelt so viele Pixel zu malen,
      // beim weichen Stoff sieht man den Unterschied kaum.
      scale = Math.min(1.5, devicePixelRatio || 1);
      const cssWidth = container!.offsetWidth + padX * 2;
      const cssHeight = container!.offsetHeight + padY * 2;
      Object.assign(canvas!.style, { left: `${-padX}px`, top: `${-padY}px`, width: `${cssWidth}px`, height: `${cssHeight}px` });
      canvas!.width = Math.round(cssWidth * scale);
      canvas!.height = Math.round(cssHeight * scale);
      gl!.viewport(0, 0, canvas!.width, canvas!.height);
      gl!.uniform2f(uSize, cssWidth, cssHeight);

      for (const el of container!.querySelectorAll<HTMLElement>(".project-window")) {
        // Die Schräglage aus windowSpots. Ich male das Fenster gerade ab und drehe danach das Netz um seine Mitte.
        const turn = ((parseFloat(getComputedStyle(el).rotate) || 0) * Math.PI) / 180;
        const x0 = el.offsetLeft - margin + padX;
        const y0 = el.offsetTop - margin + padY;
        const w = el.offsetWidth + margin * 2;
        const h = el.offsetHeight + margin * 2;
        const rest = new Float32Array(count * 3);
        const vertices = new Float32Array(count * 5);
        for (let j = 0; j <= rows; j++)
          for (let i = 0; i <= cols; i++) {
            const n = j * stride + i;
            const dx = (i / cols - 0.5) * w;
            const dy = (j / rows - 0.5) * h;
            rest[n * 3] = x0 + w / 2 + dx * Math.cos(turn) - dy * Math.sin(turn);
            rest[n * 3 + 1] = y0 + h / 2 + dx * Math.sin(turn) + dy * Math.cos(turn);
            vertices[n * 5 + 2] = i / cols;
            vertices[n * 5 + 3] = j / rows;
          }
        // Ich verbinde jeden Punkt mit seinen Nachbarn waagrecht, senkrecht und über Kreuz. Das hält den Stoff zusammen.
        const pairs: number[] = [];
        for (let j = 0; j <= rows; j++)
          for (let i = 0; i <= cols; i++) {
            const n = j * stride + i;
            if (i < cols) pairs.push(n, n + 1);
            if (j < rows) pairs.push(n, n + stride);
            if (i < cols && j < rows) pairs.push(n, n + stride + 1, n + 1, n + stride);
          }
        const links = new Uint16Array(pairs);
        const lengths = new Float32Array(links.length / 2);
        for (let k = 0; k < lengths.length; k++) {
          const a = links[k * 2] * 3;
          const b = links[k * 2 + 1] * 3;
          lengths[k] = Math.hypot(rest[b] - rest[a], rest[b + 1] - rest[a + 1]);
        }
        const texture = gl!.createTexture()!;
        gl!.bindTexture(gl!.TEXTURE_2D, texture);
        gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR);
        gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR);
        gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
        gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
        gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, paintStraight(el, scale, margin));
        cloths.push({
          el, rest, links, lengths, vertices, texture,
          natural: lengths.slice(),
          shift: { x: 0, y: 0 },
          grab: null,
          quiet: 0,
          dirty: true,
          touched: false,
          wrinkle: wrinkleField(cloths.length),
          pos: rest.slice(),
          prev: rest.slice(),
          buffer: gl!.createBuffer()!,
        });
        const cloth = cloths[cloths.length - 1];
        crumple(cloth, cloths.length);
        // Ist das Fenster gerade weggezogen, lege ich den neuen Stoff gleich an diese Stelle.
        // offsetLeft und offsetTop oben kennen nur den ursprünglichen Platz, ohne diesen Schritt würde der Fetzen beim Neuaufbau zurückspringen.
        const offset = posterOffsets.get(el);
        if (offset) {
          for (const points of [cloth.pos, cloth.prev, cloth.rest])
            for (let n = 0; n < count; n++) {
              points[n * 3] += offset.x;
              points[n * 3 + 1] += offset.y;
            }
          cloth.shift = { ...offset };
        }
      }
      draw();
      container!.classList.add("silk-on");
    }

        // Ein Schritt meiner Stoff-Physik (Verlet): Jeder Punkt behält seinen Schwung, danach halten die Verbindungen ihn in Form.
    // Die Fetzen liegen frei wie auf einem Tisch. Greift man einen, folgt nur der Punkt unter der Hand,
    // alles andere schleift hinterher, staucht sich und knittert. Danach sinkt er langsam in seine zerknitterte Ruhelage.
    function step(cloth: Cloth) {
      const { pos, prev, rest, grab } = cloth;
      let motion = 0;
      // Ich lasse die Ruhelage mit dem Versatz aus dem Ziehen mitwandern.
      const offset = posterOffsets.get(cloth.el) ?? { x: 0, y: 0 };
      const sx = offset.x - cloth.shift.x;
      const sy = offset.y - cloth.shift.y;
      if (sx || sy) {
        // Hält niemand den Fetzen fest (er gleitet gerade zurück), verschiebe ich auch den Stoff selbst (pos und prev) um genau dieses Stück.
        // So gleitet er im selben weichen Bogen wie das echte Fenster. Ohne das würde er nur langsam wie an einer Feder hinterherschwingen.
        // Beim Ziehen lasse ich das weg: Dann klebt der Griffpunkt an der Hand und der Rest knittert hinterher.
        const carry = !grab;
        for (let n = 0; n < count; n++) {
          rest[n * 3] += sx;
          rest[n * 3 + 1] += sy;
          if (carry) {
            pos[n * 3] += sx;
            pos[n * 3 + 1] += sy;
            prev[n * 3] += sx;
            prev[n * 3 + 1] += sy;
          }
        }
        cloth.shift = { ...offset };
        motion = Math.hypot(sx, sy);
      }

      const memory = grab ? CRUMPLE.memoryHeld : CRUMPLE.memoryRest;
      for (let n = 0; n < count; n++) {
        const p = n * 3;
        for (let axis = 0; axis < 3; axis++) {
          const velocity = (pos[p + axis] - prev[p + axis]) * CRUMPLE.damping;
          prev[p + axis] = pos[p + axis];
          pos[p + axis] += velocity + (rest[p + axis] - pos[p + axis]) * memory;
          motion = Math.max(motion, Math.abs(velocity));
        }
      }
      // Ich lasse den Griffpunkt an der Hand kleben.
      const held = grab ? grab.n * 3 : -1;
      if (grab) {
        pos[held] = prev[held] = grab.x + offset.x;
        pos[held + 1] = prev[held + 1] = grab.y + offset.y;
        pos[held + 2] = prev[held + 2] = 0;
      }
      // Liegt der Zeiger auf dem Fetzen, lasse ich ihn nahe Punkte in seiner Bewegungsrichtung mitnehmen.
      // Ich hebe den Stoff dabei nicht nach vorn, sonst würde der Fetzen durch die Tiefe größer wirken.
      // Daneben bleibt der Fetzen ruhig.
      if (cloth.touched) {
        const dx = Math.max(-60, Math.min(60, mouse.x - mouse.px));
        const dy = Math.max(-60, Math.min(60, mouse.y - mouse.py));
        for (let n = 0; n < count; n++) {
          const p = n * 3;
          if (p === held) continue;
          const distance = Math.hypot(pos[p] - mouse.x, pos[p + 1] - mouse.y);
          if (distance > SILK.radius) continue;
          const f = (1 - distance / SILK.radius) ** 2 * SILK.pull;
          pos[p] += dx * f;
          pos[p + 1] += dy * f;
        }
      }
      relax(cloth, held, grab ? CRUMPLE.iterations : CRUMPLE.iterationsLoose);
      return motion;
    }

    // Liegt der Punkt (x, y) auf dem sichtbaren Stoff? Ich suche den nächsten Punkt des Netzes. Er muss nah genug sein
    // und darf nicht im durchsichtigen Rand liegen, der nur für den Schatten da ist.
    function onCloth(cloth: Cloth, x: number, y: number) {
      const { pos, vertices, lengths } = cloth;
      let best = -1;
      let bestDistance = lengths[0] * 0.9;
      for (let n = 0; n < count; n++) {
        const distance = Math.hypot(pos[n * 3] - x, pos[n * 3 + 1] - y);
        if (distance < bestDistance) [best, bestDistance] = [n, distance];
      }
      if (best < 0) return false;
      const edgeU = margin / (cloth.el.offsetWidth + margin * 2);
      const edgeV = margin / (cloth.el.offsetHeight + margin * 2);
      const u = vertices[best * 5 + 2];
      const v = vertices[best * 5 + 3];
      return u >= edgeU && u <= 1 - edgeU && v >= edgeV && v <= 1 - edgeV;
    }

    // Ich ziehe jede Verbindung wieder auf ihre Länge, mehrmals hintereinander (rounds). held ist der festgehaltene Punkt (-1: keiner).
    function relax(cloth: Cloth, held: number, rounds: number) {
      const { pos, links, lengths, natural, wrinkle } = cloth;
      for (let round = 0; round < rounds; round++)
        for (let k = 0; k < lengths.length; k++) {
          const a = links[k * 2] * 3;
          const b = links[k * 2 + 1] * 3;
          const dx = pos[b] - pos[a];
          const dy = pos[b + 1] - pos[a + 1];
          const dz = pos[b + 2] - pos[a + 2];
          const distance = Math.hypot(dx, dy, dz) || 1;
          // Länger als glatt geht nicht: Dann ziehe ich voll zurück. Zwischen zerknittert und glatt ist der Stoff locker
          // und darf sich frei auffalten. Kürzer als zerknittert gibt er nur wenig nach (CRUMPLE.give) und wirft Falten.
          const stretch = distance - lengths[k];
          const squeeze = natural[k] - distance;
          if (stretch <= 0 && squeeze <= 0) continue;
          const diff = stretch > 0 ? stretch / distance : (-squeeze / distance) * CRUMPLE.give;
          const shareA = a === held ? 0 : b === held ? 1 : 0.5;
          const shareB = b === held ? 0 : a === held ? 1 : 0.5;
          pos[a] += dx * diff * shareA;
          pos[a + 1] += dy * diff * shareA;
          pos[a + 2] += dz * diff * shareA;
          pos[b] -= dx * diff * shareB;
          pos[b + 1] -= dy * diff * shareB;
          pos[b + 2] -= dz * diff * shareB;
          // Wo der Stoff gestaucht wird, lasse ich ihn nach vorn oder hinten ausweichen: Das sind die Knitterfalten.
          // wrinkle gibt jedem Punkt seine Richtung, Nachbarn weichen ähnlich aus und bilden zusammenhängende Falten.
          if (squeeze > 0) {
            pos[a + 2] += wrinkle[a / 3] * squeeze * CRUMPLE.fold * shareA;
            pos[b + 2] += wrinkle[b / 3] * squeeze * CRUMPLE.fold * shareB;
          }
        }
    }

    // Jeder Fetzen startet schon zerknittert: Ich schiebe den glatten Stoff an seinem Platz zusammen, verbeule ihn
    // und lasse die Physik ein paar Runden die Falten legen. Das Ergebnis wird seine Ruhelage.
    // Der feste Startwert sorgt dafür, dass jeder Fetzen bei jedem Laden gleich zerknittert aussieht.
    function crumple(cloth: Cloth, seed: number) {
      const { pos, prev, rest, wrinkle } = cloth;
      const random = rng(seed * 31 + 7);
      let cx = 0;
      let cy = 0;
      for (let n = 0; n < count; n++) {
        cx += pos[n * 3] / count;
        cy += pos[n * 3 + 1] / count;
      }
      const squeezeX = CRUMPLE.squeeze + random() * 0.12;
      const squeezeY = CRUMPLE.squeeze + random() * 0.12;
      const shear = (random() - 0.5) * 0.25;
      const phase = [random() * 6, random() * 6, random() * 6];
      for (let j = 0; j <= rows; j++)
        for (let i = 0; i <= cols; i++) {
          const p = (j * stride + i) * 3;
          const dx = pos[p] - cx;
          const dy = pos[p + 1] - cy;
          // Ich mache die Ränder wellig: Jede Zeile und Spalte verschiebe ich ein Stück anders.
          pos[p] = cx + dx * squeezeX + dy * shear + Math.sin(j * 0.7 + phase[0]) * CRUMPLE.wobble;
          pos[p + 1] = cy + dy * squeezeY + Math.sin(i * 0.6 + phase[1]) * CRUMPLE.wobble;
          pos[p + 2] = wrinkle[p / 3] * CRUMPLE.depth * (0.6 + 0.4 * Math.sin(i * 0.5 + j * 0.4 + phase[2]));
        }
      relax(cloth, -1, CRUMPLE.rounds);
      rest.set(pos);
      prev.set(pos);
      // Ab jetzt gilt der zerknitterte Zustand als normal. Nur was darüber hinaus gestaucht wird, lasse ich weiter knittern.
      const { links, natural } = cloth;
      for (let k = 0; k < natural.length; k++) {
        const a = links[k * 2] * 3;
        const b = links[k * 2 + 1] * 3;
        natural[k] = Math.hypot(pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]);
      }
    }

    // Ich schreibe Position, Bildkoordinate und Licht je Punkt in den Puffer.
    // Das Licht kommt von links oben: Flächen, die sich dorthin drehen, werden heller, abgewandte dunkler.
    function upload(cloth: Cloth) {
      const { pos, vertices } = cloth;
      const center = { x: (pos[0] + pos[cols * 3]) / 2, y: (pos[1] + pos[(count - 1) * 3 + 1]) / 2 };
      for (let j = 0; j <= rows; j++)
        for (let i = 0; i <= cols; i++) {
          const n = j * stride + i;
          const p = n * 3;
          const l = (j * stride + Math.max(0, i - 1)) * 3;
          const r = (j * stride + Math.min(cols, i + 1)) * 3;
          const u = (Math.max(0, j - 1) * stride + i) * 3;
          const d = (Math.min(rows, j + 1) * stride + i) * 3;
          const ax = pos[r] - pos[l], ay = pos[r + 1] - pos[l + 1], az = pos[r + 2] - pos[l + 2];
          const bx = pos[d] - pos[u], by = pos[d + 1] - pos[u + 1], bz = pos[d + 2] - pos[u + 2];
          const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
          const length = Math.hypot(nx, ny, nz) || 1;
          const light = (-0.35 * nx - 0.5 * ny + 0.8 * nz) / length / 0.8;
          // Je näher ein Punkt dem Betrachter kommt, desto weiter rücke ich ihn von der Mitte weg (Perspektive).
          const depth = 1 + pos[p + 2] / 900;
          vertices[n * 5] = center.x + (pos[p] - center.x) * depth;
          vertices[n * 5 + 1] = center.y + (pos[p + 1] - center.y) * depth;
          // Ich erlaube einen weiten Bereich fürs Licht, damit Falten deutlich hell und dunkel werden.
          vertices[n * 5 + 4] = Math.max(0.45, Math.min(1.3, light));
        }
      gl!.bindBuffer(gl!.ARRAY_BUFFER, cloth.buffer);
      gl!.bufferData(gl!.ARRAY_BUFFER, vertices, gl!.DYNAMIC_DRAW);
    }

    function draw() {
      gl!.clearColor(0, 0, 0, 0);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      // Ich male das Fenster unter dem Zeiger oben, wie bei den echten Fenstern.
      // Ein gezogenes Poster male ich ganz oben.
      const height = (el: HTMLElement) => (el.classList.contains("is-dragging") ? 2 : el.matches(":hover") ? 1 : 0);
      const order = [...cloths].sort((a, b) => height(a.el) - height(b.el));
      for (const cloth of order) {
        // Nur Fetzen, die sich bewegt haben, rechne ich neu und schicke sie an die Grafikkarte.
        // Die anderen liegen noch unverändert in ihrem Puffer und werden einfach noch einmal gemalt.
        if (cloth.dirty) upload(cloth);
        cloth.dirty = false;
        gl!.bindBuffer(gl!.ARRAY_BUFFER, cloth.buffer);
        gl!.vertexAttribPointer(aPos, 2, gl!.FLOAT, false, 20, 0);
        gl!.vertexAttribPointer(aUv, 2, gl!.FLOAT, false, 20, 8);
        gl!.vertexAttribPointer(aLight, 1, gl!.FLOAT, false, 20, 16);
        gl!.bindTexture(gl!.TEXTURE_2D, cloth.texture);
        gl!.drawElements(gl!.TRIANGLES, triangles.length, gl!.UNSIGNED_SHORT, 0);
      }
    }

    // Die Schleife läuft nur, solange sich etwas bewegt. Danach bleibt das letzte Bild stehen.
    // Sind die ersten Bilder zu langsam, schalte ich den Effekt ab und zeige wieder die normalen Fenster.
    const timing = { last: 0, frames: 0, total: 0 };
    function loop(time: number) {
      // Lücken über 100 ms zähle ich nicht mit: Dann war der Tab verdeckt oder der Browser kurz beschäftigt, nicht das Gerät zu langsam.
      if (timing.last && time - timing.last < 100) {
        timing.frames++;
        timing.total += time - timing.last;
        if (timing.frames === 90 && timing.total / timing.frames > 1000 / 40) return stop(true);
      }
      timing.last = time;
      let motion = 0;
      for (const cloth of cloths) {
        // Ich rechne einen Fetzen nur, solange er sich bewegt, gegriffen ist, verschoben wird oder der Zeiger auf ihm ist.
        const offset = posterOffsets.get(cloth.el);
        const shifted = !!offset && (offset.x !== cloth.shift.x || offset.y !== cloth.shift.y);
        cloth.touched = mouse.moved && onCloth(cloth, mouse.x, mouse.y);
        if (cloth.quiet > 30 && !cloth.grab && !shifted && !cloth.touched) continue;
        const own = step(cloth);
        cloth.dirty = true;
        cloth.quiet = own < 0.01 ? cloth.quiet + 1 : 0;
        motion = Math.max(motion, own);
      }
      mouse.px = mouse.x;
      mouse.py = mouse.y;
      mouse.moved = false;
      draw();
      quietFrames = motion < 0.01 ? quietFrames + 1 : 0;
      if (quietFrames > 30) {
        active = false;
        timing.last = 0;
        return;
      }
      frame = requestAnimationFrame(loop);
    }

    function wake() {
      if (active) return;
      active = true;
      quietFrames = 0;
      frame = requestAnimationFrame(loop);
    }

    function onPointerMove(event: PointerEvent) {
      const box = canvas!.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      // Ruht der Stoff, lasse ich die Bewegung an der aktuellen Stelle beginnen. Sonst gäbe es einen Sprung vom letzten bekannten Punkt.
      if (!active) {
        mouse.px = x;
        mouse.py = y;
      }
      mouse.x = x;
      mouse.y = y;
      const near = x > -SILK.radius && y > -SILK.radius && x < box.width + SILK.radius && y < box.height + SILK.radius;
      if (!near) return;
      mouse.moved = true;
      wake();
    }

    // Ein Poster wird gegriffen: Ich suche den Punkt des Netzes, der der Hand am nächsten liegt, und halte ihn fest.
    function onGrab(event: Event) {
      const cloth = cloths.find((c) => c.el === (event.target as Element).closest(".project-window"));
      if (!cloth) return;
      const { x, y } = (event as CustomEvent<{ x: number; y: number }>).detail;
      const box = canvas!.getBoundingClientRect();
      let best = 0;
      let bestDistance = Infinity;
      for (let n = 0; n < count; n++) {
        const distance = Math.hypot(cloth.pos[n * 3] - (x - box.left), cloth.pos[n * 3 + 1] - (y - box.top));
        if (distance < bestDistance) [best, bestDistance] = [n, distance];
      }
      const offset = posterOffsets.get(cloth.el) ?? { x: 0, y: 0 };
      cloth.grab = { n: best, x: cloth.pos[best * 3] - offset.x, y: cloth.pos[best * 3 + 1] - offset.y };
      wake();
    }

    function onDrop(event: Event) {
      const cloth = cloths.find((c) => c.el === (event.target as Element).closest(".project-window"));
      if (cloth) cloth.grab = null;
      wake();
    }

    let stopped = false;
    function stop(tooSlow = false) {
      stopped = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      resize.disconnect();
      mutations.disconnect();
      container!.removeEventListener("load", rebuild, true);
      container!.removeEventListener("poster-move", wake);
      container!.removeEventListener("poster-grab", onGrab);
      container!.removeEventListener("poster-drop", onDrop);
      container!.classList.remove("silk-on");
      if (tooSlow) {
        giveUp();
        free();
        gl!.clear(gl!.COLOR_BUFFER_BIT);
      }
    }

    let queued = 0;
    const rebuild = () => {
      cancelAnimationFrame(queued);
      queued = requestAnimationFrame(() => !stopped && build());
    };
    const resize = new ResizeObserver(rebuild);
    // Ich baue nur neu, wenn sich etwas an den Fenstern selbst ändert (Bild, Sprache, neues Projekt).
    // Die Namensblase und der Hinweis liegen auch in dieser Fläche. Setze ich den Namen in die Blase, ist das auch eine Änderung.
    // Früher hat das jedes Mal alles neu aufgebaut: Das ruckelte, und ein weggezogener Fetzen sprang zurück an seinen Platz.
    const mutations = new MutationObserver((records) => {
      const relevant = records.some((record) => {
        const node = record.target instanceof Element ? record.target : record.target.parentElement;
        return !node?.closest(".project-bubble, .project-windows-hint, .project-label");
      });
      if (relevant) rebuild();
    });
    // load steigt nicht wie andere Ereignisse nach oben auf. Mit capture: true höre ich es trotzdem am Container.
    container.addEventListener("load", rebuild, true);
    document.fonts.ready.then(() => {
      if (stopped) return;
      build();
      resize.observe(container);
      mutations.observe(container, { childList: true, subtree: true, characterData: true });
      // Steht die Bewegung still, bleibt es bei diesem einen Bild: Die Fetzen liegen zerknittert da, aber ich höre
      // weder auf die Maus noch aufs Ziehen. So läuft auch keine Schleife.
      if (still) return;
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      container.addEventListener("poster-move", wake);
      container.addEventListener("poster-grab", onGrab);
      container.addEventListener("poster-drop", onDrop);
    });

    return () => {
      clearTimeout(fallback);
      stop();
      cancelAnimationFrame(queued);
      free();
      // Den Kontext selbst verwerfe ich nicht: React führt den Effekt im Entwicklungsmodus zweimal aus,
      // und dieselbe Zeichenfläche liefert danach nur noch einen toten Kontext.
      gl.deleteBuffer(indexBuffer);
      gl.deleteProgram(program);
    };
    // Ändert sich still, räume ich ab und baue den Stoff neu auf: als ruhiges Bild oder wieder beweglich.
  }, [host, still]);

  return <canvas ref={canvasRef} className="silk-canvas" aria-hidden="true" />;
}
// Ich stelle hier die Namensblase an den Projektfetzen ein.
const BUBBLE = {
  rest: 350, // So viele Millisekunden muss die Maus ruhig auf einem Fetzen liegen, bis ich die Blase zeige.
  wobble: 4, // So viele Pixel darf die Maus danach zittern, ohne dass ich die Blase wieder ausblende.
};
// Liegt die Maus ruhig auf einem Fetzen, zeige ich neben ihr eine schwarze Blase mit dem Projektnamen.
// Sobald sie sich bewegt, den Fetzen greift oder verlässt, blende ich die Blase wieder aus.
function useProjectBubble(host: RefObject<HTMLDivElement | null>, bubble: RefObject<HTMLSpanElement | null>) {
  useEffect(() => {
    const area = host.current;
    const tip = bubble.current;
    // Ich zeige die Blase nur mit echter Maus: Auf dem Handy gibt es kein ruhiges Darüberliegen.
    if (!area || !tip || !matchMedia("(hover: hover)").matches) return;
    let timer = 0;
    let shownAt: { x: number; y: number } | null = null;

    const hide = () => {
      clearTimeout(timer);
      shownAt = null;
      tip.classList.remove("is-shown");
    };

    function onMove(event: PointerEvent) {
      const box = area!.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      // Bei kleinem Zittern lasse ich die Blase stehen, bei richtiger Bewegung blende ich sie aus.
      if (shownAt && Math.hypot(x - shownAt.x, y - shownAt.y) < BUBBLE.wobble) return;
      hide();
      const project = (event.target as Element).closest<HTMLElement>(".project-window");
      // Mit gedrückter Taste wird gezogen, da stört die Blase nur, also zeige ich sie nicht.
      if (!project || event.buttons) return;
      timer = window.setTimeout(() => {
        tip!.textContent = project.getAttribute("aria-label");
        tip!.style.translate = `${x}px ${y}px`;
        tip!.classList.add("is-shown");
        shownAt = { x, y };
      }, BUBBLE.rest);
    }

    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", hide);
    area.addEventListener("pointerdown", hide);
    return () => {
      hide();
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", hide);
      area.removeEventListener("pointerdown", hide);
    };
  }, [host, bubble]);
}
// Passt ein Projekt zur Suche? Ich suche in Titel, Kategorie, Technologien und Kurztext, auf Deutsch und auf Englisch,
// damit man in beiden Sprachen etwas findet. Jedes Wort der Suche muss irgendwo vorkommen: „java sql“ findet nur Projekte mit beidem.
function matches(project: Project, query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const texts = [project.title, project.category, project.shortDescription, ...project.technologies];
  const haystack = [...texts, ...texts.map((text) => translate(text, "en"))].join(" ").toLowerCase();
  return words.every((word) => haystack.includes(word));
}
// Ich lege alle Projektfetzen auf eine gemeinsame Fläche und hänge die Namensblase daran.
function ProjectWindows({ projects }: { projects: Project[] }) {
  const host = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  useProjectBubble(host, bubble);
  const { language, still } = usePreferences();
  // Der Suchtext. Gezeigt werden nur die Projekte, die dazu passen. Sie rücken auf die ersten Plätze (index unten),
  // damit keine Lücken entstehen. Der Stoff baut sich von selbst neu, weil sich die Fenster ändern (MutationObserver im SilkLayer).
  const [query, setQuery] = useState("");
  const shown = projects.filter((project) => matches(project, query));
  // Ab dem vierten Fenster brauche ich eine zweite Reihe und damit mehr Höhe.
  // Ganz hinten liegt ein Hinweis, wie man mit den Postern umgeht. Die Poster liegen um ihn herum, er ist also von Anfang an lesbar.
  // Danach die Stoff-Zeichenfläche, zuletzt die echten Fenster, damit sie für Tastatur und Fokus oben liegen.
  return (
    // silk-wait versteckt die echten Bilder schon beim ersten Zeichnen, solange der Stoff aufgebaut wird (siehe style.css).
    <div ref={host} className="project-windows silk-wait" data-rows={projects.length > 3 ? 2 : 1}>
      {/* Ohne Bewegung kann man nichts ziehen oder knittern, darum lasse ich dann nur den zweiten Satz stehen. */}
      {/* Vorne steht die Suche. Der span hält Suche und Satz als einen Block zusammen,
          damit das Raster in style.css beide gemeinsam in die Mitte setzt. */}
      <p className="project-windows-hint">
        <span>
          {/* Die Suche ist nur grauer Text „projekte durchsuchen…“ ohne Rahmen. type="search" gibt am Handy die passende Tastatur
              und mit Escape leert man das Feld. */}
          <input
            type="search"
            className="project-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={translate("Projekte durchsuchen...", language)}
            aria-label={translate("Projekte suchen", language)}
          />
          {!shown.length ? (
            <T>Dazu habe ich leider kein Projekt.</T>
          ) : still ? (
            <T>Wenn du dir ein Projekt anschauen willst, klick einfach auf einen Fetzen!</T>
          ) : (
            <T>Zieh die Projektfetzen zur Seite oder lass sie knittern. Wenn du dir ein Projekt anschauen willst, klick einfach auf den Fetzen!</T>
          )}
        </span>
      </p>
      <SilkLayer host={host} />
      {shown.map((project, index) => (
        <ProjectWindow key={project.id} project={project} spot={windowSpots[index % windowSpots.length]} />
      ))}
      {/* Name und Pfeil neben jedem Fetzen. Der Name steht schon im Link, darum verstecke ich sie vor Screenreadern. */}
      {shown.map((project, index) => {
        const spot = labelSpots[index % labelSpots.length];
        return (
          <span
            key={project.id}
            className={`project-label is-${spot.point}`}
            style={{ left: spot.left, top: spot.top, rotate: spot.tilt }}
            aria-hidden="true"
          >
            <DoodleArrow />
            <T>{project.title}</T>
          </span>
        );
      })}
      {/* Der Name steht schon im aria-label des Links, darum verstecke ich die Blase vor Screenreadern. */}
      <span ref={bubble} className="project-bubble" aria-hidden="true" />
    </div>
  );
}
// Ich baue einen Projektfetzen: Das ganze Bild ist ein Link zur Detailseite unter /projekte/<id> und lässt sich ziehen.
function ProjectWindow({ project, spot }: { project: Project; spot: CSSProperties }) {
  // Ich zeige jedes Projekt nur als Bild ohne Schrift. Das Bild selbst ist Schmuck (alt=""),
  // den Projektnamen gebe ich dem Screenreader über aria-label als Linktext.
  const { language, still } = usePreferences();
  const { ref, handlers } = usePosterDrag();
  // Mit draggable={false} verhindere ich, dass der Browser Link und Bild als Datei mitzieht, statt das Poster zu verschieben.
  return (
    <Link
      ref={ref}
      className="project-window"
      to={`/projekte/${project.id}`}
      style={spot}
      aria-label={translate(project.title, language)}
      draggable={false}
      // Ohne Bewegung lasse ich das Ziehen weg. Der Fetzen bleibt ein ganz normaler Link.
      {...(still ? {} : handlers)}
    >
      <img className="project-image" src={project.image} alt="" draggable={false} />
    </Link>
  );
}
