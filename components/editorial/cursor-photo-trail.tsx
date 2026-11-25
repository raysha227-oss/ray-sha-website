"use client";
import { Signature } from "@/components/layout/signature";
import { useRef } from "react";

const photos = [
  "asb-outdoor-setup.jpg",
  "cooking-together.jpg",
  "econ-on-the-road.jpg",
  "cycling-portrait.jpg",
  "tennis-rally.jpg",
  "tennis-wide.jpg",
];

export function CursorPhotoTrail() {
  const previous = useRef<{ x: number; y: number } | null>(null);
  const distance = useRef(0);
  const next = useRef(0);
  return (
    <section
      className="everyday-trail"
      onPointerLeave={() => {
        previous.current = null;
        distance.current = 0;
      }}
      onPointerMove={(event) => {
        if (
          event.pointerType !== "mouse" ||
          !matchMedia(
            "(hover: hover) and (prefers-reduced-motion: no-preference)",
          ).matches
        )
          return;
        const { clientX: x, clientY: y } = event;
        const last = previous.current;
        previous.current = { x, y };
        if (last) distance.current += Math.hypot(x - last.x, y - last.y);
        if (last && distance.current < 90) return;
        distance.current = 0;
        const index = next.current++;
        const plate =
          event.currentTarget.querySelectorAll<HTMLImageElement>(
            ".trail-frame",
          )[index % photos.length];
        const bounds = event.currentTarget.getBoundingClientRect();
        const location = `translate(${x - bounds.left}px,${y - bounds.top}px) translate(-50%,-50%) rotate(${((index % 5) - 2) * 2}deg)`;
        plate.getAnimations().forEach((animation) => animation.cancel());
        plate.animate(
          [
            { opacity: 0, transform: location + " scale(.85)" },
            { opacity: 1, transform: location, offset: 0.18 },
            { opacity: 1, transform: location, offset: 0.7 },
            { opacity: 0, transform: location },
          ],
          { duration: 650 },
        );
      }}
    >
      {photos.map((name) => (
        <img
          key={name}
          className="trail-frame"
          src={"/media/" + name}
          alt=""
          loading="lazy"
        />
      ))}
      <div>
        <Signature className="trail-signature" />
        <h2>
          Everyday <em>frames</em>
        </h2>
        <a href="/off-track">Open After Hours ↗</a>
      </div>
    </section>
  );
}
