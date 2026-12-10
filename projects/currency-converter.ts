// Mein Projekt „Währungsrechner“: Texte, Links und Bild. Die Reihenfolge aller Projekte lege ich in all.ts fest.
import type { Project } from "./all";
import currencyConverterImage from "../assets/currency-converter.jpg";

// Ich trage hier alle Felder ein, die interface Project in all.ts verlangt. Die Texte übersetzt shared/language.tsx.
export const currencyConverter: Project = {
  id: "1",
  title: "Währungsrechner",
  shortDescription:
    "Eine Java-Anwendung zur Verarbeitung verschiedener Währungen mit Datenbanken und REST-Schnittstellen.",
  longDescription:
    "Im Ausbildungsprojekt habe ich einen Währungsrechner mit Java entwickelt. Dabei habe ich mit Datenbanken und REST-Schnittstellen gearbeitet.",
  status: "gemacht",
  technologies: ["Java", "SQL", "REST API"],
  gitlabLink: "https://gitlab.com/ashwite/waehrungsrechner",
  lessonsLearned: [
    "Programmlogik in Java strukturieren.",
    "Daten aus Schnittstellen verarbeiten.",
    "Mit Datenbanken arbeiten.",
  ],
  visual: "java",
  image: currencyConverterImage,
  category: "JAVA-ENTWICKLUNG",
};
