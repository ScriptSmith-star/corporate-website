import Link from "next/link"; import { ChevronRight } from "lucide-react"; import { jsonLdScript } from "@/lib/seo";
export function Breadcrumbs({items}:{items:{name:string,path:string}[]}){
  return (<nav aria-label="Breadcrumb" className="container-x pt-6"><ol className="flex flex-wrap items-center gap-1 text-sm text-muted">{items.map((it,i)=>(<li key={it.path} className="flex items-center gap-1">{i>0 && <ChevronRight size={14} aria-hidden="true"/>}{i===items.length-1? <span aria-current="page" className="text-ink font-medium">{it.name}</span> : <Link href={it.path} className="text-tealdark hover:underline">{it.name}</Link>}</li>))}</ol></nav>);
}
export function JsonLd({data}:{data:any}){ return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLdScript(data)}}/>; }
export function SectionHeading({eyebrow,title,text}:{eyebrow?:string,title:string,text?:string}){ return (<div className="max-w-3xl"><p className="text-xs font-bold tracking-[0.2em] uppercase text-tealdark mb-3">{eyebrow}</p><h2 className="font-serif text-3xl md:text-[2.6rem] leading-[1.15] text-ink font-semibold">{title}</h2>{text && <p className="text-muted mt-4 text-lg leading-relaxed">{text}</p>}</div>); }
export function Tag({children}:{children:React.ReactNode}){ return <span className="inline-flex items-center rounded-full bg-paper border border-line px-3 py-1 text-xs font-semibold text-navy">{children}</span>; }
export function mediaUrl(m:any){ return m? `/media/${encodeURIComponent(m.filename)}` : ""; }
export function MediaImg({m,alt,className,width=1200,height=630,priority=false}:{m:any,alt?:string,className?:string,width?:number,height?:number,priority?:boolean}){
  if(!m) return null; const a=alt ?? m.alt ?? "";
   
  return <img src={mediaUrl(m)} alt={m.decorative?"":a} width={width} height={height} loading={priority?"eager":"lazy"} decoding="async" className={className}/>;
}
