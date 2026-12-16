import { z } from "zod"; import { eq, desc, asc } from "drizzle-orm"; import { getDb, syncFts, deleteFts } from "@/db"; import * as schema from "@/db/schema";
import { ENTITIES } from "@/lib/admin-config"; import { slugify, uniqueSlug, readingMinutes } from "@/lib/utils"; import { saveRevision, handleSlugChange } from "@/server/revisions"; import { audit, getCurrentUser } from "@/lib/auth"; import { revalidateContent } from "@/lib/revalidate";
export const TABLES:any={posts:schema.posts,services:schema.services,cases:schema.caseStudies,pages:schema.pages,team:schema.teamMembers,testimonials:schema.testimonials,jobs:schema.jobs};
export const FTS_KIND:any={posts:"post",services:"service",cases:"case",pages:"page"};
export function parseFields(entityKey:string, fd:FormData, existing:any=null){
  const def=ENTITIES[entityKey]; if(!def) throw new Error("Unknown entity");
  const out:any={};
  for(const f of def.fields){
    const raw=fd.get(f.name);
    if(f.type==="checkbox"){ out[f.name]=raw==="on"||raw==="true"; continue; }
    if(raw===null && existing && existing[f.name]!==undefined){ out[f.name]=existing[f.name]; continue; }
    const v=typeof raw==="string"? raw.trim(): raw;
    if(f.type==="number"){ out[f.name]=v===""||v===null?null:Number(v); }
    else if(f.type==="lines"){ out[f.name]=String(v||"").split("\n").map((s:string)=>s.trim()).filter(Boolean); }
    else if(f.type==="json"){ if(String(v||"").trim()===""){ out[f.name]=existing?.[f.name]??(f.name==="steps"||f.name==="faq"||f.name==="metrics"?[]:null); } else { try{ out[f.name]=JSON.parse(String(v)); }catch{ throw new Error(`Invalid JSON for ${f.label}`); } } }
    else if(f.type==="date"){ out[f.name]=v? new Date(String(v)).toISOString() : null; }
    else if(f.name==="tags"||f.name==="areas"){ out[f.name]=String(v||"").split(",").map((s:string)=>s.trim()).filter(Boolean); }
    else if(f.name==="serviceIds"){ out[f.name]=String(v||"").split(",").map((s:string)=>Number(s.trim())).filter((n:number)=>!isNaN(n)); }
    else out[f.name]=v;
  }
  return out;
}
export function buildRecord(entityKey:string, parsed:any, existing:any=null){
  const rec:any={...parsed};
  // slug handling
  const titleForSlug=parsed.title||parsed.name||parsed.clientName||"item";
  if("slug" in parsed || entityKey!=="testimonials"){
    if(!parsed.slug) rec.slug=slugify(titleForSlug); else rec.slug=slugify(parsed.slug);
  }
  if(entityKey==="posts"){
    rec.readingMinutes=readingMinutes(parsed.body||existing?.body||"");
    rec.seo={title:parsed.seoTitle||undefined,description:parsed.seoDescription||undefined,ogMediaId:parsed.seoOgMediaId||undefined,noindex:!!parsed.seoNoindex};
    if(rec.status==="published" && !rec.publishedAt && !existing?.publishedAt) rec.publishedAt=new Date().toISOString();
    if(rec.status==="scheduled" && !rec.publishedAt) throw new Error("Scheduled items need a publish date.");
  }
  if(entityKey==="services"){ rec.seo={title:parsed.seoTitle||undefined,description:parsed.seoDescription||undefined}; }
  if(entityKey==="cases"){ rec.seo={title:parsed.seoTitle||undefined,description:parsed.seoDescription||undefined,ogMediaId:parsed.coverMediaId||undefined}; if(rec.status==="published"&&!rec.publishedAt) rec.publishedAt=rec.publishedAt||new Date().toISOString(); }
  if(entityKey==="pages"){ rec.seo={title:parsed.seoTitle||undefined,description:parsed.seoDescription||undefined}; if(!rec.key) rec.key=rec.slug; }
  delete rec.seoTitle; delete rec.seoDescription; delete rec.seoOgMediaId; delete rec.seoNoindex;
  // clean null numbers to undefined for updates? keep null where allowed
  return rec;
}
export async function saveEntity(entityKey:string, fd:FormData, user:any){
  const def=ENTITIES[entityKey]; const table=TABLES[entityKey]; const db=getDb();
  const idRaw=fd.get("id"); const id=idRaw?Number(idRaw):null;
  let existing:any=null;
  if(id){ const r=await db.select().from(table).where(eq(table.id,id)).limit(1); existing=r[0]; if(!existing) throw new Error("Item not found"); }
  const parsed=parseFields(entityKey,fd,existing);
  const rec=buildRecord(entityKey,parsed,existing);
  // unique slug
  if(rec.slug){
    const all=await db.select({slug:table.slug,id:table.id}).from(table);
    rec.slug=uniqueSlug(rec.slug, all.map((r:any)=>r.slug), existing?.slug);
  }
  if(entityKey==="pages" && !existing){
    const all=await db.select().from(table); if(all.some((r:any)=>r.key===rec.key)) throw new Error(`Page key "${rec.key}" already exists`);
  }
  rec.updatedAt=new Date().toISOString();
  let savedId:number;
  if(existing){
    await saveRevision(entityKey,existing.id,existing,user.id);
    await db.update(table).set(rec).where(eq(table.id,existing.id));
    savedId=existing.id;
    if(existing.slug && rec.slug && existing.slug!==rec.slug){
      const prefix=def.pathPrefix.endsWith("/")&&def.pathPrefix!=="/" ? def.pathPrefix.slice(0,-1):def.pathPrefix;
      try{ await handleSlugChange(entityKey,existing.slug,rec.slug,prefix==="/"? "":prefix); }catch(e:any){ throw new Error(e.message||"Redirect error"); }
    }
  } else {
    rec.createdAt=new Date().toISOString();
    const ins=await db.insert(table).values(rec).returning(); savedId=ins[0].id;
  }
  // FTS sync
  const ftsKind=FTS_KIND[entityKey];
  if(ftsKind){ const saved=await db.select().from(table).where(eq(table.id,savedId)).limit(1); const row=saved[0]; await syncFts(ftsKind,savedId,row.title||"", (row.body||row.summary||row.challenge||"")+" "+(row.results||""), row.slug); }
  await audit(user.id, existing?"update":"create", entityKey, savedId, `${def.label} saved`);
  revalidateContent(["posts","services","cases","pages",`post:${rec.slug}`,`service:${rec.slug}`]);
  return {id:savedId,slug:rec.slug};
}
export async function deleteEntity(entityKey:string,id:number,user:any){
  const table=TABLES[entityKey]; const db=getDb(); const r=await db.select().from(table).where(eq(table.id,id)).limit(1); if(!r.length) return;
  await saveRevision(entityKey,id,r[0],user.id);
  await db.delete(table).where(eq(table.id,id));
  const kind=FTS_KIND[entityKey]; if(kind) await deleteFts(kind,id);
  await audit(user.id,"delete",entityKey,id,`Deleted`);
  revalidateContent(["posts","services","cases","pages"]);
}
export async function autosaveEntity(entityKey:string, fd:FormData, user:any){
  // only draft status entities: force status draft
  const cloned=new FormData(); fd.forEach((v,k)=>cloned.append(k,v)); if(cloned.get("status")) cloned.set("status","draft");
  return saveEntity(entityKey,cloned,user);
}
