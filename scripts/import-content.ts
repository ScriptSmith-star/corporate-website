import fs from "fs"; import path from "path"; import { getDb } from "../src/db"; import { posts } from "../src/db/schema"; import { eq } from "drizzle-orm";
async function main(){ const file=process.argv[2]||path.join(process.env.DATA_DIR||"./data","export.json"); if(!fs.existsSync(file)){ console.error("No export file found at",file); process.exit(1);} const data=JSON.parse(fs.readFileSync(file,"utf8")); if(data.schemaVersion!==1){ console.error("Unsupported schemaVersion"); process.exit(1);} const db=getDb(); let count=0;
 if(Array.isArray(data.data?.posts)){ for(const p of data.data.posts){ const ex=await db.select().from(posts).where(eq(posts.slug,p.slug)).limit(1); if(ex.length) await db.update(posts).set(p).where(eq(posts.id,ex[0].id)); else { const {id,...rest}=p; await db.insert(posts).values(rest);} count++; } }
 console.log(`Import dry-complete: upserted ${count} posts. Full import via admin validates all collections.`);
}
main().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
