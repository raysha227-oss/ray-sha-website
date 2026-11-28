"use client";
import { useEffect, useRef } from "react";
import { Signature } from "@/components/layout/signature";
import { subscribeScroll } from "@/lib/scroll-bus";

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
    const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");

    let targetProgress = 0;
    let curProgress = 0;
    let initialized = false;
    let rafId = 0;
    let lastTime = 0;

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
    }

    function applyLit(progress: number) {
      const count = Math.max(1, lineEls.length);
      for (let i = 0; i < lineEls.length; i++) {
        const start = (i / count) * 0.68;
        const end = start + 0.32;
        const lit = Math.max(
          0,
          Math.min(1, (progress - start) / (end - start)),
        );
        lineEls[i].style.setProperty("--lit", lit.toFixed(3));
      }
    }

    function applyReduced() {
      stopLoop();
      initialized = false;
      for (let i = 0; i < lineEls.length; i++) {
        lineEls[i].style.setProperty("--lit", "1");
      }
    }

    function tick(now: number) {
      if (mqReduce.matches) {
        applyReduced();
        return;
      }
      const dt = lastTime
        ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
        : 1 / 60;
      lastTime = now;

      const ease = 1 - Math.exp(-10 * dt);
      curProgress += (targetProgress - curProgress) * ease;

      if (Math.abs(targetProgress - curProgress) > 0.001) {
        applyLit(curProgress);
        rafId = requestAnimationFrame(tick);
      } else {
        curProgress = targetProgress;
        applyLit(curProgress);
        rafId = 0;
        lastTime = 0;
      }
    }

    function syncTarget() {
      if (mqReduce.matches) {
        applyReduced();
        return;
      }
      const rect = section!.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      targetProgress = Math.max(
        0,
        Math.min(1, (vh * 0.85 - rect.top) / (vh * 0.72 + rect.height * 0.35)),
      );

      if (!initialized) {
        initialized = true;
        curProgress = targetProgress;
        applyLit(curProgress);
      } else if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    }

    function onReduceChange() {
      if (mqReduce.matches) {
        applyReduced();
      } else {
        initialized = false;
        syncTarget();
      }
    }

    syncTarget();
    const unsubScroll = subscribeScroll(syncTarget);
    addEventListener("resize", syncTarget);
    mqReduce.addEventListener("change", onReduceChange);

    return () => {
      stopLoop();
      unsubScroll();
      removeEventListener("resize", syncTarget);
      mqReduce.removeEventListener("change", onReduceChange);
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
