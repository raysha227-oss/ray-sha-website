"use client";
import { useEffect, useRef } from "react";

export type HorizontalReelItem = {
  year: string;
  tag: string;
  photo: {
    src: string;
    alt: string;
    caption?: string;
  };
};

export function HorizontalScrollGallery({
  kicker = "Field & competition reel",
  heading = "Highlights across four years",
  items,
}: {
  kicker?: string;
  heading?: string;
  items: HorizontalReelItem[];
}) {
  const outerRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const track = trackRef.current;
    if (!outer || !track) return;

    const cards = Array.from(
      track.querySelectorAll<HTMLElement>(".hscroll-card"),
    );

    const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
    const mqMobile = matchMedia("(max-width: 780px)");

    function resetStatic() {
      outer!.style.height = "";
      track!.style.transform = "none";
      cards.forEach((c) => c.style.setProperty("--focus", "1"));
      if (barRef.current) barRef.current.style.transform = "scaleX(1)";
    }

    if (mqReduce.matches || mqMobile.matches) {
      resetStatic();
      return;
    }

    let frame = 0;
    function update() {
      frame = 0;
      if (mqReduce.matches || mqMobile.matches) {
        resetStatic();
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const trackWidth = track!.scrollWidth;

      const startX = Math.round(vw * 0.16);
      const endMargin = Math.max(48, Math.round(vw * 0.06));
      const endX = Math.min(0, vw - trackWidth - endMargin);
      const totalShift = Math.max(0, startX - endX);

      const desiredHeight = Math.round(vh + Math.max(vh * 0.6, totalShift * 0.85));
      if (Math.abs(outer!.offsetHeight - desiredHeight) > 4) {
        outer!.style.height = `${desiredHeight}px`;
      }

      const rect = outer!.getBoundingClientRect();
      const scrollSpan = Math.max(1, desiredHeight - vh);
      const progress = Math.max(0, Math.min(1, -rect.top / scrollSpan));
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
    update();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, []);

  return (
    <section
      ref={outerRef}
      className="hscroll-section"
      aria-label={heading}
    >
      <div className="hscroll-sticky">
        <div className="hscroll-head">
          <div>
            <small>{kicker}</small>
            <h2>{heading}</h2>
          </div>
          <div className="hscroll-progress" aria-hidden="true">
            <span ref={barRef} />
          </div>
        </div>

        <div ref={trackRef} className="hscroll-track">
          {items.map((item, i) => (
            <figure
              key={item.photo.src}
              className={`hscroll-card ${i % 2 === 1 ? "hscroll-offset" : ""}`}
            >
              <div className="hscroll-meta">
                <small>{item.tag}</small>
                <small>{item.year}</small>
              </div>
              <div className="hscroll-media">
                <img
                  src={item.photo.src}
                  alt={item.photo.alt}
                  loading="lazy"
                />
              </div>
              <figcaption>{item.photo.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
