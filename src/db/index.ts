import { createClient } from "@libsql/client"; import { drizzle } from "drizzle-orm/libsql"; import * as schema from "./schema"; declare global { var __db:any; var __ftsReady:boolean }
export function getDbPathArg(){ return process.env.DATABASE_URL || "file:./data/app.db"; }
export function getDb(){
  if(globalThis.__db) return globalThis.__db;
  const url = getDbPathArg();
  // Local data dir is created by seed/scripts/Docker volume; see README (mkdir -p data).
  const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });
  const db = drizzle(client,{schema});
  globalThis.__db = db; return db;
}
export async function raw(sql:string, args:any[]=[]){ const db:any=getDb(); return db.$client.execute({sql,args}); }
export async function ensureFts(){
  if(globalThis.__ftsReady) return;
  try{
    await raw(`CREATE VIRTUAL TABLE IF NOT EXISTS content_fts USING fts5(title, body, slug, kind, ref_id UNINDEXED)`);
    globalThis.__ftsReady=true;
  }catch(e){ console.warn("FTS unavailable, falling back to LIKE", e); }
}
export async function syncFts(kind:string, refId:number, title:string, body:string, slug:string){
  await ensureFts();
  try{ await raw(`DELETE FROM content_fts WHERE kind=? AND ref_id=?`,[kind,refId]); await raw(`INSERT INTO content_fts(title,body,slug,kind,ref_id) VALUES (?,?,?,?,?)`,[title,(body||"").slice(0,20000),slug,kind,refId]); }catch{}
}
export async function deleteFts(kind:string, refId:number){ try{ await ensureFts(); await raw(`DELETE FROM content_fts WHERE kind=? AND ref_id=?`,[kind,refId]); }catch{} }
