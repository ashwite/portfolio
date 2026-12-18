// Mein Footer ganz unten auf jeder Seite, mit Datenschutz und Impressum. go deeper erreicht man über das ø unten rechts.

import { Link } from "react-router-dom";
import { usePage } from "../shared/layout";
import { T } from "../shared/language";

// Ich zeige im Footer nur das Jahr und die Links zu meinen eigenen Seiten. Die Sprache schaltet man oben im Menü um.
// Auf der Startseite bekommt er die Klasse title-footer, auf allen anderen Seiten site-footer.
export function Footer() {
  const page = usePage();
  return (
    <footer className={page === "start" ? "title-footer" : "site-footer"}>
      <nav className="footer-navigation" aria-label="Rechtliches">
        {/* Das Jahr kommt aus dem aktuellen Datum, so muss ich es nie von Hand anpassen. */}
        <span className="footer-copy">© {new Date().getFullYear()}</span>
        <Link to="/datenschutz">
          <T>Datenschutz</T>
        </Link>
        <Link to="/impressum">
          <T>Impressum</T>
        </Link>
      </nav>
    </footer>
  );
}
