"use client";
import { Signature } from "@/components/layout/signature";
import {useEffect,useRef} from "react";
export function CurtainTransition(){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{const el=ref.current!;let busy=false;
 function reset(){busy=false;el.getAnimations().forEach(a=>a.cancel())}
 async function navigate(e:MouseEvent){const a=(e.target as Element)?.closest<HTMLAnchorElement>("a[href]");if(!a||e.defaultPrevented||e.button||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||a.target&&a.target!=="_self"||a.hasAttribute("download")||a.origin!==location.origin||a.pathname===location.pathname||/\.[\w]+$/.test(a.pathname)||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 e.preventDefault();if(busy)return;busy=true;await el.animate([{transform:"translateY(100%)"},{transform:"translateY(0)"}],{duration:280,fill:"forwards"}).finished;sessionStorage.setItem("rs-curtain","1");location.assign(a.href)}
 if(sessionStorage.getItem("rs-curtain")){sessionStorage.removeItem("rs-curtain");if(!matchMedia("(prefers-reduced-motion:reduce)").matches)el.animate([{transform:"translateY(0)"},{transform:"translateY(-100%)"}],280)}
 document.addEventListener("click",navigate);addEventListener("pageshow",reset);return ()=>{document.removeEventListener("click",navigate);removeEventListener("pageshow",reset)}},[]);
 return <div ref={ref} className="page-curtain" aria-hidden="true"><Signature /></div>
}
