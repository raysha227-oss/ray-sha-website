"use client";
import { useEffect, useRef } from "react";
import { Signature } from "@/components/layout/signature";

const DEFAULT_LINES: React.ReactNode[] = [
  <span key="d1">
    Technology is <em>not</em> a magic wand
  </span>,
  <span key="d2">
    to fix <em>politics</em>. But by designing
  </span>,
  <span key="d3">
    <em>correct systems</em> that are cheaper/easier,
  </span>,
  <span key="d4">
    we lower the <em>economic friction</em>
  </span>,
  <span key="d5">
    of doing the <em>right thing</em>.
  </span>,
];

export function KineticManifesto({
  kicker = "Design premise // Systems & friction",
  lines = DEFAULT_LINES,
}: {
  kicker?: string;
  lines?: React.ReactNode[];
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const lineEls = Array.from(
      section.querySelectorAll<HTMLElement>(".manifesto-line"),
    );

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      lineEls.forEach((line) => line.style.setProperty("--lit", "1"));
      return;
    }

    let frame = 0;
    function update() {
      frame = 0;
      const rect = section!.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const progress = Math.max(
        0,
        Math.min(1, (vh * 0.85 - rect.top) / (vh * 0.72 + rect.height * 0.35)),
      );
      const count = lineEls.length;
      lineEls.forEach((line, i) => {
        const start = (i / count) * 0.68;
        const end = start + 0.32;
        const lit = Math.max(
          0,
          Math.min(1, (progress - start) / (end - start)),
        );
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
        <small>{kicker}</small>
      </div>
      <blockquote>
        {lines.map((content, i) => (
          <span key={i} className="manifesto-line">
            {content}
          </span>
        ))}
      </blockquote>
    </section>
  );
}
