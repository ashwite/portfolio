// Meine zweite feste Leiste: Sie sitzt unten rechts und bleibt wie das Menü oben beim Scrollen immer sichtbar.
// Mit – und + mache ich die normale Schrift, das Menü, den Footer und diese Leiste kleiner oder größer. Große Schrift wie die E-Mail bleibt gleich (siehe --text-scale in style.css).
// Das ø daneben führt zur Seite go deeper: alles Wichtige als schlichter Text, ohne Bewegung und Grafik.

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { usePreferences, translate } from "./language";

// Ich gehe in Schritten von 10 % und erlaube 70 % bis 150 % der normalen Größe.
const STEP = 0.1;
const MIN = 0.7;
const MAX = 1.5;

// Meine Leiste selbst: drei schlichte Textknöpfe nebeneinander, – und + für die Schriftgröße, ø als Link zu go deeper.
export function CornerBar() {
  const { language } = usePreferences();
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
      {/* ø ist ein echter Link (kein Knopf), weil er zu einer anderen Seite führt. So geht auch Rechtsklick → „In neuem Tab öffnen“. */}
      <Link to="/go-deeper" aria-label={translate("go deeper: alles als schlichter Text", language)}>
        ø
      </Link>
    </nav>
  );
}
