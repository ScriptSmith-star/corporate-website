export const runtime = "nodejs";
export async function register(){
  if(process.env.NEXT_RUNTIME!=="nodejs") return;
  const g:any=globalThis;
  if(g.__meridianJob) return; g.__meridianJob=true;
  const tick=async()=>{
    try{
      const {getDb}=await import("@/db"); const {posts,sessions}=await import("@/db/schema"); const {lt,eq}=await import("drizzle-orm");
      const db=getDb(); const now=new Date().toISOString();
      const duePosts=await db.select().from(posts).where(lt(posts.publishedAt,now));
      let changed=false;
      for(const p of duePosts){ if(p.status==="scheduled"){ await db.update(posts).set({status:"published"}).where(eq(posts.id,p.id)); changed=true; } }
      await db.delete(sessions).where(lt(sessions.expiresAt,now));
      if(changed){ try{ const {revalidateTag}=await import("next/cache"); ["posts","services","cases"].forEach(t=>revalidateTag(t)); }catch{} }
    }catch(e){ /* non-fatal */ }
  };
  tick(); setInterval(tick,60000);
}
