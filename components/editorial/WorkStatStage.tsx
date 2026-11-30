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
  const plateRefs = useRef<(HTMLImageElement | null)[]>([]);
  const canTrailRef = useRef(false);
  const prevPos = useRef<{ x: number; y: number; t: number } | null>(null);
  const velRef = useRef({ vx: 0, vy: 0 });
  const distRef = useRef(0);
  const nextIdx = useRef(0);
  const zCounterRef = useRef(10);
  const hasCounted = useRef(false);

  useEffect(() => {
    const mqTrail = matchMedia(
      "(hover: hover) and (prefers-reduced-motion: no-preference)",
    );
    const syncTrail = () => {
      canTrailRef.current = mqTrail.matches;
    };
    syncTrail();
    mqTrail.addEventListener("change", syncTrail);

    const el = stageRef.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => {
        mqTrail.removeEventListener("change", syncTrail);
      };
    }

    // Avoid jarring jump-down flash if the stat strip is already visible on initial load.
    const initialRect = el.getBoundingClientRect();
    if (initialRect.top < window.innerHeight * 0.96) {
      hasCounted.current = true;
      return () => {
        mqTrail.removeEventListener("change", syncTrail);
      };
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
      mqTrail.removeEventListener("change", syncTrail);
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse" || !canTrailRef.current) {
      return;
    }
    const { clientX: x, clientY: y } = e;
    const now = performance.now();
    const last = prevPos.current;
    prevPos.current = { x, y, t: now };
    if (last) {
      const dt = Math.max(0.008, (now - last.t) / 1000);
      const instVx = Math.max(-2400, Math.min(2400, (x - last.x) / dt));
      const instVy = Math.max(-2400, Math.min(2400, (y - last.y) / dt));
      velRef.current.vx = velRef.current.vx * 0.55 + instVx * 0.45;
      velRef.current.vy = velRef.current.vy * 0.55 + instVy * 0.45;
      distRef.current += Math.hypot(x - last.x, y - last.y);
    }
    if (last && distRef.current < 80) return;
    distRef.current = 0;

    const idx = nextIdx.current++;
    const plate = plateRefs.current[idx % TRAIL_PHOTOS.length];
    if (!plate) return;

    const bounds = e.currentTarget.getBoundingClientRect();
    const minX = Math.min(70, bounds.width * 0.5);
    const maxX = Math.max(minX, bounds.width - 70);
    const minY = Math.min(60, bounds.height * 0.5);
    const maxY = Math.max(minY, bounds.height - 60);
    const rx = Math.max(minX, Math.min(maxX, x - bounds.left));
    const ry = Math.max(minY, Math.min(maxY, y - bounds.top));

    const { vx, vy } = velRef.current;
    const endX = Math.max(minX, Math.min(maxX, rx + vx * 0.04));
    const endY = Math.max(minY, Math.min(maxY, ry + vy * 0.04));
    const midX = (rx + endX) * 0.5;
    const midY = (ry + endY) * 0.5;
    const angle = Math.max(-7, Math.min(7, vx * 0.015));

    const startBase = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${(angle * 0.5).toFixed(2)}deg)`;
    const midBase = `translate3d(${midX.toFixed(1)}px, ${midY.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${angle.toFixed(2)}deg)`;
    const endBase = `translate3d(${endX.toFixed(1)}px, ${endY.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${(angle * 0.85).toFixed(2)}deg)`;

    zCounterRef.current += 1;
    plate.style.zIndex = String(zCounterRef.current);
    plate.getAnimations().forEach((a) => a.cancel());
    plate.animate(
      [
        { opacity: 0, transform: `${startBase} scale(0.84)` },
        { opacity: 1, transform: `${midBase} scale(1)`, offset: 0.16 },
        { opacity: 1, transform: `${endBase} scale(1)`, offset: 0.7 },
        { opacity: 0, transform: `${endBase} scale(0.94)` },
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
        velRef.current = { vx: 0, vy: 0 };
        distRef.current = 0;
      }}
    >
      <div className="stat-trail-layer" aria-hidden="true">
        {TRAIL_PHOTOS.map((name, i) => (
          <img
            key={name}
            ref={(el) => {
              plateRefs.current[i] = el;
            }}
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
