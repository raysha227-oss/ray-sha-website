"use client";
import {useEffect,useRef,useState} from "react";
export function HeroCoverReveal(){
 const ref=useRef<HTMLButtonElement>(null),[peek,setPeek]=useState(false);
 useEffect(()=>{const el=ref.current;if(!el)return;
 const circles=Array.from(el.querySelectorAll("circle"));
 let x=0,y=0,scale=0,target=0,frame=0,timer=0;
 const points=circles.map(()=>({x:0,y:0}));
 function draw(){scale+=(target-scale)*.16;
 points.forEach((p,i)=>{const goal=i?points[i-1]:{x,y};p.x+=(goal.x-p.x)*.16;p.y+=(goal.y-p.y)*.16;
 circles[i].setAttribute("cx",String(p.x));circles[i].setAttribute("cy",String(p.y));circles[i].setAttribute("r",String([68,48,30][i]*scale))});
 if(target||scale>.005)frame=requestAnimationFrame(draw);else frame=0}
 function hide(){target=0}
 function move(e:PointerEvent){if(e.pointerType!=="mouse"||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 const box=el!.getBoundingClientRect();x=e.clientX-box.left;y=e.clientY-box.top;
 if(!frame){points.forEach(p=>{p.x=x;p.y=y})}target=1;if(!frame)frame=requestAnimationFrame(draw);clearTimeout(timer);timer=window.setTimeout(hide,750);
 el!.style.setProperty("--shift",((x/box.width-.5)*8)+"px")}
 el.addEventListener("pointermove",move);el.addEventListener("pointerleave",hide);
 return ()=>{el.removeEventListener("pointermove",move);el.removeEventListener("pointerleave",hide);clearTimeout(timer);cancelAnimationFrame(frame)}
 },[]);
 return <button ref={ref} className="hero-peek" aria-label="Peek at alternate portrait" aria-pressed={peek} onClick={()=>setPeek(!peek)}><svg width="0" height="0" aria-hidden="true"><defs><clipPath id="portrait-lens">{[1,2,3].map(i=><circle key={i} r="0"/>)}</clipPath></defs></svg><span><img src="/media/ray-portrait.webp" alt="Alternate portrait of Ray"/></span></button>
}
export function DeckMotion(){
 useEffect(()=>{const deck=document.querySelector<HTMLElement>(".candid-deck");if(!deck)return;
 let frame=0;function draw(){frame=0;const box=deck!.getBoundingClientRect();const p=Math.max(0,Math.min(1,(innerHeight-box.top)/(innerHeight*.75)));deck!.style.setProperty("--fan",String(p))}
 function queue(){if(!frame)frame=requestAnimationFrame(draw)}draw();addEventListener("scroll",queue,{passive:true});addEventListener("resize",queue);
 return ()=>{cancelAnimationFrame(frame);removeEventListener("scroll",queue);removeEventListener("resize",queue)}},[]);return null
}
