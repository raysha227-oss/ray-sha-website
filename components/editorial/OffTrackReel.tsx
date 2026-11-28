"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  lockSmoothScroll,
  scrollToElement,
  subscribeScroll,
  unlockSmoothScroll,
} from "@/lib/scroll-bus";

type AspectKey = "4/3" | "3/4" | "3/2" | "1/1";
type DepthTier = 0.88 | 1 | 1.1;

type BaseFrame = {
  id: string;
  num: string;
  tag: string;
  caption: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  aspect: AspectKey;
  objectPosition: string;
  href: string;
  chapterLabel: string;
  baseX: number;
  baseY: number;
  widthPct: number;
  zIndex: number;
  depthTier: DepthTier;
  isFocal?: boolean;
  mobileSpan?: "wide" | "tall" | "normal";
};

type CollageFrame = BaseFrame & {
  xPct: string;
  yPct: string;
  wPct: string;
  inX: string;
  inY: string;
  r0: string;
  r1: string;
  spd: string;
  lag: string;
  spdNum: number;
  lagNum: number;
  depth: string;
  mobileTilt: string;
  mobileOffsetY: string;
  mobileDriftX: string;
  mobileDriftY: string;
};

const DAMPING = 8.5;
const EPSILON = 0.0004;

function clamp01(value: number) {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

// Pure deterministic seeded PRNG (mulberry32) so SSR and client hydration match identically
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BASE_FRAMES: readonly BaseFrame[] = [
  {
    id: "tennis-serve",
    num: "01",
    tag: "TENNIS · SHANGHAI",
    caption: "Racquet ready on the daytime court.",
    src: "/media/tennis-serve.webp",
    alt: "Ray holding a tennis racquet on an outdoor green and blue court.",
    width: 1700,
    height: 1275,
    aspect: "4/3",
    objectPosition: "50% 42%",
    href: "#club-activities",
    chapterLabel: "On the tennis court",
    baseX: 49.5,
    baseY: 47.0,
    widthPct: 24.8,
    zIndex: 6,
    depthTier: 1,
    isFocal: true,
    mobileSpan: "wide",
  },
  {
    id: "yygs-shore",
    num: "02",
    tag: "NEW HAVEN · SHORE",
    caption: "By the water between summer sessions.",
    src: "/media/yygs-shore.jpg",
    alt: "Ray standing on a sandy shore as waves break under a clear sky.",
    width: 1350,
    height: 1800,
    aspect: "3/4",
    objectPosition: "62% 55%",
    href: "#yygs",
    chapterLabel: "Yale Young Global Scholars",
    baseX: 9.8,
    baseY: 25.5,
    widthPct: 13.8,
    zIndex: 3,
    depthTier: 0.88,
    mobileSpan: "tall",
  },
  {
    id: "yygs-evening",
    num: "03",
    tag: "YALE · DUSK",
    caption: "Evening walk past Harkness Tower.",
    src: "/media/yygs-evening-friends.jpg",
    alt: "Ray smiling with two YYGS friends at dusk outside Harkness Tower at Yale.",
    width: 1800,
    height: 1350,
    aspect: "4/3",
    objectPosition: "50% 35%",
    href: "#yygs",
    chapterLabel: "Yale Young Global Scholars",
    baseX: 28.4,
    baseY: 16.5,
    widthPct: 17.2,
    zIndex: 4,
    depthTier: 1,
    mobileSpan: "normal",
  },
  {
    id: "summer-bash-field",
    num: "04",
    tag: "SUMMER BASH · FIELD",
    caption: "Mid-splash during ASB Summer Bash.",
    src: "/media/asb-summer-bash-2.jpg",
    alt: "Students splashing water across the school track during ASB Summer Bash.",
    width: 1600,
    height: 1200,
    aspect: "3/2",
    objectPosition: "50% 60%",
    href: "#asb-events",
    chapterLabel: "Onstage & ASB",
    baseX: 70.8,
    baseY: 18.0,
    widthPct: 18.8,
    zIndex: 4,
    depthTier: 1.1,
    mobileSpan: "normal",
  },
  {
    id: "yygs-terry",
    num: "05",
    tag: "YYGS · COURTYARD",
    caption: "With Terry at Yale’s sculpture garden.",
    src: "/media/yygs-terry.webp",
    alt: "Terry lifting Ray in front of the red sculpture at Yale’s courtyard.",
    width: 1200,
    height: 1600,
    aspect: "3/4",
    objectPosition: "50% 48%",
    href: "#yygs",
    chapterLabel: "Yale Young Global Scholars",
    baseX: 90.0,
    baseY: 26.5,
    widthPct: 13.6,
    zIndex: 3,
    depthTier: 0.88,
    mobileSpan: "tall",
  },
  {
    id: "cooking-oven",
    num: "06",
    tag: "KITCHEN · OVEN",
    caption: "Pulling a tray of pastries from the oven.",
    src: "/media/cooking-oven.jpg",
    alt: "Ray reaching into the home oven with an oven mitt to check baked pastries.",
    width: 1600,
    height: 1200,
    aspect: "1/1",
    objectPosition: "48% 38%",
    href: "#cooking",
    chapterLabel: "In the kitchen",
    baseX: 23.0,
    baseY: 53.0,
    widthPct: 13.6,
    zIndex: 5,
    depthTier: 1.1,
    mobileSpan: "normal",
  },
  {
    id: "summer-bash-track",
    num: "07",
    tag: "SUMMER BASH · TRACK",
    caption: "Refilling blasters and shields between rounds.",
    src: "/media/asb-summer-bash-3.jpg",
    alt: "Students gathering around water buckets and blasters by the school track.",
    width: 1600,
    height: 1200,
    aspect: "3/2",
    objectPosition: "40% 45%",
    href: "#asb-events",
    chapterLabel: "Onstage & ASB",
    baseX: 11.4,
    baseY: 82.0,
    widthPct: 17.0,
    zIndex: 3,
    depthTier: 0.88,
    mobileSpan: "normal",
  },
  {
    id: "biking-night",
    num: "08",
    tag: "HUANGPU · NIGHT",
    caption: "A cold-air ride along the river after dark.",
    src: "/media/biking-night.jpg",
    alt: "Ray smiling in a dark green jacket along the Shanghai riverfront at night.",
    width: 1800,
    height: 1350,
    aspect: "4/3",
    objectPosition: "58% 30%",
    href: "#cycling",
    chapterLabel: "By the river",
    baseX: 43.0,
    baseY: 82.5,
    widthPct: 15.8,
    zIndex: 4,
    depthTier: 1,
    mobileSpan: "normal",
  },
  {
    id: "yygs-lecture",
    num: "09",
    tag: "YYGS · SEMINAR",
    caption: "Between talks in the Yale seminar hall.",
    src: "/media/yygs-lecture-friends.jpg",
    alt: "Ray and YYGS friends smiling together inside a wood-paneled Yale hall.",
    width: 1800,
    height: 1350,
    aspect: "4/3",
    objectPosition: "50% 30%",
    href: "#yygs",
    chapterLabel: "Yale Young Global Scholars",
    baseX: 70.6,
    baseY: 79.0,
    widthPct: 17.4,
    zIndex: 5,
    depthTier: 1.1,
    mobileSpan: "normal",
  },
  {
    id: "yygs-gallery",
    num: "10",
    tag: "YALE · GALLERY",
    caption: "Quiet afternoon at the Yale University Art Gallery.",
    src: "/media/yygs-gallery.webp",
    alt: "Three framed classical paintings lit on a dark wall at Yale’s art gallery.",
    width: 1275,
    height: 1700,
    aspect: "3/4",
    objectPosition: "50% 50%",
    href: "#yygs",
    chapterLabel: "Yale Young Global Scholars",
    baseX: 90.0,
    baseY: 75.5,
    widthPct: 12.6,
    zIndex: 2,
    depthTier: 0.88,
    mobileSpan: "tall",
  },
];

const COLLAGE_FRAMES: readonly CollageFrame[] = (() => {
  const rng = mulberry32(0x227a57);
  return BASE_FRAMES.map((item, idx) => {
    const jx = item.isFocal ? 0 : (rng() - 0.5) * 2.4;
    const jy = item.isFocal ? 0 : (rng() - 0.5) * 3.0;
    const finalRot = item.isFocal ? -0.8 : (rng() - 0.5) * 6.8;
    const speedRaw = item.isFocal ? 1.0 : 1.08 + rng() * 0.3;
    const lagRaw = item.isFocal ? 0 : rng() * Math.min(0.12, speedRaw - 1.02);

    const x = item.baseX + jx;
    const y = item.baseY + jy;

    // Pull surrounding frames deeply inward toward center at --zoom-p: 0,
    // then drift outward on cubic-out staggered curves into the scattered collage.
    const inX = item.isFocal ? 0 : (50 - x) * 0.46;
    const inY = item.isFocal
      ? 0
      : (47 - y) * 0.42 + (idx % 2 === 0 ? 4.2 : -3.4);
    const startRot = item.isFocal
      ? 0
      : finalRot * 0.25 + (idx % 2 === 0 ? -2.2 : 2.2);

    // Organic mobile stagger + parallax values (zero horizontal overflow)
    const mTilt = item.isFocal ? -0.5 : (rng() - 0.5) * 3.8;
    const mOffsetY = item.isFocal
      ? 0
      : idx % 2 === 0
        ? 12 + rng() * 14
        : rng() * 6;
    const mDriftX = item.isFocal
      ? 0
      : (idx % 2 === 0 ? -1 : 1) * (4 + rng() * 5);
    const mDriftY = item.isFocal ? 0 : 14 + rng() * 20;

    return {
      ...item,
      xPct: `${x.toFixed(2)}%`,
      yPct: `${y.toFixed(2)}%`,
      wPct: `${item.widthPct.toFixed(2)}%`,
      inX: `${inX.toFixed(2)}vw`,
      inY: `${inY.toFixed(2)}vh`,
      r0: `${startRot.toFixed(2)}deg`,
      r1: `${finalRot.toFixed(2)}deg`,
      spd: speedRaw.toFixed(3),
      lag: lagRaw.toFixed(3),
      spdNum: speedRaw,
      lagNum: lagRaw,
      depth: item.depthTier.toFixed(2),
      mobileTilt: `${mTilt.toFixed(2)}deg`,
      mobileOffsetY: `${mOffsetY.toFixed(1)}px`,
      mobileDriftX: `${mDriftX.toFixed(1)}px`,
      mobileDriftY: `${mDriftY.toFixed(1)}px`,
    };
  });
})();

export function OffTrackHeroMorph() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
    let cur = 0;
    let target = 0;
    let rafId = 0;
    let lastTime = 0;

    function computeTarget() {
      if (!el || mqReduce.matches) return 0;
      const rect = el.getBoundingClientRect();
      // Progress 0 at top -> 1 as hero scrolls up past 420px
      return clamp01((160 - rect.top) / 420);
    }

    function apply(value: number) {
      el?.style.setProperty("--morph", value.toFixed(4));
    }

    function stopRaf() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
    }

    function tick(now: number) {
      if (mqReduce.matches) {
        cur = 0;
        target = 0;
        apply(0);
        stopRaf();
        return;
      }
      const dt =
        lastTime > 0
          ? Math.min(0.05, Math.max(0, (now - lastTime) / 1000))
          : 1 / 60;
      lastTime = Math.max(lastTime, now);

      if (dt > 0) {
        cur += (target - cur) * (1 - Math.exp(-DAMPING * dt));
      }

      if (Math.abs(target - cur) < EPSILON) {
        cur = target;
        apply(cur);
        rafId = 0;
        lastTime = 0;
        return;
      }

      apply(cur);
      rafId = requestAnimationFrame(tick);
    }

    function onScroll() {
      if (mqReduce.matches) {
        if (cur !== 0 || target !== 0 || rafId) {
          cur = 0;
          target = 0;
          apply(0);
          stopRaf();
        }
        return;
      }

      target = computeTarget();
      if (Math.abs(target - cur) < EPSILON) {
        if (cur !== target) {
          cur = target;
          apply(cur);
        }
        stopRaf();
        return;
      }

      if (!rafId) {
        // Synchronous first step on the Lenis scroll frame removes 1-frame startup lag
        cur += (target - cur) * (1 - Math.exp(-DAMPING * (1 / 60)));
        if (Math.abs(target - cur) < EPSILON) {
          cur = target;
          apply(cur);
          return;
        }
        apply(cur);
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    function syncImmediate() {
      stopRaf();
      target = computeTarget();
      cur = target;
      apply(cur);
    }

    syncImmediate();
    const unsubscribeScroll = subscribeScroll(onScroll);
    window.addEventListener("resize", syncImmediate, { passive: true });
    mqReduce.addEventListener("change", syncImmediate);

    return () => {
      stopRaf();
      unsubscribeScroll();
      window.removeEventListener("resize", syncImmediate);
      mqReduce.removeEventListener("change", syncImmediate);
    };
  }, []);

  return (
    <div ref={ref} className="offtrack-hero-morph">
      <img
        className="index-banner morph-base"
        src="/media/offtrack-xpan-hero.webp"
        width={1800}
        height={665}
        fetchPriority="high"
        alt="Late-afternoon sun through campus trees over the curved amphitheater steps."
      />
    </div>
  );
}

export function OffTrackReel() {
  const outerRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollLockedRef = useRef(false);
  const [selected, setSelected] = useState<CollageFrame | null>(null);

  function lockScroll() {
    if (!scrollLockedRef.current) {
      scrollLockedRef.current = true;
      lockSmoothScroll();
    }
  }

  function unlockScroll() {
    if (scrollLockedRef.current) {
      scrollLockedRef.current = false;
      unlockSmoothScroll();
    }
  }

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;

    const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
    let cur = 0;
    let target = 0;
    let rafId = 0;
    let lastTime = 0;

    function computeTarget() {
      if (!outer) return 0;
      if (mqReduce.matches) return 1;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rect = outer.getBoundingClientRect();

      if (vw > 780) {
        // Exact sticky progress math accounting for 64px .mast header
        const headerH = 64;
        const travel = Math.max(1, outer.offsetHeight - (vh - headerH));
        return clamp01((headerH - rect.top) / travel);
      }

      // True scroll-linked zoom-out & parallax scatter on mobile
      const startY = vh * 0.78;
      const span = Math.max(1, Math.max(vh * 0.9, rect.height * 0.55));
      return clamp01((startY - rect.top) / span);
    }

    function apply(curZoom: number) {
      if (!outer) return;
      const reduced = mqReduce.matches;
      const p = reduced ? 1 : curZoom;
      const eased = reduced ? 1 : 1 - Math.pow(1 - p, 3);

      outer.style.setProperty("--zoom-p", p.toFixed(4));
      outer.style.setProperty("--zoom-e", eased.toFixed(4));
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      for (let i = 0; i < COLLAGE_FRAMES.length; i++) {
        const cardEl = cardRefs.current[i];
        if (!cardEl) continue;
        if (reduced) {
          cardEl.style.setProperty("--card-e", "1");
          continue;
        }
        const frame = COLLAGE_FRAMES[i];
        if (frame.isFocal) {
          cardEl.style.setProperty("--card-e", eased.toFixed(4));
        } else {
          const u = clamp01(
            (p * frame.spdNum - frame.lagNum) / (1 - frame.lagNum),
          );
          const cardEased = 1 - Math.pow(1 - u, 3);
          cardEl.style.setProperty("--card-e", cardEased.toFixed(4));
        }
      }
    }

    function stopRaf() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
    }

    function tick(now: number) {
      if (mqReduce.matches) {
        cur = 1;
        target = 1;
        apply(1);
        stopRaf();
        return;
      }

      const dt =
        lastTime > 0
          ? Math.min(0.05, Math.max(0, (now - lastTime) / 1000))
          : 1 / 60;
      lastTime = Math.max(lastTime, now);

      if (dt > 0) {
        cur += (target - cur) * (1 - Math.exp(-DAMPING * dt));
      }

      if (Math.abs(target - cur) < EPSILON) {
        cur = target;
        apply(cur);
        rafId = 0;
        lastTime = 0;
        return;
      }

      apply(cur);
      rafId = requestAnimationFrame(tick);
    }

    function onScroll() {
      if (mqReduce.matches) {
        if (cur !== 1 || target !== 1 || rafId) {
          cur = 1;
          target = 1;
          apply(1);
          stopRaf();
        }
        return;
      }

      target = computeTarget();
      if (Math.abs(target - cur) < EPSILON) {
        if (cur !== target) {
          cur = target;
          apply(cur);
        }
        stopRaf();
        return;
      }

      if (!rafId) {
        // Synchronous first step on the Lenis scroll frame removes 1-frame startup lag
        cur += (target - cur) * (1 - Math.exp(-DAMPING * (1 / 60)));
        if (Math.abs(target - cur) < EPSILON) {
          cur = target;
          apply(cur);
          return;
        }
        apply(cur);
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    function syncImmediate() {
      stopRaf();
      target = computeTarget();
      cur = target;
      apply(cur);
    }

    syncImmediate();
    const unsubscribeScroll = subscribeScroll(onScroll);
    window.addEventListener("resize", syncImmediate, { passive: true });
    mqReduce.addEventListener("change", syncImmediate);

    return () => {
      stopRaf();
      unsubscribeScroll();
      window.removeEventListener("resize", syncImmediate);
      mqReduce.removeEventListener("change", syncImmediate);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    return () => {
      if (dialog?.open) {
        dialog.close();
      }
      unlockScroll();
    };
  }, []);

  function openFrame(item: CollageFrame) {
    setSelected(item);
    lockScroll();
    requestAnimationFrame(() => {
      const dialog = dialogRef.current;
      if (dialog && !dialog.open) {
        dialog.showModal();
      }
    });
  }

  function closeFrame() {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    } else {
      unlockScroll();
    }
  }

  function handleDialogClose() {
    setSelected(null);
    unlockScroll();
  }

  function jumpToSection(href: string) {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    unlockScroll();
    const id = href.replace(/^#/, "");
    if (!id) return;
    window.history.replaceState(null, "", `#${id}`);
    window.dispatchEvent(
      new CustomEvent("offtrack:reveal-chapter", { detail: { id } }),
    );
    // Allow dialog close and any SubjectIndex filter reset to commit before scrolling once via Lenis
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (target) {
          scrollToElement(target, -88);
        }
      });
    });
  }

  return (
    <section
      ref={outerRef}
      className="ot-reel-section ot-collage-section"
      aria-label="After Hours scroll-linked scattered collage"
    >
      <div className="ot-collage-sticky">
        <div className="ot-collage-top">
          <div className="ot-collage-title">
            <small className="ot-collage-kicker">
              Scroll to zoom out{" // "}After Hours
            </small>
            <h2>
              Off-duty <em>frames</em>
            </h2>
            <p className="ot-collage-note">
              Courts, kitchens, late-night rides, and summer at Yale—pull back
              into the full spread.
            </p>
          </div>
          <div className="ot-collage-progress">
            <span className="ot-collage-count" aria-hidden="true">
              01—10
            </span>
            <div className="ot-collage-bar" aria-hidden="true">
              <span ref={barRef} />
            </div>
          </div>
        </div>

        <div className="ot-collage-canvas">
          {COLLAGE_FRAMES.map((item, idx) => {
            const cardStyle = {
              "--x": item.xPct,
              "--y": item.yPct,
              "--w": item.wPct,
              "--ix": item.inX,
              "--iy": item.inY,
              "--r0": item.r0,
              "--r1": item.r1,
              "--spd": item.spd,
              "--lag": item.lag,
              "--depth": item.depth,
              "--z": item.zIndex,
              "--mtilt": item.mobileTilt,
              "--moffset": item.mobileOffsetY,
              "--mdx": item.mobileDriftX,
              "--mdy": item.mobileDriftY,
            } as CSSProperties;

            return (
              <button
                key={item.id}
                ref={(node) => {
                  cardRefs.current[idx] = node;
                }}
                type="button"
                className={`ot-collage-card${item.isFocal ? " ot-collage-focal" : ""}${item.mobileSpan ? ` ot-m-${item.mobileSpan}` : ""}`}
                style={cardStyle}
                onClick={() => openFrame(item)}
                aria-label={`Inspect ${item.tag}: ${item.caption}`}
              >
                <span className="ot-card-tag">
                  <em>{item.num}</em>
                  <span>{item.tag}</span>
                </span>
                <span
                  className="ot-card-frame"
                  style={{ aspectRatio: item.aspect }}
                >
                  <img
                    src={item.src}
                    width={item.width}
                    height={item.height}
                    alt={item.alt}
                    loading={item.isFocal ? "eager" : "lazy"}
                    style={{ objectPosition: item.objectPosition }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="lightbox ot-collage-lightbox"
        aria-label={
          selected ? `${selected.tag} — ${selected.caption}` : "Frame preview"
        }
        data-lenis-prevent
        onClose={handleDialogClose}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeFrame();
        }}
      >
        <button autoFocus className="menu-key" onClick={closeFrame}>
          Close ×
        </button>
        {selected && (
          <>
            <img
              src={selected.src}
              width={selected.width}
              height={selected.height}
              alt={selected.alt}
            />
            <div className="ot-lightbox-meta">
              <small>
                {selected.num} · {selected.tag}
              </small>
              <p>{selected.caption}</p>
              <button
                type="button"
                className="ot-lightbox-jump"
                onClick={() => jumpToSection(selected.href)}
              >
                Jump to {selected.chapterLabel} →
              </button>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
