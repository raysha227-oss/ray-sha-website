"use client";
import { useEffect, useRef } from "react";

const STATS = [
  {
    value: 2,
    pad: 2,
    label: "Core builds",
    detail: "Kirigami robot · Pesticide Array",
  },
  {
    value: 14,
    pad: 2,
    label: "Field tests",
    detail: "River sampling, air monitoring & classroom audits",
  },
  {
    value: 26,
    pad: 2,
    label: "Published articles",
    detail: "School TV, Portrait & public reporting",
  },
] as const;

const TRAIL_PHOTOS = [
  "sampler-0.jpg",
  "sensors-14.jpg",
  "eclub-field-setup.jpg",
  "mock-trial-argument.jpg",
  "tv-filming-close.jpg",
  "sampler-4.jpg",
  "sensors-13.jpg",
  "eclub-research-presentation.jpg",
  "ppmt-team.webp",
  "welcome-lights.webp",
] as const;

export function WorkStatStage() {
  const stageRef = useRef<HTMLElement>(null);
  const numRefs = useRef<(HTMLElement | null)[]>([]);
  const prevPos = useRef<{ x: number; y: number } | null>(null);
  const distRef = useRef(0);
  const nextIdx = useRef(0);
  const hasCounted = useRef(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Avoid jarring jump-down flash if the stat strip is already visible on initial load.
    const initialRect = el.getBoundingClientRect();
    if (initialRect.top < window.innerHeight * 0.96) {
      hasCounted.current = true;
      return;
    }

    // Prepare below-the-fold counters at 00 before entry so count-up only ever rises.
    STATS.forEach((stat, i) => {
      const node = numRefs.current[i];
      if (node) node.textContent = "0".repeat(stat.pad);
    });

    let rafId = 0;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasCounted.current) return;
        hasCounted.current = true;
        observer.disconnect();
        const start = performance.now();
        const duration = 720;

        function tick(now: number) {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          STATS.forEach((stat, i) => {
            const node = numRefs.current[i];
            if (!node) return;
            const current =
              t >= 1 ? stat.value : Math.round(stat.value * eased);
            node.textContent = String(current).padStart(stat.pad, "0");
          });
          if (t < 1) {
            rafId = requestAnimationFrame(tick);
          } else {
            rafId = 0;
          }
        }

        rafId = requestAnimationFrame(tick);
      },
      { threshold: 0.25 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    if (
      e.pointerType !== "mouse" ||
      !matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)")
        .matches
    ) {
      return;
    }
    const { clientX: x, clientY: y } = e;
    const last = prevPos.current;
    prevPos.current = { x, y };
    if (last) distRef.current += Math.hypot(x - last.x, y - last.y);
    if (last && distRef.current < 80) return;
    distRef.current = 0;

    const idx = nextIdx.current++;
    const plates =
      e.currentTarget.querySelectorAll<HTMLImageElement>(".stat-trail-plate");
    const plate = plates[idx % plates.length];
    if (!plate) return;

    const bounds = e.currentTarget.getBoundingClientRect();
    const rx = x - bounds.left;
    const ry = y - bounds.top;
    const angle = ((idx % 5) - 2) * 3.4;
    const base = `translate(${rx}px, ${ry}px) translate(-50%, -50%) rotate(${angle}deg)`;

    plate.style.zIndex = String(10 + (idx % 20));
    plate.getAnimations().forEach((a) => a.cancel());
    plate.animate(
      [
        { opacity: 0, transform: `${base} scale(0.84)` },
        { opacity: 1, transform: `${base} scale(1)`, offset: 0.16 },
        { opacity: 1, transform: `${base} scale(1)`, offset: 0.7 },
        { opacity: 0, transform: `${base} scale(0.94)` },
      ],
      { duration: 820, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }

  return (
    <section
      ref={stageRef}
      className="work-stat-stage"
      aria-label="Key metrics"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        prevPos.current = null;
        distRef.current = 0;
      }}
    >
      <div className="stat-trail-layer" aria-hidden="true">
        {TRAIL_PHOTOS.map((name) => (
          <img
            key={name}
            className="stat-trail-plate"
            src={`/media/${name}`}
            alt=""
            loading="lazy"
          />
        ))}
      </div>

      <div className="stat-stage-grid">
        {STATS.map((stat, i) => (
          <div key={stat.label} className="stat-stage-cell">
            <b
              ref={(el) => {
                numRefs.current[i] = el;
              }}
            >
              {String(stat.value).padStart(stat.pad, "0")}
            </b>
            <small>{stat.label}</small>
            <span>{stat.detail}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
