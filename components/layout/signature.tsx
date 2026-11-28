"use client";
import { useEffect, useRef } from "react";

export function Signature({ className = "" }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const drawnRef = useRef(false);
  const isScrollStroke = className.split(/\s+/).includes("scroll-stroke");

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !isScrollStroke) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

    function showImmediately() {
      drawnRef.current = true;
      svg!.classList.remove("is-armed");
      svg!.classList.add("is-drawn");
    }

    if (
      drawnRef.current ||
      reducedMotion.matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      showImmediately();
      return;
    }

    let rafId = 0;
    let cancelled = false;

    const initialRect = svg.getBoundingClientRect();
    if (initialRect.bottom <= 0) {
      showImmediately();
      return;
    }

    svg.classList.add("is-armed");

    function triggerDraw() {
      if (drawnRef.current) return;
      drawnRef.current = true;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        if (!cancelled) {
          svg!.classList.add("is-drawn");
        }
      });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (
            entry.isIntersecting ||
            entry.boundingClientRect.top < window.innerHeight
          ) {
            observer.unobserve(svg);
            triggerDraw();
            break;
          }
        }
      },
      { threshold: 0.05 },
    );

    observer.observe(svg);

    function onMotionChange() {
      if (reducedMotion.matches) {
        observer.disconnect();
        cancelAnimationFrame(rafId);
        showImmediately();
      }
    }

    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      cancelled = true;
      observer.disconnect();
      cancelAnimationFrame(rafId);
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, [className, isScrollStroke]);

  return (
    <svg
      ref={svgRef}
      className={className ? `signature ${className}` : "signature"}
      viewBox="0 0 420 210"
      aria-hidden="true"
      focusable="false"
    >
      <path
        pathLength="1"
        d="M66 92 C66 77 167 16 193 31 C224 48 41 167 36 144 C32 125 139 79 159 141 M145 46 Q107 90 14 197 Q35 154 98 88 M307 12 C292 0 206 60 207 70 C210 86 302 68 302 97 C302 119 147 196 136 181 C142 157 267 110 378 94 M400 112 l2 2"
      />
    </svg>
  );
}
