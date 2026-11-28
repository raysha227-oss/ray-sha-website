"use client";
import { useEffect } from "react";
export { CurtainTransition } from "./CurtainTransition";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { notifyScroll, registerLenis } from "@/lib/scroll-bus";

export function SmoothScroll() {
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | undefined;

    function teardown() {
      if (!lenis) return;
      lenis.off("scroll", notifyScroll);
      registerLenis(null);
      lenis.destroy();
      lenis = undefined;
    }

    function configure() {
      teardown();
      if (preference.matches) {
        notifyScroll();
        return;
      }
      lenis = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.25,
        autoRaf: true,
        anchors: true,
        prevent: (node) => node.closest("dialog,[data-lenis-prevent]") !== null,
      });
      lenis.on("scroll", notifyScroll);
      registerLenis(lenis);
      notifyScroll();
    }

    configure();
    preference.addEventListener("change", configure);
    console.info("%cRay Sha / Shanghai", "color:#6fa38d");

    return () => {
      preference.removeEventListener("change", configure);
      teardown();
    };
  }, []);
  return null;
}
