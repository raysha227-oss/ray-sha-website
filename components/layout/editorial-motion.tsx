"use client";
import { useEffect } from "react";

export function EditorialMotion() {
  useEffect(() => {
    const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>("main h1, main h2"),
    ).filter(
      (el) => !el.closest(".portrait-cover, .ot-stage1, .ot-chapters-stage"),
    );

    const observer = new IntersectionObserver(
      (entries) => {
        let stagger = 0;
        for (const entry of entries) {
          if (
            !entry.isIntersecting &&
            entry.boundingClientRect.top >= window.innerHeight
          ) {
            continue;
          }
          const el = entry.target as HTMLElement;
          el.style.setProperty("--wipe-delay", `${stagger * 45}ms`);
          stagger += 1;
          el.classList.add("wipe-in", "is-revealed");
          observer.unobserve(el);
        }
      },
      { threshold: 0.01 },
    );

    targets.forEach((el) => {
      el.classList.add("wipe-in");
      if (
        mqReduce.matches ||
        el.getBoundingClientRect().top < window.innerHeight
      ) {
        el.classList.add("is-revealed");
      } else {
        observer.observe(el);
      }
    });

    const hoverWarmObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const container = entry.target as HTMLElement;
          container.querySelectorAll<HTMLImageElement>("img").forEach((img) => {
            if (img.loading === "lazy") img.loading = "eager";
          });
          hoverWarmObserver.unobserve(container);
        }
      },
      { rootMargin: "240px 0px" },
    );
    document
      .querySelectorAll<HTMLElement>(".ledger-row, .artifact-frame")
      .forEach((el) => hoverWarmObserver.observe(el));

    const rows = Array.from(
      document.querySelectorAll<HTMLElement>(".ledger-row"),
    );
    const mqDesktopHover = matchMedia("(hover: hover) and (min-width: 800px)");

    let frame = 0;
    let lastFrameTime = 0;
    let activeRow: HTMLElement | null = null;
    let activeImg: HTMLImageElement | null = null;
    let x = 0;
    let y = 0;
    let goalX = 0;
    let goalY = 0;
    let vx = 0;
    let tilt = 0;
    let prevClientX = 0;
    let prevMoveTime = 0;
    const closeTimers = new Map<HTMLElement, number>();

    function clearCloseTimer(row: HTMLElement) {
      const existing = closeTimers.get(row);
      if (existing !== undefined) {
        window.clearTimeout(existing);
        closeTimers.delete(row);
      }
      row.classList.remove("is-preview-closing");
    }

    function markRowClosing(row: HTMLElement) {
      clearCloseTimer(row);
      row.classList.add("is-preview-closing");
      const timer = window.setTimeout(() => {
        row.classList.remove("is-preview-closing");
        closeTimers.delete(row);
      }, 260);
      closeTimers.set(row, timer);
    }

    function computeClampedGoal(
      row: HTMLElement,
      img: HTMLImageElement,
      clientX: number,
      clientY: number,
    ) {
      const imgW = img.offsetWidth || 280;
      const imgH = img.offsetHeight || 190;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rawClientX =
        clientX + 20 + imgW > vw - 16 ? clientX - imgW - 20 : clientX + 20;
      const maxX = Math.max(16, vw - imgW - 16);
      const clampedClientX = Math.max(16, Math.min(maxX, rawClientX));
      const rawClientY = clientY - imgH * 0.5;
      const maxY = Math.max(80, vh - imgH - 16);
      const clampedClientY = Math.max(80, Math.min(maxY, rawClientY));
      const rect = row.getBoundingClientRect();
      return {
        gx: clampedClientX - rect.left - row.clientLeft,
        gy: clampedClientY - rect.top - row.clientTop,
      };
    }

    function pinAndCloseActive() {
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      lastFrameTime = 0;
      if (activeImg) {
        activeImg.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      }
      if (activeRow) {
        activeRow.classList.remove("is-preview-open");
        markRowClosing(activeRow);
      }
      activeRow = null;
      activeImg = null;
      vx = 0;
      tilt = 0;
    }

    function draw(now: number) {
      if (!activeImg) {
        frame = 0;
        lastFrameTime = 0;
        return;
      }
      const dt = lastFrameTime
        ? Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000))
        : 1 / 60;
      lastFrameTime = now;

      // Frame-independent chase lerp matching Lando tau = 129ms (alpha_60 = 0.12)
      const chaseEase = 1 - Math.exp(-7.75 * dt);
      x += (goalX - x) * chaseEase;
      y += (goalY - y) * chaseEase;

      // Decay velocity cleanly when pointer pauses so tilt settles back to 0 deg
      if (now - prevMoveTime > 24) {
        vx *= Math.exp(-14 * dt);
        if (Math.abs(vx) < 1) vx = 0;
      }

      const targetTilt = Math.max(-6, Math.min(6, vx * 0.004));
      const tiltEase = 1 - Math.exp(-6.25 * dt);
      tilt += (targetTilt - tilt) * tiltEase;

      activeImg.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;

      const moving =
        Math.abs(goalX - x) > 0.25 ||
        Math.abs(goalY - y) > 0.25 ||
        Math.abs(tilt) > 0.04 ||
        Math.abs(vx) > 2;

      if (moving) {
        frame = requestAnimationFrame(draw);
      } else {
        x = goalX;
        y = goalY;
        tilt = 0;
        vx = 0;
        activeImg.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(0deg)`;
        frame = 0;
        lastFrameTime = 0;
      }
    }

    function activateRow(row: HTMLElement, e: PointerEvent) {
      const img = row.querySelector<HTMLImageElement>("img");
      if (!img) return;
      if (activeRow && activeRow !== row) {
        pinAndCloseActive();
      }
      clearCloseTimer(row);
      const { gx, gy } = computeClampedGoal(row, img, e.clientX, e.clientY);
      x = gx;
      y = gy;
      goalX = gx;
      goalY = gy;
      vx = 0;
      tilt = 0;
      prevClientX = e.clientX;
      prevMoveTime = performance.now();
      lastFrameTime = 0;
      activeRow = row;
      activeImg = img;
      img.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(0deg)`;
      row.classList.add("is-preview-open");
    }

    function onPointerEnter(e: PointerEvent) {
      if (
        e.pointerType !== "mouse" ||
        mqReduce.matches ||
        !mqDesktopHover.matches
      ) {
        return;
      }
      activateRow(e.currentTarget as HTMLElement, e);
    }

    function onPointerMove(e: PointerEvent) {
      if (
        e.pointerType !== "mouse" ||
        mqReduce.matches ||
        !mqDesktopHover.matches
      ) {
        return;
      }
      const row = e.currentTarget as HTMLElement;
      const img = row.querySelector<HTMLImageElement>("img");
      if (!img) return;

      if (activeImg !== img) {
        activateRow(row, e);
        return;
      }

      const now = performance.now();
      const moveDt = Math.max(0.004, (now - prevMoveTime) / 1000);
      const instVx = Math.max(
        -3200,
        Math.min(3200, (e.clientX - prevClientX) / moveDt),
      );
      vx = vx * 0.55 + instVx * 0.45;
      prevClientX = e.clientX;
      prevMoveTime = now;

      const { gx, gy } = computeClampedGoal(row, img, e.clientX, e.clientY);
      goalX = gx;
      goalY = gy;
      clearCloseTimer(row);
      row.classList.add("is-preview-open");

      if (!frame) {
        lastFrameTime = 0;
        frame = requestAnimationFrame(draw);
      }
    }

    function onPointerLeave(e: PointerEvent) {
      const row = e.currentTarget as HTMLElement;
      if (activeRow === row) {
        pinAndCloseActive();
      } else if (row.classList.contains("is-preview-open")) {
        row.classList.remove("is-preview-open");
        markRowClosing(row);
      }
    }

    function onFocus(e: FocusEvent) {
      const row = e.currentTarget as HTMLElement;
      let isKeyboard = true;
      try {
        isKeyboard = row.matches(":focus-visible");
      } catch {
        isKeyboard = true;
      }
      if (!isKeyboard) return;

      if (activeRow === row) {
        if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
        lastFrameTime = 0;
        activeRow = null;
        activeImg = null;
        vx = 0;
        tilt = 0;
      }
      clearCloseTimer(row);
      row.classList.remove("is-preview-open");
      const rowImg = row.querySelector<HTMLImageElement>("img");
      rowImg?.style.removeProperty("transform");
    }

    function onMediaChange() {
      if (mqReduce.matches) {
        targets.forEach((el) => {
          el.classList.add("wipe-in", "is-revealed");
          observer.unobserve(el);
        });
      }
      if (mqReduce.matches || !mqDesktopHover.matches) {
        if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
        lastFrameTime = 0;
        activeRow = null;
        activeImg = null;
        vx = 0;
        tilt = 0;
        rows.forEach((row) => {
          clearCloseTimer(row);
          row.classList.remove("is-preview-open");
          row
            .querySelector<HTMLImageElement>("img")
            ?.style.removeProperty("transform");
        });
      }
    }

    rows.forEach((el) => {
      el.addEventListener("pointerenter", onPointerEnter);
      el.addEventListener("pointermove", onPointerMove);
      el.addEventListener("pointerleave", onPointerLeave);
      el.addEventListener("pointercancel", onPointerLeave);
      el.addEventListener("focus", onFocus);
    });
    mqReduce.addEventListener("change", onMediaChange);
    mqDesktopHover.addEventListener("change", onMediaChange);

    return () => {
      observer.disconnect();
      hoverWarmObserver.disconnect();
      if (frame) cancelAnimationFrame(frame);
      closeTimers.forEach((timer) => window.clearTimeout(timer));
      closeTimers.clear();
      mqReduce.removeEventListener("change", onMediaChange);
      mqDesktopHover.removeEventListener("change", onMediaChange);
      rows.forEach((el) => {
        el.removeEventListener("pointerenter", onPointerEnter);
        el.removeEventListener("pointermove", onPointerMove);
        el.removeEventListener("pointerleave", onPointerLeave);
        el.removeEventListener("pointercancel", onPointerLeave);
        el.removeEventListener("focus", onFocus);
      });
    };
  }, []);
  return null;
}
