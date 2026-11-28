"use client";
import { useEffect, useRef, type ReactNode } from "react";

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

    function resetStatic() {
      outer!.style.height = "";
      track!.style.transform = "none";
      cards.forEach((c) => c.style.setProperty("--focus", "1"));
      if (barRef.current) barRef.current.style.transform = "scaleX(1)";
    }

    let frame = 0;

    function update() {
      frame = 0;
      if (mqReduce.matches || mqMobile.matches) {
        resetStatic();
        return;
      }

      const vw = outer!.clientWidth || window.innerWidth;
      const vh = Math.max(360, window.innerHeight - STICKY_OFFSET);
      const trackWidth = track!.scrollWidth;

      // Stage cards slightly right so scrolling down glides them in smoothly
      const startX = Math.round(vw * 0.12);
      const endMargin = Math.max(48, Math.round(vw * 0.06));
      const endX = Math.min(0, vw - trackWidth - endMargin);
      const totalShift = Math.max(0, startX - endX);

      // Brisk 0.55x vertical-to-horizontal ratio avoids multi-thousand-pixel scroll marathons
      const desiredHeight = Math.round(
        vh + Math.max(vh * 0.45, totalShift * 0.55),
      );
      if (Math.abs(outer!.offsetHeight - desiredHeight) > 4) {
        outer!.style.height = `${desiredHeight}px`;
      }

      const rect = outer!.getBoundingClientRect();
      const scrollSpan = Math.max(1, desiredHeight - vh);
      const progress = Math.max(
        0,
        Math.min(1, (STICKY_OFFSET - rect.top) / scrollSpan),
      );
      const currentX = startX - progress * totalShift;

      track!.style.transform = `translate3d(${currentX.toFixed(1)}px, 0, 0)`;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      const vwCenter = vw * 0.5;
      cards.forEach((card) => {
        const cr = card.getBoundingClientRect();
        const cardCenter = cr.left + cr.width * 0.5;
        const dist = Math.abs(cardCenter - vwCenter) / (vw * 0.65);
        const focus = Math.max(0, Math.min(1, 1 - dist));
        card.style.setProperty("--focus", focus.toFixed(3));
      });
    }

    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const ro = new ResizeObserver(queue);
    ro.observe(track);
    ro.observe(outer);
    update();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    mqReduce.addEventListener("change", queue);
    mqMobile.addEventListener("change", queue);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      mqReduce.removeEventListener("change", queue);
      mqMobile.removeEventListener("change", queue);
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
