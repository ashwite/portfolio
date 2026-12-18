// Mein Projekt „React-Portfolio“: Texte, Links und Bild. Die Reihenfolge aller Projekte lege ich in all.ts fest.
import type { Project } from "./all";
// Das Bild ist ein kleiner Zettel aus dem Schulheft mit einem Doodle von einem Mädchen.
import reactPortfolioImage from "../assets/react-portfolio-doodle.jpg";

// Ich trage hier alle Felder ein, die interface Project in all.ts verlangt. Die Texte übersetzt shared/language.tsx.
export const reactPortfolio: Project = {
  id: "2",
  title: "React-Portfolio",
  shortDescription:
    "Diese Portfolio-Webseite stellt meine Kenntnisse, Ausbildungsinhalte und eigenen Projekte vor.",
  longDescription:
    "Das Portfolio verbindet mein eigenes Design mit React und TypeScript. Wiederverwendbare Komponenten, typisierte Daten und React Router trennen Inhalte, Darstellung und Navigation.",
  status: "in arbeit",
  technologies: ["React", "TypeScript", "HTML", "CSS"],
  githubLink: "https://github.com/ashwite/portfolio",
  liveLink: "https://ashwite.github.io/portfolio/",
  lessonsLearned: [
    "Seiten mit React Router verbinden.",
    "Inhalte über typisierte Daten und Props darstellen.",
    "Suche und Filter mit State umsetzen.",
  ],
  image: reactPortfolioImage,
  category: "WEBENTWICKLUNG",
};
