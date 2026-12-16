"use server";
import { redirect } from "next/navigation"; import { headers, cookies } from "next/headers"; import { eq, desc } from "drizzle-orm";
import { getClientIp, getCurrentUser, loginUser, destroySession, audit, hashPassword, revokeAllSessions, verifyPassword } from "@/lib/auth";
import { getDb } from "@/db"; import { users, sessions, messages, settings, redirects, revisions, media, auditLog } from "@/db/schema"; import * as dbSchema from "@/db/schema";
import { isDemo } from "@/lib/env"; import { slugify, normalizePath, detectLoop, sha256 } from "@/lib/utils";
import { saveEntity, deleteEntity, autosaveEntity, TABLES } from "@/server/admin-service"; import { ENTITIES } from "@/lib/admin-config"; import { setSetting } from "@/lib/settings"; import { revalidateContent } from "@/lib/revalidate"; import { saveRevision } from "@/server/revisions";
import { z } from "zod";

async function requireAdmin(){ const r=await getCurrentUser(); if(!r) redirect("/admin/login"); if(r.user.role!=="admin") throw new Error("Forbidden: admin only"); return r; }
async function requireStaff(){ const r=await getCurrentUser(); if(!r) redirect("/admin/login"); return r; }

export async function loginAction(_prev:any, fd:FormData){
  const email=String(fd.get("email")||""); const password=String(fd.get("password")||"");
  if(!email||!password) return {error:"Please enter your email and password."};
  const ip=await getClientIp(); const ua=(await headers()).get("user-agent")||"";
  const res:any=await loginUser(email,password,ip,ua);
  if(!res.ok) return {error:res.error};
  redirect("/admin");
}
export async function logoutAction(){ await destroySession(); redirect("/admin/login"); }

export async function saveEntityAction(fd:FormData){
  const r=await requireStaff(); const entity=String(fd.get("_entity")||"");
  if(!ENTITIES[entity]) throw new Error("Unknown entity");
  try{ const res=await saveEntity(entity,fd,r.user); redirect(`/admin/collections/${entity}/${res.id}?saved=1`); }
  catch(e:any){ redirect(`/admin/collections/${entity}${fd.get("id")?"/"+fd.get("id"):"/new"}?error=${encodeURIComponent(e.message||"Save failed")}`); }
}
export async function autosaveAction(entity:string, data:Record<string,string>){
  const r=await getCurrentUser(); if(!r) return {ok:false,error:"Unauthenticated"};
  const fd=new FormData(); Object.entries(data).forEach(([k,v])=>fd.append(k,v));
  try{ const res=await autosaveEntity(entity,fd,r.user); return {ok:true,id:res.id,savedAt:new Date().toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})}; }catch(e:any){ return {ok:false,error:e.message}; }
}
export async function deleteEntityAction(fd:FormData){
  const r=await requireStaff(); const entity=String(fd.get("_entity")); const id=Number(fd.get("id"));
  await deleteEntity(entity,id,r.user); redirect(`/admin/collections/${entity}?deleted=1`);
}
export async function bulkAction(fd:FormData){
  const r=await requireStaff(); const entity=String(fd.get("_entity")); const act=String(fd.get("bulk")); const ids=fd.getAll("ids").map(String).map(Number).filter(Boolean);
  const table=TABLES[entity]; const db=getDb();
  for(const id of ids){
    if(act==="delete") await deleteEntity(entity,id,r.user);
    else if(act==="publish") { await db.update(table).set({status:"published",updatedAt:new Date().toISOString(),...(entity==="posts"?{publishedAt:new Date().toISOString()}:{})}).where(eq(table.id,id)); await audit(r.user.id,"publish",entity,id,"Bulk publish"); }
    else if(act==="unpublish") { await db.update(table).set({status:"draft",updatedAt:new Date().toISOString()}).where(eq(table.id,id)); }
    else if(act==="archive") { await db.update(table).set({status:"archived",updatedAt:new Date().toISOString()}).where(eq(table.id,id)); }
  }
  revalidateContent(["posts","services","cases","pages"]); redirect(`/admin/collections/${entity}?bulk=1`);
}
export async function duplicateAction(fd:FormData){
  const r=await requireStaff(); const entity=String(fd.get("_entity")); const id=Number(fd.get("id")); const table=TABLES[entity]; const db=getDb();
  const rows=await db.select().from(table).where(eq(table.id,id)).limit(1); if(!rows.length) redirect(`/admin/collections/${entity}`);
  const row:any={...rows[0]}; delete row.id;
  if(row.slug) row.slug=row.slug+"-copy";
  if(row.title) row.title=row.title+" (copy)";
  if(row.name) row.name=row.name+" (copy)";
  row.status="draft"; row.createdAt=new Date().toISOString(); row.updatedAt=new Date().toISOString();
  if(entity==="pages") row.key=row.key+"-copy";
  const ins=await db.insert(table).values(row).returning(); await audit(r.user.id,"create",entity,ins[0].id,"Duplicated");
  redirect(`/admin/collections/${entity}/${ins[0].id}`);
}
export async function moveAction(fd:FormData){
  const r=await requireStaff(); const entity=String(fd.get("_entity")); const id=Number(fd.get("id")); const dir=String(fd.get("dir"))==="up"?-1:1; const table=TABLES[entity]; const db=getDb();
  const rows=await db.select().from(table); const mine=rows.find((x:any)=>x.id===id); if(!mine||mine.order===undefined) redirect(`/admin/collections/${entity}`);
  const sorted=[...rows].sort((a:any,b:any)=>(a.order||0)-(b.order||0)); const idx=sorted.findIndex((x:any)=>x.id===id); const swap=sorted[idx+dir]; if(!swap) redirect(`/admin/collections/${entity}`);
  await db.update(table).set({order:swap.order}).where(eq(table.id,id)); await db.update(table).set({order:mine.order}).where(eq(table.id,swap.id));
  redirect(`/admin/collections/${entity}`);
}
export async function restoreRevisionAction(fd:FormData){
  const r=await requireStaff(); const revId=Number(fd.get("revId")); const db=getDb();
  const rows=await db.select().from(revisions).where(eq(revisions.id,revId)).limit(1); if(!rows.length) redirect("/admin");
  const rev:any=rows[0]; const table=TABLES[rev.entityType]; const snap={...rev.snapshot}; delete snap.id;
  await saveRevision(rev.entityType,rev.entityId,rev.snapshot,r.user.id);
  await db.update(table).set(snap).where(eq(table.id,rev.entityId));
  await audit(r.user.id,"update",rev.entityType,rev.entityId,"Restored revision "+revId);
  redirect(`/admin/collections/${rev.entityType}/${rev.entityId}?restored=1`);
}
// messages
export async function updateMessageAction(fd:FormData){
  const r=await requireStaff(); const id=Number(fd.get("id")); const status=String(fd.get("status")||"read"); const notes=String(fd.get("notes")||""); const assigned=fd.get("assignedTo")?Number(fd.get("assignedTo")):null; const db=getDb();
  const upd:any={status,notes,assignedTo:assigned}; if(["replied","archived"].includes(status)) upd.handledAt=new Date().toISOString();
  await db.update(messages).set(upd).where(eq(messages.id,id)); await audit(r.user.id,"update","message",id,`Status ${status}`);
  redirect(`/admin/inbox/${id}?saved=1`);
}
export async function bulkMessageAction(fd:FormData){
  const r=await requireStaff(); const act=String(fd.get("bulk")); const ids=fd.getAll("ids").map(Number).filter(Boolean); const db=getDb();
  for(const id of ids){ if(act==="delete") await db.delete(messages).where(eq(messages.id,id)); else await db.update(messages).set({status:act,handledAt:["replied","archived"].includes(act)?new Date().toISOString():null}).where(eq(messages.id,id)); }
  await audit(r.user.id,"update","message",ids[0],"Bulk "+act); redirect(`/admin/inbox?saved=1`);
}
// settings
export async function saveSettingsAction(fd:FormData){
  const r=await requireAdmin(); if(isDemo()) redirect("/admin/settings?error="+encodeURIComponent("Settings are locked in demo mode"));
  const key=String(fd.get("_key")); let value:any;
  const raw=String(fd.get("value")||"");
  try{ value=JSON.parse(raw); }catch{ redirect("/admin/settings?error="+encodeURIComponent("Invalid JSON for "+key)); }
  // simple validation for nav
  if(key==="nav" && !Array.isArray(value)) redirect("/admin/settings?error=Nav must be a JSON array");
  await setSetting(key,value,r.user.id); await audit(r.user.id,"update","settings",undefined,`Settings ${key}`);
  revalidateContent(["settings"]); redirect("/admin/settings?saved="+encodeURIComponent(key));
}
export async function saveSiteSettingsAction(fd:FormData){
  const r=await requireAdmin(); // allow site/contact/banner even demo? spec demo disables settings? demo disables user mgmt, password, smtp, imports. Settings editing in demo allowed for demo story? We'll allow but note. To keep demo story (edit service etc) settings not critical - allow.
  const group=String(fd.get("_group"));
  const db=getDb(); const existing:any=await (async()=>{ const rows=await db.select().from(settings).where(eq(settings.key,group)).limit(1); return rows[0]?.value||{}; })();
  const val:any={...existing};
  for(const [k,v] of fd.entries()){ if(k.startsWith("_")) continue; val[k]=String(v); }
  if(group==="banner") val.enabled=fd.get("enabled")==="on";
  await setSetting(group,val,r.user.id); await audit(r.user.id,"update","settings",undefined,`Settings ${group}`); revalidateContent(["settings"]); redirect("/admin/settings?saved="+encodeURIComponent(group));
}
// redirects
export async function saveRedirectAction(fd:FormData){
  const r=await requireAdmin(); if(isDemo()) redirect("/admin/settings/redirects?error="+encodeURIComponent("Locked in demo mode"));
  const id=fd.get("id")?Number(fd.get("id")):null; const from=normalizePath(String(fd.get("fromPath")||"")); const to=normalizePath(String(fd.get("toPath")||"")); const code=Number(fd.get("code")||301);
  const db=getDb(); const all=await db.select().from(redirects);
  if(detectLoop(from,to,all.filter((x:any)=>x.id!==id))) redirect("/admin/settings/redirects?error="+encodeURIComponent("Redirect loop detected"));
  if(id) await db.update(redirects).set({fromPath:from,toPath:to,code,active:true}).where(eq(redirects.id,id));
  else await db.insert(redirects).values({fromPath:from,toPath:to,code,active:true});
  await audit(r.user.id,"create","redirect",id||undefined,`${from} → ${to}`); redirect("/admin/settings/redirects?saved=1");
}
export async function deleteRedirectAction(fd:FormData){ const r=await requireAdmin(); if(isDemo()) redirect("/admin/settings/redirects?error="+encodeURIComponent("Locked in demo mode")); const id=Number(fd.get("id")); const db=getDb(); await db.delete(redirects).where(eq(redirects.id,id)); redirect("/admin/settings/redirects?saved=1"); }
// users
export async function createUserAction(fd:FormData){
  const r=await requireAdmin(); if(isDemo()) redirect("/admin/users?error="+encodeURIComponent("User management disabled in demo mode"));
  const email=String(fd.get("email")||"").trim().toLowerCase(); const name=String(fd.get("name")||"").trim(); const role=String(fd.get("role")||"editor") as any;
  const parsed=z.object({email:z.string().email(),name:z.string().min(2),role:z.enum(["admin","editor"])}).safeParse({email,name,role});
  if(!parsed.success) redirect("/admin/users?error="+encodeURIComponent("Check email, name and role"));
  const tempPw=String(fd.get("tempPassword")||"") || ("Temp-"+Math.random().toString(36).slice(2,10)+"!2026");
  const db=getDb(); const ex=await db.select().from(users).where(eq(users.email,email)).limit(1); if(ex.length) redirect("/admin/users?error="+encodeURIComponent("Email already exists"));
  const hash=await hashPassword(tempPw); const ins=await db.insert(users).values({email,name,role,passwordHash:hash,active:true,mustChangePassword:true}).returning();
  await audit(r.user.id,"create","user",ins[0].id,`Created ${email} (${role}) temp password generated`);
  (await cookies()).set("temp_password_flash",encodeURIComponent("Temporary password (shown once): "+tempPw),{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",path:"/admin/users",maxAge:120});
  redirect(`/admin/users?created=1`);
}
export async function toggleUserAction(fd:FormData){
  const r=await requireAdmin(); if(isDemo()) redirect("/admin/users?error="+encodeURIComponent("User management disabled in demo mode"));
  const id=Number(fd.get("id")); const db=getDb(); const rows=await db.select().from(users).where(eq(users.id,id)).limit(1); const u=rows[0];
  if(u.role==="admin" && u.active){ const admins=await db.select().from(users); const activeAdmins=admins.filter((x:any)=>x.role==="admin"&&x.active); if(activeAdmins.length<=1) redirect("/admin/users?error="+encodeURIComponent("Cannot deactivate the last active admin")); }
  await db.update(users).set({active:!u.active}).where(eq(users.id,id)); if(u.active) await revokeAllSessions(id);
  await audit(r.user.id,"update","user",id,`${u.active?"Deactivated":"Activated"} ${u.email}`); redirect("/admin/users?saved=1");
}
export async function resetUserPasswordAction(fd:FormData){
  const r=await requireAdmin(); if(isDemo()) redirect("/admin/users?error="+encodeURIComponent("Disabled in demo mode"));
  const id=Number(fd.get("id")); const pw=String(fd.get("tempPassword")||"")||("Reset-"+Math.random().toString(36).slice(2,10)+"!2026");
  if(pw.length<10) redirect("/admin/users?error="+encodeURIComponent("Password must be at least 10 characters"));
  const db=getDb(); await db.update(users).set({passwordHash:await hashPassword(pw),mustChangePassword:true,failedLogins:0,lockedUntil:null}).where(eq(users.id,id)); await revokeAllSessions(id);
  await audit(r.user.id,"update","user",id,"Password reset");
  (await cookies()).set("temp_password_flash",encodeURIComponent("New temporary password (shown once): "+pw),{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",path:"/admin/users",maxAge:120});
  redirect(`/admin/users?created=1`);
}
export async function changePasswordAction(fd:FormData){
  const r=await requireStaff(); if(isDemo()) redirect("/admin/profile?error="+encodeURIComponent("Password changes disabled in demo mode"));
  const current=String(fd.get("current")||""); const next=String(fd.get("next")||""); const confirm=String(fd.get("confirm")||"");
  if(next!==confirm) redirect("/admin/profile?error="+encodeURIComponent("New passwords do not match"));
  if(next.length<10) redirect("/admin/profile?error="+encodeURIComponent("Password must be at least 10 characters"));
  const ok=await verifyPassword(r.user.passwordHash,current); if(!ok) redirect("/admin/profile?error="+encodeURIComponent("Current password is incorrect"));
  const db=getDb(); await db.update(users).set({passwordHash:await hashPassword(next),mustChangePassword:false}).where(eq(users.id,r.user.id));
  await audit(r.user.id,"update","user",r.user.id,"Password changed"); redirect("/admin/profile?saved=1");
}
export async function revokeSessionAction(fd:FormData){ const r=await requireStaff(); const id=Number(fd.get("id")); const db=getDb(); await db.delete(sessions).where(eq(sessions.id,id)); redirect("/admin/profile?saved=1"); }
export async function signOutEverywhereAction(){ const r=await requireStaff(); await revokeAllSessions(r.user.id); redirect("/admin/login"); }
export async function resetDemoAction(){ const r=await requireAdmin(); const {seedDatabase}=await import("@/lib/seed"); await seedDatabase(true); await audit(r.user.id,"update","demo",undefined,"Demo reset"); redirect("/admin?reset=1"); }
export async function importContentAction(fd:FormData){
  const r=await requireAdmin(); if(isDemo()) redirect("/admin/export-import?error="+encodeURIComponent("Import disabled in demo mode"));
  const file=fd.get("file") as File; if(!file||file.size===0) redirect("/admin/export-import?error="+encodeURIComponent("Choose a JSON file"));
  const text=await file.text(); let data:any; try{ data=JSON.parse(text); }catch{ redirect("/admin/export-import?error="+encodeURIComponent("Invalid JSON")); }
  const importSchema=z.object({schemaVersion:z.literal(1),data:z.record(z.string(), z.any())});
  const parsed=importSchema.safeParse(data); if(!parsed.success) redirect("/admin/export-import?error="+encodeURIComponent("Unsupported export format"));
  const mode=String(fd.get("mode")||"dry"); const db=getDb(); const summary:string[]=[];
  const map:any={posts:dbSchema.posts,services:dbSchema.services,caseStudies:dbSchema.caseStudies,pages:dbSchema.pages,teamMembers:dbSchema.teamMembers,testimonials:dbSchema.testimonials,jobs:dbSchema.jobs};
  for(const [k,table] of Object.entries(map)){ const rows=data.data[k]; if(!Array.isArray(rows)) continue; let creates=0,updates=0; for(const row of rows){ const ex=row.id? await db.select().from(table as any).where(eq((table as any).id,row.id)).limit(1):[]; if(mode==="apply"){ if(ex.length){ const {id,...rest}=row; await db.update(table as any).set(rest).where(eq((table as any).id,row.id)); updates++; } else { const {id,...rest}=row; await db.insert(table as any).values(rest); creates++; } } else { ex.length?updates++:creates++; } } summary.push(`${k}: ${creates} create, ${updates} update`); }
  await audit(r.user.id, mode==="apply"?"import":"export", "content", undefined, `Import ${mode}: ${summary.join("; ")}`);
  redirect(`/admin/export-import?imported=${encodeURIComponent(summary.join(" · "))}${mode==="dry"?" (dry run — resubmit with Apply to confirm)":""}`);
}
