// Mein Startbereich ganz oben: ashwite aus lauter kleinen Buchstaben.

import { useEffect, useRef } from "react";
import { usePreferences } from "../shared/language";

// ---------- Startbereich: mein Name aus lauter kleinen Buchstaben ----------
// Ich lasse ashwite groß in der Mitte stehen, gebaut aus rund zweitausend winzigen Buchstaben (nur a, s und h).
// Jedes Mal, wenn man zum Startbereich kommt, liegen sie verstreut und gleiten von links nach rechts an ihren Platz. Der Mauszeiger schiebt sie zu einem Ring zur Seite,
// ein Klick lässt sie auseinanderspritzen. Jeder Buchstabe hängt wie an einer Feder an seinem Platz und findet zurück.

// Ich sammle alle Stellschrauben des Effekts an einer Stelle, damit ich sie leicht ausprobieren kann.
const NAME = {
  text: "ashwite",
  letters: "ash", // Aus diesen kleinen Buchstaben baue ich den Namen. Weniger verschiedene Bildchen sind schneller zu malen.
  width: 0.84, // So viel der Breite des Startbereichs lasse ich den Namen füllen.
  maxSize: 300, // Meine größte Schriftgröße (px) für den großen Namen.
  gap: 0.044, // Mein Abstand der kleinen Buchstaben zueinander, als Anteil der Schriftgröße (kleiner = mehr Buchstaben).
  // 0.027 ergibt am PC etwa 2.000 Buchstaben statt fast 4.000 bei 0.019. Die Rechenzeit pro Bild halbiert sich damit ungefähr.
  slowGap: 1.4, // Ruckelt es trotzdem, mache ich den Abstand noch einmal so viel größer (noch weniger Buchstaben).
  dotLift: 0.05, // So weit hebe ich den Punkt vom i nach oben, als Anteil der Schriftgröße. 0 = wie in der Schrift, größer = mehr Abstand.
  maxRatio: 1.5, // Höchstens so viele Bildpunkte pro CSS-Pixel. 2 wäre auf Retina schärfer, kostet aber fast doppelt so viel.
  glyph: 1.4, // So groß mache ich einen kleinen Buchstaben, als Vielfaches des Abstands.
  spring: 0.055, // So stark ziehe ich einen Buchstaben zu seinem Platz zurück.
  damping: 0.84, // So schnell lasse ich das Schwingen nachlassen (1 = nie).
  radius: 0.02, // Mein Radius des Rings um den Mauszeiger, als Anteil der Breite.
  burst: 3, // So heftig schleudert ein Klick die Buchstaben weg.
  glide: 150, // So viele Bilder lang lasse ich die Federn beim Hereingleiten erst sanft ziehen (ruhiges Gleiten statt Schnappen).
  wave: 60, // So viele Bilder später lasse ich den letzten Buchstaben ganz rechts starten als den ersten ganz links.
  show: 0.6, // Erst wenn so viel vom Startbereich zu sehen ist (0 bis 1), lasse ich die Buchstaben losgleiten.
  hide: 0.1, // Ist weniger als das zu sehen, gilt der Startbereich für mich als verlassen, und ich verstreue die Buchstaben.
};
// Ich speichere pro kleinem Buchstaben: x/y = wo er gerade ist, vx/vy = seine Geschwindigkeit, hx/hy = sein Platz im Namen,
// ring = wie weit ihn der Mauszeiger wegschiebt, sprite = welches vorgemalte Bildchen er nutzt,
// wait = so viele Bilder bleibt er noch liegen, bevor er losgleitet, age = Bilder seit dem Losgleiten.
type NameLetter = { x: number; y: number; vx: number; vy: number; hx: number; hy: number; ring: number; sprite: number; wait: number; age: number };
// Jeder kleine Buchstabe wird einmal vorab gemalt (in drei Grautönen). Beim Animieren kopiere ich nur noch diese Bildchen,
// das ist viel schneller als tausende Male fillText pro Bild.
function makeLetterSprites(size: number, ratio: number) {
  const chars = [...new Set(NAME.letters)];
  const shades = ["rgb(17 17 17 / 0.95)", "rgb(17 17 17 / 0.75)", "rgb(17 17 17 / 0.55)"];
  return chars.flatMap((char) =>
    shades.map((shade) => {
      const sprite = document.createElement("canvas");
      sprite.width = sprite.height = Math.ceil(size * ratio);
      const ctx = sprite.getContext("2d")!;
      ctx.scale(ratio, ratio);
      ctx.font = `500 ${size}px Outfit, sans-serif`;
      ctx.fillStyle = shade;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(char, size / 2, size / 2);
      return sprite;
    }),
  );
}
// Ich schreibe den Namen unsichtbar groß auf eine Hilfsfläche und lege ein Raster darüber.
// Jeder Rasterpunkt, der auf der Schrift liegt, wird ein Platz für einen kleinen Buchstaben.
// centerY ist die Höhe, auf der ich den Namen mittig setze. Sie ist nicht height / 2, weil meine Zeichenfläche
// oben noch unter den Header reicht und der Name trotzdem in der Mitte des sichtbaren Startbereichs stehen soll.
// Ich hebe den Punkt vom i an, damit zwischen Punkt und Strich mehr Luft ist (NAME.dotLift).
// Dafür suche ich die Spalte des i, gehe in ihrer Mitte von oben nach unten und finde dort die Lücke zwischen Punkt und Strich.
// Alles über der Lücke schneide ich aus und setze es um dotLift weiter oben wieder ein.
function liftDot(ctx: CanvasRenderingContext2D, fit: number, width: number, height: number) {
  const index = NAME.text.indexOf("i");
  const lift = Math.round(fit * NAME.dotLift);
  if (index < 0 || lift <= 0) return;
  // Der Name steht mittig. Links beginnt er also bei der halben Breite minus der halben Textbreite.
  const left = width / 2 - ctx.measureText(NAME.text).width / 2;
  const from = Math.floor(left + ctx.measureText(NAME.text.slice(0, index)).width);
  const to = Math.ceil(left + ctx.measureText(NAME.text.slice(0, index + 1)).width);
  const middle = Math.round((from + to) / 2);
  const column = ctx.getImageData(middle, 0, 1, height).data;
  const filled = (y: number) => column[y * 4 + 3] > 128;
  // Von oben: erst Leere, dann der Punkt, dann die Lücke. Sobald danach wieder Schrift kommt, beginnt der Strich.
  let y = 0;
  while (y < height && !filled(y)) y++;
  const dotTop = y;
  while (y < height && filled(y)) y++;
  const gapTop = y;
  while (y < height && !filled(y)) y++;
  if (y >= height || dotTop >= height) return;
  // Ich schneide in der Mitte der Lücke, so bleibt vom Strich garantiert nichts am Punkt hängen.
  const cut = Math.round((gapTop + y) / 2);
  const top = Math.max(0, dotTop - 2);
  const dot = ctx.getImageData(from, top, to - from, cut - top);
  ctx.clearRect(from, top, to - from, cut - top);
  ctx.putImageData(dot, from, top - lift);
}

// sparse ist wahr, wenn das Gerät zu langsam war: Dann nehme ich einen größeren Abstand und damit weniger Buchstaben.
function sampleName(width: number, height: number, centerY: number, sparse: boolean) {
  const size = Math.min(NAME.maxSize, width * 0.26);
  const probe = document.createElement("canvas");
  probe.width = width;
  probe.height = height;
  const ctx = probe.getContext("2d", { willReadFrequently: true })!;
  ctx.font = `900 ${size}px Outfit, sans-serif`;
  // Ich skaliere die Schrift so, dass der Name genau NAME.width der Breite füllt.
  // Danach lese ich mit getImageData alle Pixel aus. Der vierte Wert pro Pixel ist die Deckkraft: über 128 heißt, dort ist Schrift.
  const fit = Math.min(1, (width * NAME.width) / ctx.measureText(NAME.text).width) * size;
  ctx.font = `900 ${fit}px Outfit, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(NAME.text, width / 2, centerY);
  liftDot(ctx, fit, width, height);
  const gap = Math.max(2.5, fit * NAME.gap) * (sparse ? NAME.slowGap : 1);
  const { data } = ctx.getImageData(0, 0, width, height);
  const points: { x: number; y: number }[] = [];
  for (let y = 0; y < height; y += gap)
    for (let x = 0; x < width; x += gap) {
      const px = Math.round(x);
      const py = Math.round(y);
      if (data[(py * width + px) * 4 + 3] > 128) {
        // Ich verschiebe jeden Punkt ein bisschen zufällig, damit es nicht wie ein Raster aussieht.
        points.push({ x: px + (Math.random() - 0.5) * gap, y: py + (Math.random() - 0.5) * gap });
      }
    }
  return { points, glyph: gap * NAME.glyph };
}
// Ich male die kleinen Buchstaben auf eine Zeichenfläche (canvas) und bewege sie in einer Schleife, die einmal pro Bild läuft.
function NameParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { still } = usePreferences();

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !section || !ctx) return;
    // Ist still wahr (o-Knopf unten rechts oder „Bewegung reduzieren“ im System), zeige ich den Namen einfach ruhig an.

    // Ich merke mir hier den Zustand der Animation: die Buchstaben, ihre Bildchen, die Größe der Fläche,
    // ob der Bereich sichtbar ist, ob die Buchstaben gerade verstreut warten (holding) und wie viel vom Bereich zu sehen ist (shown).
    let letters: NameLetter[] = [];
    let sprites: HTMLCanvasElement[] = [];
    let glyph = 0;
    let width = 0;
    let height = 0;
    let ratio = 1;
    let frame = 0;
    let visible = true;
    let stopped = false;
    let firstBuild = true;
    let holding = false;
    let shown = 0;
    // Ich messe die ersten Bilder beim Hereingleiten. Sind sie im Schnitt langsamer als 30 Bilder pro Sekunde,
    // baue ich den Namen einmal mit weniger Buchstaben neu auf (sparse).
    let sparse = false;
    const timing = { last: 0, frames: 0, total: 0 };
    const pointer = { x: NaN, y: NaN };

    // Ich baue alles neu auf: beim Start und nach jeder Größenänderung. Vorher warte ich, bis die Schrift Outfit geladen ist,
    // sonst würde ich den Namen in einer Ersatzschrift abtasten.
    async function build() {
      await document.fonts.load("900 100px Outfit").catch(() => {});
      if (stopped) return;
      // Ich nehme die Größe der Zeichenfläche selbst, nicht die des Startbereichs. Sie ist um die Header-Höhe größer,
      // damit die Buchstaben beim Losgleiten auch oben hinter dem durchsichtigen Header fliegen können.
      // headerSpace ist, wie weit die Fläche über den Startbereich hinausragt (bei mir 82 px).
      width = canvas!.clientWidth;
      height = canvas!.clientHeight;
      const headerSpace = -canvas!.offsetTop;
      // Ist der Bereich gerade unsichtbar (Breite 0), gibt es nichts abzutasten. Beim nächsten resize mache ich weiter.
      // ratio ist die Pixeldichte des Bildschirms. Ich begrenze sie auf 2, damit die Fläche nicht unnötig groß wird.
      if (width < 1 || height < 1) return;
      ratio = Math.min(sparse ? 1 : NAME.maxRatio, devicePixelRatio || 1);
      canvas!.width = Math.round(width * ratio);
      canvas!.height = Math.round(height * ratio);
      const sampled = sampleName(width, height, headerSpace + (height - headerSpace) / 2, sparse);
      glyph = sampled.glyph;
      sprites = makeLetterSprites(glyph, ratio);
      const old = letters;
      letters = sampled.points.map((point, i) => {
        // Nach einer Größenänderung lasse ich die Buchstaben an ihrer alten Lage starten, falls es sie schon gab.
        const before = old[i] ?? point;
        return {
          x: before.x,
          y: before.y,
          vx: 0,
          vy: 0,
          hx: point.x,
          hy: point.y,
          ring: 0.85 + Math.random() * 0.3,
          sprite: Math.floor(Math.random() * sprites.length),
          wait: 0,
          age: NAME.glide,
        };
      });
      // Beim ersten Aufbau verstreue ich die Buchstaben und lasse sie hereingleiten. Danach wecke ich nur die Schleife.
      if (firstBuild && !still) {
        scatter();
        release();
      } else wake();
      firstBuild = false;
    }

    // Ich verstreue alle Buchstaben über den ganzen Startbereich (auch ein Stück über den Rand hinaus).
    // Dort bleiben sie liegen (holding), bis release() sie losschickt.
    function scatter() {
      holding = true;
      for (const letter of letters) {
        letter.x = -width * 0.1 + Math.random() * width * 1.2;
        letter.y = Math.random() * height;
        letter.vx = letter.vy = 0;
        letter.age = 0;
      }
      draw();
    }

    // Ich schicke die Buchstaben los, aber nur, wenn genug vom Startbereich zu sehen ist.
    // Sie gleiten als Welle von links nach rechts: Wer weiter rechts steht, wartet etwas länger, dazu kommt ein bisschen Zufall.
    function release() {
      if (!holding || shown < NAME.show) return;
      holding = false;
      for (const letter of letters) letter.wait = Math.round((letter.hx / width) * NAME.wave + Math.random() * 18);
      wake();
    }

    // Ich lösche die Fläche und male jeden Buchstaben als sein vorgemaltes Bildchen an seine aktuelle Stelle.
    function draw() {
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx!.clearRect(0, 0, width, height);
      const half = glyph / 2;
      // Ganze Pixel (| 0) sind schneller zu malen als Bruchteile, weil der Browser das Bildchen dann nicht verrechnen muss.
      for (const letter of letters)
        ctx!.drawImage(sprites[letter.sprite], (letter.x - half) | 0, (letter.y - half) | 0, glyph, glyph);
    }

    // Ein Schritt der Animation: Ich bewege jeden Buchstaben ein Stück wie an einer Feder zu seinem Ziel und male dann neu.
    function tick(time: number) {
      frame = 0;
      if (holding) return draw();
      // Lücken über 100 ms zähle ich nicht, dann war der Tab verdeckt. Nach 45 gemessenen Bildern entscheide ich einmal.
      if (!sparse && timing.frames < 45) {
        if (timing.last && time - timing.last < 100) {
          timing.frames++;
          timing.total += time - timing.last;
          if (timing.frames === 45 && timing.total / 45 > 1000 / 30) {
            sparse = true;
            build();
            return;
          }
        }
        timing.last = time;
      }
      const radius = Math.max(60, width * NAME.radius);
      const hasPointer = !Number.isNaN(pointer.x);
      let motion = 0;
      let waiting = 0;
      for (const letter of letters) {
        if (letter.wait > 0) {
          letter.wait--;
          waiting++;
          continue;
        }
        // Beim Hereingleiten lasse ich die Feder erst sanft ziehen und dann normal stark. So gleiten sie, statt zu schnappen.
        const pull = NAME.spring * (0.12 + 0.88 * Math.pow(Math.min(1, letter.age / NAME.glide), 2));
        letter.age++;
        // Mein Ziel ist der eigene Platz. Liegt der im Ring um den Mauszeiger, schiebe ich das Ziel auf den Rand des Rings.
        let tx = letter.hx;
        let ty = letter.hy;
        if (hasPointer) {
          const dx = letter.hx - pointer.x;
          const dy = letter.hy - pointer.y;
          const reach = radius * letter.ring;
          const d = Math.hypot(dx, dy);
          if (d < reach) {
            const k = d > 0.01 ? reach / d : 0;
            tx = pointer.x + dx * k;
            ty = pointer.y + dy * k;
          }
        }
        // Ich rechne die Feder: Der Abstand zum Ziel beschleunigt den Buchstaben, damping bremst ihn bei jedem Bild etwas ab.
        letter.vx = (letter.vx + (tx - letter.x) * pull) * NAME.damping;
        letter.vy = (letter.vy + (ty - letter.y) * pull) * NAME.damping;
        letter.x += letter.vx;
        letter.y += letter.vy;
        motion += Math.abs(letter.vx) + Math.abs(letter.vy);
      }
      draw();
      // Hat sich (fast) nichts mehr bewegt, höre ich mit der Schleife auf. Die nächste Mausbewegung weckt sie wieder.
      if (visible && (waiting > 0 || motion / Math.max(1, letters.length) > 0.01)) frame = requestAnimationFrame(tick);
    }

    // Ich starte die Schleife, falls sie gerade nicht läuft und der Bereich sichtbar ist.
    function wake() {
      if (still) return draw();
      if (!frame && visible) frame = requestAnimationFrame(tick);
    }

    // Ich rechne die Mausposition in Koordinaten auf der Zeichenfläche um.
    const local = (event: PointerEvent) => {
      const box = canvas!.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    // Ich merke mir, wo die Maus ist. Verlässt sie den Bereich, setze ich die Position auf NaN (keine Maus).
    const move = (event: PointerEvent) => {
      Object.assign(pointer, local(event));
      wake();
    };
    const leave = () => {
      pointer.x = pointer.y = NaN;
      wake();
    };
    // Bei einem Klick schleudere ich die Buchstaben in der Nähe weg: je näher, desto stärker, mit etwas Zufall.
    // Math.exp(-d / reach) wird mit wachsendem Abstand schnell kleiner, darum spüren weit entfernte Buchstaben kaum etwas.
    const burst = (event: PointerEvent) => {
      if (still) return;
      const { x, y } = local(event);
      const reach = Math.max(120, width * 0.25);
      for (const letter of letters) {
        const dx = letter.x - x;
        const dy = letter.y - y;
        const d = Math.hypot(dx, dy) || 1;
        const force = NAME.burst * Math.exp(-d / reach) * (0.6 + Math.random() * 0.8);
        letter.vx += (dx / d) * force + (Math.random() - 0.5) * 4;
        letter.vy += (dy / d) * force + (Math.random() - 0.5) * 4;
      }
      wake();
    };

    section.addEventListener("pointermove", move);
    section.addEventListener("pointerleave", leave);
    section.addEventListener("pointerdown", burst);
    // Nur rechnen, solange der Startbereich zu sehen ist. Scrollt man ihn (fast) ganz weg, verstreue ich die
    // Buchstaben, ohne dass man es sieht. Kommt man zurück, liegen sie erst verstreut und gleiten los,
    // sobald mindestens NAME.show des Bereichs im Bild ist.
    const watcher = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        shown = entry.intersectionRatio;
        if (still || !letters.length) return;
        if (shown < NAME.hide && !holding) scatter();
        else if (holding) release();
        if (visible) wake();
      },
      { threshold: [0, NAME.hide, NAME.show, 1] },
    );
    watcher.observe(section);
    // Ich baue nach einer Größenänderung erst neu auf, wenn 150 ms lang nichts mehr passiert ist. Sonst würde ich beim Ziehen am Fenster ständig neu rechnen.
    let resizeTimer = 0;
    const resize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(build, 150);
    };
    window.addEventListener("resize", resize);
    build();

    // Ich räume auf, wenn der Startbereich verschwindet: Schleife, Timer, Beobachter und alle Ereignisse.
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      clearTimeout(resizeTimer);
      watcher.disconnect();
      window.removeEventListener("resize", resize);
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerleave", leave);
      section.removeEventListener("pointerdown", burst);
    };
    // Ändert sich still, räume ich alles ab und baue den Namen neu auf: ruhig oder wieder mit Hereingleiten.
  }, [still]);

  return <canvas ref={canvasRef} className="name-canvas" aria-hidden="true" />;
}
// Mein Startbereich: eine Überschrift nur für Screenreader und darüber die Zeichenfläche mit den Buchstaben.
export function Hero() {
  return (
    <section className="title-main" aria-label="Titelseite">
      {/* Ich lasse den echten Namen unsichtbar für Screenreader und Suchmaschinen da stehen. Sichtbar ist nur die Zeichenfläche. */}
      <h1 className="visually-hidden">ashwite — Portfolio von Hannah Bäuerle</h1>
      <NameParticles />
    </section>
  );
}
