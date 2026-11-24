"use client";
import { useEffect } from "react";
export { CurtainTransition } from "./CurtainTransition";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
export function SmoothScroll() {
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | undefined;
    function configure() {
      lenis?.destroy();
      lenis = preference.matches
        ? undefined
        : new Lenis({
            autoRaf: true,
            anchors: true,
            prevent: (node) =>
              node.closest("dialog,[data-lenis-prevent]") !== null,
          });
    }
    configure();
    preference.addEventListener("change", configure);
    console.info("%cRay Sha / Shanghai", "color:#6fa38d");
    return () => {
      preference.removeEventListener("change", configure);
      lenis?.destroy();
    };
  }, []);
  return null;
}
