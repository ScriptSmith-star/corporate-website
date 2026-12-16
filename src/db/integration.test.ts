import { describe, it, expect, beforeAll, vi } from "vitest"; import fs from "fs"; import os from "os"; import path from "path"; import { execSync } from "child_process";
let tmpDir:string; let dbMod:any, schema:any, queries:any, revisionsMod:any;
beforeAll(async()=>{
  tmpDir=fs.mkdtempSync(path.join(os.tmpdir(),"meridian-test-"));
  const dbFile=path.join(tmpDir,"test.db");
  process.env.DATABASE_URL=`file:${dbFile}`; process.env.DATA_DIR=tmpDir; process.env.SESSION_SECRET="integration-test-secret";
  execSync("npx drizzle-kit push",{cwd:process.cwd(),env:{...process.env,DATABASE_URL:`file:${dbFile}`},stdio:"pipe",timeout:120000});
  vi.resetModules();
  dbMod=await import("./index"); schema=await import("./schema"); queries=await import("@/lib/queries"); revisionsMod=await import("@/server/revisions");
  const db=dbMod.getDb();
  await db.insert(schema.posts).values({slug:"pub-post",title:"Published UniqueZebra",excerpt:"real excerpt here for testing purposes ok",body:"body about UniqueZebra planning",status:"published",publishedAt:new Date().toISOString(),tags:["planning"],readingMinutes:2});
  await db.insert(schema.posts).values({slug:"draft-post",title:"Draft UniqueZebra",excerpt:"draft excerpt should never show publicly ok",body:"draft body UniqueZebra",status:"draft",tags:["planning"],readingMinutes:2});
  await db.insert(schema.posts).values({slug:"sched-post",title:"Scheduled UniqueZebra",excerpt:"scheduled excerpt should not show yet ok",body:"sched body",status:"scheduled",publishedAt:new Date(Date.now()+86400000).toISOString(),tags:[],readingMinutes:2});
  await dbMod.syncFts("post",1,"Published UniqueZebra","body about UniqueZebra planning","pub-post");
},120000);
describe("DB integration (temp SQLite)",()=>{
  it("published queries exclude draft and future scheduled",async()=>{ const {posts}=await queries.publishedPosts({perPage:100}); const slugs=posts.map((p:any)=>p.slug); expect(slugs).toContain("pub-post"); expect(slugs).not.toContain("draft-post"); expect(slugs).not.toContain("sched-post"); });
  it("getPost returns null for draft",async()=>{ expect(await queries.getPost("draft-post")).toBeNull(); expect((await queries.getPost("pub-post"))?.slug).toBe("pub-post"); });
  it("FTS/LIKE search finds published only for posts",async()=>{ const res=await queries.searchContent("UniqueZebra"); const slugs=(res.posts||[]).map((p:any)=>p.slug); expect(slugs).toContain("pub-post"); expect(slugs).not.toContain("draft-post"); });
  it("slug change creates redirect, loop rejected",async()=>{ const db=dbMod.getDb(); const rows=await db.select().from(schema.posts); const pub=rows.find((r:any)=>r.slug==="pub-post"); const changed=await revisionsMod.handleSlugChange("posts","pub-post","pub-post-renamed","/insights"); expect(changed).toBe(true); const reds=await db.select().from(schema.redirects); expect(reds.some((r:any)=>r.fromPath==="/insights/pub-post"&&r.toPath==="/insights/pub-post-renamed"&&r.code===301)).toBe(true);
    await expect(revisionsMod.handleSlugChange("posts","pub-post-renamed","pub-post","/insights")).rejects.toThrow(/loop/i); });
  it("revisions keep last 20",async()=>{ for(let i=0;i<25;i++) await revisionsMod.saveRevision("posts",1,{title:`v${i}`},1); const db=dbMod.getDb(); const {eq}=await import("drizzle-orm"); const {revisions}=schema; const rows=await db.select().from(revisions).where(eq(revisions.entityType,"posts")); expect(rows.filter((r:any)=>r.entityId===1).length).toBeLessThanOrEqual(20); });
});
