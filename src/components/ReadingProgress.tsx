"use client";
import { useEffect, useRef } from "react";
export default function ReadingProgress(){
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    let raf=0;
    const update=()=>{ raf=0; const el=ref.current; if(!el) return; const h=document.documentElement; const max=h.scrollHeight-h.clientHeight; const p=max>0?h.scrollTop/max:0; el.style.transform=`scaleX(${Math.min(1,Math.max(0,p))})`; };
    const onScroll=()=>{ if(!raf) raf=requestAnimationFrame(update); };
    update(); window.addEventListener("scroll",onScroll,{passive:true}); window.addEventListener("resize",onScroll);
    return ()=>{ window.removeEventListener("scroll",onScroll); window.removeEventListener("resize",onScroll); if(raf) cancelAnimationFrame(raf); };
  },[]);
  return (<div aria-hidden="true" className="fixed top-0 left-0 right-0 h-[3px] z-[60] pointer-events-none"><div ref={ref} className="h-full bg-tealbrand origin-left" style={{transform:"scaleX(0)"}}/></div>);
}
