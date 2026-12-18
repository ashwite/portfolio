// Ein kleiner Helfer für meine Animationen: Er schreibt einen Stil nur, wenn sich der Wert wirklich geändert hat.
// Jedes Schreiben in el.style lässt den Browser Stile (und manchmal das Layout) neu rechnen, auch wenn der Wert gleich bleibt.
// Beim Scrollen ändern sich viele Werte gar nicht (ein Wort ist längst schwarz, eine Szene ganz sichtbar). Die spare ich mir so.

// Ich merke mir je Element die zuletzt geschriebenen Werte. Eine WeakMap vergisst ein Element von selbst, wenn es verschwindet.
const written = new WeakMap<HTMLElement, Map<string, string>>();

// prop schreibe ich wie in CSS: "opacity", "font-size", "--focus" usw.
export function setStyle(el: HTMLElement, prop: string, value: string) {
  let values = written.get(el);
  if (!values) written.set(el, (values = new Map()));
  if (values.get(prop) === value) return;
  values.set(prop, value);
  el.style.setProperty(prop, value);
}

// Räume ich Stile an einem Element von Hand weg (z. B. removeAttribute("style")), muss ich auch das Gedächtnis löschen.
// Sonst würde setStyle danach glauben, der Wert stünde noch da, und ihn nicht wieder schreiben.
export function forgetStyles(el: HTMLElement) {
  written.delete(el);
}
