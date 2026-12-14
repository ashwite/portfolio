// Meine eigene Projektseite für den Währungsrechner unter /projekte/1.
// Die Seite selbst bleibt schlicht und schwarz-weiß wie das Portfolio. In der Mitte steht ein brauner Tischrechner
// im Stil der 70er: oben ein Solarstreifen, ein dunkles Display mit bernsteinfarbener Schrift, darunter die Beschreibung
// und die Tasten. Die Technologien sind die Tasten, die orange „=“-Taste öffnet das Repository auf GitLab.
// Unter dem Rechner hängt ein Papierstreifen wie aus einem Druckrechner. Darauf steht, was ich gelernt habe.
// Die Gestaltung steht in style.css im Abschnitt „Projektseite Währungsrechner“.

import { T } from "../shared/language";
import type { Project } from "../projects/all";

export function CurrencyConverterPage({ project }: { project: Project }) {
  const done = project.status === "gemacht";
  return (
    <div className="calc-page">
      <article className="calc" aria-labelledby="calc-title">
        <div className="calc-top">
          <p className="calc-brand">
            <T>{`${project.category} · ${done ? "ABGESCHLOSSEN" : "IN ARBEIT"}`}</T>
          </p>
          {/* Der Solarstreifen ist nur Schmuck. aria-hidden versteckt ihn vor Screenreadern. */}
          <span className="calc-solar" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>

        {/* Das Display: oben klein die Umrechnung wie eine Rechnung, darunter groß der Titel. */}
        <div className="calc-display">
          <p className="calc-display-sum" aria-hidden="true">
            EUR → USD
          </p>
          <h1 id="calc-title" className="calc-title">
            <T>{project.title}</T>
            <span className="calc-cursor" aria-hidden="true" />
          </h1>
        </div>

        <div className="calc-text">
          <p>
            <T>{project.shortDescription}</T>
          </p>
          <p>
            <T>{project.longDescription}</T>
          </p>
        </div>

        {/* Die Tasten: jede Technologie eine helle Taste. Sie sind nur Beschriftung, darum keine Knöpfe. */}
        <h2 className="visually-hidden">
          <T>Technologien</T>
        </h2>
        <div className="calc-keys">
          <ul className="calc-keys-list">
            {project.technologies.map((item) => (
              <li key={item} className="calc-key">
                <T>{item}</T>
              </li>
            ))}
          </ul>
          {/* Die einzige echte Taste: „=“ führt zum Ergebnis, also zum Code auf GitLab. */}
          {project.gitlabLink && (
            <a className="calc-key calc-key-equals" href={project.gitlabLink} target="_blank" rel="noopener noreferrer">
              <span aria-hidden="true">=</span>
              <small>
                <T>GitLab Repository</T>
              </small>
            </a>
          )}
        </div>
      </article>

      {/* Der Papierstreifen: jede Lektion eine Zeile mit „+“, unten die Summe wie auf einem Kassenbon. */}
      {/* Der Schatten sitzt auf einer Hülle um den Streifen. Am Streifen selbst würde clip-path ihn abschneiden. */}
      <div className="calc-tape-shadow">
        <section className="calc-tape" aria-labelledby="calc-tape-title">
          <h2 id="calc-tape-title">
            <T>Was ich gelernt habe</T>
          </h2>
          <ol>
            {project.lessonsLearned.map((item) => (
              <li key={item}>
                <T>{item}</T>
              </li>
            ))}
          </ol>
          <p className="calc-tape-total">
            <span aria-hidden="true">= </span>
            <T>{done ? "Abgeschlossen" : "In Arbeit"}</T>
          </p>
        </section>
      </div>
    </div>
  );
}
