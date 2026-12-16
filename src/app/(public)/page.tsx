import Link from "next/link"; import { ArrowRight, Compass, Settings, Cpu, BarChart3, Users } from "lucide-react";
import { publishedServices, publishedCaseStudies, publishedPosts, getTestimonials, getMediaMap } from "@/lib/queries"; import { getSetting } from "@/lib/settings"; import { buildMetadata } from "@/lib/seo"; import { MediaImg } from "@/components/ui"; import { formatDate } from "@/lib/utils"; import Reveal from "@/components/Reveal"; import PlanetCanvas from "@/components/PlanetCanvas"; import Counter from "@/components/Counter"; import TestimonialCarousel from "@/components/TestimonialCarousel";
export const revalidate=3600;
export async function generateMetadata(){ return buildMetadata({title:"Meridian Consulting Group — Clarity for complex decisions.",description:"Meridian Consulting Group helps leadership teams set direction, fix operations and execute change that lasts. Fictional demo.",path:"/"}); }
const ICONS:any={compass:Compass,settings:Settings,cpu:Cpu,chart:BarChart3,users:Users};
const CLIENTS=["Harborline Group","Calder & Frost","Vantage Health","Oreco","Lumen Retail","Atlas Freight","North Pier Capital","Halcyon Energy"];
function Eyebrow({children,center=false}:{children:React.ReactNode;center?:boolean}){
  return <p className={`kicker text-[0.72rem] font-bold tracking-[0.24em] uppercase text-teal-200 ${center?"justify-center":""}`}>{children}</p>;
}
export default async function Home(){
  const [services,cases,{posts},testimonials,home]=await Promise.all([publishedServices(),publishedCaseStudies(),publishedPosts({perPage:3}),getTestimonials(),getSetting("home").catch(()=>({}))]);
  const featured=cases.slice(0,3); const mediaMap=await getMediaMap([...featured.map((c:any)=>c.coverMediaId),...posts.map((p:any)=>p.coverMediaId)]);
  const stats=home.stats||[{value:"18 years",label:"of consulting practice"},{value:"240+",label:"engagements delivered"},{value:"32 countries",label:"where our teams have worked"},{value:"94%",label:"repeat clients"}];
  const approach=home.approach||[];
  const heroTitle:string=home.heroTitle||"Clarity for complex decisions.";
  const words=heroTitle.split(/\s+/).filter(Boolean);
  const half=Math.ceil(words.length/2);
  const line1=words.slice(0,half), line2=words.slice(half);
  const renderWords=(ws:string[],keyP:string)=>ws.map((w,i)=>{ const clean=w.replace(/[.,!?]+$/,""); const acc=clean.toLowerCase()==="complex"; return <span key={keyP+i} className={acc?"italic text-teal-300":""}>{w}{i<ws.length-1?" ":""}</span>; });
  const chip="rounded-full border border-white/15 bg-white/[0.07] px-3 py-1 text-xs font-medium text-teal-100";
  return (<div className="relative overflow-x-clip bg-[#04070D] text-white">
  <PlanetCanvas/>
  <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1]" style={{background:"radial-gradient(ellipse 90% 70% at 50% 38%, transparent 55%, rgba(2,5,10,0.5) 100%), linear-gradient(to bottom, rgba(2,5,10,0.35), transparent 18%, transparent 82%, rgba(2,5,10,0.45))"}}/>
  <div className="relative z-10">

  {/* ===== HERO ===== */}
  <section className="relative flex min-h-[calc(100svh-77px)] flex-col justify-center overflow-hidden">
    <div className="container-x w-full py-20 md:py-24">
      <div className="max-w-3xl">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-teal-100 backdrop-blur-md"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-teal-300"/>Management consulting · Fictional demo</p>
        <h1 className="mt-7 font-serif text-[2.85rem] font-semibold leading-[1.04] text-white sm:text-6xl lg:text-7xl xl:text-[5.4rem]">
          <span className="rise-line"><span className="rise-inner" style={{animationDelay:"0.05s"}}>{renderWords(line1,"a")}</span></span>
          <span className="rise-line"><span className="rise-inner" style={{animationDelay:"0.2s"}}>{renderWords(line2,"b")}</span></span>
        </h1>
        <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/75 md:text-xl">{home.heroSub||"We help leadership teams set direction, fix operations and execute change that lasts."}</p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link href="/contact" className="btn-primary !px-8 !py-4 text-base shadow-[0_0_45px_-8px_rgba(45,212,191,0.55)] transition-shadow duration-500 hover:shadow-[0_0_65px_-6px_rgba(45,212,191,0.75)]">Talk to an advisor <ArrowRight size={18}/></Link>
          <Link href="/services" className="inline-flex min-h-[52px] items-center gap-2 rounded-[10px] border border-white/25 bg-white/[0.06] px-7 py-3 font-semibold text-white backdrop-blur-md transition-all duration-300 hover:border-teal-300/60 hover:bg-white/[0.1]">Explore our services</Link>
        </div>
        <p className="mt-5 text-sm text-white/60">No obligation. A conversation, not a pitch — reply within one business day.</p>
      </div>
      <div className="mt-16 grid max-w-3xl grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {stats.slice(0,4).map((s:any,i:number)=>(<div key={i} className="rounded-2xl border border-white/10 bg-white/[0.045] px-5 py-4 backdrop-blur-xl"><Counter value={String(s.value)} className="font-serif text-2xl text-teal-200 tabular md:text-[1.7rem]"/><p className="mt-1 text-sm text-white/65">{s.label}</p></div>))}
      </div>
      <p className="mt-4 text-xs text-white/50">Illustrative figures for this fictional firm.</p>
    </div>
    <div aria-hidden="true" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2.5 lg:flex">
      <span className="text-[0.62rem] font-semibold uppercase tracking-[0.3em] text-white/55">Scroll</span>
      <span className="flex h-10 w-6 justify-center rounded-full border border-white/30 pt-2"><span className="scroll-dot h-1.5 w-1.5 rounded-full bg-teal-300"/></span>
    </div>
  </section>

  {/* ===== CLIENT MARQUEE ===== */}
  <section aria-label="Selected clients (fictional)" className="marquee relative overflow-hidden border-y border-white/10 bg-black/25 py-5 backdrop-blur-sm">
    <div className="marquee-track flex w-max items-center gap-10 pr-10">
      {[...CLIENTS,...CLIENTS].map((c,i)=>(<span key={i} aria-hidden={i>=CLIENTS.length} className="flex items-center gap-10 whitespace-nowrap"><span className="font-serif text-lg italic text-white/70">{c}</span><span aria-hidden="true" className="text-teal-300/70">•</span></span>))}
    </div>
  </section>

  {/* ===== SERVICES ===== */}
  <section className="container-x py-24 md:py-32" aria-labelledby="services-h">
    <Reveal><Eyebrow>01 · What we do</Eyebrow>
    <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
      <h2 id="services-h" className="max-w-2xl font-serif text-4xl font-semibold leading-tight text-white md:text-[2.9rem]">Five practices. One standard: <em className="text-teal-300">evidence.</em></h2>
      <Link href="/services" className="inline-flex items-center gap-1.5 font-semibold text-teal-200 transition-colors hover:text-teal-100">All services <ArrowRight size={16}/></Link>
    </div></Reveal>
    <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {services.map((s:any,i:number)=>{ const Icon=ICONS[s.icon]||Compass; return (<Reveal key={s.slug} delay={(i%3)*100} className="h-full"><Link href={`/services/${s.slug}`} className="glow-lift group flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.045] p-8 backdrop-blur-xl">
        <span className="inline-flex w-fit rounded-2xl bg-teal-400/10 p-3.5 text-teal-200 ring-1 ring-white/10 transition-colors duration-300 group-hover:bg-teal-400/20"><Icon size={24}/></span>
        <h3 className="mt-6 font-serif text-2xl font-semibold text-white transition-colors group-hover:text-teal-100">{s.title}</h3>
        <p className="mt-2.5 leading-relaxed text-white/70">{s.summary}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-teal-200">Learn more <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1"/></span>
      </Link></Reveal>); })}
      <Reveal delay={180} className="h-full"><div className="flex h-full flex-col rounded-3xl border border-teal-300/25 bg-teal-400/[0.07] p-8 backdrop-blur-xl">
        <h3 className="font-serif text-2xl font-semibold text-white">Not sure where to start?</h3>
        <p className="mt-2.5 leading-relaxed text-white/70">Most engagements begin with a two-week diagnostic. We will tell you honestly if we are not the right help.</p>
        <Link href="/contact" className="btn-primary mt-7 w-fit">Start a conversation</Link>
      </div></Reveal>
    </div>
  </section>

  {/* ===== APPROACH ===== */}
  <section className="border-y border-white/10 bg-black/20 backdrop-blur-[2px]" aria-labelledby="approach-h">
    <div className="container-x py-24 md:py-32">
      <Reveal><Eyebrow>02 · Our approach</Eyebrow>
      <h2 id="approach-h" className="mt-4 font-serif text-4xl font-semibold text-white md:text-[2.9rem]">Diagnose → Design → Deliver → Sustain</h2></Reveal>
      <div className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        {approach.map((a:any,i:number)=>(<Reveal key={i} delay={i*110} className="h-full"><div className="h-full">
          <span className="draw-line mb-7"/>
          <p className="num-outline font-serif text-6xl font-semibold leading-none md:text-7xl">0{i+1}</p>
          <h3 className="mt-5 font-serif text-xl font-semibold text-white">{a.title}</h3>
          <p className="mt-2 leading-relaxed text-white/65">{a.text}</p>
        </div></Reveal>))}
      </div>
    </div>
  </section>

  {/* ===== CASE STUDIES ===== */}
  <section className="container-x py-24 md:py-32" aria-labelledby="cases-h">
    <Reveal><Eyebrow>03 · Selected work (fictional clients)</Eyebrow>
    <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
      <h2 id="cases-h" className="font-serif text-4xl font-semibold text-white md:text-[2.9rem]">Work that moved the numbers that matter</h2>
      <Link href="/case-studies" className="inline-flex items-center gap-1.5 font-semibold text-teal-200 transition-colors hover:text-teal-100">All case studies <ArrowRight size={16}/></Link>
    </div></Reveal>
    <div className="mt-12 grid gap-5 md:grid-cols-3">
      {featured.map((c:any,i:number)=>{ const m=mediaMap.get(c.coverMediaId); return (<Reveal key={c.slug} delay={i*100} className="h-full"><article className="glow-lift group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.04] backdrop-blur-xl">
        <div className="overflow-hidden"><MediaImg m={m} className="h-52 w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"/></div>
        <div className="flex flex-1 flex-col p-6">
          <div className="flex flex-wrap gap-2"><span className={chip}>{c.industry}</span><span className={chip}>{c.region}</span></div>
          <h3 className="mt-4 font-serif text-xl font-semibold leading-snug text-white"><Link href={`/case-studies/${c.slug}`} className="transition-colors hover:text-teal-100">{c.title}</Link></h3>
          <p className="mt-2 leading-relaxed text-white/65 line-clamp-3">{(c.challenge||"").replace(/[#>*`\n]/g," ").slice(0,180)}</p>
          <div className="mt-auto grid grid-cols-3 gap-2 pt-6 text-center">{(c.metrics||[]).slice(0,3).map((mm:any,j:number)=>(<div key={j} className="rounded-xl border border-white/[0.06] bg-black/30 px-1 py-2.5"><p className="font-serif font-semibold text-teal-200 tabular">{mm.value}</p><p className="mt-0.5 text-[0.68rem] leading-tight text-white/55">{mm.label}</p></div>))}</div>
        </div>
      </article></Reveal>); })}
    </div>
  </section>

  {/* ===== TESTIMONIALS ===== */}
  <section className="border-y border-white/10 bg-black/20 backdrop-blur-[2px]">
    <div className="container-x py-24 text-center md:py-32">
      <Reveal><Eyebrow center>04 · In their words (fictional)</Eyebrow>
      <div aria-hidden="true" className="mt-6 select-none font-serif text-8xl leading-[0.5] text-teal-300/80">“</div>
      <div className="mx-auto mt-8 max-w-3xl"><TestimonialCarousel items={testimonials.slice(0,3).map((t:any)=>({quote:t.quote,author:t.author,role:t.role,company:t.company}))}/></div></Reveal>
    </div>
  </section>

  {/* ===== INSIGHTS ===== */}
  <section className="container-x py-24 md:py-32" aria-labelledby="insights-h">
    <Reveal><div className="flex flex-wrap items-end justify-between gap-4">
      <div><Eyebrow>05 · Insights</Eyebrow><h2 id="insights-h" className="mt-4 font-serif text-4xl font-semibold text-white md:text-[2.9rem]">Latest thinking</h2></div>
      <Link href="/insights" className="inline-flex items-center gap-1.5 font-semibold text-teal-200 transition-colors hover:text-teal-100">All insights <ArrowRight size={16}/></Link>
    </div></Reveal>
    <div className="mt-12 grid gap-5 md:grid-cols-3">
      {posts.map((p:any,i:number)=>{ const m=mediaMap.get(p.coverMediaId); return (<Reveal key={p.slug} delay={i*100} className="h-full"><article className="glow-lift group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.04] backdrop-blur-xl">
        <div className="overflow-hidden"><MediaImg m={m} className="h-44 w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"/></div>
        <div className="flex flex-1 flex-col p-6">
          <p className="text-xs text-white/55">{formatDate(p.publishedAt)} · {p.readingMinutes} min read</p>
          <h3 className="mt-2.5 font-serif text-xl font-semibold leading-snug text-white"><Link href={`/insights/${p.slug}`} className="transition-colors hover:text-teal-100">{p.title}</Link></h3>
          <p className="mt-2 leading-relaxed text-white/65 line-clamp-3">{p.excerpt}</p>
          <Link href={`/insights/${p.slug}`} className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-teal-200">Read article <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1"/></Link>
        </div>
      </article></Reveal>); })}
    </div>
  </section>

  {/* ===== CTA FINALE ===== */}
  <section className="container-x pb-28 pt-4 md:pb-36">
    <Reveal><div className="mx-auto max-w-3xl rounded-[2rem] border border-white/12 bg-[#0A1626]/70 px-6 py-14 text-center shadow-[0_50px_140px_-40px_rgba(0,0,0,0.95)] ring-1 ring-teal-300/10 backdrop-blur-2xl md:p-16">
      <Eyebrow center>Begin</Eyebrow>
      <h2 className="mt-5 font-serif text-4xl font-semibold leading-tight text-white md:text-5xl">Start with a conversation.</h2>
      <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-white/70">Tell us what decision you are facing. We reply within one business day — usually with a sharper question.</p>
      <Link href="/contact" className="btn-primary mt-9 !px-9 !py-4 text-base shadow-[0_0_50px_-8px_rgba(45,212,191,0.6)]">Talk to an advisor <ArrowRight size={18}/></Link>
    </div></Reveal>
  </section>

  </div>
  </div>);
}
