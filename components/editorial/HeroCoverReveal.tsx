"use client";
import {useEffect,useRef,useState} from "react";
export function HeroCoverReveal() {
  const ref = useRef<HTMLButtonElement>(null);
  const [peek, setPeek] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let scale = 0;
    let target = 0;
    let frame = 0;
    let timer = 0;

    function applyVars() {
      const radius = Math.round(300 * scale);
      el!.style.setProperty("--mx", `${cx.toFixed(1)}px`);
      el!.style.setProperty("--my", `${cy.toFixed(1)}px`);
      el!.style.setProperty("--mr", `${radius}px`);
      el!.style.setProperty("--mo", scale.toFixed(3));
    }

    function draw() {
      scale += (target - scale) * 0.14;
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      applyVars();
      if (target || scale > 0.008) {
        frame = requestAnimationFrame(draw);
      } else {
        scale = 0;
        applyVars();
        frame = 0;
      }
    }

    function hide() {
      target = 0;
      if (!frame && scale > 0.008) {
        frame = requestAnimationFrame(draw);
      }
    }

    function move(e: PointerEvent) {
      if (
        e.pointerType !== "mouse" ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }
      const box = el!.getBoundingClientRect();
      tx = e.clientX - box.left;
      ty = e.clientY - box.top;
      if (!frame && scale < 0.01) {
        cx = tx;
        cy = ty;
      }
      target = 1;
      if (!frame) {
        frame = requestAnimationFrame(draw);
      }
      clearTimeout(timer);
      timer = window.setTimeout(hide, 900);
    }

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", hide);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", hide);
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <button
      ref={ref}
      type="button"
      className="hero-peek"
      aria-label="Peek at alternate portrait"
      aria-pressed={peek}
      onClick={() => setPeek((prev) => !prev)}
    >
      <span>
        <img
          src="/media/ray-portrait.webp"
          alt="Alternate smiling portrait of Ray"
        />
      </span>
    </button>
  );
}
export function DeckMotion(){
 useEffect(()=>{const deck=document.querySelector<HTMLElement>(".candid-deck");if(!deck)return;
 let frame=0;function draw(){frame=0;const box=deck!.getBoundingClientRect();const p=Math.max(0,Math.min(1,(innerHeight-box.top)/(innerHeight*.75)));deck!.style.setProperty("--fan",String(p))}
 function queue(){if(!frame)frame=requestAnimationFrame(draw)}draw();addEventListener("scroll",queue,{passive:true});addEventListener("resize",queue);
 return ()=>{cancelAnimationFrame(frame);removeEventListener("scroll",queue);removeEventListener("resize",queue)}},[]);return null
}
