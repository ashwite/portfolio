// Mein Projekt „brainly“: Texte, Links und Bild. Die Reihenfolge aller Projekte lege ich in all.ts fest.
import type { Project } from "./all";
import brainlyImage from "../assets/brainly.jpg";

// Ich trage hier alle Felder ein, die interface Project in all.ts verlangt. Die Texte übersetzt shared/language.tsx.
export const brainly: Project = {
  id: "3",
  title: "brainly",
  shortDescription:
    "Drei Minispiele für zwischendurch: Sudoku lösen, in Mudoku einen Kriminalfall klären und in Wordle ein Zielwort über eine Wortleiter erreichen.",
  longDescription:
    "Aus meinem Sudoku-Spiel habe ich eine Rätselsammlung mit drei Spielen entwickelt. Beim Lösen sammelst du in allen drei Spielen Erfahrungspunkte (XP) für ein gemeinsames Level. Du kannst einen Charakter auswählen oder ein eigenes Bild verwenden und deinen Levelstand als PNG teilen. XP und Einstellungen bleiben lokal im Browser gespeichert. Mit einem Konto kannst du Spielstände und XP zusätzlich online sichern und laden.",
  status: "gemacht",
  technologies: ["HTML", "CSS", "JavaScript", "localStorage", "Clerk"],
  githubLink: "https://github.com/ashwite/brainly",
  liveLink: "https://ashwite.github.io/brainly/",
  lessonsLearned: [
    "Sudoku-Rätsel erzeugen und ihre eindeutige Lösbarkeit prüfen.",
    "Ein gemeinsames XP-System für mehrere Spiele entwickeln und gelöste Rätsel nur einmal werten.",
    "Fortschritt lokal speichern und mit einem Benutzerkonto online sichern und wiederherstellen.",
  ],
  visual: "sudoku",
  image: brainlyImage,
  category: "WEBENTWICKLUNG",
};
