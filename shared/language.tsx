// Meine Spracheinstellung: alle englischen Übersetzungen, die Komponente <T> zum Übersetzen und der DE/EN-Schalter.

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

// ---------- Übersetzungen ----------

// Ich verwende den deutschen Text als Suchschlüssel für seine englische Übersetzung. Wenn ich einen deutschen Text ändere, passe ich auch seinen Schlüssel hier an.

// Ich schreibe links den deutschen Wortlaut aus der Oberfläche und rechts die englische Fassung. Großschreibung und Satzzeichen gehören zum Suchschlüssel.
const translations: Record<string, string> = {
  Projekte: "My work",
  Lebenslauf: "Resume",
  Praktikum: "Internship",
  Heute: "Present",
  "Über mich": "About me",
  "Frische Luft": "Fresh air",
  Museen: "Museums",
  Webdesign: "Web design",
  Kunst: "Art",
  Tiere: "Animals",
  Hilfsbereit: "Helpful",
  "Weißes Monster": "White Monster",
  Person: "About me",
  "Projekt nicht gefunden.": "Project not found.",
  "Ausbildung zur Fachinformatikerin": "Vocational training in IT",
  "Anwendungsentwicklung · Stuttgart": "Application development · Stuttgart",
  Fachinformatik: "IT",
  Grafikdesign: "Graphic design",
  Kenntnisse: "Skills",
  "Ich begeistere mich für interaktives Webdesign und arbeite lösungsorientiert und strukturiert, immer mit einem Auge auf der Grafik, an neuen Projekten. Gerne bringe ich deine Ideen und Gedanken mit einem passenden Design zum Ausdruck, selbst wenn du gar nicht weißt, wie das aussehen und funktionieren würde.":
    "I am fascinated by interactive web design and work on new projects in a solution-oriented, structured way, always with an eye on the visuals. I love expressing your ideas and thoughts through a fitting design, even if you have no idea how it would look and work.",
  "SQL & Datenbanken": "SQL & databases",
  "Virtuelle Maschinen": "Virtual machines",
  Realschulabschluss: "Secondary school certificate",
  WEBENTWICKLUNG: "WEB DEVELOPMENT",
  Währungsrechner: "Currency converter",
  "Zieh die Projektfetzen zur Seite oder lass sie knittern. Wenn du dir ein Projekt anschauen willst, klick einfach auf den Fetzen!":
    "Drag the project scraps aside or let them crumple. If you want to look at a project, just click on the scrap!",
  "Wenn du dir ein Projekt anschauen willst, klick einfach auf einen Fetzen!": "If you want to look at a project, just click on a scrap!",
  "Projekte durchsuchen...": "Search projects...",
  "Projekte suchen": "Search projects",
  "Dazu habe ich leider kein Projekt.": "Sorry, I don't have a project for that.",
  "Hi, ich bin anni (oder hani). Ich verbinde mein Können im Grafikdesign mit meinem Wissen im Programmieren. Ach ja, und ich finde Großbuchstaben uncool xd. Zu viel Action? Klick unten rechts auf ø, dann siehst du alles als schlichten Text <3 oder mach den text mit + -  größer oder kleiner. ^^":
    "Hi, I’m anni (or hani). I combine my skills in graphic design with my knowledge of programming. Oh, and I think capital letters are uncool xd. Too much action? Click ø in the bottom right corner to see everything as plain text <3 or make the text bigger or smaller with + - ^^",
  "RECHTLICHE ANGABEN": "LEGAL INFORMATION",
  Impressum: "Legal notice",
  Datenschutz: "Privacy policy",
  "GO DEEPER · AUF EINEN BLICK": "GO DEEPER · AT A GLANCE",
  "Auszubildende Fachinformatikerin für Anwendungsentwicklung in Stuttgart, mit Erfahrung im Grafikdesign.":
    "Apprentice IT specialist in application development in Stuttgart, with a background in graphic design.",
  "Ich mache eine Ausbildung zur Fachinformatikerin für Anwendungsentwicklung und verbinde Programmierung mit Gestaltung. Mein Schwerpunkt liegt auf interaktiven Weboberflächen, die technisch sauber umgesetzt sind und visuell überzeugen.":
    "I am training as an IT specialist in application development and combine programming with design. My focus is on interactive web interfaces that are technically sound and visually convincing.",
  "Ich arbeite strukturiert und lösungsorientiert. Auch wenn eine Idee anfangs noch vage ist, entwickle ich daraus ein passendes Design und setze es technisch um.":
    "I work in a structured, solution-oriented way. Even when an idea is still vague at first, I develop a fitting design from it and implement it technically.",
  Schwerpunkte: "Focus areas",
  Webentwicklung: "Web development",
  "Responsive Websites und Web-Apps mit HTML, CSS, JavaScript und React.":
    "Responsive websites and web apps with HTML, CSS, JavaScript and React.",
  Anwendungsentwicklung: "Application development",
  "Programmlogik in Java, Datenbanken mit SQL und Versionsverwaltung mit Git.":
    "Program logic in Java, databases with SQL and version control with Git.",
  Gestaltung: "Design",
  "Grafikdesign, Layout und Typografie, vom ersten Entwurf bis zur fertigen Oberfläche.":
    "Graphic design, layout and typography, from the first draft to the finished interface.",
  Werdegang: "Background",
  "in Arbeit": "in progress",
  Interessen: "Interests",
  "Kunst und Museen, Anime und Studio Ghibli, Sport und Zeit an der frischen Luft.":
    "Art and museums, anime and Studio Ghibli, sports and time outdoors.",
  Kontaktdaten: "Contact",
  "E-Mail": "Email",
  "diese abteilung wird gerade bearbeitet, aber freu dich auf neue updates! <3":
    "this section is under construction, but look forward to new updates! <3",
  Kontakt: "Say hi",
  "Klick zum Kopieren": "Click to copy",
  "Kopiert!": "Copied!",
  "Zur Startseite": "Back to start",
  "Hinterlass mir ein Doodle": "Leave me a doodle",
  "Falten & losfliegen": "Fold & fly",
  Wegwischen: "Wipe",
  "Danke für dein Doodle!": "Thanks for your doodle!",
  "Flieger teilen": "Share plane",
  "Mein Papierflieger": "My paper plane",
  "senden an anni": "send to anni",
  "Herz aufs Blatt malen": "Draw a heart on the paper",
  "Stern aufs Blatt malen": "Draw a star on the paper",
  "Smiley aufs Blatt malen": "Draw a smiley on the paper",
  "Ein Papierflieger für dich": "A paper plane for you",
  "Hi Anni,\n\nhier kommt mein Papierflieger! Das Bild papierflieger.png ist gerade heruntergeladen worden, ich hänge es an.\n\n":
    "Hi Anni,\n\nhere comes my paper plane! The image papierflieger.png was just downloaded, I’m attaching it.\n\n",
  "Dein Mailprogramm öffnet sich. Häng einfach papierflieger.png aus deinen Downloads an.":
    "Your mail app is opening. Just attach papierflieger.png from your downloads.",
  "Dein Papierflieger": "Your paper plane",
  "React-Portfolio": "React Portfolio",
  "JAVA-ENTWICKLUNG": "JAVA DEVELOPMENT",
  "Alle Projekte": "All projects",
  Technologien: "Technologies",
  "Was ich gelernt habe": "What I learned",
  "In Arbeit": "In progress",
  Abgeschlossen: "Completed",
  "WEBENTWICKLUNG · IN ARBEIT": "WEB DEVELOPMENT · IN PROGRESS",
  "WEBENTWICKLUNG · ABGESCHLOSSEN": "WEB DEVELOPMENT · COMPLETED",
  "JAVA-ENTWICKLUNG · ABGESCHLOSSEN": "JAVA DEVELOPMENT · COMPLETED",
  "mori spielen": "Play mori",
  "GitLab Repository": "GitLab repository",
  "GitHub Repository": "GitHub repository",
  "Seite öffnen": "Open page",
  "Suchen …": "Search …",
  "Diese Portfolio-Webseite stellt meine Kenntnisse, Ausbildungsinhalte und eigenen Projekte vor.":
    "This portfolio showcases my skills, vocational training, and personal projects.",
  "Das Portfolio verbindet mein eigenes Design mit React und TypeScript. Wiederverwendbare Komponenten, typisierte Daten und React Router trennen Inhalte, Darstellung und Navigation.":
    "The portfolio combines my own design with React and TypeScript. Reusable components, typed data, and React Router keep content, presentation, and navigation separate.",
  "Seiten mit React Router verbinden.": "Connect pages with React Router.",
  "Inhalte über typisierte Daten und Props darstellen.":
    "Render content using typed data and props.",
  "Suche und Filter mit State umsetzen.":
    "Use state to implement search and filters.",
  // mori: Projektdaten (projects/mori.ts) und die eigene Projektseite (pages/mori.tsx).
  "Eine browserbasierte Rätselsammlung mit drei Spielen: Sudoku, Mudoku und Wodoku.":
    "A browser-based puzzle collection with three games: Sudoku, Mudoku and Wodoku.",
  "Ein gemeinsames Fortschrittssystem verbindet alle Spiele, die Schwierigkeit passt sich an. Spielstände werden lokal gespeichert und optional über ein Konto synchronisiert.":
    "A shared progression system connects all games, and the difficulty adapts to the player. Progress is stored locally and can be synced through an optional account.",
  "Algorithmen zur Rätselerzeugung mit eindeutiger Lösung": "Puzzle generation algorithms with unique solutions",
  "Spielübergreifendes Fortschrittssystem": "Cross-game progression system",
  "WebGL-Shader für animierte Oberflächen": "WebGL shaders for animated surfaces",
  "Geräteübergreifende Synchronisation mit Supabase": "Cross-device sync with Supabase",
  "Bildschirmfotos aus mori": "Screenshots from mori",
  "Der Startbereich von mori mit dem Titel unter Wasser": "The mori start screen with its title under water",
  "Ein Sudoku in mori auf einer Karte mit Ghibli-Bild": "A Sudoku in mori on a card with a Ghibli still",
  "Eine Wortleiter in Wodoku von lehm nach lamm": "A word ladder in Wodoku from lehm to lamm",
  "Eine Java-Anwendung zur Umrechnung von Währungen, die Wechselkurse über REST-Schnittstellen bezieht und in einer Datenbank verwaltet.":
    "A Java application for currency conversion that retrieves exchange rates via REST APIs and manages them in a database.",
  "Entstanden im Rahmen meiner Ausbildung. Im Mittelpunkt standen eine klar strukturierte Programmlogik, die Anbindung externer Schnittstellen und eine saubere Datenhaltung mit SQL.":
    "Developed as part of my vocational training. The focus was on clearly structured application logic, integrating external APIs and clean data management with SQL.",
  "Strukturierte, wartbare Programmlogik in Java": "Structured, maintainable application logic in Java",
  "Anbindung und Verarbeitung von REST-Schnittstellen": "Integrating and processing REST APIs",
  "Datenmodellierung und Abfragen mit SQL": "Data modelling and queries with SQL",
  Titelseite: "Cover",
  "Dunklen Modus einschalten": "Switch to dark mode",
  "Hellen Modus einschalten": "Switch to light mode",
  Schriftgröße: "Text size",
  "Schrift verkleinern": "Decrease text size",
  "Schrift vergrößern": "Increase text size",
  "go deeper: alles als schlichter Text": "go deeper: everything as plain text",
};
// Ich teile die Sprache über React-Kontext. Dadurch kann ich dieselbe Einstellung an mehreren Stellen auslesen.
// Ich erlaube nur zwei Sprachen: de oder en.
type Language = "de" | "en";
// Ich erlaube zwei Farbmodi: hell (light) oder dunkel (dark).
type Theme = "light" | "dark";
// Ich lege Standardwerte an. Sobald die Seite einen Anbieter setzt, lesen die darunterliegenden Komponenten dessen Wert und Schalter.
const Preferences = createContext({
  language: "de" as Language,
  toggleLanguage: () => {},
  theme: "light" as Theme,
  toggleTheme: () => {},
  still: false,
});
// Ich frage mit useContext die Einstellungen des nächstgelegenen Anbieters ab.
export function usePreferences() {
  return useContext(Preferences);
}
// Ich übersetze einen deutschen Text ins Englische. Fehlt ein Eintrag in der Tabelle, bleibt der deutsche Text stehen.
export function translate(text: string, language: Language) {
  return language === "en" ? (translations[text] ?? text) : text;
}
// Ich nutze den deutschen Text als Suchschlüssel. replace tauscht nur den getrimmten Text aus, damit Leerzeichen am Rand erhalten bleiben.
export function T({ children }: { children: string }) {
  const { language } = usePreferences();
  return children.replace(children.trim(), translate(children.trim(), language));
}
// Ich speichere die gewählte Sprache mit useState. Die zweite Variable ist die Funktion zum Ändern dieses Werts.
export function PreferencesProvider({ children }: { children: ReactNode }) {
  // Ich setze Deutsch als Ausgangswert. Language steht für die beiden erlaubten Sprachkürzel.
  const [language, setLanguage] = useState<Language>("de");
  // Ich übertrage die Sprache auf das HTML-Dokument.
  useEffect(() => {
    // Ich aktualisiere das lang-Attribut am html-Element. So kennt etwa ein Screenreader die Sprache, in der er vorlesen soll.
    document.documentElement.lang = language;
  }, [language]);
  // Ich starte mit dem Modus, den das kleine Skript in index.html schon vor React am html-Element gesetzt hat.
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === "dark" ? "dark" : "light"));
  // Bei jedem Wechsel schreibe ich den Modus als data-theme ans html-Element (darauf hört style.css)
  // und merke ihn mir in localStorage, damit er beim nächsten Besuch wieder da ist.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);
  // still ist wahr, wenn die Bewegung auf der Seite stillstehen soll. Einen eigenen Knopf dafür gibt es nicht mehr:
  // Ich richte mich nur nach der Einstellung „Bewegung reduzieren“ des Geräts. index.html hat den Wert schon vor React gesetzt.
  const [still, setStill] = useState(() => document.documentElement.dataset.motion === "off");
  // Ändert jemand die Geräteeinstellung, während die Seite offen ist, ziehe ich sofort mit.
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const follow = () => setStill(query.matches);
    query.addEventListener("change", follow);
    return () => query.removeEventListener("change", follow);
  }, []);
  // Ich schreibe den Wert als data-motion ans html-Element (darauf hört style.css).
  // Alle Animationen lesen still über usePreferences und bauen sich neu auf, sobald sich der Wert ändert.
  useEffect(() => {
    document.documentElement.dataset.motion = still ? "off" : "on";
  }, [still]);
  // Ich stelle den untergeordneten Komponenten Werte und Umschaltfunktionen über den Anbieter bereit.
  return (
    <Preferences.Provider
      value={{
        language,
        toggleLanguage: () => setLanguage((l) => (l === "de" ? "en" : "de")),
        theme,
        toggleTheme: () => setTheme((t) => (t === "light" ? "dark" : "light")),
        still,
      }}
    >
      {children}
    </Preferences.Provider>
  );
}
// Ich schalte die gemeinsame Sprache per Knopfdruck um. Die sichtbare Auswahl und die Ansage für Screenreader folgen dem neuen Wert.
export function LanguageToggle() {
  const { language, toggleLanguage } = usePreferences();
  return (
    <button
      className="lang-toggle"
      type="button"
      onClick={toggleLanguage}
      aria-label={
        language === "de" ? "Switch to English" : "Auf Deutsch wechseln"
      }
      aria-pressed={language === "en"}
    >
      <span className={language === "de" ? "is-active" : ""}>DE</span>
      <i>/</i>
      <span className={language === "en" ? "is-active" : ""}>EN</span>
    </button>
  );
}
// Ich schalte zwischen hellem und dunklem Modus um. Sichtbar ist nur ein Punkt: schwarz im hellen Modus,
// im dunklen Modus wird er durch die Umkehrung in style.css von selbst weiß.
export function ThemeToggle() {
  const { theme, toggleTheme, language } = usePreferences();
  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={toggleTheme}
      aria-label={translate(theme === "light" ? "Dunklen Modus einschalten" : "Hellen Modus einschalten", language)}
      aria-pressed={theme === "dark"}
    />
  );
}
