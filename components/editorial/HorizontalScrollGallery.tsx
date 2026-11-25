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

    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      matchMedia("(max-width: 780px)").matches
    ) {
      track.style.transform = "none";
      return;
    }

    let frame = 0;
    function update() {
      frame = 0;
      const rect = outer!.getBoundingClientRect();
      const scrollSpan = outer!.offsetHeight - window.innerHeight;
      if (scrollSpan <= 0) return;
      const progress = Math.max(0, Math.min(1, -rect.top / scrollSpan));
      const maxShift = Math.max(0, track!.scrollWidth - window.innerWidth + 144);
      track!.style.transform = `translate3d(${(-progress * maxShift).toFixed(1)}px, 0, 0)`;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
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
