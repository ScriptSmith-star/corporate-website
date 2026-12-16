import { getDb } from "@/db"; import { revisions } from "@/db/schema"; import { eq, desc } from "drizzle-orm";
export async function saveRevision(entityType:string, entityId:number, snapshot:any, userId?:number){
  const db=getDb(); await db.insert(revisions).values({entityType,entityId,snapshot,userId:userId||null});
  const rows=await db.select({id:revisions.id}).from(revisions).where(eq(revisions.entityId,entityId)).orderBy(desc(revisions.id));
  // keep last 20 per entityType+id - filter in JS (drizzle where and)
  const all=await db.select().from(revisions).where(eq(revisions.entityType,entityType));
  const mine=all.filter((r:any)=>r.entityId===entityId).sort((a:any,b:any)=>b.id-a.id);
  const toDelete=mine.slice(20);
  for(const r of toDelete){ await db.delete(revisions).where(eq(revisions.id,r.id)); }
}
export async function handleSlugChange(entityType:string, oldSlug:string, newSlug:string, pathPrefix:string){
  if(oldSlug===newSlug) return false;
  const db=getDb(); const { redirects }=await import("@/db/schema"); const { normalizePath, detectLoop }=await import("@/lib/utils");
  const from=normalizePath(`${pathPrefix}/${oldSlug}`); const to=normalizePath(`${pathPrefix}/${newSlug}`);
  const all=await db.select().from(redirects);
  if(detectLoop(from,to,all)) throw new Error("Redirect loop detected");
  const existing=all.find((r:any)=>r.fromPath===from);
  if(existing) await db.update(redirects).set({toPath:to,active:true}).where(eq(redirects.id,existing.id));
  else await db.insert(redirects).values({fromPath:from,toPath:to,code:301,active:true});
  return true;
}
