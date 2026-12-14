// Die Knöpfe zu Live-Seite und Repository. Jede Projektseite nutzt sie, auch die eigenen Seiten wie pages/mori.tsx.

import { T } from "./language";
import type { Project } from "../projects/all";

// liveLabel beschriftet den Knopf zur Live-Seite, z. B. „mori spielen“. className bestimmt das Aussehen der Knöpfe,
// damit eine eigene Projektseite sie in ihrem Stil zeigen kann.
export function ProjectLinks({
  project,
  liveLabel = "Seite öffnen",
  className = "button button-dark",
}: {
  project: Project;
  liveLabel?: string;
  className?: string;
}) {
  // Ich sammle nur die Adressen, die das Projekt wirklich hat. Ohne Adresse gibt es keine Linkgruppe.
  const links = [
    { href: project.liveLink, label: liveLabel },
    { href: project.gitlabLink, label: "GitLab Repository" },
    { href: project.githubLink, label: "GitHub Repository" },
  ].filter((link) => link.href);
  if (links.length === 0) return null;
  // target öffnet die Seite in einem neuen Tab. rel trennt sie von dieser Seite und unterdrückt den Herkunftshinweis.
  return (
    <div className="project-links">
      {links.map((link) => (
        <a key={link.label} className={className} href={link.href} target="_blank" rel="noopener noreferrer">
          <T>{link.label}</T>
        </a>
      ))}
    </div>
  );
}
