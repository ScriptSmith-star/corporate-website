"use client";
import { useEffect, useRef, useState } from "react";
export default function Reveal({children,className="",delay=0}:{children:React.ReactNode;className?:string;delay?:number}){
  const ref=useRef<HTMLDivElement>(null); const [inView,setInView]=useState(false);
  useEffect(()=>{
    const el=ref.current; if(!el) return;
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){ setInView(true); return; }
    const io=new IntersectionObserver((entries)=>{ for(const e of entries){ if(e.isIntersecting){ setInView(true); io.disconnect(); } } },{threshold:0.1,rootMargin:"0px 0px -6% 0px"});
    io.observe(el); return ()=>io.disconnect();
  },[]);
  return <div ref={ref} className={`reveal${inView?" is-in":""} ${className}`.trim()} style={delay?{transitionDelay:`${delay}ms`}:undefined}>{children}</div>;
}
