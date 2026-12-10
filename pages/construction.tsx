// Meine Baustellen-Seite unter /construction. Solange ich Impressum, Datenschutz, go deeper und die Projektseiten
// überarbeite, leite ich deren Adressen hierher um (siehe pages/start.tsx).

import { T } from "../shared/language";

// Ich zeige nur einen großen Satz in der Mitte des Fensters. Header, Footer und das Raster im Hintergrund
// kommen wie bei jeder Seite aus pages/start.tsx und style.css.
export function Construction() {
  return (
    <section className="construction">
      <p className="construction-text">
        <T>diese abteilung wird gerade bearbeitet, aber freu dich auf neue updates! &lt;3</T>
      </p>
    </section>
  );
}
