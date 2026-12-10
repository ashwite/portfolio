// Meine zweite feste Leiste: Sie sitzt unten rechts und bleibt wie das Menü oben beim Scrollen immer sichtbar.
// Mit – und + mache ich die normale Schrift, das Menü, den Footer und diese Leiste kleiner oder größer. Große Schrift wie die E-Mail bleibt gleich (siehe --text-scale in style.css).
// Mit dem o daneben halte ich alle Bewegungen der Seite an oder lasse sie wieder laufen.

import { useEffect, useState } from "react";
import { usePreferences, translate } from "./language";

// Ich gehe in Schritten von 10 % und erlaube 70 % bis 150 % der normalen Größe.
const STEP = 0.1;
const MIN = 0.7;
const MAX = 1.5;

// Ich suche den Bereich der Startseite, der gerade in der Mitte des Fensters steht.
// Die Liste sind meine Szenen: Schriftzug, Begrüßung, Projektfetzen, Abschnitte, Skills und Über mich.
// Manche liegen ineinander (die Begrüßung und die Fetzen stecken im Abschnitt Projekte). querySelectorAll liefert sie
// in der Reihenfolge im HTML, das äußere zuerst. Darum nehme ich den letzten Treffer, das ist der innerste und genaueste.
function sceneInView() {
  const scenes = document.querySelectorAll<HTMLElement>(
    ".title-main, .home-page-section, .home-hello-scene, .project-windows, .skills-track, .about-track",
  );
  return [...scenes].filter((scene) => {
    const box = scene.getBoundingClientRect();
    return box.top <= innerHeight / 2 && box.bottom >= innerHeight / 2;
  }).pop();
}

// Meine Leiste selbst: drei schlichte Textknöpfe nebeneinander, – und + für die Schriftgröße, ø/o für die Bewegung.
export function CornerBar() {
  const { language, still, toggleMotion } = usePreferences();
  // Ich starte mit der gespeicherten Größe. Das Skript in index.html hat sie schon vor React gesetzt, hier lese ich sie nur noch aus.
  const [scale, setScale] = useState(() => Number(localStorage.getItem("textScale")) || 1);
  // Bei jeder Änderung schreibe ich den Faktor als --text-scale ans html-Element. Alle Schriftgrößen in style.css, die damit
  // multipliziert werden, passen sich dann sofort an. Außerdem merke ich mir den Wert für den nächsten Besuch.
  useEffect(() => {
    document.documentElement.style.setProperty("--text-scale", String(scale));
    localStorage.setItem("textScale", String(scale));
  }, [scale]);
  // Ich runde auf eine Nachkommastelle, sonst sammeln sich Rechenfehler an (0.1 + 0.2 ist in JavaScript 0.30000000000000004).
  // Math.min und Math.max halten den Wert zwischen MIN und MAX.
  const change = (delta: number) => setScale((s) => Math.min(MAX, Math.max(MIN, Math.round((s + delta) * 10) / 10)));
  return (
    <nav className="corner-bar" aria-label={translate("Schriftgröße", language)}>
      {/* An der Grenze schalte ich den Knopf mit disabled aus, dann sieht man, dass es nicht weiter geht. */}
      <button type="button" onClick={() => change(-STEP)} disabled={scale <= MIN} aria-label={translate("Schrift verkleinern", language)}>
        –
      </button>
      <button type="button" onClick={() => change(STEP)} disabled={scale >= MAX} aria-label={translate("Schrift vergrößern", language)}>
        +
      </button>
      {/* Läuft die Bewegung, zeige ich ein durchgestrichenes o (ø): Ein Klick hält sie an. Steht sie still, zeige ich ein normales o. */}
      <button
        type="button"
        onClick={() => {
          // Ohne Bewegung sind die Skills und Über mich viel kürzer (keine lange Scrollstrecke mehr), mit Bewegung wieder länger.
          // Die Seite würde deshalb beim Umschalten woanders landen. Ich merke mir vorher, wo man gerade ist,
          // und scrolle nach dem Umbau wieder dorthin. Zwei requestAnimationFrame warten, bis React und
          // alle Animationen sich neu aufgebaut haben. Passt der Bereich ins Fenster, setze ich ihn in die Mitte, sonst an seinen Anfang.
          const scene = sceneInView();
          toggleMotion();
          requestAnimationFrame(() =>
            requestAnimationFrame(() =>
              scene?.scrollIntoView({ block: scene.offsetHeight < innerHeight ? "center" : "start", behavior: "instant" }),
            ),
          );
        }}
        aria-label={translate(still ? "Bewegung abspielen" : "Bewegung anhalten", language)}
        aria-pressed={still}
      >
        {still ? "o" : "ø"}
      </button>
    </nav>
  );
}
