"use client";
import { useEffect, useRef } from "react";

export function HeroCoverReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const spanRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const span = spanRef.current;
    if (!el || !span) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let radius = 0;
    let targetRadius = 0;
    let opacity = 0;
    let targetOpacity = 0;
    let frame = 0;
    let lastTime = 0;
    let hideTimer = 0;
    let keyboardRevealed = false;
    let pointerActive = false;

    function getMaxRadius(box: DOMRect) {
      return Math.max(
        150,
        Math.min(245, Math.min(box.width, box.height) * 0.34),
      );
    }

    function applyLayer() {
      if (opacity <= 0.004 && radius <= 0.5) {
        span!.style.opacity = "0";
        span!.style.clipPath = "circle(0px at 50% 50%)";
        return;
      }
      span!.style.clipPath = `circle(${radius.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
      span!.style.opacity = Math.min(1, opacity).toFixed(3);
    }

    function step(now: number) {
      const dt = lastTime ? Math.min(32, now - lastTime) / 16.667 : 1;
      lastTime = now;

      const posEase = 1 - Math.pow(0.76, dt);
      const sizeEase = 1 - Math.pow(0.84, dt);

      x += (tx - x) * posEase;
      y += (ty - y) * posEase;
      radius += (targetRadius - radius) * sizeEase;
      opacity += (targetOpacity - opacity) * sizeEase;

      applyLayer();

      const settled =
        Math.abs(tx - x) < 0.15 &&
        Math.abs(ty - y) < 0.15 &&
        Math.abs(targetRadius - radius) < 0.25 &&
        Math.abs(targetOpacity - opacity) < 0.004;

      if (!settled) {
        frame = requestAnimationFrame(step);
      } else {
        x = tx;
        y = ty;
        radius = targetRadius;
        opacity = targetOpacity;
        applyLayer();
        frame = 0;
        lastTime = 0;
      }
    }

    function startSpring() {
      if (!frame) {
        lastTime = 0;
        frame = requestAnimationFrame(step);
      }
    }

    function hide() {
      clearTimeout(hideTimer);
      keyboardRevealed = false;
      targetRadius = 0;
      targetOpacity = 0;
      if (reducedMotion.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        radius = 0;
        opacity = 0;
        applyLayer();
        return;
      }
      if (opacity > 0.004 || radius > 0.5) {
        startSpring();
      }
    }

    function revealAt(
      px: number,
      py: number,
      box: DOMRect,
      autoHideMs?: number,
    ) {
      tx = px;
      ty = py;
      targetRadius = getMaxRadius(box);
      targetOpacity = 1;

      if (reducedMotion.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        x = tx;
        y = ty;
        radius = targetRadius;
        opacity = 1;
        applyLayer();
      } else {
        if (opacity < 0.01 && radius < 1) {
          x = tx;
          y = ty;
        }
        startSpring();
      }

      clearTimeout(hideTimer);
      if (autoHideMs) {
        hideTimer = window.setTimeout(hide, autoHideMs);
      }
    }

    function onPointerDown(e: PointerEvent) {
      pointerActive = true;
      const box = el!.getBoundingClientRect();
      const px = e.clientX - box.left;
      const py = e.clientY - box.top;
      if (reducedMotion.matches) {
        if (e.pointerType === "touch" || e.pointerType === "pen") {
          if (targetOpacity > 0) {
            hide();
          } else {
            revealAt(px, py, box, 1200);
          }
        }
        return;
      }
      revealAt(px, py, box, e.pointerType === "touch" ? 900 : 1200);
    }

    function onPointerMove(e: PointerEvent) {
      if (reducedMotion.matches) return;
      const box = el!.getBoundingClientRect();
      revealAt(
        e.clientX - box.left,
        e.clientY - box.top,
        box,
        e.pointerType === "touch" ? 900 : 1100,
      );
    }

    function onPointerUp(e: PointerEvent) {
      pointerActive = false;
      if (e.pointerType === "touch") {
        clearTimeout(hideTimer);
        hideTimer = window.setTimeout(hide, 850);
      }
    }

    function onFocus() {
      if (pointerActive) return;
      const box = el!.getBoundingClientRect();
      keyboardRevealed = true;
      revealAt(box.width * 0.54, box.height * 0.46, box);
    }

    function onBlur() {
      pointerActive = false;
      hide();
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      if (keyboardRevealed || targetOpacity > 0) {
        hide();
      } else {
        const box = el!.getBoundingClientRect();
        keyboardRevealed = true;
        revealAt(box.width * 0.54, box.height * 0.46, box);
      }
    }

    const section = el.closest<HTMLElement>(".portrait-cover");
    let scrollFrame = 0;

    function updateScroll() {
      scrollFrame = 0;
      if (!section) return;
      if (reducedMotion.matches) {
        section.style.setProperty("--hero-p", "0");
        return;
      }
      const rect = section.getBoundingClientRect();
      const progress = Math.max(
        0,
        Math.min(1, (64 - rect.top) / Math.max(1, rect.height)),
      );
      section.style.setProperty("--hero-p", progress.toFixed(4));
    }

    function queueScroll() {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
    }

    function onMotionChange() {
      if (reducedMotion.matches) {
        hide();
      }
      queueScroll();
    }

    applyLayer();
    updateScroll();

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", hide);
    el.addEventListener("pointerleave", hide);
    el.addEventListener("focus", onFocus);
    el.addEventListener("blur", onBlur);
    el.addEventListener("keydown", onKeyDown);
    addEventListener("scroll", queueScroll, { passive: true });
    addEventListener("resize", queueScroll, { passive: true });
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointercancel", hide);
      el.removeEventListener("pointerleave", hide);
      el.removeEventListener("focus", onFocus);
      el.removeEventListener("blur", onBlur);
      el.removeEventListener("keydown", onKeyDown);
      removeEventListener("scroll", queueScroll);
      removeEventListener("resize", queueScroll);
      reducedMotion.removeEventListener("change", onMotionChange);
      clearTimeout(hideTimer);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(scrollFrame);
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
        <img src="/media/ray-portrait.webp" alt="" />
      </span>
    </div>
  );
}

export function DeckMotion() {
  useEffect(() => {
    const deck = document.querySelector<HTMLElement>(".candid-deck");
    if (!deck) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) {
      deck.style.setProperty("--fan", "1");
      return;
    }

    let frame = 0;
    function draw() {
      frame = 0;
      if (reducedMotion.matches) {
        deck!.style.setProperty("--fan", "1");
        return;
      }
      const box = deck!.getBoundingClientRect();
      const p = Math.max(
        0,
        Math.min(1, (innerHeight - box.top) / (innerHeight * 0.75)),
      );
      deck!.style.setProperty("--fan", p.toFixed(4));
    }

    function queue() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    draw();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue, { passive: true });
    reducedMotion.addEventListener("change", queue);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      reducedMotion.removeEventListener("change", queue);
    };
  }, []);
  return null;
}
