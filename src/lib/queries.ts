import { eq, desc, asc, and, or, like, inArray } from "drizzle-orm"; import { getDb, ensureFts, raw } from "@/db"; import { services, caseStudies, posts, teamMembers, testimonials, jobs, pages, media, categories, settings } from "@/db/schema";
export function isVisible(status:string, publishedAt?:string|null){
  if(status==="published") return true;
  if(status==="scheduled" && publishedAt && new Date(publishedAt)<=new Date()) return true;
  return false;
}
export async function getMedia(id?:number|null){ if(!id) return null; const db=getDb(); const r=await db.select().from(media).where(eq(media.id,id)).limit(1); return r[0]||null; }
export async function getMediaMap(ids:(number|null|undefined)[]){ const uniq=[...new Set(ids.filter(Boolean) as number[])]; if(!uniq.length) return new Map(); const db=getDb(); const rows=await db.select().from(media).where(inArray(media.id,uniq)); return new Map(rows.map((r:any)=>[r.id,r])); }
export async function publishedServices(){ const db=getDb(); const rows=await db.select().from(services).orderBy(asc(services.order)); return rows.filter((r:any)=>isVisible(r.status)); }
export async function getService(slug:string){ const db=getDb(); const r=await db.select().from(services).where(eq(services.slug,slug)).limit(1); const row=r[0]; return row && isVisible(row.status)?row:null; }
export async function publishedCaseStudies(){ const db=getDb(); const rows=await db.select().from(caseStudies).orderBy(desc(caseStudies.publishedAt)); return rows.filter((r:any)=>isVisible(r.status,r.publishedAt)); }
export async function getCaseStudy(slug:string){ const db=getDb(); const r=await db.select().from(caseStudies).where(eq(caseStudies.slug,slug)).limit(1); const row=r[0]; return row && isVisible(row.status,row.publishedAt)?row:null; }
export async function publishedPosts(opts:{category?:string,tag?:string,q?:string,page?:number,perPage?:number}={}){ 
  const db=getDb(); let rows=await db.select().from(posts).orderBy(desc(posts.publishedAt));
  rows=rows.filter((r:any)=>isVisible(r.status,r.publishedAt));
  if(opts.category){ const cats=await db.select().from(categories).where(eq(categories.slug,opts.category)).limit(1); if(cats.length) rows=rows.filter((r:any)=>r.categoryId===cats[0].id); else rows=[]; }
  if(opts.tag) rows=rows.filter((r:any)=>(r.tags||[]).includes(opts.tag));
  if(opts.q){ const qq=opts.q; rows=rows.filter((r:any)=>(r.title+" "+r.excerpt+" "+r.body).toLowerCase().includes(qq.toLowerCase())); }
  const per=opts.perPage||12; const page=opts.page||1; const total=rows.length; const slice=rows.slice((page-1)*per,page*per);
  return {posts:slice,total,pages:Math.max(1,Math.ceil(total/per)),page};
}
export async function getPost(slug:string){ const db=getDb(); const r=await db.select().from(posts).where(eq(posts.slug,slug)).limit(1); const row=r[0]; return row && isVisible(row.status,row.publishedAt)?row:null; }
export async function getCategories(){ const db=getDb(); return db.select().from(categories).orderBy(asc(categories.name)); }
export async function getTeam(){ const db=getDb(); const rows=await db.select().from(teamMembers).orderBy(asc(teamMembers.order)); return rows.filter((r:any)=>r.status==="published"||r.status==="scheduled"); }
export async function getTeamMember(slug:string){ const db=getDb(); const r=await db.select().from(teamMembers).where(eq(teamMembers.slug,slug)).limit(1); return r[0]||null; }
export async function getTestimonials(){ const db=getDb(); const rows=await db.select().from(testimonials).orderBy(asc(testimonials.order)); return rows.filter((r:any)=>r.status==="published"); }
export async function getJobs(openOnly=false){ const db=getDb(); const rows=await db.select().from(jobs).orderBy(asc(jobs.title)); return openOnly? rows.filter((r:any)=>r.status==="open"):rows; }
export async function getJob(slug:string){ const db=getDb(); const r=await db.select().from(jobs).where(eq(jobs.slug,slug)).limit(1); return r[0]||null; }
export async function getPage(key:string){ const db=getDb(); const r=await db.select().from(pages).where(eq(pages.key,key)).limit(1); return r[0]||null; }
export async function searchContent(q:string){
  const term=q.trim(); if(!term) return {services:[],cases:[],posts:[],pages:[]};
  // Try FTS first
  try{
    await ensureFts();
    const ftsTerm=term.replace(/"/g,'""');
    const res:any=await raw(`SELECT title, body, slug, kind, ref_id FROM content_fts WHERE content_fts MATCH ? LIMIT 50`,[`"${ftsTerm}"*`]);
    // if FTS returned, map
    if(res.rows && res.rows.length){
      const db=getDb(); const out:any={services:[],cases:[],posts:[],pages:[]};
      for(const row of res.rows){
        if(row.kind==="service"){ const r=await db.select().from(services).where(eq(services.id,row.ref_id)).limit(1); if(r[0]) out.services.push(r[0]); }
        if(row.kind==="case"){ const r=await db.select().from(caseStudies).where(eq(caseStudies.id,row.ref_id)).limit(1); if(r[0]) out.cases.push(r[0]); }
        if(row.kind==="post"){ const r=await db.select().from(posts).where(eq(posts.id,row.ref_id)).limit(1); if(r[0]&&isVisible(r[0].status,r[0].publishedAt)) out.posts.push(r[0]); }
        if(row.kind==="page"){ const r=await db.select().from(pages).where(eq(pages.id,row.ref_id)).limit(1); if(r[0]) out.pages.push(r[0]); }
      }
      // also LIKE for misses
      return out;
    }
  }catch(e){ /* fallback */ }
  const likeTerm=`%${term}%`; const db=getDb();
  const sv=(await db.select().from(services).where(or(like(services.title,likeTerm),like(services.summary,likeTerm),like(services.body,likeTerm)))).filter((r:any)=>isVisible(r.status));
  const cs=(await db.select().from(caseStudies).where(or(like(caseStudies.title,likeTerm),like(caseStudies.clientName,likeTerm),like(caseStudies.challenge,likeTerm)))).filter((r:any)=>isVisible(r.status,r.publishedAt));
  const ps=(await db.select().from(posts).where(or(like(posts.title,likeTerm),like(posts.excerpt,likeTerm),like(posts.body,likeTerm)))).filter((r:any)=>isVisible(r.status,r.publishedAt));
  const pg=await db.select().from(pages).where(or(like(pages.title,likeTerm),like(pages.body,likeTerm)));
  return {services:sv,cases:cs,posts:ps,pages:pg};
}
export async function getAllTags(){ const {posts:ps}=await publishedPosts({perPage:1000}); const s=new Set<string>(); ps.forEach((p:any)=>(p.tags||[]).forEach((t:string)=>s.add(t))); return [...s].sort(); }
