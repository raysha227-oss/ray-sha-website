"use client";
import { useEffect, useRef, type ReactNode } from "react";

import { subscribeScroll } from "@/lib/scroll-bus";

const STICKY_OFFSET = 64;

export function HorizontalScrollStage({
  id,
  kicker,
  heading,
  accentHeading,
  ariaLabel,
  className = "",
  children,
}: {
  id?: string;
  kicker?: string;
  heading: string;
  accentHeading?: string;
  ariaLabel?: string;
  className?: string;
  children: ReactNode;
}) {
  const outerRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const track = trackRef.current;
    if (!outer || !track) return;

    const cards = Array.from(
      track.querySelectorAll<HTMLElement>(".hstage-card"),
    );

    const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
    const mqMobile = matchMedia("(max-width: 780px)");

    let vw = window.innerWidth;
    let vwCenter = vw * 0.5;
    let startX = 0;
    let totalShift = 0;
    let scrollSpan = 1;
    let trackBaseLeft = 0;
    let cardCenters: number[] = [];

    let targetProgress = 0;
    let targetX = 0;
    let curX = 0;
    let initialized = false;
    let rafId = 0;
    let measureRaf = 0;
    let lastTime = 0;

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
    }

    function resetStatic() {
      stopLoop();
      initialized = false;
      outer!.style.height = "";
      track!.style.transform = "none";
      for (let i = 0; i < cards.length; i++) {
        cards[i].style.setProperty("--focus", "1");
      }
      if (barRef.current) barRef.current.style.transform = "scaleX(1)";
    }

    function applyVisuals(x: number, progress: number) {
      track!.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      const invRadius = 1 / Math.max(1, vw * 0.65);
      for (let i = 0; i < cards.length; i++) {
        const screenCenter = trackBaseLeft + (cardCenters[i] ?? 0) + x;
        const dist = Math.abs(screenCenter - vwCenter) * invRadius;
        const focus = Math.max(0, Math.min(1, 1 - dist));
        cards[i].style.setProperty("--focus", focus.toFixed(3));
      }
    }

    function tick(now: number) {
      if (mqReduce.matches || mqMobile.matches) {
        stopLoop();
        return;
      }
      const dt = lastTime
        ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
        : 1 / 60;
      lastTime = now;

      const ease = 1 - Math.exp(-9 * dt);
      curX += (targetX - curX) * ease;

      const curProgress =
        totalShift > 0
          ? Math.max(0, Math.min(1, (startX - curX) / totalShift))
          : targetProgress;

      if (Math.abs(targetX - curX) > 0.25) {
        applyVisuals(curX, curProgress);
        rafId = requestAnimationFrame(tick);
      } else {
        curX = targetX;
        applyVisuals(curX, targetProgress);
        rafId = 0;
        lastTime = 0;
      }
    }

    function syncTarget() {
      if (mqReduce.matches || mqMobile.matches) return;
      const rectTop = outer!.getBoundingClientRect().top;
      targetProgress = Math.max(
        0,
        Math.min(1, (STICKY_OFFSET - rectTop) / scrollSpan),
      );
      targetX = startX - targetProgress * totalShift;

      if (!initialized) {
        initialized = true;
        curX = targetX;
        applyVisuals(curX, targetProgress);
      } else if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    }

    function measure() {
      measureRaf = 0;
      if (mqReduce.matches || mqMobile.matches) {
        resetStatic();
        return;
      }

      vw = outer!.clientWidth || window.innerWidth;
      vwCenter = vw * 0.5;
      const vh = Math.max(360, window.innerHeight - STICKY_OFFSET);
      const trackWidth = track!.scrollWidth;

      // Stage cards slightly right so scrolling down glides them in smoothly
      startX = Math.round(vw * 0.12);
      const endMargin = Math.max(48, Math.round(vw * 0.06));
      const endX = Math.min(0, vw - trackWidth - endMargin);
      totalShift = Math.max(0, startX - endX);

      // Brisk 0.55x vertical-to-horizontal ratio avoids multi-thousand-pixel scroll marathons
      const desiredHeight = Math.round(
        vh + Math.max(vh * 0.45, totalShift * 0.55),
      );
      if (Math.abs(outer!.offsetHeight - desiredHeight) > 4) {
        outer!.style.height = `${desiredHeight}px`;
      }
      scrollSpan = Math.max(1, desiredHeight - vh);
      trackBaseLeft = track!.offsetLeft;
      cardCenters = cards.map(
        (card) => card.offsetLeft + card.offsetWidth * 0.5,
      );

      syncTarget();
    }

    function scheduleMeasure() {
      if (!measureRaf) measureRaf = requestAnimationFrame(measure);
    }

    const ro = new ResizeObserver(scheduleMeasure);
    ro.observe(track);
    measure();

    const unsubScroll = subscribeScroll(syncTarget);
    addEventListener("resize", scheduleMeasure);
    mqReduce.addEventListener("change", scheduleMeasure);
    mqMobile.addEventListener("change", scheduleMeasure);

    return () => {
      stopLoop();
      if (measureRaf) cancelAnimationFrame(measureRaf);
      ro.disconnect();
      unsubScroll();
      removeEventListener("resize", scheduleMeasure);
      mqReduce.removeEventListener("change", scheduleMeasure);
      mqMobile.removeEventListener("change", scheduleMeasure);
    };
  }, []);

  return (
    <section
      id={id}
      ref={outerRef}
      className={`hstage-section ${className}`.trim()}
      aria-label={ariaLabel ?? heading}
    >
      <div className="hstage-sticky">
        <div className="hstage-top">
          <div className="hstage-title">
            {kicker && <small>{kicker}</small>}
            <h2>
              {heading}
              {accentHeading ? (
                <>
                  {" "}
                  <em>{accentHeading}</em>
                </>
              ) : null}
            </h2>
          </div>
          <div className="hstage-bar" aria-hidden="true">
            <span ref={barRef} />
          </div>
        </div>
        <div ref={trackRef} className="hstage-track">
          {children}
        </div>
      </div>
    </section>
  );
}
