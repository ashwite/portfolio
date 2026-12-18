// Mein Projekt „Währungsrechner“: Texte, Links und Bild. Die Reihenfolge aller Projekte lege ich in all.ts fest.
import type { Project } from "./all";
// Das Bild ist ein Kassenzettel: Er „rechnet“ 100 Euro in fünf Währungen um, passend zum Projekt.
import currencyConverterImage from "../assets/currency-converter-receipt.jpg";

// Ich trage hier alle Felder ein, die interface Project in all.ts verlangt. Die Texte übersetzt shared/language.tsx.
export const currencyConverter: Project = {
  id: "1",
  title: "Währungsrechner",
  shortDescription:
    "Eine Java-Anwendung zur Umrechnung von Währungen, die Wechselkurse über REST-Schnittstellen bezieht und in einer Datenbank verwaltet.",
  longDescription:
    "Entstanden im Rahmen meiner Ausbildung. Im Mittelpunkt standen eine klar strukturierte Programmlogik, die Anbindung externer Schnittstellen und eine saubere Datenhaltung mit SQL.",
  status: "gemacht",
  technologies: ["Java", "SQL", "REST API"],
  gitlabLink: "https://gitlab.com/ashwite/waehrungsrechner",
  lessonsLearned: [
    "Strukturierte, wartbare Programmlogik in Java",
    "Anbindung und Verarbeitung von REST-Schnittstellen",
    "Datenmodellierung und Abfragen mit SQL",
  ],
  image: currencyConverterImage,
  category: "JAVA-ENTWICKLUNG",
};
