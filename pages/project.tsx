// Meine Detailseite für ein Projekt unter /projekte/<id>. Man kommt hierher, wenn man auf der Startseite einen Projektfetzen anklickt.
// Jedes Projekt kann eine eigene Seite haben, die zeigt, wie das Projekt aussieht (z. B. pages/mori.tsx).
// Projekte ohne eigene Seite bekommen die schlichte Standardseite weiter unten.

import type { ComponentType } from "react";
import { Link, useParams } from "react-router-dom";
import { T } from "../shared/language";
import { ProjectLinks } from "../shared/project-links";
import { projects, type Project } from "../projects/all";
import { MoriPage } from "./mori";
import { CurrencyConverterPage } from "./currency-converter";
import { ReactPortfolioPage } from "./react-portfolio";

// Ich ordne hier jeder Projekt-ID ihre eigene Seite zu. Fehlt eine ID, gilt die Standardseite.
// ComponentType<{ project: Project }> heißt: eine React-Komponente, die das Projekt als Eigenschaft bekommt.
const projectPages: Record<string, ComponentType<{ project: Project }>> = {
  mori: MoriPage,
  // Der Währungsrechner hat die ID "1".
  "1": CurrencyConverterPage,
  // Das React-Portfolio hat die ID "2".
  "2": ReactPortfolioPage,
};

// Ich suche das Projekt anhand der ID aus der Adresse und zeige seine Seite.
export function ProjectDetail() {
  // Ich lese mit useParams den Teil :id aus der Adresse /projekte/:id.
  const { id } = useParams();
  // Ich lasse find die Liste der Reihe nach durchsuchen. Die Funktion hinter dem Pfeil prüft pro Projekt mit ===, ob seine ID mit der Adresse übereinstimmt.
  // find liefert das erste passende Projekt oder undefined, wenn keins passt.
  const project = projects.find((project) => project.id === id);
  // Wenn find keinen Treffer liefert, zeige ich eine 404-Meldung und beende die Funktion. Weiter unten kann ich deshalb sicher auf die Projektdaten zugreifen.
  if (!project)
    return (
      <section className="page-intro">
        <p className="eyebrow">404</p>
        <p className="page-lead">
          <T>Projekt nicht gefunden.</T>
        </p>
        <Link className="button button-dark" to="/projekte">
          <T>Alle Projekte</T>
        </Link>
      </section>
    );
  // Ich nehme die eigene Seite des Projekts oder, wenn es keine hat, die Standardseite. ?? wählt den rechten Wert, wenn links undefined steht.
  const Page = projectPages[project.id] ?? DefaultProjectPage;
  return (
    <div className="project-detail">
      <Page project={project} />
    </div>
  );
}

// Meine Standardseite: Kategorie, Titel, Beschreibung, Technologien, was ich gelernt habe und die Links.
function DefaultProjectPage({ project }: { project: Project }) {
  return (
    <>
      <section className="page-intro">
        <p className="eyebrow">
          <T>{`${project.category} · ${project.status === "gemacht" ? "ABGESCHLOSSEN" : "IN ARBEIT"}`}</T>
        </p>
        {/* Ich nenne das Projekt als Hauptüberschrift. So wissen Besucher und Screenreader sofort, wo sie sind. */}
        <h1>
          <T>{project.title}</T>
        </h1>
        <p className="page-lead">
          <T>{project.shortDescription}</T>
        </p>
      </section>
      <p>
        <T>{project.longDescription}</T>
      </p>
      <section className="resume-section">
        <h2>
          <T>Technologien</T>
        </h2>
        <ul className="skills">
          {project.technologies.map((item) => (
            <li key={item}>
              <T>{item}</T>
            </li>
          ))}
        </ul>
      </section>
      <section className="resume-section">
        <h2>
          <T>Was ich gelernt habe</T>
        </h2>
        <ul>
          {project.lessonsLearned.map((item) => (
            <li key={item}>
              <T>{item}</T>
            </li>
          ))}
        </ul>
      </section>
      <ProjectLinks project={project} />
    </>
  );
}
