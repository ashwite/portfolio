// Die Startseite: Hier setze ich alle Bereiche aus dem Ordner homepage/ in ihrer Reihenfolge zusammen.

import { type ReactNode } from "react";
import { usePreferences, translate } from "../shared/language";
import { Greeting } from "./greeting";
import { SkillsTunnel } from "./skills";
import { Contact } from "./contact";
import { CvDoodles } from "./cv";
import { Projects } from "./projects";
import { Hero } from "./hero";
import { AboutReveal } from "./about";

// Oben ashwite, darunter beim Scrollen Begrüßung, Projekte, Lebenslauf, Kenntnisse, Über mich und Kontakt.
// Die IDs der Abschnitte nutzt das Menü, um beim Scrollen den passenden Punkt hervorzuheben.
export function StartPage() {
  const { language } = usePreferences();
  return (
    <main className="start-page">
      <Hero />
      <StartSections>
        <section className="home-page-section home-projects" id="seiten-projekte">
          {/* Ich setze die kurze Begrüßung zwischen den Schriftzug und die Projektbilder. */}
          <Greeting />
          <Projects />
        </section>
        {/* Ich lasse meinen Lebenslauf beim Scrollen wie mit Filzstift markieren: eingekreist, unterstrichen, mit Pfeilen verbunden. */}
        <section className="home-page-section home-cv" id="seiten-lebenslauf" aria-label={translate("Lebenslauf", language)}>
          <CvDoodles />
        </section>
        {/* Meine Kenntnisse fliegen als Wort-Tunnel heran. Ich mache die Strecke lang, damit jedes Wort genug Scrollweg hat. */}
        <section className="home-skills" id="seiten-kenntnisse" aria-label={translate("Kenntnisse", language)}>
          <SkillsTunnel />
        </section>
        {/* Über mich: Der Text wird beim Scrollen Wort für Wort schwarz, rundherum kreisen meine Interessen. */}
        <section className="home-about" id="seiten-ueber-mich" aria-label={translate("Über mich", language)}>
          <AboutReveal />
        </section>
        {/* Kontakt: Oben links „Say hi,“ und darunter groß meine E-Mail. Ein Klick kopiert sie, darunter liegen meine Profile. */}
        <section className="home-page-section home-contact" id="seiten-kontakt" aria-label={translate("Kontakt", language)}>
          <Contact />
        </section>
      </StartSections>
    </main>
  );
}
// Ich lege die Abschnitte der Startseite in einen gemeinsamen Container.
function StartSections({ children }: { children: ReactNode }) {
  return (
    <div className="home-explore" id="seiten">
      {children}
    </div>
  );
}
