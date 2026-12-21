import {useId} from "react";

// One orthographic palette and a shared plinth keep each service legible at 72px.
export function RecoveryArtwork({step}: {step: "service" | "apps" | "data" | "target" | "check" | "evidence"}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const face = `url(#${id}-face)`;
  const cap = `url(#${id}-cap)`;
  const tile = `url(#${id}-tile)`;
  return (
    <svg viewBox="0 0 112 100" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <defs>
        <linearGradient id={id+"-face"}>
          <stop stopColor="currentColor"/><stop offset=".46" stopColor="currentColor" stopOpacity=".52"/>
          <stop offset="1" stopColor="currentColor" stopOpacity=".17"/>
        </linearGradient>
        <linearGradient id={id+"-cap"} x2=".8" y2="1">
          <stop stopColor="#fff"/><stop offset=".8" stopColor="currentColor"/>
        </linearGradient>
        <linearGradient id={id+"-tile"} x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".36"/><stop offset=".9" stopColor="currentColor" stopOpacity=".07"/>
        </linearGradient>
      </defs>
      <g stroke="currentColor">
        <path d="M7 64 56 41l49 23v6L56 94 7 70Z" fill="#081727" strokeOpacity=".65"/>
        <path d="M7 64 56 41l49 23-49 24Z" fill="#0b1c2f"/>
        <path d="M7 64 56 41l49 23-49 24Z" fill={tile} strokeWidth="1.5"/>
        <path d="m43 85 13 6 13-6" strokeWidth="2"/>
      </g>
      <ellipse cx="56" cy="65" rx="26" ry="8" fill="#000" opacity=".32"/>
      {step==="service" && <g stroke="currentColor" strokeWidth="1.4">
        <path d="m25 27 31-15 31 15v33L56 76 25 60Z" fill="#102035"/>
        <path d="m25 27 31 16v33L25 60Z" fill={face}/>
        <path d="m56 43 31-16v33L56 76Z" fill={tile}/>
        <path d="m25 27 31-15 31 15-31 16Z" fill={cap}/>
        <path d="m37 21 31 16v13l7-4V33L44 18Z" stroke="none" fill="#593919" fillOpacity=".85"/>
        <path d="m32 47 13 7v7l-13-7Z" stroke="none" fill="#fff" fillOpacity=".86"/>
      </g>}
      {step==="apps" && [22,11,0].map((dy,index)=><g key={dy} transform={`translate(0 ${dy})`} stroke="currentColor" strokeWidth="1.4">
        <path d="M21 31 56 14l35 17v6L56 55 21 37Z" fill="#102137"/>
        <path d="M21 31 56 14l35 17v6L56 55 21 37Z" fill={face}/>
        <path d="M21 31 56 14l35 17-35 18Z" fill={index===2?cap:"#20374e"}/>
        {index===2 && <path d="m49 26-10 5 10 5m14-10 10 5-10 5m-4-11-6 12" stroke="#1b2b3c" strokeWidth="2.7"/>}
      </g>)}
      {step==="data" && [34,17,0].map(dy=><g key={dy} transform={`translate(0 ${dy})`} stroke="currentColor" strokeWidth="1.5">
        <path d="M29 20h54v14c0 12-54 12-54 0Z" fill="#0c1a2e"/>
        <path d="M29 20h54v14c0 12-54 12-54 0Z" fill={face}/>
        <ellipse cx="56" cy="20" rx="27" ry="9" fill={dy?"#1a2b41":cap}/>
        <path d="m36 31 9 2" stroke="#fff" strokeWidth="2" opacity=".84"/>
        <circle cx="72" cy="33" r="1.4" fill="currentColor"/>
      </g>)}
      {step==="target" && <g stroke="currentColor" strokeWidth="1.5">
        {[0,1].map(n=><g key={n} transform={n?"translate(25 20)":"translate(0 -3)"}>
          <path d="m25 26 19-9 19 9v32l-19 9-19-9Z" fill="#0f2034"/>
          <path d="m25 26 19 9v32l-19-9Z" fill={face}/>
          <path d="m44 35 19-9v32l-19 9Z" fill={tile}/>
          <path d="m25 26 19-9 19 9-19 9Z" fill={cap}/>
          {[0,8,16].map(k=><path key={k} d={`m48 ${40+k} 11-5`} strokeWidth="2"/>)}
        </g>)}
      </g>}
      {step==="check" && <g stroke="currentColor" strokeWidth="1.6">
        <path d="m56 10 28 11v22q0 18-28 33-28-15-28-33V21Z" fill="#14293b"/>
        <path d="m56 10 28 11v22q0 18-28 33-28-15-28-33V21Z" fill={face}/>
        <path d="m56 17 21 8v17q0 14-21 27-21-13-21-27V25Z" fill="#122636" strokeWidth="1.1"/>
        <path d="m44 41 8 8 16-18" strokeWidth="5"/>
      </g>}
      {step==="evidence" && <g stroke="currentColor" strokeWidth="1.6">
        <path d="M30 22h39l9 9v42H30Z" fill="#0f2338"/>
        <path d="M37 13h33l13 13v41H37Z" fill="#0b192c"/>
        <path d="M37 13h33l13 13v41H37Z" fill={tile}/>
        <path d="M70 13v14h13Z" fill={cap}/>
        <path d="M46 30h14M46 38h27m-27 8h19" strokeWidth="2.4"/>
        <circle cx="76" cy="60" r="12" fill="#0f2338"/>
        <path d="m70 60 4 4 8-9" strokeWidth="2.8"/>
      </g>}
    </svg>
  );
}
