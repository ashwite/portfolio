// Meine eigene Projektseite für das React-Portfolio unter /projekte/2.
// Die Seite ist ein Bauplan ihrer selbst: In der Mitte steht ein Wireframe meines Portfolios (Menü, Titel, Suche mit Filtern,
// Projektkarten, Links), schwarz-weiß wie der Rest der Seite. Daneben stehen Notizen mit handgezeichneten Pfeilen,
// die auf den passenden Teil zeigen. Die Notizen sind das, was ich gelernt habe: Router beim Menü, Props bei den Karten,
// State bei Suche und Filter. Die Gestaltung steht in style.css im Abschnitt „Projektseite React-Portfolio“.
//
// Aufbau: Jede Zeile hat drei Spalten (Notiz links | Wireframe | Notiz rechts). Die mittleren Teile haben links und rechts
// einen Rahmen, die erste Zeile oben, die letzte unten. Zusammen sehen sie aus wie ein einziges Fenster.

import type { ReactNode } from "react";
import { T } from "../shared/language";
import { ProjectLinks } from "../shared/project-links";
import type { Project } from "../projects/all";

// Ein handgezeichneter Pfeil. pathLength="1" macht die Länge jedes Strichs zu 1, so kann das CSS ihn einfach von 0 bis 1 zeichnen.
// side sagt, auf welcher Seite die Notiz steht: Der Pfeil zeigt immer zur Mitte, also bei „left“ nach rechts.
function Arrow({ side }: { side: "left" | "right" }) {
  return (
    <svg className={`wf-arrow wf-arrow-${side}`} viewBox="0 0 80 44" aria-hidden="true">
      <path pathLength={1} d="M 76 8 C 58 -2, 40 34, 8 26" />
      <path pathLength={1} d="M 19 17 L 8 26 L 20 33" />
    </svg>
  );
}

// Eine Zeile des Bauplans: der Teil des Wireframes in der Mitte und, wenn es eine gibt, die Notiz links oder rechts daneben.
function Row({ part, note, side = "right" }: { part: ReactNode; note?: string; side?: "left" | "right" }) {
  return (
    <div className={`wf-row wf-row-${side}`}>
      <div className="wf-part">{part}</div>
      {note && (
        <p className="wf-note">
          <Arrow side={side} />
          <span>
            <T>{note}</T>
          </span>
        </p>
      )}
    </div>
  );
}

export function ReactPortfolioPage({ project }: { project: Project }) {
  // Die drei Lektionen gehören zu drei Teilen des Wireframes. Die Reihenfolge steht in projects/react-portfolio.ts.
  const [router, props, state] = project.lessonsLearned;
  const done = project.status === "gemacht";

  return (
    <div className="wf-page">
      {/* Die Kategorie zeige ich nicht, Screenreader lesen sie trotzdem vor, wie auf den anderen Projektseiten. */}
      <p className="visually-hidden">
        <T>{`${project.category} · ${done ? "ABGESCHLOSSEN" : "IN ARBEIT"}`}</T>
      </p>

      {/* Das Menü: ein Kasten als Logo und drei graue Balken als Menüpunkte. */}
      <Row
        side="right"
        note={router}
        part={
          <div className="wf-nav" aria-hidden="true">
            <span className="wf-logo" />
            <span className="wf-menu">
              <i />
              <i />
              <i />
            </span>
          </div>
        }
      />

      {/* Der Titel ist echter Text. Daneben ein Stempel, solange das Projekt in Arbeit ist. */}
      <Row
        part={
          <div className="wf-hero">
            <h1 className="wf-title">
              <T>{project.title}</T>
            </h1>
            {!done && (
              <span className="wf-stamp" aria-hidden="true">
                <T>in Arbeit</T>
              </span>
            )}
            <p className="wf-lead">
              <T>{project.shortDescription}</T>
            </p>
            <p className="wf-text">
              <T>{project.longDescription}</T>
            </p>
          </div>
        }
      />

      {/* Suche und Filter: ein leeres Suchfeld, darunter die Technologien als Filter-Chips. */}
      <Row
        side="left"
        note={state}
        part={
          <div className="wf-filter">
            <span className="wf-search" aria-hidden="true">
              <T>Suchen …</T>
            </span>
            <h2 className="visually-hidden">
              <T>Technologien</T>
            </h2>
            <ul className="wf-chips">
              {project.technologies.map((item) => (
                <li key={item}>
                  <T>{item}</T>
                </li>
              ))}
            </ul>
          </div>
        }
      />

      {/* Die Projektkarten als Platzhalter: ein Bildkasten mit Kreuz und zwei Textbalken. */}
      <Row
        side="right"
        note={props}
        part={
          <div className="wf-cards" aria-hidden="true">
            {[0, 1, 2].map((card) => (
              <span key={card} className="wf-card">
                <span className="wf-image" />
                <i />
                <i />
              </span>
            ))}
          </div>
        }
      />

      {/* Unten im Fenster die echten Links: die Seite selbst und das Repository. */}
      <Row part={<ProjectLinks project={project} liveLabel="Seite öffnen" className="wf-button" />} />
    </div>
  );
}
