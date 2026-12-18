// Mein Bereich auf der Startseite: die kurze Begrüßung zwischen dem Schriftzug und den Projektbildern.

import { T } from "../shared/language";

// Ich zeige ein paar Sätze über mich und den Hinweis auf go deeper (das ø unten rechts). Er füllt beim Scrollen kurz allein das Fenster, bevor die Projekte kommen.
// T tauscht den Satz auf Englisch gegen die Übersetzung aus.
// &lt;3 ist das Herz <3. Ein nacktes < würde JSX als Beginn eines Tags lesen, darum schreibe ich es als &lt;.
export function Greeting() {
  return (
    <div className="home-hello-scene">
      <p className="home-hello">
        <T>
          Hi, ich bin anni (oder hani). Ich verbinde mein Können im Grafikdesign mit meinem Wissen im Programmieren. Ach ja, und ich finde Großbuchstaben uncool xd. Zu viel Action? Klick unten rechts auf ø, dann siehst du alles als schlichten Text &lt;3 oder mach den text mit + -  größer oder kleiner. ^^
        </T>
      </p>
    </div>
  );
}
