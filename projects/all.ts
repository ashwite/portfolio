// Meine Projektliste. Jedes Projekt hat eine eigene Datei in diesem Ordner. Hier lege ich nur fest,
// welche Felder ein Projekt hat und in welcher Reihenfolge die Projekte auf der Startseite liegen.
import { reactPortfolio } from "./react-portfolio";
import { brainly } from "./brainly";
import { currencyConverter } from "./currency-converter";

// Ich lege mit interface fest, welche Felder jedes Projekt haben muss. Die Projektfetzen und die Detailseite lesen diese Felder.
// Fehlt in einer Projektdatei ein Feld, meldet TypeScript sofort einen Fehler.
export interface Project {
  // Ich verwende die ID in der URL (/projekte/<id>). Sie bleibt als String erhalten, damit React Router sie direkt vergleichen kann.
  id: string;
  title: string;
  // Ich zeige den Kurztext oben auf der Detailseite, den langen Text darunter.
  shortDescription: string;
  longDescription: string;
  // Ich lasse nur diese beiden Statuswerte zu. Der senkrechte Strich bedeutet hier „oder“. Die Detailseite macht daraus ABGESCHLOSSEN oder IN ARBEIT.
  status: "gemacht" | "in arbeit";
  // Ich verwende string[] für eine Liste, die beliebig viele Textwerte enthalten darf.
  technologies: string[];
  // Die Fragezeichen bei Links bedeuten, dass ich diese Felder weglassen darf.
  gitlabLink?: string;
  githubLink?: string;
  liveLink?: string;
  lessonsLearned: string[];
  // Ich wähle über diesen Schlüssel die Beschriftung des Live-Links auf der Detailseite.
  visual: "portfolio" | "java" | "sudoku";
  // Ich zeige dieses Bild als Projektfetzen auf der Startseite.
  image: string;
  // Ich zeige die Kategorie (z. B. WEBENTWICKLUNG) oben auf der Detailseite.
  category: string;
}

// Ich sammle alle Projekte in dieser Liste. Ihre Reihenfolge ist die Reihenfolge der Projektfetzen auf der Startseite.
export const projects: Project[] = [reactPortfolio, brainly, currencyConverter];
