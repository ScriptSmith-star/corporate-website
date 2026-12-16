"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
type T={quote:string;author:string;role?:string;company?:string};
export default function TestimonialCarousel({items}:{items:T[]}){
  const [i,setI]=useState(0); const [paused,setPaused]=useState(false);
  useEffect(()=>{
    if(paused||items.length<2) return;
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id=setInterval(()=>setI(v=>(v+1)%items.length),5600);
    return ()=>clearInterval(id);
  },[paused,items.length]);
  if(!items.length) return null;
  const goto=(n:number)=>setI(((n%items.length)+items.length)%items.length);
  return (<div onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocus={()=>setPaused(true)} onBlur={()=>setPaused(false)}>
    <div className="relative min-h-[250px] md:min-h-[215px]" role="region" aria-roledescription="carousel" aria-label="Client testimonials">
      {items.map((t,k)=>(<figure key={k} aria-hidden={k!==i} className={`absolute inset-0 flex flex-col justify-start transition-all duration-700 ease-out ${k===i?"opacity-100 translate-y-0":"opacity-0 translate-y-3 pointer-events-none"}`}>
        <blockquote className="font-serif text-2xl md:text-[2rem] leading-snug text-white">“{t.quote}”</blockquote>
        <figcaption className="mt-6 text-sm text-white/65"><span className="text-white font-semibold block text-base">{t.author}</span>{t.role}{t.company&&` · ${t.company}`}</figcaption>
      </figure>))}
    </div>
    <div className="flex items-center justify-center gap-4 mt-4">
      <button type="button" onClick={()=>goto(i-1)} aria-label="Previous testimonial" className="p-3 rounded-full border border-white/20 text-white hover:border-teal-300/60 hover:text-teal-200 transition-colors"><ArrowLeft size={17}/></button>
      <div className="flex items-center gap-2">{items.map((_,k)=>(<button key={k} type="button" onClick={()=>goto(k)} aria-label={`Testimonial ${k+1} of ${items.length}`} aria-current={k===i} className="flex h-6 w-6 items-center justify-center rounded-full"><span aria-hidden="true" className={`rounded-full transition-all duration-500 ${k===i?"h-2.5 w-5 bg-teal-300":"h-2.5 w-2.5 bg-white/30 hover:bg-white/60"}`}/></button>))}</div>
      <button type="button" onClick={()=>goto(i+1)} aria-label="Next testimonial" className="p-3 rounded-full border border-white/20 text-white hover:border-teal-300/60 hover:text-teal-200 transition-colors"><ArrowRight size={17}/></button>
    </div>
  </div>);
}
