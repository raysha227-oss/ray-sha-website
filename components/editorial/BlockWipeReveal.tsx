"use client";
import {useEffect,useRef} from "react";
export function BlockWipeReveal({children,staggerIndex=0}:{children:React.ReactNode;staggerIndex?:number}){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{const el=ref.current;if(!el)return;
 const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){el.classList.add("wipe-in");observer.disconnect()}});observer.observe(el);return ()=>observer.disconnect()},[]);
 return <div ref={ref} style={{position:"relative","--wipe-delay":staggerIndex*45+"ms"} as React.CSSProperties}>{children}</div>
}
