// Mein Bereich Kenntnisse: Ich lasse die Wörter beim Scrollen als Tunnel heranfliegen.

import { useEffect, useRef, type CSSProperties } from "react";
import { T, usePreferences } from "../shared/language";
import { setStyle, forgetStyles } from "../shared/style-cache";

// ---------- Kenntnisse: Wort-Tunnel ----------

// Meine Kenntnisse. Ich lasse sie in dieser Reihenfolge aus der Tiefe auf den Betrachter zufliegen.
export const skillNames = [
  "HTML & CSS",
  "JavaScript",
  "React",
  "Java",
  "SQL & Datenbanken",
  "Git & GitLab",
  "Virtuelle Maschinen",
  "Grafikdesign",
];
// Ich sammle alle Stellschrauben des Tunnels an einer Stelle, damit ich sie leicht ausprobieren kann.
const TUNNEL = {
  far: 9, // Ich lasse jedes Wort so tief hinten starten (9 = neunmal weiter weg als die Bildebene).
  near: 0.3, // So nah lasse ich es heranfliegen, bevor es verschwindet.
  overlap: 4, // So viele Wörter sind gleichzeitig unterwegs.
  lead: 1.5, // So weit sind die ersten Wörter schon unterwegs, wenn die Bühne ankommt. Sonst wäre der Tunnel anfangs leer.
  size: 56, // Meine Schriftgröße in px, wenn ein Wort genau auf der Bildebene ist (Tiefe 1).
  gray: 200, // Mein Grauwert ganz hinten. Je näher ein Wort kommt, desto schwärzer mache ich es.
  scrollPerWord: 45, // So viel Scrollweg (in % der Fensterhöhe) gebe ich jedem Wort.
};
// Ein Wort-Tunnel: Beim Scrollen bleibt die Bühne stehen (position: sticky), und die Wörter fliegen
// nacheinander aus der Tiefe heran, werden kurz groß und schwarz und ziehen am Rand vorbei.
// Die Tiefe z rechne ich wie bei einem Sternenfeld: Position und Schriftgröße teilen durch z.
// Ich ändere die Schriftgröße statt scale, damit die Buchstaben in jeder Größe scharf bleiben.
export function SkillsTunnel() {
  const track = useRef<HTMLDivElement>(null);
  const { still } = usePreferences();

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    // Steht die Bewegung still (o-Knopf oder Systemeinstellung), stelle ich die Wörter einfach ruhig nebeneinander (Klasse is-static).
    // Läuft sie wieder, nehme ich die Klasse beim Aufräumen wieder weg.
    const words = [...el.querySelectorAll<HTMLElement>(".skill-word")];
    if (still) {
      // Sicherheitshalber lösche ich hier auch alle Werte, die der Tunnel vorher an die Wörter geschrieben hat.
      // Sonst bleiben Wörter klein, grau oder unsichtbar an ihrer Tunnel-Stelle stehen.
      words.forEach((word) => {
        word.removeAttribute("style");
        forgetStyles(word);
      });
      el.classList.add("is-static");
      return () => el.classList.remove("is-static");
    }
    let frame = 0;

    function draw() {
      frame = 0;
      const box = el!.getBoundingClientRect();
      // Ich rechne aus, wie weit die Strecke schon gescrollt ist: 0 = die Bühne kommt gerade an, 1 = alle Wörter sind vorbeigeflogen.
      const progress = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight)));
      // Auf schmalen Bildschirmen rücke ich alles enger zusammen.
      const spread = Math.min(1, innerWidth / 1000);
      const span = words.length - 1 + TUNNEL.overlap - TUNNEL.lead;
      words.forEach((word, i) => {
        // Ich lasse t für jedes Wort von 0 (ganz hinten) bis 1 (vorbei) laufen. Durch - i startet jedes Wort ein Stück nach dem vorigen.
        const t = Math.min(1, Math.max(0, (progress * span + TUNNEL.lead - i) / TUNNEL.overlap));
        // Ich rechne die Tiefe exponentiell zwischen far und near aus. So wirkt der Flug gleichmäßig schnell statt am Ende plötzlich hektisch.
        const z = TUNNEL.far ** (1 - t) * TUNNEL.near ** t;
        // Ich schicke jedes Wort in eine andere Richtung. Der goldene Winkel (≈ 137,5°, im Bogenmaß 2,39996) verteilt sie gleichmäßig rundherum.
        const angle = i * 2.39996 + 0.6;
        const radius = (150 + (i % 3) * 60) * spread;
        const x = (Math.cos(angle) * radius * 1.6) / z;
        const y = (Math.sin(angle) * radius) / z;
        // Hinten mache ich ein Wort grau, auf der Bildebene ist es schwarz. Kurz vor dem Vorbeifliegen blende ich es aus.
        const shade = Math.round(TUNNEL.gray * Math.min(1, Math.max(0, (z - 1) / 5)));
        const fadeIn = Math.min(1, 0.35 + t * 4);
        const fadeOut = Math.min(1, Math.max(0, (z - TUNNEL.near) / 0.45));
        // Früher habe ich hier die Schriftgröße geändert. Das zwingt den Browser bei jedem Bild, das Layout neu zu rechnen.
        // Jetzt bekommt jedes Wort einmal die größte Schrift (ganz vorne, bei near) und ich verkleinere es mit scale.
        // scale verschiebt nur Pixel und ist darum viel billiger. Aussehen und Größe bleiben gleich.
        // setStyle schreibt nur, was sich geändert hat (shared/style-cache.ts).
        setStyle(word, "font-size", `${((TUNNEL.size * Math.max(spread, 0.6)) / TUNNEL.near).toFixed(1)}px`);
        setStyle(word, "scale", (TUNNEL.near / z).toFixed(4));
        setStyle(word, "translate", `calc(-50% + ${x.toFixed(1)}px) calc(-50% + ${y.toFixed(1)}px)`);
        setStyle(word, "color", `rgb(${shade} ${shade} ${shade})`);
        setStyle(word, "opacity", t >= 1 ? "0" : (fadeIn * fadeOut).toFixed(2));
        // Ich lege nähere Wörter über die ferneren: Je kleiner z, desto größer der z-index.
        setStyle(word, "z-index", String(Math.round(100 / z)));
      });
    }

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
      // Ich lösche Größe, Lage, Farbe und Deckkraft, die ich direkt an die Wörter geschrieben habe.
      // Sonst würden sie im ruhigen Modus die Regeln aus style.css überdecken.
      words.forEach((word) => {
        word.removeAttribute("style");
        forgetStyles(word);
      });
    };
    // Ändert sich still, räume ich ab und baue neu auf: als ruhige Wolke oder wieder als Tunnel.
  }, [still]);

  return (
    <div
      ref={track}
      className="skills-track"
      style={{ "--skill-count": skillNames.length, "--scroll-per-word": TUNNEL.scrollPerWord } as CSSProperties}
    >
      <div className="skills-stage">
        <ul className="skills-words">
          {skillNames.map((name) => (
            <li key={name} className="skill-word">
              <T>{name}</T>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
