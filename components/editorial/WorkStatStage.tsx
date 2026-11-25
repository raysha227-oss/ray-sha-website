"use client";
import { useEffect, useRef, useState } from "react";

const STATS = [
  {
    value: 3,
    pad: 2,
    label: "Core builds",
    detail: "Kirigami robot · Sensor array · Pesticide study",
    photo: "sensors-11.jpg",
  },
  {
    value: 14,
    pad: 2,
    label: "Field tests",
    detail: "River sampling, air monitoring & classroom audits",
    photo: "eclub-field-setup.jpg",
  },
  {
    value: 26,
    pad: 2,
    label: "Published articles",
    detail: "School TV, Portrait & public reporting",
    photo: "tv-filming-close.jpg",
  },
] as const;

const TRAIL_PHOTOS = [
  "sampler-0.jpg",
  "sensors-11.jpg",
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
  const prevPos = useRef<{ x: number; y: number } | null>(null);
  const distRef = useRef(0);
  const nextIdx = useRef(0);
  const [counts, setCounts] = useState<number[]>(STATS.map((s) => s.value));
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const hasCounted = useRef(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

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
          setCounts(STATS.map((s) => Math.max(1, Math.round(s.value * eased))));
          if (t < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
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
    if (last && distRef.current < 85) return;
    distRef.current = 0;

    const idx = nextIdx.current++;
    const plates =
      e.currentTarget.querySelectorAll<HTMLImageElement>(".stat-trail-plate");
    const plate = plates[idx % plates.length];
    if (!plate) return;

    const bounds = e.currentTarget.getBoundingClientRect();
    const rx = x - bounds.left;
    const ry = y - bounds.top;
    const angle = ((idx % 5) - 2) * 3.2;
    const base = `translate(${rx}px, ${ry}px) translate(-50%, -50%) rotate(${angle}deg)`;

    plate.style.zIndex = String(10 + (idx % 20));
    plate.getAnimations().forEach((a) => a.cancel());
    plate.animate(
      [
        { opacity: 0, transform: `${base} scale(0.84)` },
        { opacity: 1, transform: `${base} scale(1)`, offset: 0.16 },
        { opacity: 1, transform: `${base} scale(1)`, offset: 0.68 },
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
          <button
            key={stat.label}
            type="button"
            className="stat-stage-cell"
            aria-pressed={activeIndex === i}
            onClick={() => setActiveIndex((prev) => (prev === i ? null : i))}
          >
            <b>{String(counts[i]).padStart(stat.pad, "0")}</b>
            <small>{stat.label}</small>
            <span>{stat.detail}</span>
          </button>
        ))}
      </div>

      <p className="stat-stage-hint" aria-hidden="true">
        Move cursor across numbers or tap a metric to preview field frames
      </p>

      {activeIndex !== null && (
        <div className="stat-stage-preview" aria-live="polite">
          <img
            src={`/media/${STATS[activeIndex].photo}`}
            alt={STATS[activeIndex].detail}
          />
          <small>
            {String(STATS[activeIndex].value).padStart(2, "0")}
            {" // "}
            {STATS[activeIndex].label}
          </small>
        </div>
      )}
    </section>
  );
}
