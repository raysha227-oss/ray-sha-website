"use client";
import { useEffect, useRef } from "react";
import { Signature } from "@/components/layout/signature";
import { subscribeScroll } from "@/lib/scroll-bus";

export function SignatureScrollStage() {
  const outerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let lastTime = 0;
    let curP = 0;
    let targetP = 0;

    function applyReducedState() {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      outer!.style.setProperty("--p", "0.72");
      outer!.style.setProperty("--photo-scale", "0.86");
      outer!.style.setProperty("--sig", "1");
      outer!.style.setProperty("--outro", "0");
      outer!.style.setProperty("--mq-a", "0px");
      outer!.style.setProperty("--mq-b", "0px");
    }

    function computeTargetP() {
      const rect = outer!.getBoundingClientRect();
      const stickyOffset = 64;
      const vh = window.innerHeight;
      const stickyH = Math.max(1, vh - stickyOffset);
      const span = Math.max(1, outer!.offsetHeight - stickyH);
      return Math.max(0, Math.min(1, (stickyOffset - rect.top) / span));
    }

    function applyProgress(p: number) {
      // Beat 1 (0 -> 0.34): photo shrinks smoothly from 1.24 -> 0.84
      const shrinkT = Math.max(0, Math.min(1, p / 0.34));
      const shrinkEase = 1 - Math.pow(1 - shrinkT, 3);
      const photoScale = 1.24 - shrinkEase * 0.4;

      // Beat 2 (0.12 -> 0.92): opposing display letters glide from 0 offset with cubic ease
      const mqT = Math.max(0, Math.min(1, (p - 0.12) / 0.8));
      const mqEase =
        mqT < 0.5 ? 4 * mqT * mqT * mqT : 1 - Math.pow(-2 * mqT + 2, 3) / 2;
      const mqShift = mqEase * 460;

      // Beat 3 (0.30 -> 0.76): Ray's signature draws itself stroke-by-stroke across the portrait
      const sigT = Math.max(0, Math.min(1, (p - 0.3) / 0.46));
      const sigEase =
        sigT < 0.5 ? 2 * sigT * sigT : 1 - Math.pow(-2 * sigT + 2, 2) / 2;

      // Beat 4 (0.78 -> 1.0): clean outro lift & settle
      const outroT = Math.max(0, Math.min(1, (p - 0.78) / 0.22));
      const outroEase = 1 - Math.pow(1 - outroT, 3);

      outer!.style.setProperty("--p", p.toFixed(4));
      outer!.style.setProperty("--photo-scale", photoScale.toFixed(4));
      outer!.style.setProperty("--sig", sigEase.toFixed(4));
      outer!.style.setProperty("--outro", outroEase.toFixed(4));
      outer!.style.setProperty("--mq-a", `${(-mqShift).toFixed(1)}px`);
      outer!.style.setProperty("--mq-b", `${(mqShift * 0.85).toFixed(1)}px`);
    }

    function step(now: number) {
      const dt = lastTime
        ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
        : 1 / 60;
      lastTime = now;

      curP += (targetP - curP) * (1 - Math.exp(-9 * dt));
      applyProgress(curP);

      if (Math.abs(targetP - curP) > 0.0004) {
        frame = requestAnimationFrame(step);
      } else {
        curP = targetP;
        applyProgress(curP);
        frame = 0;
        lastTime = 0;
      }
    }

    function syncScroll() {
      if (reducedMotion.matches) {
        applyReducedState();
        return;
      }
      targetP = computeTargetP();
      if (Math.abs(targetP - curP) > 0.0004) {
        if (!frame) {
          lastTime = 0;
          frame = requestAnimationFrame(step);
        }
      } else {
        curP = targetP;
        applyProgress(curP);
      }
    }

    function onMotionChange() {
      if (reducedMotion.matches) {
        applyReducedState();
      } else {
        targetP = computeTargetP();
        curP = targetP;
        applyProgress(curP);
      }
    }

    if (reducedMotion.matches) {
      applyReducedState();
    } else {
      targetP = computeTargetP();
      curP = targetP;
      applyProgress(curP);
    }

    const unsubscribeScroll = subscribeScroll(syncScroll);
    addEventListener("resize", syncScroll, { passive: true });
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      unsubscribeScroll();
      cancelAnimationFrame(frame);
      removeEventListener("resize", syncScroll);
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <section ref={outerRef} className="sig-stage" aria-label="Message from Ray">
      <div className="sig-sticky">
        <small className="sig-kicker">
          Message from Ray{" // "}Shanghai 31.23° N
        </small>

        <div className="sig-marquee" aria-hidden="true">
          <div className="sig-marquee-row sig-row-a">
            <span>
              <em>Lower the economic friction</em> · Build correct systems ·{" "}
              <em>Lower the economic friction</em> · Build correct systems ·
            </span>
          </div>
          <div className="sig-marquee-row sig-row-b">
            <span>
              KIRIGAMI · SENSORS · ERHU · PAINTING · TAKE THE LONG WAY HOME ·
              KIRIGAMI · SENSORS · ERHU ·
            </span>
          </div>
        </div>

        <div className="sig-center">
          <div className="sig-photo-wrap">
            <img
              src="/media/home-note-ray.webp"
              alt="Ray working at his wooden desk beneath a ring lamp at dusk."
              loading="lazy"
            />
          </div>
          <Signature className="sig-live-draw" />
        </div>

        <p className="sig-outro">
          Systems that make doing the right thing cheaper and easier—and time
          after hours for ink, music, and the river.
        </p>
      </div>
    </section>
  );
}
