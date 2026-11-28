"use client";
import { useEffect } from "react";

export function EditorialMotion() {
  useEffect(() => {
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>("main h1, main h2, .ledger-row"),
    ).filter((el) => !el.closest(".portrait-cover"));

    const observer = new IntersectionObserver((entries) => {
      let stagger = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        el.style.setProperty("--wipe-delay", `${stagger * 45}ms`);
        stagger += 1;
        el.classList.add("wipe-in");
        observer.unobserve(el);
      }
    });
    targets.forEach((el) => observer.observe(el));

    const rows = Array.from(
      document.querySelectorAll<HTMLElement>(".ledger-row"),
    );
    let frame = 0;
    let image: HTMLImageElement | null = null;
    let x = 0,
      y = 0,
      goalX = 0,
      goalY = 0;

    function draw() {
      if (!image) {
        frame = 0;
        return;
      }
      const delta = goalX - x;
      x += delta * 0.14;
      y += (goalY - y) * 0.14;
      image.style.transform =
        "translate(" +
        x.toFixed(1) +
        "px," +
        y.toFixed(1) +
        "px) rotate(" +
        Math.max(-5, Math.min(5, delta * 0.035)).toFixed(2) +
        "deg)";
      frame =
        Math.abs(delta) + Math.abs(goalY - y) > 0.4
          ? requestAnimationFrame(draw)
          : 0;
    }

    function move(e: PointerEvent) {
      if (
        e.pointerType !== "mouse" ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      const row = e.currentTarget as HTMLElement,
        rect = row.getBoundingClientRect();
      goalX = Math.max(
        0,
        Math.min(rect.width - 280, e.clientX - rect.left + 18),
      );
      goalY = e.clientY - rect.top - 95;
      const next = row.querySelector("img");
      if (image !== next) {
        x = goalX;
        y = goalY;
        image = next;
      }
      if (!frame) draw();
    }

    function clearRowImage(row: HTMLElement) {
      const rowImg = row.querySelector("img");
      if (rowImg && image === rowImg) {
        cancelAnimationFrame(frame);
        frame = 0;
        image = null;
      }
      if (rowImg) {
        rowImg.style.removeProperty("transform");
      }
    }

    function leave(e: PointerEvent) {
      clearRowImage(e.currentTarget as HTMLElement);
    }

    function onFocus(e: FocusEvent) {
      clearRowImage(e.currentTarget as HTMLElement);
    }

    rows.forEach((el) => {
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      el.addEventListener("focus", onFocus);
    });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      rows.forEach((el) => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
        el.removeEventListener("focus", onFocus);
      });
    };
  }, []);
  return null;
}
