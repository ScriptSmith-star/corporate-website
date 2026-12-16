import { siteUrl, requestBaseUrl } from "./env"; import { getSetting } from "./settings"; import { getMedia } from "./queries";
export async function buildMetadata(opts:{title?:string,description?:string,path?:string,noindex?:boolean,ogMediaId?:number|null,type?:string}={}){
  const seoDefaults:any=await getSetting("seoDefaults").catch(()=>({}));
  const base=await requestBaseUrl();
  const template=seoDefaults.titleTemplate||"%s | Meridian Consulting Group";
  let title=opts.title||"Meridian Consulting Group";
  if(opts.title && template.includes("%s") && !opts.title.includes("|")) title=template.replace("%s",opts.title);
  const description=(opts.description||seoDefaults.description||"Meridian Consulting Group helps leadership teams set direction, improve operations and deliver lasting change.").slice(0,160);
  const url=`${base}${opts.path||"/"}`;
  let ogImage:string|undefined;
  const mid=opts.ogMediaId||seoDefaults.ogMediaId;
  if(mid){ const m:any=await getMedia(mid).catch(()=>null); if(m) ogImage=`${base}/media/${encodeURIComponent(m.filename)}`; }
  if(!ogImage) ogImage=`${base}/media/og-default.svg`;
  return {
    title:{absolute:title}, description,
    alternates:{canonical:url},
    openGraph:{title,description,url,type:(opts.type as any)||"website",siteName:"Meridian Consulting Group",images:ogImage?[{url:ogImage,width:1200,height:630,alt:title}]:undefined},
    twitter:{card:"summary_large_image",title,description,images:ogImage?[ogImage]:undefined},
    robots: opts.noindex?{index:false,follow:false}:{index:true,follow:true},
    metadataBase:new URL(base),
  };
}
export function jsonLdScript(data:any){ return JSON.stringify(data).replace(/</g,"\\u003c"); }
export function orgJsonLd(base:string=siteUrl()){ return {"@context":"https://schema.org","@graph":[
  {"@type":"Organization","@id":`${base}/#org`,name:"Meridian Consulting Group",url:`${base}/`,slogan:"Clarity for complex decisions.",email:"hello@meridian-group.example",telephone:"+1 (555) 010-0142",address:{"@type":"PostalAddress",streetAddress:"250 Harbor Avenue, Floor 12",addressLocality:"Springfield"}},
  {"@type":"WebSite","@id":`${base}/#site`,url:`${base}/`,name:"Meridian Consulting Group",publisher:{"@id":`${base}/#org`},"potentialAction":{"@type":"SearchAction",target:{ "@type":"EntryPoint",urlTemplate:`${base}/search?q={search_term_string}`},"query-input":"required name=search_term_string"}}
]}; }
export function breadcrumbJsonLd(a:any,b?:any){ const base:string=typeof a==="string"?a:siteUrl(); const items:{name:string,path:string}[]=typeof a==="string"?b:a; return {"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:items.map((it,i)=>({"@type":"ListItem",position:i+1,name:it.name,item:`${base}${it.path}`}))}; }
export function seoIssues(entity:any){
  const issues:string[]=[];
  const title=entity?.seo?.title||entity?.title||"";
  const desc=entity?.seo?.description||entity?.excerpt||entity?.summary||"";
  if(title.length>60) issues.push(`Title is ${title.length} chars (aim ≤60)`);
  if(!title) issues.push("Missing title");
  if(desc.length>155) issues.push(`Meta description is ${desc.length} chars (aim ≤155)`);
  if(desc.length<40) issues.push("Meta description missing or too short");
  if(!(entity?.seo?.ogMediaId||entity?.coverMediaId)) issues.push("Missing OG / cover image");
  return issues;
}
