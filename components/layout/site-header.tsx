"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Signature } from "@/components/layout/signature";
import { RayMark } from "@/src/components/RayMark";
import { lockSmoothScroll, unlockSmoothScroll } from "@/lib/scroll-bus";
import { RollingText } from "./rolling-text";

const links = [
  ["Home", "/"],
  ["Field Work", "/work"],
  ["After Hours", "/off-track"],
  ["Notes", "/notes"],
  ["About", "/about"],
] as const;

const frames = [
  "kirigami-pet-body.jpg",
  "cooking-kitchen.jpg",
  "econ-travel.jpg",
  "asb-summer-bash-1.jpg",
] as const;

type MenuHighlight = number | "all";

function getDefaultHighlight(active: string): MenuHighlight {
  switch (active) {
    case "Field Work":
      return 0;
    case "After Hours":
      return 1;
    case "Notes":
      return 2;
    case "About":
      return 3;
    case "Home":
    default:
      return "all";
  }
}

export function SiteHeader({ active = "Home" }: { active?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const photosRef = useRef<HTMLDivElement>(null);
  const openFrameRef = useRef(0);
  const closeTimerRef = useRef(0);
  const resetParallaxRef = useRef<() => void>(() => {});
  const [hovered, setHovered] = useState<MenuHighlight | null>(null);
  const [menuReady, setMenuReady] = useState(false);
  const warmedRef = useRef(false);
  const defaultHighlight = getDefaultHighlight(active);

  const warmMenuPhotos = useCallback(() => {
    setMenuReady(true);
    if (warmedRef.current) return;
    warmedRef.current = true;
    for (const f of frames) {
      const preload = new Image();
      preload.decoding = "async";
      preload.src = "/media/" + f;
      preload.decode?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === "function") {
      const id = win.requestIdleCallback(() => warmMenuPhotos(), {
        timeout: 600,
      });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => warmMenuPhotos(), 350);
    return () => window.clearTimeout(timer);
  }, [warmMenuPhotos]);

  useEffect(() => {
    const el = dialog.current;
    const photos = photosRef.current;
    if (!el || !photos) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let curY = 0;
    let targetY = 0;
    let rafId = 0;
    let lastTime = 0;

    function applyParallax() {
      photos!.style.setProperty("--menu-py-odd", `${curY.toFixed(2)}px`);
      photos!.style.setProperty("--menu-py-even", `${(-curY).toFixed(2)}px`);
    }

    function resetParallax() {
      cancelAnimationFrame(rafId);
      rafId = 0;
      lastTime = 0;
      curY = 0;
      targetY = 0;
      applyParallax();
    }

    resetParallaxRef.current = resetParallax;

    function step(now: number) {
      const dt = lastTime
        ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
        : 1 / 60;
      lastTime = now;

      curY += (targetY - curY) * (1 - Math.exp(-7 * dt));
      applyParallax();

      if (Math.abs(targetY - curY) > 0.05) {
        rafId = requestAnimationFrame(step);
      } else {
        curY = targetY;
        applyParallax();
        rafId = 0;
        lastTime = 0;
      }
    }

    function startParallax() {
      if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(step);
      }
    }

    function onPointerMove(e: PointerEvent) {
      if (
        !el!.open ||
        el!.dataset.phase !== "open" ||
        e.pointerType !== "mouse" ||
        window.innerWidth <= 700 ||
        reducedMotion.matches
      ) {
        return;
      }
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      targetY = Math.max(-1, Math.min(1, ny)) * 22;
      startParallax();
    }

    function onPointerLeave() {
      if (reducedMotion.matches || window.innerWidth <= 700) {
        resetParallax();
        return;
      }
      targetY = 0;
      startParallax();
    }

    function onEnvironmentChange() {
      if (reducedMotion.matches || window.innerWidth <= 700) {
        resetParallax();
      }
    }

    applyParallax();
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerleave", onPointerLeave);
    addEventListener("resize", onEnvironmentChange, { passive: true });
    reducedMotion.addEventListener("change", onEnvironmentChange);

    return () => {
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerleave", onPointerLeave);
      removeEventListener("resize", onEnvironmentChange);
      reducedMotion.removeEventListener("change", onEnvironmentChange);
      resetParallax();
      cancelAnimationFrame(openFrameRef.current);
      clearTimeout(closeTimerRef.current);
      unlockSmoothScroll();
    };
  }, []);

  const openMenu = useCallback(() => {
    const el = dialog.current;
    if (!el) return;

    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = 0;
    }
    if (openFrameRef.current) {
      cancelAnimationFrame(openFrameRef.current);
      openFrameRef.current = 0;
    }

    setHovered(null);
    resetParallaxRef.current();
    lockSmoothScroll();

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset.phase = "open";
      if (!el.open) el.showModal();
      return;
    }

    if (!el.open) {
      el.dataset.phase = "entering";
      el.showModal();
      // Commit initial clipped frame before expanding elliptical reveal
      void el.offsetWidth;
      openFrameRef.current = requestAnimationFrame(() => {
        openFrameRef.current = 0;
        el.dataset.phase = "open";
      });
    } else {
      el.dataset.phase = "open";
    }
  }, []);

  const closeMenu = useCallback((immediate = false) => {
    const el = dialog.current;
    if (openFrameRef.current) {
      cancelAnimationFrame(openFrameRef.current);
      openFrameRef.current = 0;
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = 0;
    }

    setHovered(null);
    resetParallaxRef.current();

    if (!el || !el.open) {
      if (el) el.dataset.phase = "closed";
      unlockSmoothScroll();
      return;
    }

    if (immediate || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset.phase = "closed";
      el.close();
      unlockSmoothScroll();
      return;
    }

    el.dataset.phase = "closing";
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = 0;
      el.dataset.phase = "closed";
      if (el.open) el.close();
      unlockSmoothScroll();
    }, 320);
  }, []);

  return (
    <header className="mast">
      <a href="/" className="wordmark" aria-label="Ray Sha home">
        Ray <b>Sha</b>
      </a>
      <RayMark className="mast-signature" />
      <div className="mast-tools">
        <button
          type="button"
          className="menu-key"
          onClick={openMenu}
          onPointerEnter={warmMenuPhotos}
          onFocus={warmMenuPhotos}
          aria-haspopup="dialog"
        >
          <RollingText>Menu</RollingText> ☰
        </button>
      </div>
      <dialog
        className="atlas-menu"
        ref={dialog}
        aria-label="Site menu"
        data-lenis-prevent
        data-phase="closed"
        onCancel={(e) => {
          e.preventDefault();
          closeMenu(false);
        }}
        onClose={() => {
          if (openFrameRef.current) {
            cancelAnimationFrame(openFrameRef.current);
            openFrameRef.current = 0;
          }
          if (closeTimerRef.current) {
            clearTimeout(closeTimerRef.current);
            closeTimerRef.current = 0;
          }
          if (dialog.current) dialog.current.dataset.phase = "closed";
          resetParallaxRef.current();
          setHovered(null);
          unlockSmoothScroll();
        }}
      >
        <div className="menu-top">
          <span className="wordmark">
            Ray <b>Sha</b>
          </span>
          <Signature className="menu-signature" />
          <button
            type="button"
            className="menu-key"
            onClick={() => closeMenu(false)}
          >
            <RollingText>Close ×</RollingText>
          </button>
        </div>
        <div className="menu-contours" aria-hidden="true" />
        <div className="menu-body">
          <div className="menu-photos" ref={photosRef} aria-hidden="true">
            {frames.map((f, i) => {
              const state =
                hovered !== null
                  ? hovered === "all" || hovered === i
                    ? "lit"
                    : "dim"
                  : defaultHighlight === "all" || defaultHighlight === i
                    ? "active"
                    : "dim";
              return (
                <div
                  key={f}
                  className="menu-tile"
                  data-state={state}
                  style={{ "--tile-i": i } as React.CSSProperties}
                >
                  <div className="menu-tile-inner">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className="menu-tile-base"
                      src={"/media/" + f}
                      alt=""
                      loading={menuReady ? "eager" : "lazy"}
                      decoding="async"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className="menu-tile-color"
                      src={"/media/" + f}
                      alt=""
                      loading={menuReady ? "eager" : "lazy"}
                      decoding="async"
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <nav
            aria-label="Primary navigation"
            onMouseLeave={() => setHovered(null)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setHovered(null);
              }
            }}
          >
            {links.map(([name, href], i) => {
              const targetHighlight: MenuHighlight = i === 0 ? "all" : i - 1;
              return (
                <a
                  key={name}
                  href={href}
                  aria-current={name === active ? "page" : undefined}
                  style={{ "--link-i": i } as React.CSSProperties}
                  onMouseEnter={() => setHovered(targetHighlight)}
                  onFocus={() => setHovered(targetHighlight)}
                  onClick={() => closeMenu(true)}
                >
                  <small aria-hidden="true">0{i + 1}</small>
                  <RollingText>{name}</RollingText>
                </a>
              );
            })}
          </nav>
        </div>
      </dialog>
    </header>
  );
}
