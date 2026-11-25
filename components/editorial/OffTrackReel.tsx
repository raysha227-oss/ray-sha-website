"use client";
import { useEffect, useRef } from "react";
import { Signature } from "@/components/layout/signature";

type ScatterCard = {
  id: string;
  label: string;
  tag: string;
  src: string;
  alt: string;
  href: string;
  colStart: number;
  colSpan: number;
  offsetY: number;
  ratio: "3/4" | "4/3" | "16/10";
  speed: number;
  tilt: number;
  objPos?: string;
};

// Deterministic seeded scatter across a 12-column editorial canvas.
// Every photo is exclusively owned by /off-track and verified high-res.
const SCATTER_CARDS: ScatterCard[] = [
  {
    id: "ride-water",
    label: "By the river",
    tag: "RIDES · SHANGHAI",
    src: "/media/ride-water.jpg",
    alt: "Stopping by the water along a cycling route",
    href: "#cycling",
    colStart: 1,
    colSpan: 4,
    offsetY: 0,
    ratio: "3/4",
    speed: -0.06,
    tilt: -0.8,
  },
  {
    id: "erhu-bow",
    label: "Erhu practice",
    tag: "MUSIC · 3 YEARS",
    src: "/media/erhu-bow.webp",
    alt: "Drawing the bow across the erhu",
    href: "#music",
    colStart: 6,
    colSpan: 3,
    offsetY: 64,
    ratio: "3/4",
    speed: 0.08,
    tilt: 0.9,
    objPos: "50% 20%",
  },
  {
    id: "pastry-tray",
    label: "In the kitchen",
    tag: "COOKING",
    src: "/media/pastry-tray.jpg",
    alt: "Fresh pastries arranged on a baking tray",
    href: "#cooking",
    colStart: 10,
    colSpan: 3,
    offsetY: -18,
    ratio: "3/4",
    speed: -0.04,
    tilt: -0.6,
  },
  {
    id: "tennis-serve",
    label: "Evening rally",
    tag: "TENNIS",
    src: "/media/tennis-serve.webp",
    alt: "Tennis serve in motion on an outdoor court",
    href: "#club-activities",
    colStart: 2,
    colSpan: 5,
    offsetY: 28,
    ratio: "4/3",
    speed: 0.05,
    tilt: 0.5,
  },
  {
    id: "kirigami-go",
    label: "Kirigami field shoot",
    tag: "CRAFT & PHOTO",
    src: "/media/kirigami-go-photoshoot.jpg",
    alt: "Outdoor photoshoot of the kirigami robot",
    href: "#photography",
    colStart: 8,
    colSpan: 4,
    offsetY: -24,
    ratio: "3/4",
    speed: -0.07,
    tilt: -0.7,
  },
  {
    id: "biking-night",
    label: "After dark",
    tag: "RIDES",
    src: "/media/biking-night.jpg",
    alt: "Night cycling path under city trees",
    href: "#cycling",
    colStart: 1,
    colSpan: 4,
    offsetY: 16,
    ratio: "4/3",
    speed: -0.05,
    tilt: 0.6,
  },
  {
    id: "yygs-reading",
    label: "Sterling reading room",
    tag: "YALE · SUMMER 2025",
    src: "/media/yygs-reading.webp",
    alt: "Reading room at Yale during YYGS",
    href: "#yygs",
    colStart: 6,
    colSpan: 3,
    offsetY: -36,
    ratio: "3/4",
    speed: 0.09,
    tilt: -0.9,
  },
  {
    id: "school-curtain",
    label: "Curtain call",
    tag: "ONSTAGE",
    src: "/media/school-curtain-call.webp",
    alt: "Curtain call onstage with fellow students",
    href: "#asb-events",
    colStart: 9,
    colSpan: 4,
    offsetY: 42,
    ratio: "4/3",
    speed: -0.05,
    tilt: 0.7,
  },
  {
    id: "ioniq-sim",
    label: "Sim rig & drivetrain",
    tag: "CARS",
    src: "/media/ioniq-sim-driving.jpg",
    alt: "Ray testing the IONIQ 5 N sim driving rig",
    href: "#cars",
    colStart: 2,
    colSpan: 4,
    offsetY: -12,
    ratio: "4/3",
    speed: 0.06,
    tilt: -0.5,
  },
  {
    id: "waic-hall",
    label: "WAIC floor",
    tag: "SHANGHAI",
    src: "/media/waic-hall.webp",
    alt: "Walking the World Artificial Intelligence Conference hall",
    href: "#waic",
    colStart: 7,
    colSpan: 5,
    offsetY: 22,
    ratio: "16/10",
    speed: -0.06,
    tilt: 0.4,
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
      // Scroll-driven zoom-out from focal banner (0 at top -> 1 as it scrolls past)
      const p = Math.max(0, Math.min(1, (140 - rect.top) / 480));
      el!.style.setProperty("--zoom", p.toFixed(4));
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
    <div ref={ref} className="offtrack-hero-zoom">
      <div className="offtrack-hero-frame">
        <img
          className="index-banner"
          src="/media/offtrack-xpan-hero.webp"
          alt="Late-afternoon sun through campus trees over the curved amphitheater steps."
          fetchPriority="high"
        />
      </div>
    </div>
  );
}

export function OffTrackReel() {
  const fieldRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const field = fieldRef.current;
    if (!field || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cards = Array.from(
      field.querySelectorAll<HTMLElement>(".ot-scatter-card"),
    );
    let frame = 0;

    function update() {
      frame = 0;
      const vh = window.innerHeight;
      const vw = window.innerWidth;

      // Zoom-out reveal for the collage container as it enters
      const fRect = field!.getBoundingClientRect();
      const enter = Math.max(0, Math.min(1, (vh - fRect.top) / (vh * 0.65)));
      field!.style.setProperty("--collage-zoom", enter.toFixed(4));

      if (vw <= 780) {
        cards.forEach((c) => c.style.setProperty("--py", "0px"));
        return;
      }

      const center = vh * 0.5;
      cards.forEach((card) => {
        const speed = parseFloat(card.dataset.speed || "0");
        const r = card.getBoundingClientRect();
        const delta = r.top + r.height * 0.5 - center;
        const shift = Math.max(-44, Math.min(44, delta * speed));
        card.style.setProperty("--py", `${shift.toFixed(1)}px`);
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
      ref={fieldRef}
      className="ot-scatter-section"
      aria-label="Afterhours scattered collage"
    >
      <div className="ot-scatter-head">
        <div className="ot-scatter-intro">
          <small>After hours{" // "}Shanghai &amp; away</small>
          <h2>
            Personal <em>drift</em>
          </h2>
          <p>
            Away from the lab and competition rooms—rides by the river, cooking,
            ink &amp; paper, erhu, tennis, and evenings with friends.
          </p>
        </div>
        <Signature className="ot-scatter-sig" />
      </div>

      <div className="ot-scatter-field">
        {SCATTER_CARDS.map((card) => (
          <a
            key={card.id}
            href={card.href}
            className="ot-scatter-card"
            data-speed={card.speed}
            style={
              {
                "--col-start": card.colStart,
                "--col-span": card.colSpan,
                "--oy": `${card.offsetY}px`,
                "--ratio": card.ratio,
                "--tilt": `${card.tilt}deg`,
              } as React.CSSProperties
            }
          >
            <div className="ot-scatter-meta">
              <span className="ot-pine-dot" aria-hidden="true" />
              <small>{card.tag}</small>
            </div>
            <div className="ot-scatter-frame">
              <img
                src={card.src}
                alt={card.alt}
                loading="lazy"
                style={
                  card.objPos ? { objectPosition: card.objPos } : undefined
                }
              />
            </div>
            <span className="ot-scatter-label">{card.label}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
