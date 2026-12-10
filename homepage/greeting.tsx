// Mein Bereich auf der Startseite: die kurze Begrüßung zwischen dem Schriftzug und den Projektbildern.

import { T } from "../shared/language";

// Ich zeige einen einzigen Satz über mich. Er füllt beim Scrollen kurz allein das Fenster, bevor die Projekte kommen.
// T tauscht den Satz auf Englisch gegen die Übersetzung aus.
export function Greeting() {
  return (
    <div className="home-hello-scene">
      <p className="home-hello">
        <T>
          Hi, ich bin h/ani. Ich verbinde mein Können im Grafikdesign mit meinem Wissen im Programmieren. Ach ja, und ich finde Großbuchstaben uncool xd
        </T>
      </p>
    </div>
  );
}
