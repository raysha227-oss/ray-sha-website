"use client";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
} from "react";
import { RollingText } from "../layout/rolling-text";
import { Signature } from "../layout/signature";
import { JournalPhoto } from "./journal-photo";
import type { GalleryPhoto } from "./photo-slider";
import { personalGalleries as photos } from "@/content/personal-galleries";
import {
  resizeSmoothScroll,
  scrollToElement,
  scrollToY,
  subscribeScroll,
} from "@/lib/scroll-bus";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const HEADER_HEIGHT = 64;
const DAMPING = 7.5;
const EPSILON_P = 0.0003;
const EPSILON_PX = 0.25;

const subjects = [
  "All",
  "Rides",
  "Cooking",
  "Art & paper",
  "Music",
  "School life",
  "Photography",
] as const;

type SubjectFilter = (typeof subjects)[number];
type ChapterSubject = Exclude<SubjectFilter, "All">;
type HeaderLane = "high" | "mid" | "interlude";

type MediaBlock =
  | {
      kind: "single";
      index: number;
      aspect: "3/4" | "4/3";
      lane: "high" | "low" | "mid";
      size?: "std" | "hero" | "wide" | "solo";
    }
  | {
      kind: "pair";
      indices: [number, number];
    };

type ChapterRecord = {
  id: string;
  num: string;
  subject: ChapterSubject;
  title: string;
  body: string;
  images: readonly GalleryPhoto[];
  link?: readonly [string, string];
  headerLane: HeaderLane;
  blocks: readonly MediaBlock[];
  isTennisDiptych?: boolean;
};

// Contiguous 6-subject chapter order matching Filter Bar 1:1
// Hard lock: #club-activities sits immediately before #yygs
const records: readonly ChapterRecord[] = [
  {
    id: "cycling",
    num: "01",
    subject: "Rides",
    title: "By the river",
    body: "I ride my bike, stop by the water, and sometimes take photographs along the way.",
    images: photos.cycling.slice(1, 3),
    headerLane: "high",
    blocks: [
      { kind: "single", index: 0, aspect: "3/4", lane: "high" },
      { kind: "single", index: 1, aspect: "3/4", lane: "low" },
    ],
  },
  {
    id: "cars",
    num: "02",
    subject: "Rides",
    title: "IONIQ 5 N & car engineering",
    body: "I love cars—not just how they run, but how their drivetrains, cooling, and suspension are engineered to hold up reliably. As for actually “driving” on the sim rig, I mostly crash out—which I guess is its own kind of fun.",
    images: photos.cars,
    headerLane: "mid",
    blocks: [
      { kind: "single", index: 0, aspect: "4/3", lane: "low", size: "hero" },
      { kind: "pair", indices: [1, 2] },
    ],
  },
  {
    id: "cooking",
    num: "03",
    subject: "Cooking",
    title: "In the kitchen",
    body: "Preparing ingredients, checking the pastries, and making something to eat together.",
    images: [photos.cooking[1], photos.cooking[0]],
    headerLane: "high",
    blocks: [
      { kind: "single", index: 0, aspect: "3/4", lane: "high" },
      { kind: "single", index: 1, aspect: "4/3", lane: "low" },
    ],
  },
  {
    id: "art",
    num: "04",
    subject: "Art & paper",
    title: "Chinese paintings",
    body: "I paint landscapes, flowers, and birds.",
    images: [],
    link: ["See the paintings", "/off-track/paintings"],
    headerLane: "interlude",
    blocks: [],
  },
  {
    id: "paper-craft",
    num: "05",
    subject: "Art & paper",
    title: "Cut and folded",
    body: "I make kirigami structures and fold paper planes.",
    images: [
      {
        src: "/media/kirigami-cut-structure.jpg",
        width: 1012,
        height: 1800,
        alt: "Opened kirigami structure",
        caption: "A cut structure, opened out.",
      },
    ],
    link: ["Kirigami robot", "/work/kirigami"],
    headerLane: "mid",
    blocks: [
      { kind: "single", index: 0, aspect: "3/4", lane: "mid", size: "solo" },
    ],
  },
  {
    id: "music",
    num: "06",
    subject: "Music",
    title: "Erhu practice",
    body: "I’ve played erhu as an amateur for three years. Practising is part of my week.",
    images: photos.erhu,
    link: [
      "Listen to my erhu playlist",
      "https://youtube.com/playlist?list=PLVKdPHXkK6YQ&si=b44_5LPVlcJklXAB",
    ],
    headerLane: "high",
    blocks: [
      { kind: "single", index: 0, aspect: "3/4", lane: "low" },
      { kind: "single", index: 1, aspect: "3/4", lane: "high" },
    ],
  },
  {
    id: "asb-events",
    num: "07",
    subject: "School life",
    title: "Onstage",
    body: "Hosting school events, from sharing a microphone to joining the group photograph.",
    images: photos.hosting.slice(1),
    headerLane: "mid",
    blocks: [
      { kind: "single", index: 0, aspect: "4/3", lane: "mid", size: "wide" },
    ],
  },
  {
    id: "club-activities",
    num: "08",
    subject: "School life",
    title: "On the tennis court",
    body: "Daytime rallies and practice under the lights.",
    images: [photos.tennis[2], photos.tennis[0]],
    headerLane: "high",
    isTennisDiptych: true,
    blocks: [
      { kind: "single", index: 0, aspect: "4/3", lane: "mid" },
      { kind: "single", index: 1, aspect: "4/3", lane: "mid" },
    ],
  },
  {
    id: "yygs",
    num: "09",
    subject: "School life",
    title: "Yale Young Global Scholars",
    body: "Summer 2025 at Yale—living in Pierson College, presenting with my capstone group, YYGS family, and departure day.",
    images: [photos.yygs[0], photos.yygs[1], photos.yygs[2], photos.yygs[5]],
    headerLane: "mid",
    blocks: [
      { kind: "single", index: 0, aspect: "3/4", lane: "high", size: "hero" },
      { kind: "pair", indices: [1, 2] },
      { kind: "single", index: 3, aspect: "4/3", lane: "low" },
    ],
  },
  {
    id: "ap-es",
    num: "10",
    subject: "School life",
    title: "AP Environmental Science",
    body: "In-school APES lab experiments measuring COD, BOD, and dissolved oxygen (DO) across water samples.",
    images: photos.waterChemistry,
    headerLane: "high",
    blocks: [
      { kind: "single", index: 0, aspect: "4/3", lane: "low", size: "hero" },
      { kind: "pair", indices: [1, 2] },
    ],
  },
  {
    id: "photography",
    num: "11",
    subject: "Photography",
    title: "Behind the camera",
    body: "I also do photography—from filming school events to shooting outdoor field sessions for my kirigami robot ahead of GENIUS Olympiad.",
    images: [photos.camera[1], photos.camera[3]],
    headerLane: "mid",
    blocks: [
      { kind: "single", index: 0, aspect: "3/4", lane: "high" },
      { kind: "single", index: 1, aspect: "4/3", lane: "low" },
    ],
  },
  {
    id: "trips",
    num: "12",
    subject: "Photography",
    title: "On trips",
    body: "Candid stops, ferry crossings, and goofy portraits with friends along the way.",
    images: photos.trips,
    headerLane: "high",
    blocks: [
      { kind: "single", index: 0, aspect: "3/4", lane: "low", size: "hero" },
      { kind: "pair", indices: [1, 2] },
      { kind: "pair", indices: [3, 4] },
    ],
  },
  {
    id: "waic",
    num: "13",
    subject: "Photography",
    title: "WAIC",
    body: "Walking the World Artificial Intelligence Conference floor—from AI compute racks to an articulated pipe robot built for CH4 inspection.",
    images: photos.waic,
    headerLane: "mid",
    blocks: [
      { kind: "single", index: 0, aspect: "4/3", lane: "high", size: "hero" },
      { kind: "pair", indices: [1, 2] },
      { kind: "single", index: 3, aspect: "4/3", lane: "low" },
    ],
  },
];

const subjectMicroIndex: readonly {
  num: string;
  label: ChapterSubject;
  chapterId: string;
}[] = [
  { num: "01", label: "Rides", chapterId: "cycling" },
  { num: "02", label: "Cooking", chapterId: "cooking" },
  { num: "03", label: "Art & paper", chapterId: "art" },
  { num: "04", label: "Music", chapterId: "music" },
  { num: "05", label: "School life", chapterId: "asb-events" },
  { num: "06", label: "Photography", chapterId: "photography" },
];

function clamp(value: number, min: number, max: number) {
  return value <= min ? min : value >= max ? max : value;
}

function clamp01(value: number) {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

function formatCounter(index: number, total: number) {
  const safeTotal = Math.max(1, total);
  const current = String(clamp(index + 1, 1, safeTotal)).padStart(2, "0");
  return `${current} / ${String(safeTotal).padStart(2, "0")}`;
}

function formatFootLabel(record: ChapterRecord | undefined) {
  if (!record) return "01 // RIDES · BY THE RIVER";
  return `${record.num} // ${record.subject.toUpperCase()} · ${record.title.toUpperCase()}`;
}

type StageMetrics = {
  viewportWidth: number;
  stickyH: number;
  trackWidth: number;
  maxShift: number;
  pace: number;
  prePinSpan: number;
  prePinShift: number;
  prePinExp: number;
  pinnedTravel: number;
  scrollTravel: number;
  curTx: number;
  chapterLefts: number[];
  chapterIds: string[];
  closerLeft: number | null;
};

export function SubjectIndex() {
  const [subject, setSubject] = useState<SubjectFilter>("All");

  const visibleRecords = useMemo(
    () =>
      subject === "All"
        ? records
        : records.filter((r) => r.subject === subject),
    [subject],
  );

  const outerRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const footLabelRef = useRef<HTMLSpanElement>(null);
  const footHintRef = useRef<HTMLSpanElement>(null);
  const closerRef = useRef<HTMLElement>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const filterBtnRefs = useRef<Map<SubjectFilter, HTMLButtonElement | null>>(
    new Map(),
  );

  const pointerDownRef = useRef(false);
  const filterResetPendingRef = useRef(false);
  const pendingJumpIdRef = useRef<string | null>(null);
  const measureNowRef = useRef<(() => void) | null>(null);

  const metricsRef = useRef<StageMetrics>({
    viewportWidth: 1440,
    stickyH: 836,
    trackWidth: 1440,
    maxShift: 0,
    pace: 0.55,
    prePinSpan: 0,
    prePinShift: 0,
    prePinExp: 2,
    pinnedTravel: 0,
    scrollTravel: 1,
    curTx: 0,
    chapterLefts: [],
    chapterIds: [],
    closerLeft: null,
  });

  const scrollToChapterId = useCallback((rawId: string, immediate = false) => {
    const id = rawId === "notes" ? "art" : rawId;
    const outer = outerRef.current;
    if (!outer || !id) return;

    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mqReduce.matches) {
      const targetEl = document.getElementById(rawId);
      if (targetEl) {
        scrollToElement(targetEl, -88);
      }
      return;
    }

    const m = metricsRef.current;
    const outerPinTopY = Math.max(
      0,
      Math.round(
        window.scrollY + outer.getBoundingClientRect().top - HEADER_HEIGHT,
      ),
    );

    if (m.maxShift <= 0 || m.pinnedTravel <= 0) {
      scrollToY(outerPinTopY, immediate);
      return;
    }

    let targetTrackLeft: number | null = null;
    if (id === "about" && m.closerLeft !== null) {
      targetTrackLeft = m.closerLeft;
    } else {
      const idx = m.chapterIds.indexOf(id);
      if (idx >= 0) {
        targetTrackLeft = m.chapterLefts[idx] ?? null;
      }
    }

    if (targetTrackLeft === null) {
      const targetEl = document.getElementById(rawId);
      if (targetEl) scrollToElement(targetEl, -88);
      return;
    }

    const leadMargin =
      m.viewportWidth <= 780
        ? 18
        : Math.min(64, Math.max(28, Math.round(m.viewportWidth * 0.04)));
    const desiredTx = clamp(
      targetTrackLeft - leadMargin,
      m.prePinShift,
      m.maxShift,
    );
    const remainingShift = Math.max(1, m.maxShift - m.prePinShift);
    const pinnedFrac = clamp01((desiredTx - m.prePinShift) / remainingShift);
    const desiredY = outerPinTopY + Math.round(pinnedFrac * m.pinnedTravel);

    scrollToY(desiredY, immediate);
  }, []);

  const handleSelectSubject = useCallback(
    (next: SubjectFilter) => {
      if (next === subject) {
        const outer = outerRef.current;
        if (outer) {
          const outerPinTopY = Math.max(
            0,
            Math.round(
              window.scrollY +
                outer.getBoundingClientRect().top -
                HEADER_HEIGHT,
            ),
          );
          if (window.scrollY > outerPinTopY + 2) {
            scrollToY(outerPinTopY, false);
          }
        }
        return;
      }
      filterResetPendingRef.current = true;
      setSubject(next);
    },
    [subject],
  );

  const handleOpenerJump = useCallback(
    (chapterId: string) => {
      window.history.replaceState(null, "", `#${chapterId}`);
      scrollToChapterId(chapterId, false);
    },
    [scrollToChapterId],
  );

  // Horizontal scroll choreography, ResizeObserver caching, pre-pin diagonal entry & reading spy
  useIsomorphicLayoutEffect(() => {
    const outer = outerRef.current;
    const sticky = stickyRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!outer || !sticky || !viewport || !track) return;

    chapterRefs.current.length = visibleRecords.length;

    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    let curTx = 0;
    let targetTx = 0;
    let targetHudOpacity = 1;
    let curHudOpacity = 1;
    let rafId = 0;
    let measureRaf = 0;
    let lastTime = 0;
    let initialized = false;
    let lastActiveIdx = -1;
    let lastReadingSubject: SubjectFilter | null = null;

    function stopRaf() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
    }

    function clearReadingBadges() {
      outer!
        .querySelectorAll<HTMLButtonElement>(
          ".ot-chapters-filters button[data-reading]",
        )
        .forEach((btn) => btn.removeAttribute("data-reading"));
      lastReadingSubject = null;
    }

    function scrollFilterPillIntoView(
      btn: HTMLButtonElement | null | undefined,
    ) {
      if (!btn) return;
      const filtersEl = btn.parentElement;
      if (!filtersEl || filtersEl.scrollWidth <= filtersEl.clientWidth + 2) {
        return;
      }
      const targetLeft = Math.max(
        0,
        btn.offsetLeft - (filtersEl.clientWidth - btn.offsetWidth) / 2,
      );
      filtersEl.scrollTo({
        left: targetLeft,
        behavior: mqReduce.matches ? "auto" : "smooth",
      });
    }

    function setReadingSubject(activeSubject: ChapterSubject | null) {
      if (subject !== "All") {
        clearReadingBadges();
        return;
      }
      if (activeSubject === lastReadingSubject) return;
      lastReadingSubject = activeSubject;
      let activeBtn: HTMLButtonElement | null = null;
      for (const [key, btn] of filterBtnRefs.current.entries()) {
        if (!btn) continue;
        if (activeSubject && key === activeSubject) {
          btn.setAttribute("data-reading", "true");
          activeBtn = btn;
        } else if (btn.hasAttribute("data-reading")) {
          btn.removeAttribute("data-reading");
        }
      }
      if (activeBtn) {
        scrollFilterPillIntoView(activeBtn);
      }
    }

    if (subject !== "All") {
      clearReadingBadges();
      scrollFilterPillIntoView(filterBtnRefs.current.get(subject));
    }

    function applyReducedState() {
      stopRaf();
      initialized = false;
      curTx = 0;
      targetTx = 0;
      curHudOpacity = 1;
      targetHudOpacity = 1;
      outer!.style.height = "";
      outer!.style.setProperty("--hud-opacity", "1");
      outer!.style.setProperty("--hud-pe", "auto");
      track!.style.transform = "";
      if (barRef.current) {
        barRef.current.style.transform = "scaleX(1)";
      }
      if (countRef.current) {
        const total = String(visibleRecords.length).padStart(2, "0");
        countRef.current.textContent =
          visibleRecords.length > 1 ? `01—${total}` : `01 / ${total}`;
      }
      if (footLabelRef.current) {
        footLabelRef.current.textContent = formatFootLabel(visibleRecords[0]);
      }
      if (footHintRef.current) {
        footHintRef.current.textContent = "CLICK PRINT TO ENLARGE";
      }
      clearReadingBadges();
      metricsRef.current.maxShift = 0;
      metricsRef.current.pinnedTravel = 0;
      metricsRef.current.prePinSpan = 0;
      metricsRef.current.prePinShift = 0;
      metricsRef.current.curTx = 0;
      resizeSmoothScroll();
    }

    function computeTarget(): { tx: number; hudOpacity: number } {
      if (mqReduce.matches) {
        return { tx: 0, hudOpacity: 1 };
      }
      const m = metricsRef.current;
      if (m.maxShift <= 0) {
        return { tx: 0, hudOpacity: 1 };
      }

      const rectTop = outer!.getBoundingClientRect().top;
      const s = HEADER_HEIGHT + m.prePinSpan - rectTop;

      if (s <= 0) {
        return {
          tx: 0,
          hudOpacity: m.prePinSpan > 0 ? 0 : 1,
        };
      }

      if (m.prePinSpan > 0 && s < m.prePinSpan) {
        const u = s / m.prePinSpan;
        const tx = m.prePinShift * Math.pow(u, m.prePinExp);
        // Keep Filter HUD invisible during pre-pin glide so Stage 1 -> Stage 2 stays unbroken #F6F5F0
        const hudU = clamp01((u - 0.72) / 0.28);
        const hudOpacity = hudU * hudU * (3 - 2 * hudU);
        return { tx, hudOpacity };
      }

      const pinnedS = Math.max(0, s - m.prePinSpan);
      const pinnedFrac = clamp01(pinnedS / Math.max(1, m.pinnedTravel));
      const tx = m.prePinShift + pinnedFrac * (m.maxShift - m.prePinShift);
      return { tx, hudOpacity: 1 };
    }

    function apply(tx: number, hudOpacity: number) {
      if (mqReduce.matches) return;
      const m = metricsRef.current;
      m.curTx = tx;

      track!.style.transform =
        m.maxShift > 0
          ? `translate3d(${(-tx).toFixed(2)}px, 0, 0)`
          : "translate3d(0px, 0, 0)";

      outer!.style.setProperty("--hud-opacity", hudOpacity.toFixed(3));
      outer!.style.setProperty("--hud-pe", hudOpacity > 0.6 ? "auto" : "none");

      if (footHintRef.current) {
        footHintRef.current.textContent =
          m.maxShift > 0
            ? "SCROLL TO PAN RIGHT · CLICK PRINT TO ENLARGE"
            : "CLICK PRINT TO ENLARGE";
      }

      const progress = m.maxShift > 0 ? clamp01(tx / m.maxShift) : 1;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      const count = visibleRecords.length;
      if (count <= 0) return;

      let activeIdx = 0;
      let readingX = tx + m.viewportWidth * 0.48;
      if (m.maxShift > 0) {
        if (progress >= 0.985) {
          activeIdx = count - 1;
        } else {
          readingX = tx + m.viewportWidth * (0.48 + progress * 0.24);
          for (let i = 0; i < count; i++) {
            if ((m.chapterLefts[i] ?? 0) <= readingX) {
              activeIdx = i;
            } else {
              break;
            }
          }
        }
      }

      const onOpener =
        subject === "All" &&
        m.maxShift > 0 &&
        (tx < m.prePinShift * 0.92 ||
          readingX < (m.chapterLefts[0] ?? 0) - m.viewportWidth * 0.12);

      if (activeIdx !== lastActiveIdx) {
        lastActiveIdx = activeIdx;
        if (countRef.current) {
          countRef.current.textContent = formatCounter(activeIdx, count);
        }
        const activeRecord = visibleRecords[activeIdx];
        if (footLabelRef.current) {
          footLabelRef.current.textContent = formatFootLabel(activeRecord);
        }
      }

      const activeRecord = visibleRecords[activeIdx];
      setReadingSubject(onOpener ? null : (activeRecord?.subject ?? null));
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

      const ease = dt > 0 ? 1 - Math.exp(-DAMPING * dt) : 0;
      if (ease > 0) {
        curTx += (targetTx - curTx) * ease;
        curHudOpacity += (targetHudOpacity - curHudOpacity) * ease;
      }

      const m = metricsRef.current;
      const denom = Math.max(1, m.maxShift);
      const diffPx = Math.abs(targetTx - curTx);
      const diffP = diffPx / denom;
      const diffHud = Math.abs(targetHudOpacity - curHudOpacity);

      if (diffP < EPSILON_P && diffPx < EPSILON_PX && diffHud < 0.002) {
        curTx = targetTx;
        curHudOpacity = targetHudOpacity;
        apply(curTx, curHudOpacity);
        rafId = 0;
        lastTime = 0;
        return;
      }

      apply(curTx, curHudOpacity);
      rafId = requestAnimationFrame(tick);
    }

    function onScroll() {
      if (mqReduce.matches) {
        if (outer!.style.height || track!.style.transform || rafId) {
          applyReducedState();
        }
        return;
      }

      const next = computeTarget();
      targetTx = next.tx;
      targetHudOpacity = next.hudOpacity;

      if (!initialized) {
        initialized = true;
        curTx = targetTx;
        curHudOpacity = targetHudOpacity;
        apply(curTx, curHudOpacity);
        return;
      }

      const m = metricsRef.current;
      const denom = Math.max(1, m.maxShift);
      const diffPx = Math.abs(targetTx - curTx);
      const diffP = diffPx / denom;
      const diffHud = Math.abs(targetHudOpacity - curHudOpacity);

      if (diffP < EPSILON_P && diffPx < EPSILON_PX && diffHud < 0.002) {
        if (curTx !== targetTx || curHudOpacity !== targetHudOpacity) {
          curTx = targetTx;
          curHudOpacity = targetHudOpacity;
          apply(curTx, curHudOpacity);
        }
        stopRaf();
        return;
      }

      if (!rafId) {
        const firstStep = 1 - Math.exp(-DAMPING * (1 / 60));
        curTx += (targetTx - curTx) * firstStep;
        curHudOpacity += (targetHudOpacity - curHudOpacity) * firstStep;
        const nextDiffPx = Math.abs(targetTx - curTx);
        if (
          nextDiffPx / denom < EPSILON_P &&
          nextDiffPx < EPSILON_PX &&
          Math.abs(targetHudOpacity - curHudOpacity) < 0.002
        ) {
          curTx = targetTx;
          curHudOpacity = targetHudOpacity;
          apply(curTx, curHudOpacity);
          return;
        }
        apply(curTx, curHudOpacity);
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
      const viewportWidth = viewport!.clientWidth || vw;
      const stickyH = sticky!.offsetHeight || Math.max(360, vh - HEADER_HEIGHT);
      const trackWidth = track!.scrollWidth;
      const maxShift = Math.max(0, trackWidth - viewportWidth);

      const pace =
        vw <= 780
          ? 0.5
          : maxShift > 6000
            ? 0.55
            : maxShift > 2400
              ? 0.68
              : 0.82;

      const isAllMode = subject === "All";
      let prePinSpan = 0;
      let prePinShift = 0;
      let prePinExp = 2;
      let pinnedTravel = 0;

      if (maxShift > 0) {
        if (isAllMode) {
          const rawPrePinSpan = Math.round(
            Math.max(120, (vh - HEADER_HEIGHT) * 0.65),
          );
          const trackPadLeft =
            parseFloat(window.getComputedStyle(track!).paddingLeft) || 0;
          const targetLeadEdge =
            vw <= 780 ? 18 : Math.min(64, Math.max(24, vw * 0.04));
          const idealShift = Math.max(0, trackPadLeft - targetLeadEdge);
          const vPin = 1 / pace;
          const maxSmoothShift = vPin * rawPrePinSpan * 0.82;
          prePinShift = Math.min(idealShift, maxSmoothShift, maxShift * 0.25);

          if (prePinShift > 4) {
            // Keep pre-pin acceleration exponent smooth (1.2..2.8) on both desktop and mobile
            prePinSpan = Math.min(
              rawPrePinSpan,
              Math.max(96, Math.round((prePinShift * 2.75) / vPin)),
            );
            const remainingShift = Math.max(1, maxShift - prePinShift);
            pinnedTravel = Math.max(1, Math.round(remainingShift * pace));
            const actualVPin = remainingShift / pinnedTravel;
            prePinExp = clamp(
              (actualVPin * prePinSpan) / prePinShift,
              1.18,
              2.95,
            );
          } else {
            prePinShift = 0;
            prePinSpan = 0;
            pinnedTravel = Math.max(1, Math.round(maxShift * pace));
          }
        } else {
          pinnedTravel = Math.max(1, Math.round(maxShift * pace));
        }
      }

      const desiredHeight = stickyH + pinnedTravel;
      let heightChanged = false;
      if (Math.abs(outer!.offsetHeight - desiredHeight) > 1) {
        outer!.style.height = `${desiredHeight}px`;
        heightChanged = true;
      }

      const chapterLefts: number[] = [];
      const chapterIds: string[] = [];
      for (let i = 0; i < visibleRecords.length; i++) {
        const el = chapterRefs.current[i];
        chapterLefts.push(el ? el.offsetLeft : 0);
        chapterIds.push(visibleRecords[i].id);
      }

      const closerLeft =
        subject === "All" && closerRef.current
          ? closerRef.current.offsetLeft
          : null;

      metricsRef.current = {
        viewportWidth,
        stickyH,
        trackWidth,
        maxShift,
        pace,
        prePinSpan,
        prePinShift,
        prePinExp,
        pinnedTravel,
        scrollTravel: Math.max(1, prePinSpan + pinnedTravel),
        curTx,
        chapterLefts,
        chapterIds,
        closerLeft,
      };

      if (heightChanged) {
        resizeSmoothScroll();
      }

      // If user clicked a filter button, re-anchor immediately so shorter subjects never drop into the footer
      if (filterResetPendingRef.current) {
        filterResetPendingRef.current = false;
        resizeSmoothScroll();
        const outerPinTopY = Math.max(
          0,
          Math.round(
            window.scrollY + outer!.getBoundingClientRect().top - HEADER_HEIGHT,
          ),
        );
        const reanchored = window.scrollY > outerPinTopY + 2;
        if (reanchored) {
          window.scrollTo(0, outerPinTopY);
          scrollToY(outerPinTopY, true);
        }
        stopRaf();
        const resetTarget = reanchored
          ? { tx: prePinShift, hudOpacity: 1 }
          : computeTarget();
        curTx = resetTarget.tx;
        targetTx = resetTarget.tx;
        curHudOpacity = resetTarget.hudOpacity;
        targetHudOpacity = resetTarget.hudOpacity;
        initialized = true;
        lastActiveIdx = -1;
        apply(curTx, curHudOpacity);
        return;
      }

      stopRaf();
      const next = computeTarget();
      targetTx = next.tx;
      targetHudOpacity = next.hudOpacity;
      curTx = targetTx;
      curHudOpacity = targetHudOpacity;
      initialized = true;
      lastActiveIdx = -1;
      apply(curTx, curHudOpacity);
    }

    function scheduleMeasure() {
      if (!measureRaf) {
        measureRaf = requestAnimationFrame(measure);
      }
    }

    measureNowRef.current = measure;

    const ro = new ResizeObserver(scheduleMeasure);
    ro.observe(track);
    ro.observe(viewport);
    measure();

    // If a chapter jump triggered a subject switch back to "All", execute the horizontal glide now
    let jumpRaf1 = 0;
    let jumpRaf2 = 0;
    let jumpRaf3 = 0;
    if (subject === "All" && pendingJumpIdRef.current) {
      const targetId = pendingJumpIdRef.current;
      pendingJumpIdRef.current = null;
      jumpRaf1 = requestAnimationFrame(() => {
        jumpRaf2 = requestAnimationFrame(() => {
          jumpRaf3 = requestAnimationFrame(() => {
            measure();
            scrollToChapterId(targetId, false);
          });
        });
      });
    }

    const unsubscribeScroll = subscribeScroll(onScroll);
    window.addEventListener("resize", scheduleMeasure, { passive: true });
    mqReduce.addEventListener("change", scheduleMeasure);

    // Passive touch horizontal-swipe bridge: converts horizontal thumb drags into vertical runway progress
    let touchActive = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastMoveTime = 0;
    let velocityX = 0;
    let lockedAxis: "x" | "y" | null = null;
    let touchPinTopY = 0;

    function onTouchStart(e: TouchEvent) {
      if (e.touches.length !== 1 || mqReduce.matches) {
        touchActive = false;
        return;
      }
      const m = metricsRef.current;
      if (m.maxShift <= 0 || m.pinnedTravel <= 0) {
        touchActive = false;
        return;
      }
      const t = e.touches[0];
      touchActive = true;
      startX = t.clientX;
      startY = t.clientY;
      lastX = t.clientX;
      lastMoveTime = performance.now();
      velocityX = 0;
      lockedAxis = null;
      touchPinTopY = Math.max(
        0,
        Math.round(
          window.scrollY + outer!.getBoundingClientRect().top - HEADER_HEIGHT,
        ),
      );
    }

    function onTouchMove(e: TouchEvent) {
      if (!touchActive || e.touches.length !== 1) return;
      const t = e.touches[0];
      const totalDx = t.clientX - startX;
      const totalDy = t.clientY - startY;

      if (!lockedAxis && Math.hypot(totalDx, totalDy) > 8) {
        lockedAxis = Math.abs(totalDx) > Math.abs(totalDy) * 1.15 ? "x" : "y";
      }

      if (lockedAxis !== "x") return;

      const now = performance.now();
      const stepDx = lastX - t.clientX;
      const dtMs = Math.max(1, now - lastMoveTime);
      velocityX = stepDx / dtMs;
      lastX = t.clientX;
      lastMoveTime = now;

      const m = metricsRef.current;
      const minY = Math.max(0, touchPinTopY);
      const maxY = touchPinTopY + m.pinnedTravel;
      const deltaY = stepDx * m.pace * 1.15;
      const nextY = clamp(window.scrollY + deltaY, minY, maxY);
      scrollToY(nextY, true);
    }

    function onTouchEnd() {
      if (touchActive && lockedAxis === "x" && Math.abs(velocityX) > 0.25) {
        const m = metricsRef.current;
        const minY = Math.max(0, touchPinTopY);
        const maxY = touchPinTopY + m.pinnedTravel;
        const momentumY = clamp(
          window.scrollY + velocityX * 220 * m.pace,
          minY,
          maxY,
        );
        scrollToY(momentumY, false);
      }
      touchActive = false;
      lockedAxis = null;
    }

    viewport.addEventListener("touchstart", onTouchStart, { passive: true });
    viewport.addEventListener("touchmove", onTouchMove, { passive: true });
    viewport.addEventListener("touchend", onTouchEnd, { passive: true });
    viewport.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      stopRaf();
      if (measureRaf) cancelAnimationFrame(measureRaf);
      if (jumpRaf1) cancelAnimationFrame(jumpRaf1);
      if (jumpRaf2) cancelAnimationFrame(jumpRaf2);
      if (jumpRaf3) cancelAnimationFrame(jumpRaf3);
      ro.disconnect();
      unsubscribeScroll();
      window.removeEventListener("resize", scheduleMeasure);
      mqReduce.removeEventListener("change", scheduleMeasure);
      viewport.removeEventListener("touchstart", onTouchStart);
      viewport.removeEventListener("touchmove", onTouchMove);
      viewport.removeEventListener("touchend", onTouchEnd);
      viewport.removeEventListener("touchcancel", onTouchEnd);
      clearReadingBadges();
      if (measureNowRef.current === measure) {
        measureNowRef.current = null;
      }
    };
  }, [subject, visibleRecords, scrollToChapterId]);

  // Horizontal-aware hash navigation & offtrack:reveal-chapter bridge from Stage 1
  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    let raf3 = 0;

    function queueChapterJump(rawId: string, immediate = false) {
      if (!rawId) return;
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      cancelAnimationFrame(raf3);

      pendingJumpIdRef.current = rawId;
      setSubject((prev) => {
        if (prev !== "All") return "All";
        // Already in All mode: supersede any 2-rAF Stage 1 jump after layout settles
        raf1 = requestAnimationFrame(() => {
          raf2 = requestAnimationFrame(() => {
            raf3 = requestAnimationFrame(() => {
              pendingJumpIdRef.current = null;
              measureNowRef.current?.();
              scrollToChapterId(rawId, immediate);
            });
          });
        });
        return prev;
      });
    }

    function onRevealChapter(event: Event) {
      const detail = (event as CustomEvent<{ id?: string }>).detail;
      const id = detail?.id?.replace(/^#/, "") || window.location.hash.slice(1);
      if (id) {
        queueChapterJump(id, false);
      } else {
        setSubject("All");
      }
    }

    function onHashChange() {
      const id = window.location.hash.slice(1);
      if (!id) return;
      queueChapterJump(id, false);
    }

    // Honor direct deep links like /off-track#club-activities or /off-track#yygs on mount
    const initialHash = window.location.hash.slice(1);
    if (initialHash) {
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          measureNowRef.current?.();
          scrollToChapterId(initialHash, true);
        });
      });
    }

    window.addEventListener("offtrack:reveal-chapter", onRevealChapter);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      cancelAnimationFrame(raf3);
      window.removeEventListener("offtrack:reveal-chapter", onRevealChapter);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [scrollToChapterId]);

  // Delegated keyboard focus capture: keep overflow:hidden scrollLeft at 0 and pan focused elements into view
  function handleTrackFocusCapture(event: FocusEvent<HTMLDivElement>) {
    if (viewportRef.current && viewportRef.current.scrollLeft !== 0) {
      viewportRef.current.scrollLeft = 0;
    }
    if (stickyRef.current && stickyRef.current.scrollLeft !== 0) {
      stickyRef.current.scrollLeft = 0;
    }

    if (pointerDownRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const outer = outerRef.current;
    const viewport = viewportRef.current;
    const target = event.target as HTMLElement | null;
    if (!outer || !viewport || !target) return;

    const m = metricsRef.current;
    if (m.maxShift <= 0 || m.pinnedTravel <= 0) return;

    const viewportRect = viewport.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const screenLeft = targetRect.left - viewportRect.left;
    const screenRight = targetRect.right - viewportRect.left;
    const isOffScreen = screenLeft < 24 || screenRight > m.viewportWidth - 24;

    const outerRect = outer.getBoundingClientRect();
    const isPinned =
      outerRect.top <= HEADER_HEIGHT + 8 &&
      outerRect.bottom >= window.innerHeight - 8;

    const isKeyboard =
      typeof target.matches === "function" && target.matches(":focus-visible");

    if ((isKeyboard || isOffScreen) && (isOffScreen || !isPinned)) {
      const targetTrackCenter =
        m.curTx + screenLeft + Math.max(1, targetRect.width) * 0.5;
      const desiredTx = clamp(
        targetTrackCenter - m.viewportWidth * 0.5,
        m.prePinShift,
        m.maxShift,
      );
      const remainingShift = Math.max(1, m.maxShift - m.prePinShift);
      const pinnedFrac = clamp01((desiredTx - m.prePinShift) / remainingShift);
      const outerPinTopY = Math.max(
        0,
        Math.round(window.scrollY + outerRect.top - HEADER_HEIGHT),
      );
      scrollToY(outerPinTopY + Math.round(pinnedFrac * m.pinnedTravel), false);
    }
  }

  return (
    <section
      ref={outerRef}
      className="ot-chapters-stage"
      data-mode={subject === "All" ? "all" : "filtered"}
      aria-label="After Hours chapters"
    >
      <div ref={stickyRef} className="ot-chapters-sticky">
        <div className="ot-chapters-hud">
          <div
            className="filters ot-chapters-filters"
            role="group"
            aria-label="Filter by subject"
          >
            {subjects.map((s) => (
              <button
                key={s}
                type="button"
                ref={(node) => {
                  filterBtnRefs.current.set(s, node);
                }}
                aria-pressed={subject === s}
                data-subject={s}
                onClick={() => handleSelectSubject(s)}
              >
                <RollingText>{s}</RollingText>
              </button>
            ))}
          </div>

          <div className="ot-chapters-progress">
            <span ref={countRef} className="ot-chapters-count" aria-live="off">
              {formatCounter(0, visibleRecords.length)}
            </span>
            <div className="ot-chapters-bar" aria-hidden="true">
              <span ref={barRef} />
            </div>
          </div>
        </div>

        <div ref={viewportRef} className="ot-chapters-viewport">
          <div
            ref={trackRef}
            className="ot-chapters-track subject-list"
            onPointerDownCapture={() => {
              pointerDownRef.current = true;
            }}
            onPointerUpCapture={() => {
              requestAnimationFrame(() => {
                pointerDownRef.current = false;
              });
            }}
            onFocusCapture={handleTrackFocusCapture}
          >
            {subject === "All" && (
              <div className="ot-chapter-opener">
                <div className="ot-opener-head">
                  <small className="ot-opener-kicker">
                    00{" // "}AFTER HOURS · 13 CHAPTERS
                  </small>
                  <h2 className="ot-opener-title">
                    PERSONAL <em>Archive</em>
                  </h2>
                  <svg
                    className="ot-kirigami-rule"
                    width="28"
                    height="8"
                    viewBox="0 0 28 8"
                    fill="none"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path
                      d="M0 6.5 L7 1.5 L14 6.5 L21 1.5 L28 6.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                    />
                  </svg>
                </div>

                <div className="ot-opener-plate">
                  <img
                    src="/media/offtrack-xpan-hero.webp"
                    width={1800}
                    height={665}
                    loading="eager"
                    decoding="async"
                    alt="Late-afternoon sun through campus trees over the curved amphitheater steps."
                  />
                </div>

                <div
                  className="ot-opener-index"
                  role="group"
                  aria-label="Jump to archive subject"
                >
                  {subjectMicroIndex.map((item) => (
                    <button
                      key={item.chapterId}
                      type="button"
                      onClick={() => handleOpenerJump(item.chapterId)}
                    >
                      <span>{item.num}</span>
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {visibleRecords.map((r, idx) => {
              const isExternal = r.link?.[1].startsWith("http") ?? false;
              const chapterClasses = [
                "subject",
                "ot-chapter",
                `ot-lane-header-${r.headerLane}`,
                r.headerLane === "interlude" ? "ot-chapter-interlude" : "",
                r.isTennisDiptych ? "ot-chapter-tennis" : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <section
                  id={r.id}
                  key={r.id}
                  ref={(node) => {
                    chapterRefs.current[idx] = node;
                  }}
                  className={chapterClasses}
                  data-count={r.images.length}
                  data-subject={r.subject}
                >
                  <header className="ot-chapter-header">
                    <small className="ot-chapter-kicker">
                      {r.num}
                      {" // "}
                      {r.subject}
                    </small>
                    <h2 id={r.id === "art" ? "notes" : undefined}>{r.title}</h2>
                    <p
                      className={
                        r.headerLane === "interlude"
                          ? "ot-interlude-quote"
                          : undefined
                      }
                    >
                      {r.body}
                    </p>
                    {r.headerLane === "interlude" && (
                      <Signature className="scroll-stroke ot-chapter-sig" />
                    )}
                    {r.link && (
                      <a
                        className="ot-chapter-link"
                        href={r.link[1]}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noreferrer" : undefined}
                      >
                        {r.link[0]} ↗
                      </a>
                    )}
                  </header>

                  {r.images.length > 0 && (
                    <div
                      className={
                        r.isTennisDiptych
                          ? "ot-chapter-media ot-media-tennis"
                          : "ot-chapter-media"
                      }
                    >
                      {r.isTennisDiptych
                        ? r.images.map((photo) => (
                            <JournalPhoto
                              key={photo.src}
                              photo={photo}
                              priority
                              className="ot-print ot-tennis-print"
                            />
                          ))
                        : r.blocks.map((block) => {
                            if (block.kind === "pair") {
                              const [a, b] = block.indices;
                              const first = r.images[a];
                              const second = r.images[b];
                              if (!first || !second) return null;
                              return (
                                <div
                                  key={`${r.id}-pair-${a}-${b}`}
                                  className="ot-pair-col"
                                >
                                  <JournalPhoto
                                    photo={first}
                                    priority
                                    className="ot-print ot-pair-top"
                                  />
                                  <JournalPhoto
                                    photo={second}
                                    priority
                                    className="ot-print ot-pair-bottom"
                                  />
                                </div>
                              );
                            }

                            const photo = r.images[block.index];
                            if (!photo) return null;
                            const ratioClass =
                              block.aspect === "3/4"
                                ? "ot-ratio-34"
                                : "ot-ratio-43";
                            const laneClass = `ot-slot-${block.lane}`;
                            const sizeClass = block.size
                              ? `ot-size-${block.size}`
                              : "";
                            return (
                              <JournalPhoto
                                key={photo.src}
                                photo={photo}
                                priority
                                className={[
                                  "ot-print",
                                  ratioClass,
                                  laneClass,
                                  sizeClass,
                                ]
                                  .filter(Boolean)
                                  .join(" ")}
                              />
                            );
                          })}
                    </div>
                  )}
                </section>
              );
            })}

            {subject === "All" && (
              <aside
                ref={closerRef}
                className="index-aside ot-chapter-closer"
                id="about"
              >
                <small className="ot-chapter-kicker">IN MY SUITCASE</small>
                <p>
                  A rabbit, a penguin, and a seal. My mascots come along for the
                  trips.
                </p>
                <Signature className="scroll-stroke ot-chapter-sig ot-closer-sig" />
                <a className="ot-chapter-link" href="/about">
                  About Ray ↗
                </a>
              </aside>
            )}
          </div>
        </div>

        <div className="ot-chapters-foot" aria-hidden="true">
          <span ref={footLabelRef} className="ot-chapters-foot-label">
            {formatFootLabel(visibleRecords[0])}
          </span>
          <span ref={footHintRef} className="ot-chapters-foot-hint">
            SCROLL TO PAN RIGHT · CLICK PRINT TO ENLARGE
          </span>
        </div>
      </div>
    </section>
  );
}
