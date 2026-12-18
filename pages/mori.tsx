// Meine eigene Projektseite für mori unter /projekte/mori. Sie ist aufgebaut wie meine anderen Projektseiten,
// lehnt sich aber an den Stil von mori an: der Titel in Pixelschrift wie unter Wasser, Karten, Pillen und XP.
// In der Mitte kreisen drei Bildschirmfotos von mori als Spirale. Jedes Bild ist ein Link: Wer mehr sehen will, landet bei mori.
// Die Gestaltung steht in style.css im Abschnitt „Projektseite mori“.

import { useMemo, type CSSProperties } from "react";
import { T, translate, usePreferences } from "../shared/language";
import { ProjectLinks } from "../shared/project-links";
import { InfiniteSpiral, type SpiralItem } from "../shared/infinite-spiral";
import type { Project } from "../projects/all";
import startImage from "../assets/mori/startbereich.jpg";
import sudokuImage from "../assets/mori/sudoku.jpg";
import wodokuImage from "../assets/mori/wodoku.jpg";

// Die drei Bildschirmfotos aus mori mit ihrem Alt-Text.
const shots = [
  { src: startImage, alt: "Der Startbereich von mori mit dem Titel unter Wasser" },
  { src: sudokuImage, alt: "Ein Sudoku in mori auf einer Karte mit Ghibli-Bild" },
  { src: wodokuImage, alt: "Eine Wortleiter in Wodoku von lehm nach lamm" },
];
// Die kleinen Sterne, die über dem Titel funkeln: Lage in Prozent des Titels, Größe in em (wächst mit der Schrift)
// und Verzögerung, damit sie nacheinander aufblitzen und nicht alle gleichzeitig.
const sparkles = [
  { x: "6%", y: "12%", size: "0.32em", delay: "0s" },
  { x: "28%", y: "78%", size: "0.2em", delay: "0.9s" },
  { x: "49%", y: "4%", size: "0.26em", delay: "1.8s" },
  { x: "68%", y: "64%", size: "0.18em", delay: "0.4s" },
  { x: "93%", y: "14%", size: "0.3em", delay: "2.4s" },
  { x: "86%", y: "88%", size: "0.2em", delay: "1.3s" },
];
// Mit nur drei Bildern wäre die Spirale leer. Ich wiederhole sie darum fünfmal, so ergeben sich 15 Karten, genug für die ganze Höhe.
const ROUNDS = 5;

export function MoriPage({ project }: { project: Project }) {
  const { still, language } = usePreferences();

  // Ich baue die Karten nur neu, wenn sich Sprache oder Link ändern. useMemo merkt sich das Ergebnis,
  // sonst würde die Spirale bei jedem Zeichnen neue Karten bekommen und von vorn anfangen.
  const items = useMemo<SpiralItem[]>(
    () =>
      Array.from({ length: ROUNDS }, (_, round) =>
        shots.map((shot, index) => ({
          id: `${round}-${index}`,
          src: shot.src,
          alt: translate(shot.alt, language),
          href: project.liveLink,
          target: "_blank",
        })),
      ).flat(),
    [language, project.liveLink],
  );

  return (
    // Oben stehen der Titel und die Links. Daneben liegen drei kleine Karteikarten fest verteilt über der Seite: Beschreibung,
    // Technologien und Skills (was ich gelernt habe). Die Spirale liegt als feste Ebene unter allem, von ganz oben bis ganz unten.
    <div className="mori-layout">
      {/* Der Titel steht wie in mori groß in der Mitte, als eigene Zeile über den Karten. */}
      <header className="mori-head">
        {/* Die Kategorie zeige ich nicht, Screenreader lesen sie trotzdem vor, wie auf den anderen Projektseiten. */}
        <p className="visually-hidden">
          <T>{`${project.category} · ABGESCHLOSSEN`}</T>
        </p>
        <h1 className="mori-title">
          <span>
            {project.title}
            {/* Die Sterne sind nur Schmuck, darum aria-hidden. Ihre Werte gebe ich als CSS-Variablen weiter. */}
            <span className="mori-sparkles" aria-hidden="true">
              {sparkles.map((sparkle) => (
                <i
                  key={sparkle.x}
                  style={
                    {
                      "--x": sparkle.x,
                      "--y": sparkle.y,
                      "--size": sparkle.size,
                      "--delay": sparkle.delay,
                    } as CSSProperties
                  }
                />
              ))}
            </span>
          </span>
        </h1>
        {/* Die Links zu mori und zum Repository stehen klein direkt unter dem Titel, nicht als Knöpfe. */}
        <ProjectLinks project={project} liveLabel="mori spielen" className="mori-head-link" />
      </header>
      {/* Drei Karten: Beschreibung, Technologien und Skills. Die Beschreibung fasst Kurz- und Langtext zusammen. */}
      <section className="mori-card mori-card-about">
        <p className="page-lead">
          <T>{project.shortDescription}</T>
        </p>
        <p>
          <T>{project.longDescription}</T>
        </p>
      </section>
      <section className="mori-card mori-card-tech">
        <h2>
          <T>Technologien</T>
        </h2>
        <ul className="mori-tech">
          {project.technologies.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="mori-card mori-card-xp">
        <h2>
          <T>Skills</T>
        </h2>
        <ul className="mori-skills">
          {project.lessonsLearned.map((item) => (
            <li key={item}>
              <T>{item}</T>
            </li>
          ))}
        </ul>
      </section>
      {/* Die Spirale dreht sich von selbst und hält an, wenn die Maus darüber ist. So lässt sich ein Bild anklicken.
          Steht im Portfolio die Bewegung still, dreht sie sich nicht von selbst, man kann sie aber mit der Maus ziehen. */}
      <div className="mori-spiral">
        <InfiniteSpiral
          items={items}
          animationMode={still ? "drag" : "auto"}
          speed={0.45}
          radius={220}
          cardWidth={200}
          cardHeight={150}
          verticalSpacing={95}
          perspective={1100}
          cardRadius={12}
          centerScale={1.15}
          edgeBlur={6}
          cardsPerTurn={6}
          pauseOnHover
          ariaLabel={translate("Bildschirmfotos aus mori", language)}
        />
      </div>
      {/* Der Wasser-Filter für den Titel: feTurbulence erzeugt weiches Rauschen, feDisplacementMap verschiebt die Schrift darum.
          Nur wenn Bewegung erlaubt ist, ändert animate die Feinheit des Rauschens, dann wabert der Titel.
          Die CSS-Regel für „Bewegung aus“ hält SVG-Animationen nicht an, darum lasse ich animate dann ganz weg.
          numOctaves={1}: nur eine Lage Rauschen. Eine zweite brächte feinere Wellen, kostet aber in jedem Bild doppelt so viel,
          und bei so leichtem Verschieben (scale 5) sieht man den Unterschied kaum. */}
      <svg className="mori-filter" aria-hidden="true">
        <filter id="mori-water" x="-10%" y="-20%" width="120%" height="140%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.010 0.028" numOctaves={1} seed={7} result="noise">
            {!still && (
              <animate
                attributeName="baseFrequency"
                dur="10s"
                values="0.010 0.028;0.014 0.036;0.010 0.028"
                repeatCount="indefinite"
              />
            )}
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale={5} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
    </div>
  );
}
