import type { MetadataRoute } from "next"; import { publishedServices, publishedCaseStudies, publishedPosts, getTeam, getJobs, getCategories } from "@/lib/queries"; import { requestBaseUrl } from "@/lib/env";
export const revalidate=3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base=await requestBaseUrl();
  const staticPaths=["/","/about","/services","/case-studies","/insights","/team","/careers","/contact","/privacy","/terms"];
  const entries:MetadataRoute.Sitemap=staticPaths.map(p=>({url:`${base}${p}`,lastModified:new Date(),changeFrequency:p==="/"? "weekly":"monthly" as any,priority:p==="/"?1:p==="/services"||p==="/insights"?0.9:0.7}));
  try{
    const [sv,cs,{posts},team,jobs,cats]=await Promise.all([publishedServices(),publishedCaseStudies(),publishedPosts({perPage:1000}),getTeam(),getJobs(true),getCategories()]);
    sv.forEach((s:any)=>entries.push({url:`${base}/services/${s.slug}`,lastModified:new Date(s.updatedAt||Date.now()),priority:0.9}));
    cs.forEach((c:any)=>entries.push({url:`${base}/case-studies/${c.slug}`,lastModified:new Date(c.updatedAt||c.publishedAt||Date.now()),priority:0.8}));
    posts.forEach((p:any)=>entries.push({url:`${base}/insights/${p.slug}`,lastModified:new Date(p.updatedAt||p.publishedAt||Date.now()),priority:0.8}));
    team.forEach((t:any)=>entries.push({url:`${base}/team/${t.slug}`,lastModified:new Date(t.updatedAt||Date.now()),priority:0.6}));
    jobs.forEach((j:any)=>entries.push({url:`${base}/careers/${j.slug}`,lastModified:new Date(j.updatedAt||Date.now()),priority:0.7}));
    cats.forEach((c:any)=>entries.push({url:`${base}/insights/category/${c.slug}`,priority:0.6}));
  }catch{}
  return entries;
}
