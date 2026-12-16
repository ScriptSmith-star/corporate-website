import { requestBaseUrl } from "@/lib/env";
import Link from "next/link"; import { notFound } from "next/navigation"; import { ArrowRight, Quote } from "lucide-react"; import { getCaseStudy, publishedServices, getMedia, getMediaMap } from "@/lib/queries"; import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo"; import { Breadcrumbs, JsonLd, MediaImg, Tag } from "@/components/ui"; import { renderMarkdown } from "@/lib/markdown";
export const revalidate=3600;
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){ const {slug}=await params; const c=await getCaseStudy(slug); if(!c) return buildMetadata({title:"Case study not found",noindex:true,path:`/case-studies/${slug}`}); return buildMetadata({title:c.seo?.title||`${c.clientName} case study`,description:c.seo?.description||c.title,path:`/case-studies/${c.slug}`,ogMediaId:c.seo?.ogMediaId||c.coverMediaId}); }
export default async function CasePage({params}:{params:Promise<{slug:string}>}){ const base=await requestBaseUrl();
  const {slug}=await params; const c:any=await getCaseStudy(slug); if(!c) notFound();
  const [cover,services]=await Promise.all([getMedia(c.coverMediaId),publishedServices()]);
  const used=(c.serviceIds||[]).map((id:number)=>services.find((s:any)=>s.id===id)).filter(Boolean);
  const [ch,ap,re]=await Promise.all([renderMarkdown(c.challenge||""),renderMarkdown(c.approach||""),renderMarkdown(c.results||"")]);
  return (<><JsonLd data={breadcrumbJsonLd(base,[{name:"Home",path:"/"},{name:"Case studies",path:"/case-studies"},{name:c.clientName,path:`/case-studies/${c.slug}`}])}/>
  <Breadcrumbs items={[{name:"Home",path:"/"},{name:"Case studies",path:"/case-studies"},{name:c.clientName,path:`/case-studies/${c.slug}`} ]}/>
  <article className="container-x py-10 md:py-14 max-w-[1100px]"><div className="flex flex-wrap gap-2"><Tag>{c.industry}</Tag><Tag>{c.region}</Tag>{c.duration && <Tag>{c.duration}</Tag>}</div>
  <h1 className="font-serif text-4xl md:text-5xl text-ink font-semibold mt-5 leading-tight max-w-3xl">{c.title}</h1><p className="text-muted mt-3">Client: <strong className="text-ink">{c.clientName}</strong> (fictional) · {c.duration}</p>
  <MediaImg m={cover} priority className="w-full rounded-[20px] mt-8 border border-line aspect-[1200/630] object-cover bg-navy"/>
  {(c.metrics||[]).length>0 && (<div className="grid grid-cols-3 gap-4 mt-8">{c.metrics.map((m:any,i:number)=>(<div key={i} className="bg-paper border border-line rounded-2xl p-5 text-center"><p className="font-serif text-2xl md:text-3xl font-semibold text-tealdark tabular">{m.value}</p><p className="text-sm text-muted mt-1">{m.label}</p></div>))}</div>)}
  <div className="grid lg:grid-cols-12 gap-10 mt-10"><div className="lg:col-span-8 space-y-10">
    <section><h2 className="font-serif text-2xl font-semibold text-ink mb-3">The challenge</h2><div className="prose-meridian" dangerouslySetInnerHTML={{__html:ch}}/></section>
    <section><h2 className="font-serif text-2xl font-semibold text-ink mb-3">Our approach</h2><div className="prose-meridian" dangerouslySetInnerHTML={{__html:ap}}/></section>
    <section><h2 className="font-serif text-2xl font-semibold text-ink mb-3">Results</h2><div className="prose-meridian" dangerouslySetInnerHTML={{__html:re}}/></section>
  </div><aside className="lg:col-span-4 space-y-5">
    {c.quote && (<figure className="bg-navy text-white rounded-2xl p-7"><Quote aria-hidden="true" className="text-tealbrand mb-3"/><blockquote className="font-serif text-xl leading-relaxed">“{c.quote.text}”</blockquote><figcaption className="text-white/60 text-sm mt-4">{c.quote.author} · {c.quote.role}</figcaption></figure>)}
    {used.length>0 && (<div className="border border-line rounded-2xl p-6 bg-white"><h2 className="font-serif font-semibold text-ink">Services used</h2><ul className="mt-3 space-y-2">{used.map((s:any)=>(<li key={s.slug}><Link href={`/services/${s.slug}`} className="text-tealdark font-medium hover:underline">{s.title}</Link></li>))}</ul></div>)}
    <div className="border border-line rounded-2xl p-6 bg-paper"><h2 className="font-serif font-semibold text-ink">Facing something similar?</h2><p className="text-muted text-sm mt-2">Tell us the decision, not the whole history. We reply within one business day.</p><Link href="/contact?topic=sales" className="btn-primary mt-4 w-full justify-center !py-2.5">Talk to an advisor <ArrowRight size={16}/></Link></div>
  </aside></div></article></>); }
