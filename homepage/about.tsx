// Mein Bereich Über mich: Ich lasse den Text beim Scrollen schwarz werden, rundherum kreisen meine Hobbys.

import { useEffect, useRef, type CSSProperties } from "react";
import { usePreferences, translate, T } from "../shared/language";
import { setStyle, forgetStyles } from "../shared/style-cache";

// ---------- Über mich: Text färbt sich beim Scrollen ----------

// Mein Text steht erst hellgrau da. Beim Scrollen bleibt er in der Mitte stehen (sticky), und Wort für Wort
// wird er schwarz, als würde ich ihn gerade schreiben. Scrollt man zurück, wird er wieder grau.
// Ich sammle die Stellschrauben dafür in REVEAL.
const REVEAL = {
  gray: 215, // So hell zeige ich die noch nicht gelesenen Wörter (0 = schwarz, 255 = weiß).
  soft: 6, // Über so viele Wörter lasse ich den Übergang von grau zu schwarz weich verlaufen.
  scroll: 100, // Meine Scrollstrecke in Prozent der Fensterhöhe, bis der ganze Text schwarz ist.
  stickFrom: 0.05, // Ab diesem Scrollstand (0 bis 1) lasse ich das erste Hobby auf der Umlaufbahn auftauchen.
  stickTo: 0.85, // Bis hierhin ist auch das letzte Hobby da.
  stickTime: 0.08, // So lange (Anteil der Strecke) dauert das Auftauchen eines Hobbys.
  pop: 0.6, // So viel größer zeige ich ein Hobby, bevor es auf seine Größe schrumpft (0.6 = 60 %).
};
// Mein Text über mich. Er ist gleichzeitig der Schlüssel für die englische Übersetzung in shared/language.tsx.
const aboutText =
  "Ich begeistere mich für interaktives Webdesign und arbeite lösungsorientiert und strukturiert, immer mit einem Auge auf der Grafik, an neuen Projekten. Gerne bringe ich deine Ideen und Gedanken mit einem passenden Design zum Ausdruck, selbst wenn du gar nicht weißt, wie das aussehen und funktionieren würde.";
// Ich zerlege den Text in einzelne Wörter, färbe sie beim Scrollen nacheinander schwarz und lasse dabei die Hobbys auftauchen.
export function AboutReveal() {
  const { language, still } = usePreferences();
  const track = useRef<HTMLDivElement>(null);
  // Ich übersetze zuerst und zerlege dann in Wörter, damit jedes Wort einzeln eingefärbt werden kann.
  const words = translate(aboutText, language).split(" ");

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    // Steht die Bewegung still (o-Knopf oder Systemeinstellung), zeige ich den Text gleich ganz schwarz (Klasse is-static).
    // Läuft sie wieder, nehme ich die Klasse beim Aufräumen wieder weg.
    if (still) {
      el.classList.add("is-static");
      return () => el.classList.remove("is-static");
    }
    const spans = [...el.querySelectorAll<HTMLElement>(".about-word")];
    const tags = [...el.querySelectorAll<HTMLElement>(".orbit-item")];
    let frame = 0;

    // Ich färbe bei jedem Bild alle Wörter passend zur Scrollposition ein.
    function draw() {
      frame = 0;
      const box = el!.getBoundingClientRect();
      // Ich rechne aus, wie weit die Strecke gescrollt ist: 0 = der Text kommt gerade in der Mitte an, 1 = zu Ende gescrollt.
      const progress = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight)));
      // Ich lasse eine „Schreibkante“ von vor dem ersten bis hinter das letzte Wort wandern.
      const edge = progress * (spans.length + REVEAL.soft);
      spans.forEach((span, i) => {
        // Ich setze ink auf 1 = ganz schwarz oder 0 = noch grau. Kurz vor der Kante liegen die Wörter im weichen Übergang.
        const ink = Math.min(1, Math.max(0, (edge - i) / REVEAL.soft));
        const shade = Math.round(REVEAL.gray * (1 - ink));
        setStyle(span, "color", `rgb(${shade} ${shade} ${shade})`);
      });
      // Während der Text schwarz wird, tauchen die Hobbys nacheinander auf: Jeder kommt groß und
      // durchsichtig von oben und wird auf die Fläche gedrückt, bis er in normaler Größe liegt.
      // Die Reihenfolge springt durch die Liste ((i * 3) % Anzahl), damit nicht alle oben zuerst kommen.
      // Ich nutze transform, weil translate (Ziehen) und rotate (Schräglage) schon belegt sind.
      tags.forEach((tag, i) => {
        const turn = (i * 3) % tags.length;
        const start = REVEAL.stickFrom + (turn / Math.max(1, tags.length - 1)) * (REVEAL.stickTo - REVEAL.stickFrom - REVEAL.stickTime);
        const t = Math.min(1, Math.max(0, (progress - start) / REVEAL.stickTime));
        // Ich quadriere t (ease-in): erst langsam, dann schnell aufdrücken, wie mit dem Daumen.
        const press = t * t;
        setStyle(tag, "transform", `scale(${(1 + REVEAL.pop * (1 - press)).toFixed(3)})`);
        setStyle(tag, "opacity", Math.min(1, t * 2.5).toFixed(2));
        // Noch nicht aufgetauchte Hobbys verstecke ich ganz, damit man sie nicht anfassen kann.
        setStyle(tag, "visibility", t > 0 ? "visible" : "hidden");
      });
    }

    // Ich bündele Scroll- und Größen-Ereignisse zu höchstens einem Neuzeichnen pro Bild.
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      // Ich lösche die Farben und das Auftauchen, die ich direkt an die Elemente geschrieben habe.
      // Sonst würden sie im ruhigen Modus die Regeln aus style.css überdecken.
      spans.forEach((span) => {
        span.style.color = "";
        forgetStyles(span);
      });
      tags.forEach((tag) => {
        tag.style.transform = "";
        tag.style.opacity = "";
        tag.style.visibility = "";
        forgetStyles(tag);
      });
    };
    // Nach einem Sprachwechsel gibt es neue Wörter, also hänge ich den Effekt an language und färbe neu. Genauso bei still.
  }, [language, still]);

  return (
    <div ref={track} className="about-track" style={{ "--reveal-scroll": REVEAL.scroll } as CSSProperties}>
      <div className="home-about-scene">
        <HobbyOrbit />
        <p className="about-reveal">
          {words.map((word, i) => (
            <span key={i} className="about-word">
              {word}{" "}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
// ---------- Über mich: Hobbys auf der Umlaufbahn ----------

// Ich lasse meine Hobbys und Eigenschaften wie Planeten auf zwei Ellipsen um den Über-mich-Text kreisen: innen die Hobbys,
// außen in die andere Richtung, was mich sonst ausmacht. Fährt man über eins, hält es an und wird schwarz. Wo die Bahn über den Text führt (auf schmalen Bildschirmen an den Seiten), mache ich ein Hobby
// fast durchsichtig, als tauche es hinter dem Text ab.
const ORBIT = {
  // Ich lege zwei Bahnen an. round = Sekunden für eine Runde, dir = Richtung (1 im, -1 gegen den Uhrzeigersinn),
  // gapX/gapY = Abstand (px) der Bahn vom Text, tall = Anteil der Höhe auf dem Handy (dort ist seitlich kein Platz).
  rings: [
    { round: 70, dir: 1, gapX: 80, gapY: 55, tall: 0.72 },
    { round: 95, dir: -1, gapX: 210, gapY: 150, tall: 1 },
  ],
  edge: 16, // Mein Mindestabstand (px) der Wörter zum Rand der Szene.
  hidden: 0.12, // So durchsichtig mache ich ein Hobby, während es hinter dem Text ist.
};
// Ich zeige die Hobbys als schlichten grauen Text auf der Bahn, ohne Fläche oder Rahmen.
// Manche bekommen ein Text-Smiley wie :) , das beim Drüberfahren kurz neben dem Wort auftaucht.
// ring 1 setzt ein Wort auf die äußere, zweite Bahn. Ohne ring landet es auf der inneren.
const orbitHobbies: { text: string; emoji?: string; ring?: 1 }[] = [
  { text: "Gym", emoji: "^-^" },
  { text: "Frische Luft", emoji: ":)" },
  { text: "Museen" },
  { text: "Anime" },
  { text: "Valorant", emoji: ">:)" },
  { text: "Studio Ghibli", emoji: "^^" },
  { text: "Weißes Monster", emoji: "<3" },
  { text: "Webdesign", emoji: ":3", ring: 1 },
  { text: "Kunst", ring: 1 },
  { text: "Tiere", emoji: "<3", ring: 1 },
  { text: "Hilfsbereit", ring: 1 },
  { text: "Mental", ring: 1 },
];
// Ich bewege jedes Hobby einmal pro Bild ein Stück weiter auf seiner Ellipse.
function HobbyOrbit() {
  const items = useRef<(HTMLDivElement | null)[]>([]);
  const { still } = usePreferences();

  useEffect(() => {
    const els = items.current.filter((el): el is HTMLDivElement => !!el);
    const scene = els[0]?.parentElement;
    const text = scene?.querySelector<HTMLElement>(".about-reveal");
    if (!scene || !text) return;
    // Steht die Bewegung still, lasse ich die Hobbys an ihrem Startplatz stehen.
    // Jedes Hobby startet an seiner eigenen Stelle der Bahn, gleichmäßig verteilt.
    // paused merkt sich, ob der Zeiger gerade darauf liegt; fade ist die aktuelle Deckkraft.
    // Auf jeder Bahn verteile ich die Wörter gleichmäßig; die äußere startet um eine halbe Lücke versetzt.
    const state = els.map((_, i) => {
      const ring = orbitHobbies[i].ring ?? 0;
      const mates = orbitHobbies.filter((hobby) => (hobby.ring ?? 0) === ring);
      const place = mates.indexOf(orbitHobbies[i]) + ring * 0.5;
      return { ring, angle: (place / mates.length) * Math.PI * 2 - Math.PI / 2, paused: false, fade: 1 };
    });
    let frame = 0;
    let before = performance.now();
    let visible = false;
    // Die gemessenen Größen (siehe draw). null heißt: neu messen.
    let sizes: { cx: number; cy: number; halfW: number; halfH: number; items: { w: number; h: number }[] } | null = null;
    // Ändert sich die Größe der Szene, des Texts oder eines Hobbys (Fenster, Sprache, Schriftgröße), messe ich neu.
    const measure = new ResizeObserver(() => (sizes = null));
    [scene, text, ...els].forEach((node) => measure.observe(node));

    // Fährt der Zeiger über ein Hobby, halte ich es an. Verlässt er es, läuft es weiter.
    const enter = els.map((_, i) => () => (state[i].paused = true));
    const leave = els.map((_, i) => () => (state[i].paused = false));
    els.forEach((el, i) => {
      el.addEventListener("pointerenter", enter[i]);
      el.addEventListener("pointerleave", leave[i]);
    });

    // Ich rechne mit der echten vergangenen Zeit, damit die Hobbys auf schnellen und langsamen Bildschirmen gleich schnell kreisen.
    // Mehr als 0,1 Sekunden lasse ich nicht zu, sonst würden sie nach einem Tab-Wechsel springen.
    function draw(now: number) {
      const seconds = Math.min(0.1, (now - before) / 1000);
      before = now;
      // Ich messe zuerst alles und schreibe danach. Würde ich abwechselnd messen und schreiben, müsste der Browser
      // nach jedem Schreiben das Layout neu rechnen, bevor er die nächste Größe liefern kann (12-mal pro Bild).
      // Die Größen ändern sich nur bei neuer Fenstergröße oder Sprache, darum merke ich sie mir in sizes.
      if (!sizes) {
        sizes = {
          cx: scene!.clientWidth / 2,
          cy: scene!.clientHeight / 2,
          halfW: text!.offsetWidth / 2,
          halfH: text!.offsetHeight / 2,
          items: els.map((el) => ({ w: el.offsetWidth / 2, h: el.offsetHeight / 2 })),
        };
      }
      const { cx, cy, halfW, halfH } = sizes;
      els.forEach((el, i) => {
        const item = state[i];
        const ring = ORBIT.rings[item.ring];
        if (!still && !item.paused) item.angle += ring.dir * (seconds / ring.round) * Math.PI * 2;
        const { w, h } = sizes!.items[i];
        // Ich lege die Ellipse um den Text, aber nie so weit, dass ein Hobby aus der Szene ragt.
        const rx = Math.min(cx - w - ORBIT.edge, halfW + ring.gapX);
        // Passt das Wort seitlich nicht neben den Text (Handy), strecke ich die Bahn in die Höhe (tall).
        // Dann ist es nur kurz hinter dem Text und die meiste Zeit darüber oder darunter.
        const ry = rx < halfW + w ? (cy - h - ORBIT.edge) * ring.tall : Math.min(cy - h - ORBIT.edge, halfH + ring.gapY);
        // Mit cos und sin mache ich aus dem Winkel einen Punkt auf der Ellipse.
        const x = Math.cos(item.angle) * rx;
        const y = Math.sin(item.angle) * ry;
        setStyle(el, "translate", `${(cx + x - w).toFixed(1)}px ${(cy + y - h).toFixed(1)}px`);
        // Überlappt das Hobby den Text, blende ich es weich auf fast durchsichtig. Jedes Bild gehe ich 12 % des Wegs zum Zielwert.
        const behind = Math.abs(x) < halfW + w && Math.abs(y) < halfH + h;
        item.fade += ((behind ? ORBIT.hidden : 1) - item.fade) * 0.12;
        // Zwei Nachkommastellen reichen fürs Auge. Ist das Hobby fertig eingeblendet, schreibe ich so gar nichts mehr.
        setStyle(el, "--orbit-fade", item.fade.toFixed(2));
      });
      frame = visible && !still ? requestAnimationFrame(draw) : 0;
    }

    // Ich rechne nur, solange die Szene zu sehen ist. Kommt sie wieder ins Bild, starte ich die Schleife neu.
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) {
        before = performance.now();
        frame = requestAnimationFrame(draw);
      }
    });
    watcher.observe(scene);
    draw(performance.now());
    const redraw = () => draw(performance.now());
    window.addEventListener("resize", redraw);
    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      measure.disconnect();
      window.removeEventListener("resize", redraw);
      els.forEach((el, i) => {
        el.removeEventListener("pointerenter", enter[i]);
        el.removeEventListener("pointerleave", leave[i]);
      });
    };
  }, [still]);

  return (
    <>
      {orbitHobbies.map((hobby, i) => (
        <div key={hobby.text} ref={(el) => void (items.current[i] = el)} className="orbit-item">
          <span className="orbit-label">
            <T>{hobby.text}</T>
            {hobby.emoji && (
              <span className="orbit-emoji" aria-hidden="true">
                {hobby.emoji}
              </span>
            )}
          </span>
        </div>
      ))}
    </>
  );
}
