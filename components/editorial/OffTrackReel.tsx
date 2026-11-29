"use client";
import { useEffect, useRef } from "react";
import { Signature } from "@/components/layout/signature";
import { subscribeScroll } from "@/lib/scroll-bus";

type FlipbookFrame = {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  objectPosition: string;
  cutoff: number;
};

const HEADER_HEIGHT = 64;
const DAMPING = 9.0;
const EPSILON = 0.0003;
const SIG_START = 0.84;

// Six sharpest, most visually distinct /off-track frames (zero duplication with Stage 2)
const FLIPBOOK_FRAMES: readonly FlipbookFrame[] = [
  {
    id: "tennis-serve",
    src: "/media/tennis-serve.webp",
    alt: "Ray holding a tennis racquet on an outdoor green and blue court in Shanghai.",
    width: 1700,
    height: 1275,
    objectPosition: "46% 35%",
    cutoff: 0.17,
  },
  {
    id: "yygs-shore",
    src: "/media/yygs-shore.jpg",
    alt: "Ray standing by breaking waves along a bright New Haven shoreline.",
    width: 1350,
    height: 1800,
    objectPosition: "55% 74%",
    cutoff: 0.34,
  },
  {
    id: "cooking-oven",
    src: "/media/cooking-oven.jpg",
    alt: "Ray checking a warm tray of baked pastries inside the home oven.",
    width: 1600,
    height: 1200,
    objectPosition: "26% 36%",
    cutoff: 0.51,
  },
  {
    id: "asb-summer-bash-2",
    src: "/media/asb-summer-bash-2.jpg",
    alt: "Students splashing water across the school track during ASB Summer Bash.",
    width: 1600,
    height: 1200,
    objectPosition: "10% 55%",
    cutoff: 0.67,
  },
  {
    id: "yygs-terry",
    src: "/media/yygs-terry.webp",
    alt: "Terry lifting Ray in front of the red sculpture at Yale’s courtyard.",
    width: 1200,
    height: 1600,
    objectPosition: "48% 82%",
    cutoff: 0.81,
  },
  {
    id: "biking-night",
    src: "/media/biking-night.jpg",
    alt: "Ray smiling in a dark green jacket along the Huangpu riverfront after dark.",
    width: 1800,
    height: 1350,
    objectPosition: "74% 28%",
    cutoff: 1.01,
  },
];

const TICKER_ITEMS = [
  "RIDES",
  "COOKING",
  "ART & PAPER",
  "MUSIC",
  "SCHOOL LIFE",
  "PHOTOGRAPHY",
  "TENNIS",
  "YALE",
  "WAIC",
  "CARS",
] as const;

function clamp01(value: number) {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function getFrameIndex(p: number) {
  for (let i = 0; i < FLIPBOOK_FRAMES.length; i++) {
    if (p < FLIPBOOK_FRAMES[i].cutoff) return i;
  }
  return FLIPBOOK_FRAMES.length - 1;
}

/**
 * Compatibility no-op export: Stage 1 now renders the integrated full-bleed
 * opening spread + shrinking flipbook directly inside OffTrackReel.
 */
export function OffTrackHeroMorph() {
  return null;
}

export function OffTrackReel() {
  const stageRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const sigWrapRef = useRef<HTMLDivElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const tickerTrackRef = useRef<HTMLDivElement>(null);
  const frameRefs = useRef<(HTMLImageElement | null)[]>([]);
  const motifRefs = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const stage = stageRef.current;
    const pin = pinRef.current;
    const card = cardRef.current;
    const sigWrap = sigWrapRef.current;
    const h1 = h1Ref.current;
    const tickerTrack = tickerTrackRef.current;
    if (!stage || !pin || !card || !sigWrap || !h1) return;

    const sigPath = sigWrap.querySelector<SVGPathElement>("path");
    const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");

    let curP = 0;
    let targetP = 0;
    let rafId = 0;
    let measureRaf = 0;
    let lastTime = 0;
    let initialized = false;
    let lastFrameIdx = -1;
    let lastMotifIdx = -1;

    const metrics = {
      vw: 1440,
      vh: 900,
      isMobile: false,
      scrollTravel: 1665,
      startOffsetX: 345,
      startCyRel: 452,
      endCyRel: 120,
    };

    function stopRaf() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
    }

    function setActiveFrame(nextIdx: number) {
      if (nextIdx === lastFrameIdx) return;
      lastFrameIdx = nextIdx;
      for (let i = 0; i < FLIPBOOK_FRAMES.length; i++) {
        const img = frameRefs.current[i];
        if (img) {
          img.style.opacity = i === nextIdx ? "1" : "0";
        }
      }
    }

    function setActiveMotif(nextIdx: number) {
      if (nextIdx === lastMotifIdx) return;
      lastMotifIdx = nextIdx;
      for (let i = 0; i < 3; i++) {
        const group = motifRefs.current[i];
        if (group) {
          group.style.opacity = i === nextIdx ? "1" : "0";
        }
      }
    }

    function applyReducedState() {
      stopRaf();
      initialized = false;
      curP = 0;
      targetP = 0;
      card!.style.transform = "";
      sigWrap!.style.transform = "";
      sigWrap!.style.opacity = "0";
      if (sigPath) {
        sigPath.style.strokeDashoffset = "1";
      }
      if (tickerTrack) {
        tickerTrack.style.transform = "";
      }
      stage!.style.removeProperty("--ot-mobile-spacer");
      setActiveFrame(0);
      setActiveMotif(0);
    }

    function computeTarget() {
      if (mqReduce.matches) return 0;
      const stageTop = stage!.getBoundingClientRect().top;
      return clamp01((HEADER_HEIGHT - stageTop) / metrics.scrollTravel);
    }

    function apply(p: number) {
      if (mqReduce.matches) return;
      const { isMobile, startOffsetX, startCyRel, endCyRel } = metrics;

      // Exact Lando-style shrinking scale curve (never mutating width/height!)
      const minScale = isMobile ? 0.3 : 0.145;
      const scale = minScale + (1 - minScale) * Math.pow(1 - p, 1.55);

      // Horizontal sweep: right-aligned -> exact horizontal center (0px)
      const sweepX = isMobile
        ? smoothstep(0.12, 0.72, p)
        : smoothstep(0.14, 0.78, p);
      const tx = startOffsetX * (1 - sweepX);

      // Vertical glide: overlaps AFTER hours -> glides across manifesto -> rests upper-center
      const glideY = isMobile ? smoothstep(0, 0.9, p) : smoothstep(0, 0.92, p);
      const ty = startCyRel + (endCyRel - startCyRel) * glideY;

      card!.style.transform = `translate3d(calc(-50% + ${tx.toFixed(2)}px), calc(-50% + ${ty.toFixed(2)}px), 0) scale(${scale.toFixed(4)})`;

      // Unscaled sibling signature overlay offset slightly down onto chin/collar
      const sigOffsetY = isMobile ? 12 : 14;
      sigWrap!.style.transform = `translate3d(calc(-50% + ${tx.toFixed(2)}px), calc(-50% + ${(ty + sigOffsetY).toFixed(2)}px), 0)`;

      // Crisp instant flipbook frame swap
      setActiveFrame(getFrameIndex(p));

      // Minimalist line-art motif swap (kirigami fold -> bicycle wheel -> tennis racquet)
      const motifIdx = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      setActiveMotif(motifIdx);

      // Signature capstone draws smoothly over the dark biking-night stamp (p = 0.84 -> 1.00)
      if (p >= SIG_START) {
        const sigT = clamp01((p - SIG_START) / (1 - SIG_START));
        const sigEase =
          sigT < 0.5 ? 2 * sigT * sigT : 1 - Math.pow(-2 * sigT + 2, 2) / 2;
        sigWrap!.style.opacity = sigT > 0.002 ? "1" : "0";
        if (sigPath) {
          sigPath.style.strokeDashoffset = (1 - sigEase).toFixed(4);
        }
      } else {
        sigWrap!.style.opacity = "0";
        if (sigPath) {
          sigPath.style.strokeDashoffset = "1";
        }
      }

      // Subtle scroll-linked horizontal drift on the document-flow ticker
      if (tickerTrack) {
        const drift = -(p * (isMobile ? 160 : 280));
        tickerTrack.style.transform = `translate3d(${drift.toFixed(1)}px, 0, 0)`;
      }
    }

    function tick(now: number) {
      if (mqReduce.matches) {
        applyReducedState();
        return;
      }

      const dt =
        lastTime > 0
          ? Math.min(0.05, Math.max(0, (now - lastTime) / 1000))
          : 1 / 60;
      lastTime = Math.max(lastTime, now);

      if (dt > 0) {
        curP += (targetP - curP) * (1 - Math.exp(-DAMPING * dt));
      }

      if (Math.abs(targetP - curP) < EPSILON) {
        curP = targetP;
        apply(curP);
        rafId = 0;
        lastTime = 0;
        return;
      }

      apply(curP);
      rafId = requestAnimationFrame(tick);
    }

    function onScroll() {
      if (mqReduce.matches) {
        if (card!.style.transform || rafId) {
          applyReducedState();
        }
        return;
      }

      targetP = computeTarget();

      if (!initialized) {
        initialized = true;
        curP = targetP;
        apply(curP);
        return;
      }

      if (Math.abs(targetP - curP) < EPSILON) {
        if (curP !== targetP) {
          curP = targetP;
          apply(curP);
        }
        stopRaf();
        return;
      }

      if (!rafId) {
        // Synchronous first step on the Lenis scroll frame removes 1-frame startup lag
        curP += (targetP - curP) * (1 - Math.exp(-DAMPING * (1 / 60)));
        if (Math.abs(targetP - curP) < EPSILON) {
          curP = targetP;
          apply(curP);
          return;
        }
        apply(curP);
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    function measure() {
      measureRaf = 0;
      if (mqReduce.matches) {
        applyReducedState();
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw <= 780;

      const cardW =
        card!.offsetWidth ||
        (isMobile ? Math.min(vw * 0.72, 290) : Math.min(vw * 0.47, 676));
      const cardH = card!.offsetHeight || (cardW * 9) / 8;
      const pinH =
        pin!.offsetHeight || Math.round(vh * (isMobile ? 0.2 : 0.22));
      const outerH =
        stage!.offsetHeight || Math.round(vh * (isMobile ? 1.85 : 2.05));
      const scrollTravel = Math.max(1, outerH - pinH);

      const stageRect = stage!.getBoundingClientRect();
      const h1Rect = h1!.getBoundingClientRect();
      const h1BottomRel = h1Rect.bottom - stageRect.top;

      let cardTop0Rel: number;
      if (isMobile) {
        // ~12px overlap between AFTER hours bottom and focal portrait top on 390x844
        cardTop0Rel = Math.max(12, h1BottomRel - 12);
        const clearPx = Math.max(
          0,
          Math.ceil(cardTop0Rel + cardH - h1BottomRel + 18),
        );
        stage!.style.setProperty("--ot-mobile-spacer", `${clearPx}px`);
      } else {
        // ~68px overlap on desktop keeps upper half of "hours" crisp on #F6F5F0 (Lando 1:1)
        cardTop0Rel = Math.max(122, h1BottomRel - 68);
        stage!.style.removeProperty("--ot-mobile-spacer");
      }

      const edgeSafe = isMobile ? 20 : 24;
      const maxOffsetX = Math.max(0, vw * 0.5 - cardW * 0.5 - edgeSafe);
      const desiredOffsetX = isMobile ? vw * 0.08 : vw * 0.24;
      const startOffsetX = Math.min(desiredOffsetX, maxOffsetX);

      const startCyRel = cardTop0Rel + cardH * 0.5;
      const endScale = isMobile ? 0.3 : 0.145;
      const minEndCyRel = Math.round(cardH * endScale * 0.5 + 24);
      const endCyRel = Math.max(
        minEndCyRel,
        Math.round(vh * 0.175 - HEADER_HEIGHT),
      );

      metrics.vw = vw;
      metrics.vh = vh;
      metrics.isMobile = isMobile;
      metrics.scrollTravel = scrollTravel;
      metrics.startOffsetX = startOffsetX;
      metrics.startCyRel = startCyRel;
      metrics.endCyRel = endCyRel;

      stopRaf();
      targetP = computeTarget();
      curP = targetP;
      initialized = true;
      lastFrameIdx = -1;
      lastMotifIdx = -1;
      apply(curP);
    }

    function scheduleMeasure() {
      if (!measureRaf) {
        measureRaf = requestAnimationFrame(measure);
      }
    }

    const ro = new ResizeObserver(scheduleMeasure);
    ro.observe(stage);
    ro.observe(h1);
    measure();

    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) scheduleMeasure();
      });
    }

    const unsubscribeScroll = subscribeScroll(onScroll);
    window.addEventListener("resize", scheduleMeasure, { passive: true });
    mqReduce.addEventListener("change", scheduleMeasure);

    return () => {
      cancelled = true;
      stopRaf();
      if (measureRaf) cancelAnimationFrame(measureRaf);
      ro.disconnect();
      unsubscribeScroll();
      window.removeEventListener("resize", scheduleMeasure);
      mqReduce.removeEventListener("change", scheduleMeasure);
    };
  }, []);

  return (
    <section
      ref={stageRef}
      className="ot-stage1"
      aria-label="After Hours opening spread and focal flipbook"
    >
      {/* Band 1A — Lando 1:1 Opening Spread (faint contours via .spread-head::before) */}
      <header className="spread-head ot-open-head">
        <h1 ref={h1Ref} className="ot-open-h1">
          After <em>hours</em>
        </h1>

        <div className="ot-open-body">
          <div className="ot-open-col">
            <div className="ot-meta-row">
              <span className="ot-meta-name">Ray Sha</span>
              <span className="ot-meta-sep" aria-hidden="true">
                ·
              </span>
              <small className="ot-meta-coords">SHANGHAI · 31.23° N</small>
              <svg
                className="ot-motif-icon"
                viewBox="0 0 24 24"
                width={24}
                height={24}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.45}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                {/* Motif 0: Kirigami fold */}
                <g
                  ref={(node) => {
                    motifRefs.current[0] = node;
                  }}
                  style={{ opacity: 1 }}
                >
                  <polygon points="12 2.5 21 12 12 21.5 3 12" />
                  <line x1="12" y1="2.5" x2="12" y2="21.5" />
                  <polyline points="3 12 12 8.5 21 12" />
                </g>
                {/* Motif 1: Bicycle wheel */}
                <g
                  ref={(node) => {
                    motifRefs.current[1] = node;
                  }}
                  style={{ opacity: 0 }}
                >
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="2" />
                  <line x1="12" y1="3" x2="12" y2="10" />
                  <line x1="12" y1="14" x2="12" y2="21" />
                  <line x1="3" y1="12" x2="10" y2="12" />
                  <line x1="14" y1="12" x2="21" y2="12" />
                  <line x1="5.6" y1="5.6" x2="10.6" y2="10.6" />
                  <line x1="13.4" y1="13.4" x2="18.4" y2="18.4" />
                </g>
                {/* Motif 2: Tennis racquet */}
                <g
                  ref={(node) => {
                    motifRefs.current[2] = node;
                  }}
                  style={{ opacity: 0 }}
                >
                  <ellipse
                    cx="14.2"
                    cy="9.2"
                    rx="5.2"
                    ry="6.6"
                    transform="rotate(38 14.2 9.2)"
                  />
                  <line x1="9.8" y1="14.2" x2="4" y2="20" />
                  <line x1="11.5" y1="6.4" x2="16.8" y2="11.8" />
                  <line x1="16.9" y1="6.5" x2="11.6" y2="11.8" />
                </g>
              </svg>
            </div>

            <div className="ot-bio-block">
              <small className="ot-kicker">
                OFF THE BENCH{" // "}EVERYDAY LIFE
              </small>
              <p className="ot-bio-copy">
                Away from CAD and sensor logs, I paint landscapes, practise
                erhu, ride along the Huangpu after dark, and{" "}
                <em>take the long way home.</em>
              </p>
              <Signature className="scroll-stroke ot-hero-sig" />
            </div>

            <p className="ot-open-footnote">
              Courts, kitchens, late-night rides, and summer at Yale—six frames
              before the full chapter wall.
            </p>
          </div>
        </div>

        {/* Document-flow ticker strip near the fold (z-index: 6, scrolls cleanly over shrinking frame) */}
        <div className="ot-ticker-band" aria-label="After Hours chapters">
          <div ref={tickerTrackRef} className="ot-ticker-track">
            <span className="ot-ticker-line">
              {TICKER_ITEMS.map((item) => (
                <span key={item} className="ot-ticker-item">
                  <span>{item}</span>
                  <span className="ot-ticker-dot" aria-hidden="true">
                    ·
                  </span>
                </span>
              ))}
            </span>
            <span className="ot-ticker-line" aria-hidden="true">
              {TICKER_ITEMS.map((item) => (
                <span key={`dup-${item}`} className="ot-ticker-item">
                  <span>{item}</span>
                  <span className="ot-ticker-dot">·</span>
                </span>
              ))}
            </span>
          </div>
        </div>
      </header>

      {/* Band 1B — Centered Mixed-Type Statement Behind the Shrinking Frame (z-index: 2) */}
      <div className="ot-manifesto-band">
        <svg
          className="ot-manifesto-emblem"
          viewBox="0 0 28 28"
          width={28}
          height={28}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <polygon points="14 2.5 25.5 14 14 25.5 2.5 14" />
          <line x1="14" y1="2.5" x2="14" y2="25.5" />
          <polyline points="2.5 14 14 9.5 25.5 14" />
        </svg>
        <small className="ot-manifesto-kicker">
          SHANGHAI{" // "}AFTER HOURS
        </small>
        <p className="ot-manifesto-lines">
          <span className="ot-m-line">TAKING THE</span>
          <span className="ot-m-line">
            LONG WAY <em>home,</em>
          </span>
          <span className="ot-m-line">
            <em>keeping</em> THE ROOM
          </span>
          <span className="ot-m-line">
            WARM, <em>painting,</em>
          </span>
          <span className="ot-m-line">AND BUILDING.</span>
        </p>
      </div>

      {/* GPU-Only Sticky Shrinking Focal Flipbook Layer (z-index: 4) */}
      <div className="ot-focal-sticky-track" aria-hidden="false">
        <div ref={pinRef} className="ot-focal-pin">
          <div ref={cardRef} className="index-banner ot-focal-card">
            {FLIPBOOK_FRAMES.map((frame, index) => (
              <img
                key={frame.id}
                ref={(node) => {
                  frameRefs.current[index] = node;
                }}
                className="ot-focal-frame"
                src={frame.src}
                width={frame.width}
                height={frame.height}
                alt={frame.alt}
                loading="eager"
                fetchPriority={index === 0 ? "high" : "auto"}
                decoding={index === 0 ? "sync" : "async"}
                style={{
                  objectPosition: frame.objectPosition,
                  opacity: index === 0 ? 1 : 0,
                }}
              />
            ))}
          </div>

          {/* Unscaled sibling signature overlay drawing over the dark biking-night stamp */}
          <div
            ref={sigWrapRef}
            className="ot-focal-sig-overlay"
            aria-hidden="true"
          >
            <Signature className="ot-focal-sig" />
          </div>
        </div>
      </div>
    </section>
  );
}

export { OffTrackReel as OffTrackStage1 };
