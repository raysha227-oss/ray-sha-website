"use client";
import {useState} from "react";
import {RollingText} from "../layout/rolling-text";
import {BlockWipeReveal} from "./BlockWipeReveal";
const projects = [
  [
    "Kirigami robot",
    "/work/kirigami",
    "Flexible PET · Water and gas sensors",
    "Finalist",
    "kirigami-pet-result",
  ],
  [
    "Pesticide field research",
    "/work/pesticide-dispersion",
    "ECUST · Environmental sampling",
    "Second author",
    "pesticide-tripod-samplers",
  ],
  [
    "Portable sensor array",
    "/work/sensor-array",
    "CoreS3 · SEN66 · BME688 · GPS",
    "In progress",
    "array-readout",
  ],
];
export function BuildSpecs(){
 const [active,setActive]=useState(0);
 const [name,href,focus,status,image]=projects[active];
 const specs=[["Iterations","04","Lead designer","Four laser-cut PET prototypes for environmental inspection."],["Field tests","14","Second author","Field sampling and monitoring of pesticide dispersion."],["Hardware","CoreS3","Builder","A portable array combining air-quality sensors and GPS."]][active];
 return <section className="ledger" id="research"><h2>Research &amp; <em>engineering</em></h2>
 <BlockWipeReveal key={active}><div className="spec-frame"><small>0{active+1}{" // "}{["Kirigami","Pesticide","Sensor"][active]}</small><div><h3>{name}</h3><p>{focus}</p><dl>{[[specs[0],specs[1]],["Role",specs[2]],["Status",status]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><p>{specs[3]}</p><a href={href}><RollingText>Open full process →</RollingText></a></div><img src={"/media/"+image+".jpg"} alt={name}/></div></BlockWipeReveal>
 {projects.map(([title,url,detail,state,photo],i)=><button type="button" key={url} className="ledger-row" aria-pressed={active===i} onFocus={()=>setActive(i)} onPointerEnter={e=>{if(e.pointerType==="mouse")setActive(i)}} onClick={()=>setActive(i)}><small>0{i+1}</small><strong>{title}</strong><span>{detail}</span><small>{state}</small><span>↗</span><img src={"/media/"+photo+".jpg"} alt=""/></button>)}</section>
}
