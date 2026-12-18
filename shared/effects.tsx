// Meine Effekte für die ganze Seite: Ich setze den Titel, springe zum Abschnitt, blende Inhalte beim Scrollen ein und lasse die Szenen der Startseite ein- und ausblenden.

import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { usePage, type PageName } from "./layout";
import { drawCvDoodles } from "../homepage/cv";
import { usePreferences } from "./language";
import { setStyle, forgetStyles } from "./style-cache";

// Kann der Browser den Fortschrittsbalken selbst an die Scrollposition koppeln (animation-timeline in style.css),
// brauche ich dafür kein JavaScript. Das spart bei jedem Scrollen ein Neuberechnen der Stile der ganzen Seite,
// denn --page-progress steht auf html und wird an jedes Element vererbt.
const cssProgress = typeof CSS !== "undefined" && CSS.supports("animation-timeline: scroll()");

// Ich bündele hier die Aufgaben, die beim Seitenwechsel und beim Scrollen die ganze Seite betreffen.
export function PageEffects() {
  const page = usePage();
  const { hash, key } = useLocation();
  const { still } = usePreferences();

  // Nach jedem Seitenwechsel setze ich den Titel und springe zum Anker nach # oder an den Anfang der Seite.
  useEffect(() => {
    const titles: Record<PageName, string> = {
      start: "Portfolio",
      projekte: "Projekte",
      impressum: "Impressum & Datenschutz",
      deeper: "go deeper",
      construction: "Baustelle",
    };
    document.title = `${titles[page]} — Hannah Bäuerle`;
    // Ich warte auf den nächsten Bildaufbau, damit das Sprungziel nach dem Seitenwechsel vorhanden ist.
    const frame = requestAnimationFrame(() => {
      // Ein Ziel mit data-jump="center" setze ich in die Fenstermitte, weil die Projektfetzen nur dort ganz sichtbar sind.
      // Alle anderen Ziele setze ich an den oberen Rand.
      const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      if (target) target.scrollIntoView({ block: target.dataset.jump === "center" ? "center" : "start" });
      else window.scrollTo({ top: 0, behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [page, hash, key]);

  useEffect(() => {
    // Ich gebe toggle als zweiten Wert eine Bedingung. Bei wahr wird die Klasse gesetzt, bei falsch wird sie entfernt.
    document.body.classList.toggle("title-page", page === "start");
    // Ich nenne den Wert hier reduce: Er ist wahr, wenn die Bewegung stillsteht (o-Knopf unten rechts oder „Bewegung reduzieren“ im System).
    const reduce = still;
    const items = document.querySelectorAll<HTMLElement>(
      ".home-page-section, .project-window",
    );
    // Ich lasse Inhalte erst beim Eintritt ins Sichtfeld einblenden, wenn Bewegung im System erlaubt ist.
    const observer =
      !reduce && "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) =>
              entries.forEach((entry) =>
                entry.target.classList.toggle("is-visible", entry.isIntersecting),
              ),
            { threshold: 0.12 },
          )
        : null;
    // Ich markiere die beobachteten Elemente mit CSS-Klassen. Unterschiedliche Verzögerungen
    // und Neigungen staffeln den Eintritt der Inhalte. Die Regeln dafür stehen in style.css.
    if (observer) {
      document.documentElement.classList.add("scroll-reveal-ready");
      items.forEach((item, index) => {
        if (!item.classList.contains("home-page-section")) item.classList.add("scroll-item");
        // Ich nehme den Rest bei der Division durch drei. So wiederholt sich die Staffelung 0, 120, 240 ms nach je drei Elementen.
        // Die Neigung wechselt zwischen 1 und -2 Grad, damit nicht alles gleich hereinkippt.
        item.style.setProperty("--reveal-delay", `${Math.min((index % 3) * 120, 240)}ms`);
        item.style.setProperty("--reveal-tilt", `${index % 2 ? -2 : 1}deg`);
        observer.observe(item);
      });
    }
    let frame = 0;
    // Ich teile die bisher gescrollte Strecke durch die maximal mögliche Strecke.
    // So erhält der CSS-Fortschrittsbalken einen Wert zwischen 0 und 1.
    const update = () => {
      if (!cssProgress) {
        const max = document.documentElement.scrollHeight - innerHeight;
        document.documentElement.style.setProperty("--page-progress", String(max > 0 ? scrollY / max : 0));
      }
      if (reduce) return;
      updateScenes();
    };
    // Ich bündele mehrere Scroll-Ereignisse zu höchstens einer Aktualisierung pro Bild.
    const scroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", scroll, { passive: true });
    // Die Sichtbarkeit der Szenen hängt von der Fensterhöhe ab. Darum rechne ich auch beim Ändern der Größe neu.
    window.addEventListener("resize", scroll, { passive: true });
    update();
    return () => {
      observer?.disconnect();
      document.documentElement.classList.remove("scroll-reveal-ready");
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      cancelAnimationFrame(frame);
      resetScenes();
    };
    // Ändert sich still, räume ich ab und starte neu: mit oder ohne Einblenden und Szenen.
  }, [page, key, still]);
  return null;
}
// ---------- Szenen auf der Startseite ----------
// Ich behandle Schriftzug, Begrüßung, Projekte, Lebenslauf, Kenntnisse und Über mich als Szenen. Beim Scrollen ist immer nur die Szene ganz sichtbar,
// die gerade in der Mitte des Fensters steht. Die anderen blende ich aus.

// Ich messe, wie weit eine Szene von der Fenstermitte entfernt ist, in Fensterhöhen. 0 heißt: Sie steht genau in der Mitte.
// Ist eine Szene höher als das Fenster (die Projekte auf dem Handy), ziehe ich den Überstand ab. So zählt sie als mittig, solange sie das Fenster füllt.
function sceneDistance(scene: HTMLElement) {
  const box = scene.getBoundingClientRect();
  const overhang = Math.max(0, (box.height - innerHeight) / 2);
  return Math.max(0, Math.abs(box.top + box.height / 2 - innerHeight / 2) - overhang) / innerHeight;
}
// Ich rechne den Abstand in eine Sichtbarkeit von 1 (ganz da) bis 0 (weg) um. Bis 0,1 Fensterhöhen bleibt eine Szene ganz sichtbar, ab 0,5 ist sie weg.
// Dazwischen glätte ich mit der smoothstep-Formel t·t·(3−2t), damit das Ein- und Ausblenden weich anfängt und weich endet.
function sceneFocus(distance: number) {
  const t = Math.min(1, Math.max(0, (distance - 0.1) / 0.4));
  return 1 - t * t * (3 - 2 * t);
}
// Ich setze bei jedem Scrollen für jede Szene --focus. style.css liest den Wert und blendet die Szene damit ein oder aus.
function updateScenes() {
  // Der Schriftzug steht ganz oben und kann nie in die Fenstermitte scrollen. Darum blende ich ihn einfach mit der Scrollstrecke aus.
  // Ich messe zuerst alle Szenen und schreibe danach. So muss der Browser das Layout nur einmal pro Bild rechnen.
  // setStyle schreibt nur geänderte Werte: Eine Szene, die ganz sichtbar oder ganz weg ist, kostet beim Scrollen nichts mehr.
  // Zwei Nachkommastellen reichen fürs Auge und sparen viele kleine Schreibvorgänge.
  const hero = document.querySelector<HTMLElement>(".start-page .title-main");
  const hello = document.querySelector<HTMLElement>(".home-hello-scene");
  const windows = document.querySelector<HTMLElement>(".home-projects .project-windows");
  const skills = document.querySelector<HTMLElement>(".skills-stage");
  const about = document.querySelector<HTMLElement>(".home-about-scene");
  const heroFocus = sceneFocus(scrollY / innerHeight + 0.1);
  const helloFocus = hello ? sceneFocus(sceneDistance(hello)) : 0;
  const windowsFocus = windows ? sceneFocus(sceneDistance(windows)) : 0;
  const skillsFocus = skills ? sceneFocus(sceneDistance(skills)) : 0;
  const aboutFocus = about ? sceneFocus(sceneDistance(about)) : 0;
  if (hero) setStyle(hero, "--focus", heroFocus.toFixed(2));
  if (hello) {
    setStyle(hello, "--focus", helloFocus.toFixed(2));
    // Ich lasse die Begrüßung wachsen, während sie in die Mitte kommt, und danach wieder schrumpfen (von 85 % bis 105 %).
    setStyle(hello, "--hello-scale", (0.85 + 0.2 * helloFocus).toFixed(3));
  }
  if (windows) setStyle(windows, "--focus", windowsFocus.toFixed(2));
  // Die Tunnel-Bühne klebt beim Scrollen in der Mitte fest und bleibt dann ganz sichtbar.
  // Am Ende lasse ich die Kritzeleien im Lebenslauf passend zur Scrollposition zeichnen.
  if (skills) setStyle(skills, "--focus", skillsFocus.toFixed(2));
  if (about) setStyle(about, "--focus", aboutFocus.toFixed(2));
  drawCvDoodles();
}
// Ich lösche alle Werte, die updateScenes und drawCvDoodles direkt an die Elemente geschrieben haben.
// style.css nimmt dann überall seinen Standardwert 1: alles ganz sichtbar, normal groß und fertig gezeichnet. So sieht der ruhige Modus aus.
function resetScenes() {
  document
    .querySelectorAll<HTMLElement>(".title-main, .home-hello-scene, .project-windows, .skills-stage, .home-about-scene, .cv-doodles .cv-row")
    .forEach((el) => {
      el.style.removeProperty("--focus");
      el.style.removeProperty("--hello-scale");
      el.style.removeProperty("--draw");
      forgetStyles(el);
    });
}
