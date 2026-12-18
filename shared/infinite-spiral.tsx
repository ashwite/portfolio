// InfiniteSpiral: Bilder kreisen als Wendeltreppe endlos nach oben. Vorne werden sie größer, an den Rändern blasser und unscharf.
// Die Komponente stammt aus React Bits (David Haz, github.com/DavidHDev/react-bits, Lizenz MIT + Commons Clause, siehe docs/quellen.md).
// Ich habe sie von JavaScript in TypeScript übertragen, sonst ist sie unverändert. Das CSS steht in style.css im Abschnitt „Projektseite mori“.
//
// So funktioniert sie: progress zählt, wie weit die Spirale schon gewandert ist (in Karten). Für jede Karte rechne ich daraus ihren
// Abstand zur Mitte (offset). Aus offset folgen Winkel auf dem Kreis (x und z), Höhe (y), Größe, Unschärfe und Durchsichtigkeit.
// requestAnimationFrame rechnet das in jedem Bild neu, ohne dass React neu zeichnen muss: Ich schreibe die Werte direkt in style.

import { useEffect, useMemo, useRef, type CSSProperties, type PointerEvent } from "react";
import { setStyle } from "./style-cache";

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
// Rest einer Division, der auch für negative Zahlen positiv bleibt. So läuft die Spirale in beide Richtungen endlos weiter.
const modulo = (value: number, divisor: number) => ((value % divisor) + divisor) % divisor;
// Ein weicher Übergang von 0 nach 1 zwischen min und max, ohne Knick am Anfang und Ende.
const smoothstep = (min: number, max: number, value: number) => {
  const x = clamp((value - min) / (max - min || 1), 0, 1);
  return x * x * (3 - 2 * x);
};

export type SpiralItem = {
  src: string;
  alt?: string;
  href?: string;
  target?: string;
  label?: string;
  id?: string;
};

type InfiniteSpiralProps = {
  items?: (string | SpiralItem)[];
  speed?: number;
  direction?: "up" | "down";
  animationMode?: "auto" | "drag" | "scroll" | "all";
  radius?: number;
  cardWidth?: number;
  cardHeight?: number;
  verticalSpacing?: number;
  perspective?: number;
  cardsPerTurn?: number;
  rotation?: number;
  cardTilt?: number;
  cardRadius?: number;
  centerScale?: number;
  edgeFade?: number;
  edgeBlur?: number;
  pauseOnHover?: boolean;
  imageFit?: "cover" | "contain";
  grayscale?: number;
  className?: string;
  ariaLabel?: string;
};

export function InfiniteSpiral({
  items = [],
  speed = 0.55,
  direction = "up",
  animationMode = "auto",
  radius = 170,
  cardWidth = 100,
  cardHeight = 100,
  verticalSpacing = 60,
  perspective = 1000,
  cardsPerTurn = 7,
  rotation = 0,
  cardTilt = 0,
  cardRadius = 10,
  centerScale = 1.2,
  edgeFade = 0.3,
  edgeBlur = 6,
  pauseOnHover = true,
  imageFit = "cover",
  grayscale = 0,
  className = "",
  ariaLabel = "Infinite spiral gallery",
}: InfiniteSpiralProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const progressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const autoSpeedRef = useRef(0);
  const hoveredRef = useRef(false);
  const visibleRef = useRef(true);
  const draggingRef = useRef(false);
  const lastPointerYRef = useRef(0);
  const dragMovedRef = useRef(false);

  const normalizedItems = useMemo(
    () =>
      items.map((item, index): SpiralItem =>
        typeof item === "string"
          ? { src: item, alt: `Spiral image ${index + 1}` }
          : { alt: `Spiral image ${index + 1}`, ...item },
      ),
    [items],
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root || normalizedItems.length === 0) return;

    let frameId = 0;
    let previousTime = performance.now();
    let bounds = root.getBoundingClientRect();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scrollEnabled = animationMode === "scroll" || animationMode === "all";
    const scrollSpeedMultiplier = Math.max(speed, 0) / 0.55;
    let lastScrollY = window.scrollY;

    const resizeObserver = new ResizeObserver(() => {
      bounds = root.getBoundingClientRect();
    });
    resizeObserver.observe(root);

    // Ist die Spirale nicht zu sehen, bleibt sie stehen und spart Rechenzeit.
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(root);

    const handleScroll = () => {
      const nextScrollY = window.scrollY;
      const scrollDelta = nextScrollY - lastScrollY;
      lastScrollY = nextScrollY;
      if (!scrollEnabled || !visibleRef.current || scrollDelta === 0) return;
      targetProgressRef.current += clamp(
        (scrollDelta * scrollSpeedMultiplier) / Math.max(verticalSpacing * 2, 1),
        -1.5,
        1.5,
      );
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    const render = (time: number) => {
      const delta = Math.min((time - previousTime) / 1000, 0.05);
      previousTime = time;

      const autoEnabled = animationMode === "auto" || animationMode === "all";
      const motionPaused = draggingRef.current || (pauseOnHover && hoveredRef.current);
      const directionMultiplier = direction === "down" ? -1 : 1;
      const desiredAutoSpeed =
        autoEnabled && visibleRef.current && !reducedMotion.matches && !motionPaused
          ? speed * directionMultiplier
          : 0;
      // Die Geschwindigkeit gleitet weich auf ihr Ziel zu, darum bremst die Spirale beim Drüberfahren sanft ab.
      const speedBlend = 1 - Math.exp(-delta * 7);
      autoSpeedRef.current += (desiredAutoSpeed - autoSpeedRef.current) * speedBlend;
      targetProgressRef.current += autoSpeedRef.current * delta;

      const followBlend = 1 - Math.exp(-delta * (draggingRef.current ? 22 : 11));
      progressRef.current += (targetProgressRef.current - progressRef.current) * followBlend;

      const count = normalizedItems.length;
      const half = count / 2;
      const width = Math.max(bounds.width, 1);
      const height = Math.max(bounds.height, 1);
      const fit = Math.min(1, width / (cardWidth * 2.8), height / (cardHeight * 2.35));
      const responsiveRadius = Math.min(radius, Math.max(72, width * 0.36)) * fit;
      const fadeStart = clamp(1 - edgeFade, 0, 0.98);
      const turnSize = Math.max(cardsPerTurn, 1);

      // Ist die Spirale nicht zu sehen, rechne ich nichts. Die Schleife läuft weiter, damit sie beim Zurückkommen gleich da ist.
      if (!visibleRef.current) {
        frameId = requestAnimationFrame(render);
        return;
      }

      // Erst alle Karten rechnen, dann schreiben. Die Stapelreihenfolge (z-index) vergebe ich als Rang 1, 2, 3 …
      // statt als Tiefe × 100000: Der Rang ändert sich nur, wenn zwei Karten wirklich die Plätze tauschen,
      // die Tiefe dagegen in jedem Bild. Jede Änderung am z-index lässt den Browser die Ebenen neu sortieren.
      const cards: { card: HTMLElement; transform: string; opacity: number; blur: number; depth: number }[] = [];
      cardRefs.current.forEach((card, index) => {
        if (!card) return;
        let offset = index - progressRef.current;
        offset = modulo(offset + half, count) - half;

        const edge = Math.min(Math.abs(offset) / Math.max(half, 1), 1);
        const opacity = 1 - smoothstep(fadeStart, 1, edge);
        const focus = 1 - Math.min(Math.abs(offset) / Math.max(turnSize * 0.65, 1), 1);
        const scale = (1 + (centerScale - 1) * focus) * fit;
        const angle = offset * (360 / turnSize) + rotation;
        const angleRadians = (angle * Math.PI) / 180;
        const x = Math.sin(angleRadians) * responsiveRadius;
        const z = Math.cos(angleRadians) * responsiveRadius;
        const depthScale = clamp(perspective / Math.max(perspective - z, 1), 0.72, 1.45);
        const visualScale = scale * depthScale;
        const depth = (z / Math.max(responsiveRadius, 1) + 1) / 2;
        const blur = edgeBlur * smoothstep(0.35, 1, edge);
        cards.push({
          card,
          transform: `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${(offset * verticalSpacing * fit).toFixed(1)}px, 0) rotateZ(${cardTilt}deg) scale(${visualScale.toFixed(4)})`,
          opacity,
          blur,
          depth: depth + index * 1e-6,
        });
      });
      const ranks = [...cards].sort((a, b) => a.depth - b.depth);
      ranks.forEach((entry, rank) => {
        const { card, transform, opacity, blur } = entry;
        setStyle(card, "transform", transform);
        setStyle(card, "opacity", opacity.toFixed(2));
        // Die Unschärfe runde ich auf ganze Pixel. Jede neue Unschärfe muss die Karte neu malen, so passiert das
        // nur noch ein paar Mal pro Umlauf statt in jedem Bild. Mit dem Auge sieht man die Stufen nicht.
        const px = Math.round(blur);
        setStyle(card, "filter", px > 0 ? `blur(${px}px)` : "none");
        setStyle(card, "z-index", String(rank + 1));
        setStyle(card, "pointer-events", opacity > 0.25 ? "auto" : "none");
      });

      frameId = requestAnimationFrame(render);
    };

    frameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, [
    normalizedItems,
    speed,
    direction,
    animationMode,
    radius,
    perspective,
    cardWidth,
    cardHeight,
    verticalSpacing,
    cardsPerTurn,
    rotation,
    cardTilt,
    centerScale,
    edgeFade,
    edgeBlur,
    pauseOnHover,
  ]);

  const dragEnabled = animationMode === "drag" || animationMode === "all";

  // Eigene CSS-Variablen kennt der Typ CSSProperties nicht, darum sage ich TypeScript mit „as“, dass das Objekt passt.
  const rootStyle = {
    perspective: `${perspective}px`,
    "--infinite-spiral-card-width": `${cardWidth}px`,
    "--infinite-spiral-card-height": `${cardHeight}px`,
    "--infinite-spiral-card-radius": `${cardRadius}px`,
    cursor: dragEnabled ? "grab" : "default",
    touchAction: dragEnabled ? "pan-x" : "auto",
    userSelect: dragEnabled ? "none" : "auto",
  } as CSSProperties;

  const stopDragging = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    event.currentTarget.style.cursor = dragEnabled ? "grab" : "default";
  };

  return (
    <div
      ref={rootRef}
      className={`infinite-spiral ${className}`.trim()}
      style={rootStyle}
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
      onPointerDown={(event) => {
        if (!dragEnabled || event.button !== 0) return;
        draggingRef.current = true;
        dragMovedRef.current = false;
        lastPointerYRef.current = event.clientY;
        targetProgressRef.current = progressRef.current;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.style.cursor = "grabbing";
      }}
      onPointerMove={(event) => {
        if (!draggingRef.current) return;
        const pointerDelta = event.clientY - lastPointerYRef.current;
        lastPointerYRef.current = event.clientY;
        if (Math.abs(pointerDelta) > 0.5) dragMovedRef.current = true;
        targetProgressRef.current -= pointerDelta / Math.max(verticalSpacing, 1);
      }}
      onPointerUp={stopDragging}
      onPointerCancel={stopDragging}
      onClickCapture={(event) => {
        if (!dragMovedRef.current) return;
        event.preventDefault();
        event.stopPropagation();
        dragMovedRef.current = false;
      }}
    >
      <div className="infinite-spiral__stage" role="list" aria-label={ariaLabel}>
        {normalizedItems.map((item, index) => {
          const Card = item.href ? "a" : "div";
          return (
            <Card
              key={item.id ?? `${item.src}-${index}`}
              ref={(node: HTMLElement | null) => {
                cardRefs.current[index] = node;
              }}
              className="infinite-spiral__item"
              style={{ width: cardWidth, height: cardHeight, borderRadius: cardRadius }}
              href={item.href}
              target={item.target}
              rel={item.target === "_blank" ? "noreferrer" : undefined}
              role="listitem"
              aria-label={item.label ?? item.alt}
            >
              <img
                className="infinite-spiral__image"
                src={item.src}
                alt={item.alt}
                loading={index < 6 ? "eager" : "lazy"}
                draggable={false}
                style={{
                  width: cardWidth,
                  height: cardHeight,
                  maxWidth: "none",
                  maxHeight: "none",
                  objectFit: imageFit,
                  filter: `grayscale(${Math.min(1, Math.max(0, grayscale))})`,
                }}
              />
            </Card>
          );
        })}
      </div>
    </div>
  );
}
