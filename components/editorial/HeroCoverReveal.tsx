"use client";
import { useEffect, useRef, useState } from "react";

const NODES = 6;
const SPEEDS = [0.28, 0.21, 0.16, 0.12, 0.09, 0.07];
const RADII = [250, 215, 180, 150, 120, 95];

export function HeroCoverReveal() {
  const ref = useRef<HTMLButtonElement>(null);
  const spanRef = useRef<HTMLSpanElement>(null);
  const [peek, setPeek] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const span = spanRef.current;
    if (!el || !span) return;

    let tx = 0;
    let ty = 0;
    let scale = 0;
    let target = 0;
    let frame = 0;
    let timer = 0;
    const pts = Array.from({ length: NODES }, () => ({ x: 0, y: 0 }));

    function renderMask() {
      if (scale <= 0.008) {
        span!.style.opacity = "0";
        span!.style.webkitMaskImage = "none";
        span!.style.maskImage = "none";
        return;
      }
      const layers = pts
        .map((p, i) => {
          const r = Math.round(RADII[i] * scale);
          return `radial-gradient(circle ${r}px at ${p.x.toFixed(1)}px ${p.y.toFixed(1)}px, #000 0%, #000 54%, transparent 100%)`;
        })
        .join(", ");
      span!.style.opacity = Math.min(1, scale * 1.15).toFixed(3);
      span!.style.webkitMaskImage = layers;
      span!.style.maskImage = layers;
    }

    function draw() {
      scale += (target - scale) * 0.13;
      for (let i = 0; i < NODES; i++) {
        const goal = i === 0 ? { x: tx, y: ty } : pts[i - 1];
        pts[i].x += (goal.x - pts[i].x) * SPEEDS[i];
        pts[i].y += (goal.y - pts[i].y) * SPEEDS[i];
      }
      renderMask();
      if (target || scale > 0.008) {
        frame = requestAnimationFrame(draw);
      } else {
        scale = 0;
        renderMask();
        frame = 0;
      }
    }

    function hide() {
      target = 0;
      if (!frame && scale > 0.008) {
        frame = requestAnimationFrame(draw);
      }
    }

    function move(e: PointerEvent) {
      if (
        e.pointerType !== "mouse" ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }
      const box = el!.getBoundingClientRect();
      tx = e.clientX - box.left;
      ty = e.clientY - box.top;
      if (!frame && scale < 0.01) {
        pts.forEach((p) => {
          p.x = tx;
          p.y = ty;
        });
      }
      target = 1;
      if (!frame) {
        frame = requestAnimationFrame(draw);
      }
      clearTimeout(timer);
      timer = window.setTimeout(hide, 950);
    }

    // Subtle scroll-linked hero parallax
    const section = el.closest<HTMLElement>(".portrait-cover");
    let scrollFrame = 0;
    function updateScroll() {
      scrollFrame = 0;
      if (
        !section ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }
      const rect = section.getBoundingClientRect();
      const progress = Math.max(
        0,
        Math.min(1, -rect.top / Math.max(1, rect.height)),
      );
      section.style.setProperty("--hero-p", progress.toFixed(4));
    }
    function queueScroll() {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
    }
    updateScroll();

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", hide);
    addEventListener("scroll", queueScroll, { passive: true });
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", hide);
      removeEventListener("scroll", queueScroll);
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(scrollFrame);
    };
  }, []);

  return (
    <button
      ref={ref}
      type="button"
      className="hero-peek"
      aria-label="Peek at alternate portrait"
      aria-pressed={peek}
      onClick={() => setPeek((prev) => !prev)}
    >
      <span ref={spanRef}>
        <img
          src="/media/ray-portrait.webp"
          alt="Alternate smiling portrait of Ray"
        />
      </span>
    </button>
  );
}

export function DeckMotion() {
  useEffect(() => {
    const deck = document.querySelector<HTMLElement>(".candid-deck");
    if (!deck) return;
    let frame = 0;
    function draw() {
      frame = 0;
      const box = deck!.getBoundingClientRect();
      const p = Math.max(
        0,
        Math.min(1, (innerHeight - box.top) / (innerHeight * 0.75)),
      );
      deck!.style.setProperty("--fan", String(p));
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    draw();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, []);
  return null;
}
