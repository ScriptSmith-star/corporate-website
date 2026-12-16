"use client";
import { useEffect } from "react";
export default function SmoothScroll(){
  useEffect(()=>{
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf=0; let lenis:any=null; let cancelled=false;
    (async()=>{
      const mod=await import("lenis");
      if(cancelled) return;
      lenis=new mod.default({duration:1.15,easing:(t:number)=>Math.min(1,1.001-Math.pow(2,-10*t)),smoothWheel:true,anchors:{offset:-88}});
      const loop=(time:number)=>{ lenis.raf(time); raf=requestAnimationFrame(loop); };
      raf=requestAnimationFrame(loop);
    })().catch(()=>{});
    return ()=>{ cancelled=true; cancelAnimationFrame(raf); try{ lenis?.destroy(); }catch{} };
  },[]);
  return null;
}
