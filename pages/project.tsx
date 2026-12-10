// Meine Detailseite für ein Projekt unter /projekte/<id>. Man kommt hierher, wenn man auf der Startseite einen Projektfetzen anklickt.

import { Link, useParams } from "react-router-dom";
import { T } from "../shared/language";
import { projects } from "../projects/all";

// Ich suche das Projekt anhand der ID aus der Adresse und zeige seine Beschreibung, Technologien und Links.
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
  return (
    <div className="project-detail">
      <Link className="text-link" to="/projekte">
        <T>Alle Projekte</T>
      </Link>
      <section className="page-intro">
        <p className="eyebrow">
          <T>{`${project.category} · ${project.status === "gemacht" ? "ABGESCHLOSSEN" : "IN ARBEIT"}`}</T>
        </p>
        <p className="page-lead">
          <T>{project.shortDescription}</T>
        </p>
      </section>
      <p>
        <T>{project.longDescription}</T>
      </p>
      <section className="resume-section">
        <ul className="skills">
          {project.technologies.map((item) => (
            <li key={item}>
              <T>{item}</T>
            </li>
          ))}
        </ul>
      </section>
      <section className="resume-section">
        <ul>
          {project.lessonsLearned.map((item) => (
            <li key={item}>
              <T>{item}</T>
            </li>
          ))}
        </ul>
      </section>
      {/* Ich zeige die Linkgruppe, sobald mindestens eine Adresse vorhanden ist. Jede Adresse wird außerdem
          einzeln geprüft. target öffnet die Seite in einem neuen Tab. rel trennt sie von dieser Seite und unterdrückt den Herkunftshinweis. */}
      {(project.liveLink || project.gitlabLink || project.githubLink) && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "1rem",
            alignItems: "center",
          }}
        >
          {project.liveLink && (
            <a
              className="button button-dark"
              href={project.liveLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              <T>
                {project.visual === "sudoku"
                  ? "brainly spielen"
                  : "Seite öffnen"}
              </T>
            </a>
          )}
          {project.gitlabLink && (
            <a
              className="button button-dark"
              href={project.gitlabLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              <T>GitLab Repository</T>
            </a>
          )}
          {project.githubLink && (
            <a
              className="button button-dark"
              href={project.githubLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              <T>GitHub Repository</T>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
