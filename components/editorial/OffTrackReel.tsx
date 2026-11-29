"use client";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
} from "react";
import {
  lockSmoothScroll,
  scrollToElement,
  subscribeScroll,
  unlockSmoothScroll,
} from "@/lib/scroll-bus";

type AspectKey = "4/3" | "3/4" | "3/2" | "1/1";
type DepthTier = -1 | 0 | 1;
type ScaleTier = "hero" | "large" | "mid" | "accent";
type VerticalLane = "high" | "mid-high" | "mid" | "mid-low" | "low";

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
  chapterGroup: string;
  scaleTier: ScaleTier;
  lane: VerticalLane;
  depthTier: DepthTier;
  mobileWidthVw: number;
  isFocal?: boolean;
};

type TrackFrame = BaseFrame & {
  kind: "frame";
  frameIdx: number;
  tilt: string;
  offsetYDesktop: string;
  offsetYMobile: string;
  gapDesktop: string;
  gapMobile: string;
  pxAmpDesktop: string;
  pxAmpMobile: string;
  anchorP: string;
  zIndex: number;
};

type ChapterMarker = {
  kind: "note";
  id: string;
  kicker: string;
  body: string;
  lane: VerticalLane;
  depthTier: DepthTier;
  afterFrameId: string;
  offsetYDesktop: string;
  offsetYMobile: string;
  gapDesktop: string;
  gapMobile: string;
  pxAmpDesktop: string;
  pxAmpMobile: string;
};

type TrackItem = TrackFrame | ChapterMarker;

const HEADER_HEIGHT = 64;
const DAMPING = 7.5;
const EPSILON = 0.0003;
const FOCAL_SETTLE_SPAN = 0.18;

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
    chapterGroup: "COURTS & RIDES",
    scaleTier: "hero",
    lane: "mid",
    depthTier: 0,
    mobileWidthVw: 70,
    isFocal: true,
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
    chapterGroup: "YALE · SUMMER 2025",
    scaleTier: "accent",
    lane: "high",
    depthTier: -1,
    mobileWidthVw: 52,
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
    chapterGroup: "YALE · SUMMER 2025",
    scaleTier: "large",
    lane: "low",
    depthTier: 1,
    mobileWidthVw: 66,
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
    chapterGroup: "CAMPUS & KITCHEN",
    scaleTier: "large",
    lane: "mid-low",
    depthTier: 1,
    mobileWidthVw: 70,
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
    chapterGroup: "YALE · SUMMER 2025",
    scaleTier: "accent",
    lane: "high",
    depthTier: -1,
    mobileWidthVw: 50,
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
    chapterGroup: "CAMPUS & KITCHEN",
    scaleTier: "accent",
    lane: "mid-high",
    depthTier: 1,
    mobileWidthVw: 56,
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
    chapterGroup: "CAMPUS & KITCHEN",
    scaleTier: "large",
    lane: "low",
    depthTier: -1,
    mobileWidthVw: 68,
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
    chapterGroup: "COURTS & RIDES",
    scaleTier: "mid",
    lane: "high",
    depthTier: 1,
    mobileWidthVw: 60,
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
    chapterGroup: "YALE · SUMMER 2025",
    scaleTier: "large",
    lane: "mid-low",
    depthTier: 0,
    mobileWidthVw: 66,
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
    chapterGroup: "YALE · SUMMER 2025",
    scaleTier: "accent",
    lane: "high",
    depthTier: -1,
    mobileWidthVw: 52,
  },
];

const CHAPTER_MARKERS_BASE: readonly Omit<
  ChapterMarker,
  | "kind"
  | "offsetYDesktop"
  | "offsetYMobile"
  | "gapDesktop"
  | "gapMobile"
  | "pxAmpDesktop"
  | "pxAmpMobile"
>[] = [
  {
    id: "note-courts-rides",
    kicker: "01 // COURTS & RIDES",
    body: "Daytime tennis rallies in Shanghai and cold-air loops along the Huangpu after dark.",
    lane: "low",
    depthTier: -1,
    afterFrameId: "tennis-serve",
  },
  {
    id: "note-yale-summer",
    kicker: "02 // YALE · SUMMER 2025",
    body: "Two weeks in New Haven—shoreline breaks, Harkness at dusk, and quiet gallery halls.",
    lane: "high",
    depthTier: 0,
    afterFrameId: "yygs-evening",
  },
  {
    id: "note-campus-kitchen",
    kicker: "03 // CAMPUS & KITCHEN",
    body: "Pastries pulled from the home oven and ASB Summer Bash heats across the school track.",
    lane: "low",
    depthTier: 0,
    afterFrameId: "yygs-terry",
  },
];

function computeLaneOffset(
  lane: VerticalLane,
  rng: () => number,
  isFocal?: boolean,
) {
  if (isFocal) {
    return { desktop: 0, mobile: 0 };
  }
  const j = rng();
  switch (lane) {
    case "high":
      return {
        desktop: 8 + j * 22,
        mobile: 6 + j * 14,
      };
    case "mid-high":
      return {
        desktop: -(30 + j * 24),
        mobile: -(22 + j * 18),
      };
    case "mid":
      return {
        desktop: (j - 0.5) * 26,
        mobile: (j - 0.5) * 16,
      };
    case "mid-low":
      return {
        desktop: 30 + j * 24,
        mobile: 22 + j * 18,
      };
    case "low":
      return {
        desktop: -(8 + j * 22),
        mobile: -(6 + j * 14),
      };
  }
}

const TRACK_ITEMS: readonly TrackItem[] = (() => {
  const rng = mulberry32(0x227a57);
  const items: TrackItem[] = [];
  const noteByAnchor = new Map(
    CHAPTER_MARKERS_BASE.map((note) => [note.afterFrameId, note]),
  );

  let prevDepth: DepthTier = 0;

  BASE_FRAMES.forEach((item, idx) => {
    const tiltNum = item.isFocal ? -0.6 : (rng() - 0.5) * 4.4; // strictly within [-2.2deg, +2.2deg]
    const offsets = computeLaneOffset(item.lane, rng, item.isFocal);
    const opposingDepth =
      prevDepth !== 0 && item.depthTier !== 0 && prevDepth !== item.depthTier;

    const gapD = item.isFocal
      ? 0
      : (opposingDepth ? 62 : 42) + Math.round(rng() * 28);
    const gapM = item.isFocal
      ? 0
      : (opposingDepth ? 34 : 22) + Math.round(rng() * 14);

    // Full sweep (pan-p - 0.5) spans [-0.5, +0.5], so amp 34..50px => exact ±17..25px desktop shift
    const ampD = item.depthTier === 0 ? 0 : 34 + Math.round(rng() * 16);
    const ampM = item.depthTier === 0 ? 0 : 20 + Math.round(rng() * 8);
    const anchorP = idx / (BASE_FRAMES.length - 1);

    items.push({
      ...item,
      kind: "frame",
      frameIdx: idx,
      tilt: `${tiltNum.toFixed(2)}deg`,
      offsetYDesktop: `${offsets.desktop.toFixed(1)}px`,
      offsetYMobile: `${offsets.mobile.toFixed(1)}px`,
      gapDesktop: `${gapD}px`,
      gapMobile: `${gapM}px`,
      pxAmpDesktop: `${ampD}px`,
      pxAmpMobile: `${ampM}px`,
      anchorP: anchorP.toFixed(4),
      zIndex: item.isFocal ? 5 : item.depthTier > 0 ? 4 : 3,
    });
    prevDepth = item.depthTier;

    const marker = noteByAnchor.get(item.id);
    if (marker) {
      const mOffsets = computeLaneOffset(marker.lane, rng, false);
      const mGapD = 48 + Math.round(rng() * 24);
      const mGapM = 24 + Math.round(rng() * 12);
      const mAmpD = marker.depthTier === 0 ? 0 : 36;
      const mAmpM = marker.depthTier === 0 ? 0 : 20;

      items.push({
        ...marker,
        kind: "note",
        offsetYDesktop: `${mOffsets.desktop.toFixed(1)}px`,
        offsetYMobile: `${mOffsets.mobile.toFixed(1)}px`,
        gapDesktop: `${mGapD}px`,
        gapMobile: `${mGapM}px`,
        pxAmpDesktop: `${mAmpD}px`,
        pxAmpMobile: `${mAmpM}px`,
      });
      prevDepth = marker.depthTier;
    }
  });

  return items;
})();

const TOTAL_FRAMES = BASE_FRAMES.length;

function formatCounter(index: number) {
  const current = String(
    Math.min(TOTAL_FRAMES, Math.max(1, index + 1)),
  ).padStart(2, "0");
  const total = String(TOTAL_FRAMES).padStart(2, "0");
  return `${current} / ${total}`;
}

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
  const stickyRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const chapterRef = useRef<HTMLSpanElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollLockedRef = useRef(false);
  const pointerFocusRef = useRef(false);
  const metricsRef = useRef({
    viewportWidth: 1440,
    maxShift: 0,
    scrollTravel: 1,
    curX: 0,
    cardCenters: new Array<number>(TOTAL_FRAMES).fill(0),
    cardWidths: new Array<number>(TOTAL_FRAMES).fill(280),
  });
  const [selected, setSelected] = useState<TrackFrame | null>(null);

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
    const sticky = stickyRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!outer || !sticky || !viewport || !track) return;

    const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");

    let curP = 0;
    let targetP = 0;
    let rafId = 0;
    let measureRaf = 0;
    let lastTime = 0;
    let initialized = false;
    let lastActiveIdx = -1;
    let lastChapter = "";

    function stopRaf() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
    }

    function applyReducedState() {
      stopRaf();
      initialized = false;
      curP = 0;
      targetP = 0;
      outer!.style.height = "";
      outer!.style.setProperty("--pan-p", "0");
      outer!.style.setProperty("--focal-settle", "1");
      track!.style.transform = "";
      if (barRef.current) {
        barRef.current.style.transform = "scaleX(1)";
      }
      if (countRef.current) {
        countRef.current.textContent = "01—10";
      }
      if (chapterRef.current) {
        chapterRef.current.textContent = "ALL CHAPTERS";
      }
      lastActiveIdx = -1;
      lastChapter = "";
      metricsRef.current.maxShift = 0;
      metricsRef.current.curX = 0;
    }

    function computeTarget() {
      if (mqReduce.matches) return 0;
      const rectTop = outer!.getBoundingClientRect().top;
      return clamp01(
        (HEADER_HEIGHT - rectTop) / metricsRef.current.scrollTravel,
      );
    }

    function apply(p: number) {
      if (mqReduce.matches) return;
      const metrics = metricsRef.current;
      const currentX = p * metrics.maxShift;
      metrics.curX = currentX;

      track!.style.transform = `translate3d(${(-currentX).toFixed(2)}px, 0, 0)`;
      outer!.style.setProperty("--pan-p", p.toFixed(4));

      const focalU = clamp01(p / FOCAL_SETTLE_SPAN);
      const focalSettle = 1 - Math.pow(1 - focalU, 3);
      outer!.style.setProperty("--focal-settle", focalSettle.toFixed(4));

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      // Sweep reading line across viewport from left opener (01) to right closer (10)
      const readingTrackX = currentX + metrics.viewportWidth * (0.2 + p * 0.6);
      let activeIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < TOTAL_FRAMES; i++) {
        const dist = Math.abs(metrics.cardCenters[i] - readingTrackX);
        if (dist < bestDist) {
          bestDist = dist;
          activeIdx = i;
        }
      }

      if (activeIdx !== lastActiveIdx) {
        lastActiveIdx = activeIdx;
        if (countRef.current) {
          countRef.current.textContent = formatCounter(activeIdx);
        }
        const chapter =
          BASE_FRAMES[activeIdx]?.chapterGroup ?? "COURTS & RIDES";
        if (chapter !== lastChapter) {
          lastChapter = chapter;
          if (chapterRef.current) {
            chapterRef.current.textContent = chapter;
          }
        }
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
        if (outer!.style.height || track!.style.transform || rafId) {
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

      const viewportWidth = viewport!.clientWidth || window.innerWidth;
      const stickyH =
        sticky!.offsetHeight ||
        Math.max(360, window.innerHeight - HEADER_HEIGHT);
      const trackWidth = track!.scrollWidth;
      const maxShift = Math.max(0, trackWidth - viewportWidth);
      const pace = window.innerWidth <= 780 ? 0.62 : 0.72;
      const desiredHeight = stickyH + Math.round(maxShift * pace);

      if (Math.abs(outer!.offsetHeight - desiredHeight) > 1) {
        outer!.style.height = `${desiredHeight}px`;
      }

      const scrollTravel = Math.max(1, desiredHeight - stickyH);
      const cardCenters = metricsRef.current.cardCenters;
      const cardWidths = metricsRef.current.cardWidths;

      for (let i = 0; i < TOTAL_FRAMES; i++) {
        const cardEl = cardRefs.current[i];
        if (!cardEl) continue;
        const w = cardEl.offsetWidth;
        const center = cardEl.offsetLeft + w * 0.5;
        cardWidths[i] = w;
        cardCenters[i] = center;
        const exactAnchorP =
          maxShift > 0
            ? clamp01((center - viewportWidth * 0.5) / maxShift)
            : i / (TOTAL_FRAMES - 1);
        cardEl.style.setProperty("--anchor-p", exactAnchorP.toFixed(4));
      }

      metricsRef.current.viewportWidth = viewportWidth;
      metricsRef.current.maxShift = maxShift;
      metricsRef.current.scrollTravel = scrollTravel;

      stopRaf();
      targetP = computeTarget();
      curP = targetP;
      initialized = true;
      lastActiveIdx = -1;
      apply(curP);
    }

    function scheduleMeasure() {
      if (!measureRaf) {
        measureRaf = requestAnimationFrame(measure);
      }
    }

    const ro = new ResizeObserver(scheduleMeasure);
    ro.observe(track);
    ro.observe(viewport);
    measure();

    const unsubscribeScroll = subscribeScroll(onScroll);
    window.addEventListener("resize", scheduleMeasure, { passive: true });
    mqReduce.addEventListener("change", scheduleMeasure);

    return () => {
      stopRaf();
      if (measureRaf) cancelAnimationFrame(measureRaf);
      ro.disconnect();
      unsubscribeScroll();
      window.removeEventListener("resize", scheduleMeasure);
      mqReduce.removeEventListener("change", scheduleMeasure);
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

  function handleCardFocus(
    frameIdx: number,
    event: FocusEvent<HTMLButtonElement>,
  ) {
    // Prevent browser focus-scrolling from mutating overflow:hidden scrollLeft
    if (viewportRef.current && viewportRef.current.scrollLeft !== 0) {
      viewportRef.current.scrollLeft = 0;
    }
    if (stickyRef.current && stickyRef.current.scrollLeft !== 0) {
      stickyRef.current.scrollLeft = 0;
    }

    if (pointerFocusRef.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const outer = outerRef.current;
    if (!outer) return;

    const {
      viewportWidth,
      maxShift,
      scrollTravel,
      cardCenters,
      cardWidths,
      curX,
    } = metricsRef.current;
    if (maxShift <= 0) return;

    const center = cardCenters[frameIdx] ?? 0;
    const halfW = (cardWidths[frameIdx] ?? 240) * 0.5;
    const screenLeft = center - halfW - curX;
    const screenRight = center + halfW - curX;
    const isOffScreen = screenLeft < 24 || screenRight > viewportWidth - 24;

    const outerRect = outer.getBoundingClientRect();
    const isPinned =
      outerRect.top <= HEADER_HEIGHT + 8 &&
      outerRect.bottom >= window.innerHeight - 8;

    const isKeyboardFocus = event.currentTarget.matches(":focus-visible");
    if ((isKeyboardFocus || isOffScreen) && (isOffScreen || !isPinned)) {
      const desiredP = clamp01((center - viewportWidth * 0.5) / maxShift);
      const offset = Math.round(desiredP * scrollTravel) - HEADER_HEIGHT;
      scrollToElement(outer, offset);
    }
  }

  function openFrame(item: TrackFrame) {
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
      className="ot-reel-section ot-collage-section ot-hscroll-stage"
      aria-label="After Hours horizontal scattered gallery"
    >
      <div ref={stickyRef} className="ot-collage-sticky ot-hscroll-sticky">
        <div className="ot-collage-top ot-hscroll-hud">
          <div className="ot-collage-title">
            <small className="ot-collage-kicker">
              SCROLL TO PAN RIGHT{" // "}AFTER HOURS
            </small>
            <h2>
              Off-duty <em>frames</em>
            </h2>
          </div>
          <div className="ot-collage-progress">
            <span ref={countRef} className="ot-collage-count" aria-live="off">
              01 / 10
            </span>
            <div className="ot-collage-bar" aria-hidden="true">
              <span ref={barRef} />
            </div>
          </div>
        </div>

        <div ref={viewportRef} className="ot-hscroll-viewport">
          <div ref={trackRef} className="ot-hscroll-track">
            {TRACK_ITEMS.map((item) => {
              if (item.kind === "note") {
                const noteStyle = {
                  "--oy-d": item.offsetYDesktop,
                  "--oy-m": item.offsetYMobile,
                  "--gap-d": item.gapDesktop,
                  "--gap-m": item.gapMobile,
                  "--depth-tier": item.depthTier,
                  "--px-d": item.pxAmpDesktop,
                  "--px-m": item.pxAmpMobile,
                } as CSSProperties;

                return (
                  <aside
                    key={item.id}
                    className={`ot-hscroll-note ot-lane-${item.lane}`}
                    style={noteStyle}
                  >
                    <span className="ot-hscroll-note-rule" aria-hidden="true" />
                    <small className="ot-hscroll-note-kicker">
                      {item.kicker}
                    </small>
                    <p>{item.body}</p>
                  </aside>
                );
              }

              const cardStyle = {
                "--oy-d": item.offsetYDesktop,
                "--oy-m": item.offsetYMobile,
                "--gap-d": item.gapDesktop,
                "--gap-m": item.gapMobile,
                "--tilt": item.tilt,
                "--depth-tier": item.depthTier,
                "--px-d": item.pxAmpDesktop,
                "--px-m": item.pxAmpMobile,
                "--anchor-p": item.anchorP,
                "--wm": `${item.mobileWidthVw}vw`,
                "--z": item.zIndex,
              } as CSSProperties;

              return (
                <button
                  key={item.id}
                  ref={(node) => {
                    cardRefs.current[item.frameIdx] = node;
                  }}
                  type="button"
                  className={`ot-collage-card ot-hscroll-card ot-tier-${item.scaleTier} ot-lane-${item.lane}${item.isFocal ? " ot-collage-focal ot-hscroll-focal" : ""}`}
                  style={cardStyle}
                  onPointerDown={() => {
                    pointerFocusRef.current = true;
                  }}
                  onClick={() => {
                    pointerFocusRef.current = false;
                    openFrame(item);
                  }}
                  onPointerUp={() => {
                    requestAnimationFrame(() => {
                      pointerFocusRef.current = false;
                    });
                  }}
                  onFocus={(event) => handleCardFocus(item.frameIdx, event)}
                  aria-label={`Inspect ${item.num} ${item.tag}: ${item.caption}`}
                >
                  <span className="ot-card-tag">
                    <em>{item.num}</em>
                    <span>{item.tag}</span>
                  </span>
                  <span
                    className="ot-card-frame"
                    style={{ aspectRatio: item.aspect }}
                  >
                    <span className="ot-card-zoom">
                      <img
                        src={item.src}
                        width={item.width}
                        height={item.height}
                        alt={item.alt}
                        loading="eager"
                        decoding="async"
                        style={{ objectPosition: item.objectPosition }}
                      />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="ot-hscroll-foot" aria-hidden="true">
          <span ref={chapterRef} className="ot-hscroll-foot-chapter">
            COURTS &amp; RIDES
          </span>
          <span className="ot-hscroll-foot-hint">
            10 FRAMES · CLICK TO INSPECT
          </span>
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
