// Mein Rahmen um jede Seite: Header mit Logo und Menü, die passende Überschrift und die Erkennung, auf welcher Seite man gerade ist.

import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "../assets/logo.png";
import { usePreferences, translate, T, LanguageToggle, ThemeToggle } from "./language";

// ---------- Seiten und Menü ----------

// Ich benenne die Seiten. Der Name sagt Menü, Footer und Effekten, auf welcher Seite sie gerade laufen.
export type PageName = "start" | "projekte" | "impressum" | "deeper" | "construction";
// Ich leite den Seitennamen aus der Adresse ab. /projekte/2 gehört dabei noch zu den Projekten.
export function usePage(): PageName {
  const { pathname } = useLocation();
  if (pathname.startsWith("/projekte")) return "projekte";
  if (pathname.startsWith("/go-deeper")) return "deeper";
  if (pathname.startsWith("/construction")) return "construction";
  if (pathname.startsWith("/impressum") || pathname.startsWith("/datenschutz")) return "impressum";
  return "start";
}
// Ich beschreibe mit interface, welche Felder ein Menüeintrag hat.
// Das Menü öffnet keine eigenen Seiten: Jeder Punkt springt zu einem Abschnitt der Startseite.
interface NavigationItem {
  // Ich trage die ID des Abschnitts auf der Startseite ein. Der Link wird /#ID, und PageEffects scrollt dann dorthin.
  section: string;
  // Ich verwende dieses Label als Linktext und als Schlüssel für die Übersetzung.
  label: string;
}
// Ich lege die drei Menüpunkte in der Reihenfolge an, in der sie oben rechts stehen.
const menuItems: NavigationItem[] = [
  { section: "seiten-projektfetzen", label: "Projekte" },
  { section: "seiten-ueber-mich", label: "Person" },
  { section: "seiten-kontakt", label: "Kontakt" },
];
// Ich baue aus einem Menüpunkt den Link zum Abschnitt, z. B. /#seiten-kontakt.
const sectionHref = (item: NavigationItem) => `/#${item.section}`;
// Das Menü steht als schlichter schwarzer Text oben rechts und bleibt beim Scrollen immer sichtbar. Ganz rechts sitzt der Sprachschalter DE/EN.
// Ganz links oben steht mein Logo, der gerasterte Hase. Ein Klick führt zurück an den Anfang der Startseite.
export function Header() {
  const { language } = usePreferences();
  return (
    <header className="site-header">
      <Link className="site-logo" to="/" aria-label={translate("Zur Startseite", language)}>
        <img src={logo} alt="" />
      </Link>
      <SiteMenu />
    </header>
  );
}
// Mein Menü: Ich merke mir in section, welcher Abschnitt gerade sichtbar ist, und hebe den passenden Punkt fett hervor.
function SiteMenu() {
  const page = usePage();
  const [section, setSection] = useState<string | null>(null);

  // Auf der Startseite stehen alle drei Bereiche untereinander. Dort beobachte ich die Abschnitte und hebe den Punkt hervor,
  // dessen Abschnitt gerade im oberen Teil des Fensters liegt (90 px unter dem Menü bis 40 % der Fensterhöhe).
  useEffect(() => {
    if (page !== "start") return;
    const sections = menuItems
      .map((item) => document.getElementById(item.section))
      .filter((element) => element !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          setSection((current) => (entry.isIntersecting ? id : current === id ? null : current));
        }
      },
      { rootMargin: "-90px 0px -60% 0px" },
    );
    sections.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [page]);

  // Ich markiere auf der Startseite den Punkt des gerade sichtbaren Abschnitts als aktiv. aria-current sagt das auch Screenreadern.
  const isCurrent = (item: NavigationItem) => page === "start" && section === item.section;

  return (
    <nav className="site-menu" aria-label="Hauptmenü">
      {menuItems.map((item) => (
        <Link
          key={item.section}
          to={sectionHref(item)}
          aria-current={isCurrent(item) ? "location" : undefined}
        >
          <T>{item.label}</T>
        </Link>
      ))}
      <LanguageToggle />
      <ThemeToggle />
    </nav>
  );
}
// Ich verwende auf der Startseite eine Abschnittsüberschrift und auf einer eigenen Seite eine Hauptüberschrift.
export function PageHeading({ children, className }: { children: ReactNode; className?: string }) {
  const page = usePage();
  return page === "start" ? <h2 className={className}>{children}</h2> : <h1 className={className}>{children}</h1>;
}
