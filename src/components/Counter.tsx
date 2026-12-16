"use client";
import { useEffect, useRef, useState } from "react";
export default function Counter({value,className=""}:{value:string;className?:string}){
  const ref=useRef<HTMLSpanElement>(null);
  const m=value.match(/[\d][\d,]*\.?\d*/);
  const [disp,setDisp]=useState(value);
  useEffect(()=>{
    const el=ref.current; if(!el||!m) return;
    const raw=m[0]; const idx=value.indexOf(raw);
    const pre=value.slice(0,idx), post=value.slice(idx+raw.length);
    const target=parseFloat(raw.replace(/,/g,""));
    const isInt=Number.isInteger(target);
    const fmt=(n:number)=> isInt? Math.round(n).toLocaleString("en-US") : n.toFixed(1);
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){ setDisp(pre+fmt(target)+post); return; }
    let raf=0;
    const io=new IntersectionObserver((es)=>{ if(es[0].isIntersecting){ io.disconnect(); const t0=performance.now(); const dur=1500;
      const tick=(t:number)=>{ const k=Math.min(1,(t-t0)/dur); const e=1-Math.pow(1-k,3); setDisp(pre+fmt(target*e)+post); if(k<1) raf=requestAnimationFrame(tick); };
      raf=requestAnimationFrame(tick); } },{threshold:0.4});
    io.observe(el); return ()=>{ io.disconnect(); cancelAnimationFrame(raf); };
  },[value]); // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={ref} className={className}>{disp}</span>;
}
