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
  "Hi, ich bin h/ani. Ich verbinde mein Können im Grafikdesign mit meinem Wissen im Programmieren. Ach ja, und ich finde Großbuchstaben uncool xd":
    "Hi, I’m h/ani. I combine my skills in graphic design with my knowledge of programming. Oh, and I think capital letters are uncool xd",
  "RECHTLICHE ANGABEN": "LEGAL INFORMATION",
  Impressum: "Legal notice",
  Datenschutz: "Privacy policy",
  "Hier kommt bald mehr.": "More coming soon.",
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
  "Dein Papierflieger": "Your paper plane",
  "React-Portfolio": "React Portfolio",
  "JAVA-ENTWICKLUNG": "JAVA DEVELOPMENT",
  "Alle Projekte": "All projects",
  "WEBENTWICKLUNG · IN ARBEIT": "WEB DEVELOPMENT · IN PROGRESS",
  "WEBENTWICKLUNG · ABGESCHLOSSEN": "WEB DEVELOPMENT · COMPLETED",
  "JAVA-ENTWICKLUNG · ABGESCHLOSSEN": "JAVA DEVELOPMENT · COMPLETED",
  "brainly spielen": "Play brainly",
  "GitLab Repository": "GitLab repository",
  "GitHub Repository": "GitHub repository",
  "Seite öffnen": "Open page",
  "Diese Portfolio-Webseite stellt meine Kenntnisse, Ausbildungsinhalte und eigenen Projekte vor.":
    "This portfolio showcases my skills, vocational training, and personal projects.",
  "Das Portfolio verbindet mein eigenes Design mit React und TypeScript. Wiederverwendbare Komponenten, typisierte Daten und React Router trennen Inhalte, Darstellung und Navigation.":
    "The portfolio combines my own design with React and TypeScript. Reusable components, typed data, and React Router keep content, presentation, and navigation separate.",
  "Seiten mit React Router verbinden.": "Connect pages with React Router.",
  "Inhalte über typisierte Daten und Props darstellen.":
    "Render content using typed data and props.",
  "Suche und Filter mit State umsetzen.":
    "Use state to implement search and filters.",
  "Drei Minispiele für zwischendurch: Sudoku lösen, in Mudoku einen Kriminalfall klären und in Wordle ein Zielwort über eine Wortleiter erreichen.":
    "Three browser minigames for a quick break: solve a Sudoku, crack a case in Mudoku, or reach a target word through a word ladder in Wordle.",
  "Aus meinem Sudoku-Spiel habe ich eine Rätselsammlung mit drei Spielen entwickelt. Beim Lösen sammelst du in allen drei Spielen Erfahrungspunkte (XP) für ein gemeinsames Level. Du kannst einen Charakter auswählen oder ein eigenes Bild verwenden und deinen Levelstand als PNG teilen. XP und Einstellungen bleiben lokal im Browser gespeichert. Mit einem Konto kannst du Spielstände und XP zusätzlich online sichern und laden.":
    "I expanded my Sudoku game into a collection of three puzzle games. Solving puzzles in any of the games earns experience points (XP) toward a shared level. You can choose a character or use your own image and share your level as a PNG. XP and preferences are stored in your browser. With an account, you can also save and load game progress and XP online.",
  "Sudoku-Rätsel erzeugen und ihre eindeutige Lösbarkeit prüfen.":
    "Generate Sudoku puzzles and verify that each has a unique solution.",
  "Ein gemeinsames XP-System für mehrere Spiele entwickeln und gelöste Rätsel nur einmal werten.":
    "Build a shared XP system for multiple games and award points only once per puzzle.",
  "Fortschritt lokal speichern und mit einem Benutzerkonto online sichern und wiederherstellen.":
    "Save progress locally and use an account to back it up online and restore it.",
  "Eine Java-Anwendung zur Verarbeitung verschiedener Währungen mit Datenbanken und REST-Schnittstellen.":
    "A Java application that handles multiple currencies using databases and REST APIs.",
  "Im Ausbildungsprojekt habe ich einen Währungsrechner mit Java entwickelt. Dabei habe ich mit Datenbanken und REST-Schnittstellen gearbeitet.":
    "I built a currency converter in Java as part of my vocational training, working with databases and REST APIs.",
  "Programmlogik in Java strukturieren.":
    "Structure application logic in Java.",
  "Daten aus Schnittstellen verarbeiten.": "Process data from APIs.",
  "Mit Datenbanken arbeiten.": "Work with databases.",
  Titelseite: "Cover",
  "Dunklen Modus einschalten": "Switch to dark mode",
  "Hellen Modus einschalten": "Switch to light mode",
  Schriftgröße: "Text size",
  "Schrift verkleinern": "Decrease text size",
  "Schrift vergrößern": "Increase text size",
  "Bewegung anhalten": "Pause motion",
  "Bewegung abspielen": "Play motion",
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
  toggleMotion: () => {},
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
  // still ist wahr, wenn die Bewegung auf der Seite stillstehen soll. Ich starte mit dem Wert, den index.html schon gesetzt hat:
  // die gespeicherte Wahl oder, beim ersten Besuch, die Einstellung „Bewegung reduzieren“ des Geräts.
  const [still, setStill] = useState(() => document.documentElement.dataset.motion === "off");
  // Ich schreibe die Wahl als data-motion ans html-Element (darauf hört style.css) und merke sie mir für den nächsten Besuch.
  // Alle Animationen lesen still über usePreferences und bauen sich neu auf, sobald sich der Wert ändert.
  useEffect(() => {
    document.documentElement.dataset.motion = still ? "off" : "on";
    localStorage.setItem("motion", still ? "off" : "on");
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
        toggleMotion: () => setStill((s) => !s),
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
