// Meine Seite „go deeper“ unter /go-deeper. Ich verlinke sie mit dem ø unten rechts (shared/corner.tsx) und nenne sie in der Begrüßung.
// Sie ist für alle, die mich vielleicht einstellen wollen und lieber eine ruhige Seite lesen als durch Effekte zu scrollen:
// Hier steht der ganze Inhalt der Startseite noch einmal als schlichter Text. Wer ich bin, was ich mache, was ich gemacht habe.
// Lebenslauf, Kenntnisse, Projekte und Kontakt lese ich aus denselben Daten wie die Startseite. So bleibt beides immer gleich.

import { Link } from "react-router-dom";
import { PageHeading } from "../shared/layout";
import { T } from "../shared/language";
import { owner } from "../shared/owner";
import { cvEntries } from "../homepage/cv";
import { skillNames } from "../homepage/skills";
import { contact } from "../homepage/contact";
import { projects } from "../projects/all";

// Meine Schwerpunkte: was ich mache, jeweils mit einem Satz dazu.
const focusAreas = [
  {
    title: "Webentwicklung",
    text: "Responsive Websites und Web-Apps mit HTML, CSS, JavaScript und React.",
  },
  {
    title: "Anwendungsentwicklung",
    text: "Programmlogik in Java, Datenbanken mit SQL und Versionsverwaltung mit Git.",
  },
  {
    title: "Gestaltung",
    text: "Grafikdesign, Layout und Typografie, vom ersten Entwurf bis zur fertigen Oberfläche.",
  },
];

// Meine Profile, nur die ausgefüllten, wie im Kontaktbereich der Startseite.
const profiles = [
  { label: "GitHub", href: contact.github },
  { label: "GitLab", href: contact.gitlab },
  { label: "LinkedIn", href: contact.linkedin },
  { label: "Instagram", href: contact.instagram },
].filter((profile) => profile.href);

export function GoDeeper() {
  return (
    <div className="deeper-page">
      <section className="page-intro">
        <p className="eyebrow">
          <T>GO DEEPER · AUF EINEN BLICK</T>
        </p>
        {/* PageHeading macht daraus eine h1, weil das eine eigene Seite ist. */}
        <PageHeading>{owner.name}</PageHeading>
        <p className="page-lead">
          <T>Auszubildende Fachinformatikerin für Anwendungsentwicklung in Stuttgart, mit Erfahrung im Grafikdesign.</T>
        </p>
      </section>

      <div className="deeper-content">
        <section className="deeper-section" aria-labelledby="deeper-about">
          <h2 id="deeper-about">
            <T>Über mich</T>
          </h2>
          <p>
            <T>
              Ich mache eine Ausbildung zur Fachinformatikerin für Anwendungsentwicklung und verbinde Programmierung mit
              Gestaltung. Mein Schwerpunkt liegt auf interaktiven Weboberflächen, die technisch sauber umgesetzt sind
              und visuell überzeugen.
            </T>
          </p>
          <p>
            <T>
              Ich arbeite strukturiert und lösungsorientiert. Auch wenn eine Idee anfangs noch vage ist, entwickle ich
              daraus ein passendes Design und setze es technisch um.
            </T>
          </p>
        </section>

        <section className="deeper-section" aria-labelledby="deeper-focus">
          <h2 id="deeper-focus">
            <T>Schwerpunkte</T>
          </h2>
          <dl className="deeper-list">
            {focusAreas.map((area) => (
              <div key={area.title} className="deeper-row">
                <dt>
                  <T>{area.title}</T>
                </dt>
                <dd>
                  <T>{area.text}</T>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="deeper-section" aria-labelledby="deeper-skills">
          <h2 id="deeper-skills">
            <T>Kenntnisse</T>
          </h2>
          <ul className="deeper-tags">
            {skillNames.map((name) => (
              <li key={name}>
                <T>{name}</T>
              </li>
            ))}
          </ul>
        </section>

        {/* Auf der Startseite steht der Lebenslauf von früher nach heute. In einem Lebenslauf zum Lesen kommt das Neueste zuerst. */}
        <section className="deeper-section" aria-labelledby="deeper-cv">
          <h2 id="deeper-cv">
            <T>Werdegang</T>
          </h2>
          <dl className="deeper-list">
            {[...cvEntries].reverse().map((entry) => (
              <div key={entry.title} className="deeper-row">
                <dt>
                  <T>{entry.period}</T>
                </dt>
                <dd>
                  <strong>
                    <T>{entry.title}</T>
                  </strong>
                  <span className="deeper-muted">
                    <T>{entry.place}</T>
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Zu jedem Projekt nur das Wichtigste. Alles Weitere steht auf der jeweiligen Projektseite. */}
        <section className="deeper-section" aria-labelledby="deeper-projects">
          <h2 id="deeper-projects">
            <T>Projekte</T>
          </h2>
          <ul className="deeper-projects">
            {projects.map((project) => (
              <li key={project.id}>
                <h3>
                  <Link className="text-link" to={`/projekte/${project.id}`}>
                    <T>{project.title}</T>
                  </Link>
                  {project.status === "in arbeit" && (
                    <span className="deeper-muted">
                      {" · "}
                      <T>in Arbeit</T>
                    </span>
                  )}
                </h3>
                <p>
                  <T>{project.shortDescription}</T>
                </p>
                <p className="deeper-muted">{project.technologies.join(" · ")}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="deeper-section" aria-labelledby="deeper-interests">
          <h2 id="deeper-interests">
            <T>Interessen</T>
          </h2>
          <p>
            <T>Kunst und Museen, Anime und Studio Ghibli, Sport und Zeit an der frischen Luft.</T>
          </p>
        </section>

        <section className="deeper-section" aria-labelledby="deeper-contact">
          <h2 id="deeper-contact">
            <T>Kontaktdaten</T>
          </h2>
          <dl className="deeper-list">
            <div className="deeper-row">
              <dt>
                <T>E-Mail</T>
              </dt>
              <dd>
                <a className="text-link" href={`mailto:${contact.email}`}>
                  {contact.email}
                </a>
              </dd>
            </div>
            {profiles.map((profile) => (
              <div key={profile.label} className="deeper-row">
                <dt>{profile.label}</dt>
                <dd>
                  <a className="text-link" href={profile.href} target="_blank" rel="noopener noreferrer">
                    {profile.href.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "")}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
