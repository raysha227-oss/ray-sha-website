"use client";
import { useEffect, useRef } from "react";
import { Signature } from "@/components/layout/signature";

const LINES = [
  <>
    Technology is <em>not</em> a magic wand
  </>,
  <>
    to fix <em>politics</em>. But by designing
  </>,
  <>
    <em>correct systems</em> that are cheaper/easier,
  </>,
  <>
    we lower the <em>economic friction</em>
  </>,
  <>
    of doing the <em>right thing</em>.
  </>,
];

export function KineticManifesto() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const lines = Array.from(
      section.querySelectorAll<HTMLElement>(".manifesto-line"),
    );

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      lines.forEach((line) => line.style.setProperty("--lit", "1"));
      return;
    }

    let frame = 0;
    function update() {
      frame = 0;
      const rect = section!.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // Progress 0 as section enters bottom of viewport, 1 as center passes upper third
      const progress = Math.max(
        0,
        Math.min(1, (vh * 0.85 - rect.top) / (vh * 0.72 + rect.height * 0.35)),
      );
      const count = lines.length;
      lines.forEach((line, i) => {
        const start = (i / count) * 0.68;
        const end = start + 0.32;
        const lit = Math.max(0, Math.min(1, (progress - start) / (end - start)));
        line.style.setProperty("--lit", lit.toFixed(3));
      });
    }

    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, []);

  return (
    <section ref={ref} className="motto kinetic-manifesto">
      <div className="manifesto-head">
        <Signature className="manifesto-sig" />
        <small>Design premise{" // "}Systems &amp; friction</small>
      </div>
      <blockquote>
        {LINES.map((content, i) => (
          <span key={i} className="manifesto-line">
            {content}
          </span>
        ))}
      </blockquote>
    </section>
  );
}
