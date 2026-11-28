"use client";
import { useEffect, useRef } from "react";
import { subscribeScroll } from "@/lib/scroll-bus";

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function HeroCoverReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const spanRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const span = spanRef.current;
    if (!el || !span) return;

    const section = el.closest<HTMLElement>(".portrait-cover");
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let reveal = 0;
    let targetReveal = 0;
    let maxRadius = 1200;
    let px = 0;
    let py = 0;
    let targetPx = 0;
    let targetPy = 0;
    let frame = 0;
    let lastTime = 0;
    let hideTimer = 0;
    let keyboardRevealed = false;
    let pointerActive = false;

    function getPortraitBounds(box: DOMRect) {
      const mobile = window.innerWidth <= 700;
      const imgTop = mobile
        ? 96
        : clamp(box.height * 0.11, 72, Math.min(116, box.height * 0.25));
      const availH = Math.max(1, box.height - imgTop);
      const aspect = 1400 / 1750;
      const drawW = Math.min(box.width, availH * aspect);
      const drawH = drawW / aspect;
      const posX = mobile ? 0.5 : 0.54;
      const left = (box.width - drawW) * posX;
      const top = Math.max(imgTop, box.height - drawH);
      return {
        left,
        right: left + drawW,
        top,
        bottom: box.height,
      };
    }

    function updateMaxRadius(box: DOMRect) {
      maxRadius = Math.max(1, Math.hypot(box.width, box.height));
    }

    function applyVisuals() {
      if (reducedMotion.matches) {
        if (reveal > 0.5) {
          span!.style.clipPath = "circle(150% at 50% 50%)";
          span!.style.opacity = "1";
          section?.style.setProperty("--cover-opacity", "0");
        } else {
          span!.style.clipPath = "circle(0px at 50% 50%)";
          span!.style.opacity = "0";
          section?.style.setProperty("--cover-opacity", "1");
        }
        section?.style.setProperty("--px", "0px");
        section?.style.setProperty("--py", "0px");
        return;
      }

      const vis = clamp((reveal - 0.1) / 0.9, 0, 1);

      if (vis <= 0.002) {
        span!.style.opacity = "0";
        span!.style.clipPath = "circle(0px at 50% 50%)";
        section?.style.setProperty("--cover-opacity", "1");
      } else {
        const radius = vis * maxRadius;
        const spanOpacity = Math.min(1, vis * 3.5);
        const coverOpacity = clamp(1 - vis * 1.45, 0, 1);
        span!.style.clipPath = `circle(${radius.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
        span!.style.opacity = spanOpacity.toFixed(3);
        section?.style.setProperty("--cover-opacity", coverOpacity.toFixed(3));
      }

      section?.style.setProperty("--px", `${px.toFixed(2)}px`);
      section?.style.setProperty("--py", `${py.toFixed(2)}px`);
    }

    function step(now: number) {
      const dtMs = lastTime ? clamp(now - lastTime, 1, 50) : 16.667;
      const dt60 = dtMs / 16.667;
      const dtSec = dtMs / 1000;
      lastTime = now;

      const posEase = 1 - Math.pow(1 - 0.18, dt60);
      // Enter α60 = 0.14; organic leave collapse τ ≈ 408ms (vanishes cleanly at ~940ms)
      const revealEase =
        targetReveal >= reveal
          ? 1 - Math.pow(1 - 0.14, dt60)
          : 1 - Math.exp(-dtMs / 408);
      // Portrait pointer parallax lag: λ = 2.5 s^-1 (τ = 400ms, α60 = 0.0408)
      const parallaxEase = 1 - Math.exp(-2.5 * dtSec);

      x += (tx - x) * posEase;
      y += (ty - y) * posEase;
      reveal += (targetReveal - reveal) * revealEase;
      if (targetReveal === 0 && reveal <= 0.101) {
        reveal = 0;
      }
      px += (targetPx - px) * parallaxEase;
      py += (targetPy - py) * parallaxEase;

      applyVisuals();

      const settled =
        Math.abs(tx - x) < 0.15 &&
        Math.abs(ty - y) < 0.15 &&
        Math.abs(targetReveal - reveal) < 0.0015 &&
        Math.abs(targetPx - px) < 0.05 &&
        Math.abs(targetPy - py) < 0.05;

      if (!settled) {
        frame = requestAnimationFrame(step);
      } else {
        x = tx;
        y = ty;
        reveal = targetReveal;
        px = targetPx;
        py = targetPy;
        applyVisuals();
        frame = 0;
        lastTime = 0;
      }
    }

    function startLoop() {
      if (!frame) {
        lastTime = 0;
        frame = requestAnimationFrame(step);
      }
    }

    function updateParallaxTarget(e: PointerEvent, box: DOMRect) {
      if (
        e.pointerType !== "mouse" ||
        reducedMotion.matches ||
        window.innerWidth <= 700
      ) {
        targetPx = 0;
        targetPy = 0;
        return;
      }
      const nx = clamp(
        ((e.clientX - box.left) / Math.max(1, box.width)) * 2 - 1,
        -1,
        1,
      );
      const ny = clamp(
        ((e.clientY - box.top) / Math.max(1, box.height)) * 2 - 1,
        -1,
        1,
      );
      targetPx = nx * 10;
      targetPy = ny * 6;
    }

    function hide() {
      clearTimeout(hideTimer);
      hideTimer = 0;
      keyboardRevealed = false;
      targetReveal = 0;
      el!.setAttribute("aria-pressed", "false");

      if (reducedMotion.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        reveal = 0;
        px = 0;
        py = 0;
        targetPx = 0;
        targetPy = 0;
        applyVisuals();
        return;
      }

      if (
        reveal > 0.002 ||
        Math.abs(px - targetPx) > 0.05 ||
        Math.abs(py - targetPy) > 0.05
      ) {
        startLoop();
      }
    }

    function revealAt(
      rawX: number,
      rawY: number,
      box: DOMRect,
      autoHideMs?: number,
    ) {
      updateMaxRadius(box);
      const bounds = getPortraitBounds(box);
      tx = clamp(rawX, bounds.left, bounds.right);
      ty = clamp(rawY, bounds.top, bounds.bottom);
      targetReveal = 1;
      el!.setAttribute("aria-pressed", "true");

      if (reducedMotion.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        x = tx;
        y = ty;
        reveal = 1;
        applyVisuals();
      } else {
        if (reveal <= 0.005) {
          x = tx;
          y = ty;
        }
        startLoop();
      }

      clearTimeout(hideTimer);
      hideTimer = 0;
      if (autoHideMs) {
        hideTimer = window.setTimeout(hide, autoHideMs);
      }
    }

    function onPointerEnter(e: PointerEvent) {
      if (e.pointerType !== "mouse" || reducedMotion.matches) return;
      const box = el!.getBoundingClientRect();
      updateParallaxTarget(e, box);
      revealAt(e.clientX - box.left, e.clientY - box.top, box);
    }

    function onPointerDown(e: PointerEvent) {
      pointerActive = true;
      const box = el!.getBoundingClientRect();
      const localX = e.clientX - box.left;
      const localY = e.clientY - box.top;

      if (e.pointerType === "mouse") {
        if (reducedMotion.matches) {
          if (targetReveal > 0.5) {
            hide();
          } else {
            revealAt(localX, localY, box);
          }
          return;
        }
        updateParallaxTarget(e, box);
        revealAt(localX, localY, box);
        return;
      }

      // Touch / pen: reveal from tap origin with 1100ms auto-hide
      targetPx = 0;
      targetPy = 0;
      if (reducedMotion.matches) {
        if (targetReveal > 0.5) {
          hide();
        } else {
          revealAt(localX, localY, box, 1100);
        }
        return;
      }
      revealAt(localX, localY, box, 1100);
    }

    function onPointerMove(e: PointerEvent) {
      if (reducedMotion.matches) return;
      const box = el!.getBoundingClientRect();
      const localX = e.clientX - box.left;
      const localY = e.clientY - box.top;

      if (e.pointerType === "mouse") {
        updateParallaxTarget(e, box);
        // Desktop hover stays cleanly revealed until pointerleave
        revealAt(localX, localY, box);
      } else {
        targetPx = 0;
        targetPy = 0;
        revealAt(localX, localY, box, 1100);
      }
    }

    function onPointerUp(e: PointerEvent) {
      pointerActive = false;
      if (e.pointerType === "touch" || e.pointerType === "pen") {
        clearTimeout(hideTimer);
        hideTimer = window.setTimeout(hide, 1100);
      }
    }

    function onPointerLeaveOrCancel() {
      pointerActive = false;
      targetPx = 0;
      targetPy = 0;
      hide();
    }

    function onFocus() {
      if (pointerActive) return;
      const box = el!.getBoundingClientRect();
      keyboardRevealed = true;
      revealAt(box.width * 0.54, box.height * 0.46, box);
    }

    function onBlur() {
      pointerActive = false;
      targetPx = 0;
      targetPy = 0;
      hide();
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      if (keyboardRevealed || targetReveal > 0.5) {
        hide();
      } else {
        const box = el!.getBoundingClientRect();
        keyboardRevealed = true;
        revealAt(box.width * 0.54, box.height * 0.46, box);
      }
    }

    function updateScroll() {
      if (!section) return;
      if (reducedMotion.matches) {
        section.style.setProperty("--hero-p", "0");
        return;
      }
      const rect = section.getBoundingClientRect();
      const progress = clamp((64 - rect.top) / Math.max(1, rect.height), 0, 1);
      section.style.setProperty("--hero-p", progress.toFixed(4));
    }

    function onResize() {
      const box = el!.getBoundingClientRect();
      updateMaxRadius(box);
      if (window.innerWidth <= 700) {
        targetPx = 0;
        targetPy = 0;
        px = 0;
        py = 0;
        section?.style.setProperty("--px", "0px");
        section?.style.setProperty("--py", "0px");
      }
      updateScroll();
    }

    function onMotionChange() {
      if (reducedMotion.matches) {
        targetPx = 0;
        targetPy = 0;
        px = 0;
        py = 0;
        hide();
      }
      updateScroll();
    }

    updateMaxRadius(el.getBoundingClientRect());
    el.setAttribute("aria-pressed", "false");
    applyVisuals();
    updateScroll();

    const unsubscribeScroll = subscribeScroll(updateScroll);
    el.addEventListener("pointerenter", onPointerEnter);
    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerLeaveOrCancel);
    el.addEventListener("pointerleave", onPointerLeaveOrCancel);
    el.addEventListener("focus", onFocus);
    el.addEventListener("blur", onBlur);
    el.addEventListener("keydown", onKeyDown);
    addEventListener("resize", onResize, { passive: true });
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      unsubscribeScroll();
      el.removeEventListener("pointerenter", onPointerEnter);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointercancel", onPointerLeaveOrCancel);
      el.removeEventListener("pointerleave", onPointerLeaveOrCancel);
      el.removeEventListener("focus", onFocus);
      el.removeEventListener("blur", onBlur);
      el.removeEventListener("keydown", onKeyDown);
      removeEventListener("resize", onResize);
      reducedMotion.removeEventListener("change", onMotionChange);
      clearTimeout(hideTimer);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="hero-peek"
      tabIndex={0}
      role="button"
      aria-label="Reveal alternate portrait of Ray"
    >
      <span ref={spanRef} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/ray-portrait.webp" alt="" />
      </span>
    </div>
  );
}

export function DeckMotion() {
  useEffect(() => {
    const deck = document.querySelector<HTMLElement>(".candid-deck");
    if (!deck) return;

    const cards = Array.from(deck.querySelectorAll<HTMLElement>("figure"));
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

    let curFan = reducedMotion.matches ? 1 : 0;
    let targetFan = curFan;
    let fanFrame = 0;
    let lastTime = 0;
    let activeCard: number | null = null;
    let leaveTimer = 0;
    let settleTimer = 0;

    function computeTargetFan() {
      if (reducedMotion.matches) return 1;
      const box = deck!.getBoundingClientRect();
      const startTop = window.innerHeight * 0.96;
      const endTop = (window.innerHeight - box.height) * 0.5;
      const raw = clamp(
        (startTop - box.top) / Math.max(1, startTop - endTop),
        0,
        1,
      );
      // easeOutCubic completing when deck reaches viewport center
      return 1 - Math.pow(1 - raw, 3);
    }

    function applyFan(value: number) {
      deck!.style.setProperty("--fan", value.toFixed(4));
    }

    function stepFan(now: number) {
      const dtSec = lastTime
        ? clamp((now - lastTime) / 1000, 0.001, 0.05)
        : 1 / 60;
      lastTime = now;

      const ease = 1 - Math.exp(-10 * dtSec);
      curFan += (targetFan - curFan) * ease;
      applyFan(curFan);

      if (Math.abs(targetFan - curFan) > 0.001) {
        fanFrame = requestAnimationFrame(stepFan);
      } else {
        curFan = targetFan;
        applyFan(curFan);
        fanFrame = 0;
        lastTime = 0;
      }
    }

    function syncFan() {
      if (reducedMotion.matches) {
        cancelAnimationFrame(fanFrame);
        fanFrame = 0;
        curFan = 1;
        targetFan = 1;
        applyFan(1);
        return;
      }
      targetFan = computeTargetFan();
      if (Math.abs(targetFan - curFan) > 0.001) {
        if (!fanFrame) {
          lastTime = 0;
          fanFrame = requestAnimationFrame(stepFan);
        }
      } else {
        curFan = targetFan;
        applyFan(curFan);
      }
    }

    function resetCards(animateBack: boolean) {
      activeCard = null;
      cards.forEach((card) => {
        delete card.dataset.active;
        card.style.setProperty("--lift-y", "0px");
        card.style.setProperty("--hover-scale", "1");
        card.style.setProperty("--spread-x", "0px");
        card.style.setProperty("--spread-rot", "0deg");
      });

      clearTimeout(settleTimer);
      settleTimer = 0;
      if (
        animateBack &&
        !reducedMotion.matches &&
        deck!.dataset.spread === "active"
      ) {
        deck!.dataset.spread = "settling";
        settleTimer = window.setTimeout(() => {
          settleTimer = 0;
          if (deck!.dataset.spread === "settling") {
            delete deck!.dataset.spread;
          }
        }, 550);
      } else {
        delete deck!.dataset.spread;
      }
    }

    function applySpread(index: number) {
      clearTimeout(leaveTimer);
      leaveTimer = 0;
      clearTimeout(settleTimer);
      settleTimer = 0;
      activeCard = index;

      const isMobile = window.innerWidth <= 700;
      const reduced = reducedMotion.matches;
      if (!reduced) {
        deck!.dataset.spread = "active";
      } else {
        delete deck!.dataset.spread;
      }

      cards.forEach((card, z) => {
        if (z === index) {
          card.dataset.active = "true";
          if (!reduced) {
            card.style.setProperty("--lift-y", isMobile ? "-18px" : "-30px");
            card.style.setProperty("--hover-scale", isMobile ? "1.05" : "1.07");
            card.style.setProperty("--spread-x", "0px");
            card.style.setProperty("--spread-rot", "0deg");
          }
        } else {
          delete card.dataset.active;
          if (!reduced) {
            const diff = z - index;
            const sign = Math.sign(diff);
            const dist = Math.abs(diff);
            const basePush =
              dist === 1 ? 34 : dist === 2 ? 22 : dist === 3 ? 14 : 8;
            const pushPx =
              sign * (isMobile ? Math.round(basePush * 0.4) : basePush);
            const rotDeg = sign * (isMobile ? 1.2 : 1.8);
            card.style.setProperty("--lift-y", "0px");
            card.style.setProperty("--hover-scale", "1");
            card.style.setProperty("--spread-x", `${pushPx}px`);
            card.style.setProperty("--spread-rot", `${rotDeg}deg`);
          }
        }
      });
    }

    function scheduleLeave(delayMs = 50) {
      clearTimeout(leaveTimer);
      if (delayMs <= 0) {
        leaveTimer = 0;
        resetCards(true);
        return;
      }
      leaveTimer = window.setTimeout(() => {
        leaveTimer = 0;
        resetCards(true);
      }, delayMs);
    }

    const cleanups: Array<() => void> = [];
    cards.forEach((card, index) => {
      const onEnter = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        applySpread(index);
      };
      const onLeave = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        scheduleLeave(50);
      };
      const onPointerDown = (e: PointerEvent) => {
        if (e.pointerType === "mouse") return;
        if (activeCard === index) {
          scheduleLeave(0);
        } else {
          applySpread(index);
        }
      };
      const onFocus = () => {
        applySpread(index);
      };
      const onBlur = () => {
        scheduleLeave(50);
      };

      card.addEventListener("pointerenter", onEnter);
      card.addEventListener("pointerleave", onLeave);
      card.addEventListener("pointerdown", onPointerDown);
      card.addEventListener("focus", onFocus);
      card.addEventListener("blur", onBlur);

      cleanups.push(() => {
        card.removeEventListener("pointerenter", onEnter);
        card.removeEventListener("pointerleave", onLeave);
        card.removeEventListener("pointerdown", onPointerDown);
        card.removeEventListener("focus", onFocus);
        card.removeEventListener("blur", onBlur);
      });
    });

    function onDeckLeave(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      scheduleLeave(50);
    }

    function onDocumentPointerDown(e: PointerEvent) {
      if (activeCard === null) return;
      if (!deck!.contains(e.target as Node | null)) {
        scheduleLeave(0);
      }
    }

    function onResize() {
      syncFan();
      if (activeCard !== null) {
        applySpread(activeCard);
      }
    }

    function onMotionChange() {
      if (reducedMotion.matches) {
        resetCards(false);
      }
      syncFan();
    }

    // Snap initial fan state without initial jump
    targetFan = computeTargetFan();
    curFan = targetFan;
    applyFan(curFan);

    const unsubscribeScroll = subscribeScroll(syncFan);
    deck.addEventListener("pointerleave", onDeckLeave);
    document.addEventListener("pointerdown", onDocumentPointerDown);
    addEventListener("resize", onResize, { passive: true });
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      unsubscribeScroll();
      cancelAnimationFrame(fanFrame);
      clearTimeout(leaveTimer);
      clearTimeout(settleTimer);
      deck.removeEventListener("pointerleave", onDeckLeave);
      document.removeEventListener("pointerdown", onDocumentPointerDown);
      removeEventListener("resize", onResize);
      reducedMotion.removeEventListener("change", onMotionChange);
      cleanups.forEach((fn) => fn());
      resetCards(false);
    };
  }, []);
  return null;
}
