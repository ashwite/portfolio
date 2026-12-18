// Mein Projekt „mori“ (früher brainly): Texte, Links und Bild. Die Reihenfolge aller Projekte lege ich in all.ts fest.
// Die Detailseite von mori sieht anders aus als die anderen: Sie liegt in pages/mori.tsx.
import type { Project } from "./all";
// Das Bild ist ein Zettel vom Abreißblock mit einem Sudoku darauf, halb ausgefüllt, wie in mori.
import moriImage from "../assets/mori-sudoku.jpg";

// Ich trage hier alle Felder ein, die interface Project in all.ts verlangt. Die Texte übersetzt shared/language.tsx.
export const mori: Project = {
  // Die ID steht in der Adresse: /projekte/mori.
  id: "mori",
  title: "mori",
  shortDescription: "Eine browserbasierte Rätselsammlung mit drei Spielen: Sudoku, Mudoku und Wodoku.",
  longDescription:
    "Ein gemeinsames Fortschrittssystem verbindet alle Spiele, die Schwierigkeit passt sich an. Spielstände werden lokal gespeichert und optional über ein Konto synchronisiert.",
  status: "gemacht",
  technologies: ["HTML", "CSS", "JavaScript", "WebGL", "Supabase", "localStorage"],
  githubLink: "https://github.com/ashwite/mori",
  liveLink: "https://ashwite.github.io/mori/",
  lessonsLearned: [
    "Algorithmen zur Rätselerzeugung mit eindeutiger Lösung",
    "Spielübergreifendes Fortschrittssystem",
    "WebGL-Shader für animierte Oberflächen",
    "Geräteübergreifende Synchronisation mit Supabase",
  ],
  image: moriImage,
  category: "WEBENTWICKLUNG",
};
