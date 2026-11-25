"use client";
import { useEffect, useRef } from "react";
import { Signature } from "@/components/layout/signature";

type ReelStop = {
  chapter: string;
  subtitle: string;
  src: string;
  alt: string;
  size: "large" | "compact" | "tall";
  vAlign: "top" | "mid" | "bottom";
  href: string;
};

const REEL_STOPS: ReelStop[] = [
  {
    chapter: "By the river",
    subtitle: "Evening rides along the water in Shanghai.",
    src: "/media/ride-water.jpg",
    alt: "Evening light on the river",
    size: "tall",
    vAlign: "mid",
    href: "#cycling",
  },
  {
    chapter: "In the kitchen",
    subtitle: "Checking the pastries and cooking together.",
    src: "/media/kitchen-pastries.jpg",
    alt: "Checking pastries in the kitchen",
    size: "large",
    vAlign: "top",
    href: "#cooking",
  },
  {
    chapter: "Cut & folded",
    subtitle: "Kirigami structures and paper craft.",
    src: "/media/kirigami-cut-structure.jpg",
    alt: "Opened kirigami paper structure",
    size: "compact",
    vAlign: "bottom",
    href: "#paper-craft",
  },
  {
    chapter: "Erhu practice",
    subtitle: "Three years playing erhu as an amateur.",
    src: "/media/erhu-bow.webp",
    alt: "Drawing the bow across the erhu",
    size: "large",
    vAlign: "mid",
    href: "#music",
  },
  {
    chapter: "Onstage",
    subtitle: "Hosting school events and curtain calls.",
    src: "/media/school-curtain-call.webp",
    alt: "Curtain call onstage with fellow students",
    size: "compact",
    vAlign: "top",
    href: "#asb-events",
  },
  {
    chapter: "Yale · Summer 2025",
    subtitle: "Reading rooms and evenings out at YYGS.",
    src: "/media/yygs-reading.webp",
    alt: "Reading room at Yale",
    size: "tall",
    vAlign: "bottom",
    href: "#yygs",
  },
];

export function OffTrackHeroMorph() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    function update() {
      frame = 0;
      const rect = el!.getBoundingClientRect();
      // Progress 0 at top -> 1 as hero scrolls up past 420px
      const p = Math.max(0, Math.min(1, (160 - rect.top) / 420));
      el!.style.setProperty("--morph", p.toFixed(4));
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
    <div ref={ref} className="offtrack-hero-morph">
      <img
        className="index-banner morph-base"
        src="/media/offtrack-xpan-hero.webp"
        alt="Late-afternoon sun through campus trees over the curved amphitheater steps."
      />
      <img
        className="index-banner morph-alt"
        src="/media/erhu-music.webp"
        alt=""
        aria-hidden="true"
      />
    </div>
  );
}

export function OffTrackReel() {
  const outerRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const track = trackRef.current;
    if (!outer || !track) return;

    const cards = Array.from(
      track.querySelectorAll<HTMLElement>(".ot-reel-stop"),
    );

    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      matchMedia("(max-width: 780px)").matches
    ) {
      track.style.transform = "none";
      cards.forEach((c) => c.style.setProperty("--focus", "1"));
      return;
    }

    let frame = 0;
    function update() {
      frame = 0;
      const rect = outer!.getBoundingClientRect();
      const scrollSpan = outer!.offsetHeight - window.innerHeight;
      if (scrollSpan <= 0) return;

      const progress = Math.max(0, Math.min(1, -rect.top / scrollSpan));
      const maxShift = Math.max(
        0,
        track!.scrollWidth - window.innerWidth + 144,
      );
      track!.style.transform = `translate3d(${(-progress * maxShift).toFixed(1)}px, 0, 0)`;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      // Dynamic focal scaling ("turns small" as cards move away from center)
      const vwCenter = window.innerWidth * 0.5;
      cards.forEach((card) => {
        const cr = card.getBoundingClientRect();
        const cardCenter = cr.left + cr.width * 0.5;
        const dist = Math.abs(cardCenter - vwCenter) / (window.innerWidth * 0.65);
        const focus = Math.max(0, Math.min(1, 1 - dist));
        card.style.setProperty("--focus", focus.toFixed(3));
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
    <section
      ref={outerRef}
      className="ot-reel-section"
      aria-label="Personal projects horizontal gallery"
    >
      <div className="ot-reel-sticky">
        <div className="ot-reel-top">
          <div className="ot-reel-title">
            <small>Scroll to swipe{" // "}After Hours</small>
            <h2>
              Personal <em>projects</em>
            </h2>
          </div>
          <div className="ot-reel-bar" aria-hidden="true">
            <span ref={barRef} />
          </div>
        </div>

        <div ref={trackRef} className="ot-reel-track">
          <div className="ot-reel-intro">
            <Signature className="ot-reel-sig" />
            <p>
              Away from the lab and competition rooms—rides by the river,
              cooking, ink &amp; paper, erhu, and evenings with friends.
            </p>
            <span className="ot-pine-dot" aria-hidden="true" />
          </div>

          {REEL_STOPS.map((stop) => (
            <a
              key={stop.chapter}
              href={stop.href}
              className={`ot-reel-stop ot-size-${stop.size} ot-align-${stop.vAlign}`}
            >
              <div className="ot-stop-head">
                <span className="ot-pine-dot" aria-hidden="true" />
                <h3>{stop.chapter}</h3>
                <p>{stop.subtitle}</p>
              </div>
              <div className="ot-stop-frame">
                <img src={stop.src} alt={stop.alt} loading="lazy" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
