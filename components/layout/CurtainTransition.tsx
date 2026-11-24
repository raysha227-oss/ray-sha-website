"use client";
import {useEffect,useRef} from "react";
export function CurtainTransition(){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{const el=ref.current!;let busy=false;
 function reset(){busy=false;el.getAnimations().forEach(a=>a.cancel())}
 async function navigate(e:MouseEvent){const a=(e.target as Element)?.closest<HTMLAnchorElement>("a[href]");if(!a||e.defaultPrevented||e.button||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||a.target&&a.target!=="_self"||a.hasAttribute("download")||a.origin!==location.origin||a.pathname===location.pathname||/\.[\w]+$/.test(a.pathname)||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 e.preventDefault();if(busy)return;busy=true;await el.animate([{transform:"translateY(100%)"},{transform:"translateY(0)"}],{duration:280,fill:"forwards"}).finished;sessionStorage.setItem("rs-curtain","1");location.assign(a.href)}
 if(sessionStorage.getItem("rs-curtain")){sessionStorage.removeItem("rs-curtain");if(!matchMedia("(prefers-reduced-motion:reduce)").matches)el.animate([{transform:"translateY(0)"},{transform:"translateY(-100%)"}],280)}
 document.addEventListener("click",navigate);addEventListener("pageshow",reset);return ()=>{document.removeEventListener("click",navigate);removeEventListener("pageshow",reset)}},[]);
 return <div ref={ref} className="page-curtain" aria-hidden="true"><svg viewBox="0 0 90 54" width="100" fill="none" stroke="currentColor" strokeWidth="6"><path d="M8 47V8h18c19 0 19 21 0 21H10m16 0 16 18M80 12C61-2 43 15 59 24l12 5c20 10-1 29-21 13"/></svg></div>
}
