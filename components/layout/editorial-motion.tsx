"use client";
import { useEffect } from "react";

export function EditorialMotion() {
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>(
      "main h1, main h2, .ledger-row",
    );
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        el.style.setProperty("--wipe-delay", index * 45 + "ms");
        el.classList.add("wipe-in");
        observer.unobserve(el);
      });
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
      if (!image) return;
      const delta = goalX - x;
      x += delta * 0.14;
      y += (goalY - y) * 0.14;
      image.style.transform =
        "translate(" +
        x +
        "px," +
        y +
        "px) rotate(" +
        Math.max(-5, Math.min(5, delta * 0.035)) +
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
        16,
        Math.min(rect.width - 260, e.clientX - rect.left + 24),
      );
      goalY = Math.max(-110, Math.min(40, e.clientY - rect.top - 96));
      const next = row.querySelector("img");
      if (image !== next) {
        x = goalX;
        y = goalY;
        image = next;
      }
      if (!frame) frame = requestAnimationFrame(draw);
    }
    rows.forEach((el) => el.addEventListener("pointermove", move));
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      rows.forEach((el) => el.removeEventListener("pointermove", move));
    };
  }, []);
  return null;
}
