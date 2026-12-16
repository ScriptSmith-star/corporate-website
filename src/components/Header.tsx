"use client";
import Link from "next/link"; import { useState, useRef, useEffect } from "react"; import { Search, Menu, X, ChevronDown, ArrowRight } from "lucide-react"; import { usePathname } from "next/navigation";
export function Logo({dark=false}:{dark?:boolean}){ return (<Link href="/" className="flex items-center gap-3 shrink-0" aria-label="Meridian Consulting Group"><svg width="40" height="40" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="12" fill="#12263F"/><path d="M14 44V20l18 16 18-16v24" fill="none" stroke="#FAF8F4" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="14" r="6" fill="#0F766E"/></svg><span className="leading-tight"><span className={`block font-serif text-[1.05rem] font-semibold ${dark?"text-white":"text-ink"}`}>Meridian</span><span className={`block text-[0.65rem] tracking-[0.18em] uppercase ${dark?"text-white/70":"text-muted"}`}>Consulting Group</span></span></Link>); }
export default function Header({services,nav}:{services:any[],nav:any[]}){
  const [mobile,setMobile]=useState(false); const [scrolled,setScrolled]=useState(false); const pathname=usePathname(); const darkHome=pathname==="/"; const [drop,setDrop]=useState(false); const dropRef=useRef<HTMLDivElement>(null); const btnRef=useRef<HTMLButtonElement>(null);
  useEffect(()=>{ function onKey(e:KeyboardEvent){ if(e.key==="Escape"){ setDrop(false); setMobile(false); btnRef.current?.focus(); } } function onClick(e:MouseEvent){ if(dropRef.current && !dropRef.current.contains(e.target as Node)) setDrop(false); } document.addEventListener("keydown",onKey); document.addEventListener("mousedown",onClick); return ()=>{document.removeEventListener("keydown",onKey);document.removeEventListener("mousedown",onClick);} },[]);
  useEffect(()=>{ const onScroll=()=>setScrolled(window.scrollY>10); onScroll(); window.addEventListener("scroll",onScroll,{passive:true}); return ()=>window.removeEventListener("scroll",onScroll); },[]);
  const firstLinkRef=useRef<HTMLAnchorElement>(null);
  useEffect(()=>{ if(mobile){ firstLinkRef.current?.focus(); } },[mobile]);
  return (<>
  <header className={darkHome?`sticky top-0 z-40 border-b border-white/10 backdrop-blur-md transition-all duration-500 ${scrolled?"bg-[#04070D]/90 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.8)]":"bg-[#04070D]/80"}`:`sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-line transition-shadow duration-300 ${scrolled?"shadow-[0_10px_36px_-12px_rgba(14,27,44,0.18)]":"shadow-none"}`}>
    <div className="container-x flex items-center justify-between gap-4 h-[76px]">
      <Logo dark={darkHome}/>
      <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
        <div className="relative" ref={dropRef}>
          <button ref={btnRef} type="button" aria-expanded={drop} aria-haspopup="true" onClick={()=>setDrop(!drop)} onKeyDown={(e)=>{ if(e.key==="ArrowDown"){ e.preventDefault(); setDrop(true); } }} className={`nav-link inline-flex items-center gap-1 px-4 py-3 rounded-lg font-medium min-h-[48px] transition-colors ${darkHome?"text-white hover:text-teal-200":"text-ink hover:text-tealdark"}`}>Services <ChevronDown size={16} aria-hidden="true"/></button>
          {drop && (<div role="menu" className="absolute left-0 top-full mt-1 w-[340px] bg-white border border-line rounded-2xl shadow-xl p-3 z-50">
            {services.map((s:any)=>(<Link key={s.slug} href={`/services/${s.slug}`} role="menuitem" onClick={()=>setDrop(false)} className="block px-3 py-3 rounded-xl hover:bg-paper transition-colors"><span className="font-semibold text-ink block">{s.title}</span><span className="text-sm text-muted line-clamp-2">{s.summary}</span></Link>))}
            <Link href="/services" role="menuitem" onClick={()=>setDrop(false)} className="flex items-center gap-2 px-3 py-3 text-tealdark font-semibold">All services <ArrowRight size={16}/></Link>
          </div>)}
        </div>
        {nav.filter((n:any)=>n.href!=="/services").map((n:any)=>(<Link key={n.href} href={n.href} className={`nav-link px-4 py-3 rounded-lg font-medium min-h-[48px] inline-flex items-center transition-colors ${darkHome?"text-white hover:text-teal-200":"text-ink hover:text-tealdark"}`}>{n.label}</Link>))}
      </nav>
      <div className="flex items-center gap-2">
        <Link href="/search" aria-label="Search the site" className={`p-3 rounded-lg transition-colors ${darkHome?"hover:bg-white/10 text-white":"hover:bg-paper text-ink"}`}><Search size={21}/></Link>
        <span className="hidden md:inline-flex"><Link href="/contact" className="btn-primary !py-2.5">Talk to an advisor</Link></span>
        <button type="button" className={`lg:hidden p-3 rounded-lg ${darkHome?"text-white":"text-ink"}`} aria-expanded={mobile} aria-controls="mobile-menu" aria-label={mobile?"Close menu":"Open menu"} onClick={()=>setMobile(!mobile)}>{mobile?<X size={24}/>:<Menu size={24}/>}</button>
      </div>
    </div>
  </header>
  {mobile && (<div id="mobile-menu" className="fixed inset-0 z-50 bg-navy text-white overflow-y-auto" data-lenis-prevent role="dialog" aria-modal="true" aria-label="Menu">
    <div className="container-x flex items-center justify-between h-[76px]"><span className="font-serif text-xl">Meridian</span><button type="button" onClick={()=>setMobile(false)} aria-label="Close menu" className="p-3"><X size={28}/></button></div>
    <nav aria-label="Mobile" className="container-x pb-10">
      <p className="text-xs tracking-[0.2em] uppercase text-white/60 mt-4 mb-2">Services</p>
      {services.map((s:any)=>(<Link key={s.slug} ref={undefined} href={`/services/${s.slug}`} onClick={()=>setMobile(false)} className="block py-3 text-xl font-serif border-b border-white/10">{s.title}</Link>))}
      <p className="text-xs tracking-[0.2em] uppercase text-white/60 mt-8 mb-2">Explore</p>
      {nav.map((n:any)=>(<Link key={n.href} href={n.href} onClick={()=>setMobile(false)} className="block py-3 text-xl font-serif border-b border-white/10">{n.label}</Link>))}
      <Link href="/search" onClick={()=>setMobile(false)} className="block py-3 text-xl font-serif border-b border-white/10">Search</Link>
      <Link href="/contact" onClick={()=>setMobile(false)} className="btn-primary mt-8 w-full justify-center">Talk to an advisor</Link>
      <p className="text-sm text-white/60 mt-6">Fictional demo project — not a real firm.</p>
    </nav>
  </div>)}
  </>);
}
