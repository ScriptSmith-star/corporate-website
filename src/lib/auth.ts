import { hash, verify } from "@node-rs/argon2"; import crypto from "crypto"; import { cookies, headers } from "next/headers"; import { eq, and } from "drizzle-orm";
import { getDb } from "@/db"; import { users, sessions, auditLog } from "@/db/schema"; import { sha256, hashIp, timingSafeEqualHex } from "./utils"; import { getSessionSecret } from "./session-secret";
export async function hashPassword(pw:string){ return hash(pw,{memoryCost:19456,timeCost:2,parallelism:1}); }
export async function verifyPassword(hashStr:string,pw:string){ try{ return await verify(hashStr,pw); }catch{ return false; } }
export function tokenHash(t:string){ return sha256(t); }
export function generateToken(){ return crypto.randomBytes(32).toString("base64url"); }
export async function getClientIp(){
  const h=await headers(); const xff=h.get("x-forwarded-for"); if(process.env.TRUST_PROXY && xff) return xff.split(",")[0].trim();
  return h.get("x-real-ip") || "unknown";
}
export async function audit(userId:number|null, action:string, entityType?:string, entityId?:number, summary?:string){
  try{ const ip=await getClientIp().catch(()=> "unknown"); const ua=(await headers()).get("user-agent")||""; const db=getDb(); await db.insert(auditLog).values({userId,action,entityType:entityType||null,entityId:entityId||null,summary:summary||"",ipHash:hashIp(ip,ua)}); }catch{}
}
export async function createSession(userId:number, ip:string, ua:string){
  const token=generateToken(); const th=tokenHash(token); const now=new Date(); const absolute=new Date(now.getTime()+7*24*3600*1000);
  const db=getDb(); await db.insert(sessions).values({userId,tokenHash:th,createdAt:now.toISOString(),lastSeenAt:now.toISOString(),expiresAt:absolute.toISOString(),ipHash:hashIp(ip,ua),userAgent:ua.slice(0,300)});
  const c=await cookies(); c.set("meridian_session",token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",expires:absolute});
  return token;
}
export async function getCurrentUser(){
  const c=await cookies(); const token=c.get("meridian_session")?.value; if(!token) return null;
  const db=getDb(); const th=tokenHash(token); const rows=await db.select().from(sessions).where(eq(sessions.tokenHash,th)).limit(1); if(!rows.length) return null; const s=rows[0];
  const now=Date.now(); const last=new Date(s.lastSeenAt).getTime(); const exp=new Date(s.expiresAt).getTime();
  if(now>exp || now-last>8*3600*1000){ await db.delete(sessions).where(eq(sessions.id,s.id)); return null; }
  const urows=await db.select().from(users).where(eq(users.id,s.userId)).limit(1); if(!urows.length||!urows[0].active){ await db.delete(sessions).where(eq(sessions.id,s.id)); return null; }
  await db.update(sessions).set({lastSeenAt:new Date().toISOString()}).where(eq(sessions.id,s.id));
  return { user:urows[0], session:s };
}
export async function requireUser(roles?:("admin"|"editor")[]){
  const r=await getCurrentUser(); if(!r) throw new Error("Unauthenticated"); if(roles && !roles.includes(r.user.role)) throw new Error("Forbidden"); return r;
}
export async function destroySession(){
  const c=await cookies(); const token=c.get("meridian_session")?.value; if(token){ try{ const db=getDb(); await db.delete(sessions).where(eq(sessions.tokenHash,tokenHash(token))); }catch{} } c.delete("meridian_session");
}
export async function revokeAllSessions(userId:number){ const db=getDb(); await db.delete(sessions).where(eq(sessions.userId,userId)); }
export async function loginUser(email:string,password:string,ip:string,ua:string){
  const db=getDb(); const normalized=email.trim().toLowerCase();
  const rows=await db.select().from(users).where(eq(users.email,normalized)).limit(1);
  const generic={ok:false as const, error:"Email or password is incorrect."};
  if(!rows.length){
    // timing equalisation dummy verify
    try{ await verifyPassword("$argon2id$v=19$m=19456,t=2,p=1$K8LuLEgmZsVwIegaQj2vlw$ZLB2im2p+rm98FUxArc0pTfe3Bqf/zphvxDEoqG325M",password);}catch{}
    return generic;
  }
  const user=rows[0];
  if(!user.active) return generic;
  if(user.lockedUntil && new Date(user.lockedUntil)>new Date()){
    return {ok:false as const, error:`Too many failed attempts. Try again after ${new Date(user.lockedUntil).toLocaleTimeString("en-GB")}.`, locked:true};
  }
  const ok=await verifyPassword(user.passwordHash,password);
  if(!ok){
    const fails=(user.failedLogins||0)+1; const lockedUntil=fails>=5? new Date(Date.now()+15*60*1000).toISOString(): user.lockedUntil;
    await db.update(users).set({failedLogins:fails,lockedUntil}).where(eq(users.id,user.id));
    await audit(user.id,"login_failed","user",user.id,`Failed login ${fails}`);
    if(fails>=5) return {ok:false as const,error:"Too many failed attempts. Please try again in 15 minutes.",locked:true};
    return generic;
  }
  // success: reset, rotate (delete old sessions for this token handled by create, also clear others? rotation on login = new token)
  await db.update(users).set({failedLogins:0,lockedUntil:null,lastLoginAt:new Date().toISOString()}).where(eq(users.id,user.id));
  // rotate: delete any existing session presented
  const c=await cookies(); const old=c.get("meridian_session")?.value; if(old){ try{ await db.delete(sessions).where(eq(sessions.tokenHash,tokenHash(old))); }catch{} }
  await createSession(user.id,ip,ua);
  await audit(user.id,"login","user",user.id,"Login");
  return {ok:true as const,user};
}
export function signPreview(type:string,id:number,secret=getSessionSecret()){
  const exp=Date.now()+3600*1000; const payload=`${type}:${id}:${exp}`; const sig=crypto.createHmac("sha256",secret).update(payload).digest("hex"); return `${exp}.${sig}`;
}
export function verifyPreview(type:string,id:number,token:string){
  const [expStr,sig]=token.split("."); if(!expStr||!sig) return false; const exp=Number(expStr); if(!exp||exp<Date.now()) return false; const payload=`${type}:${id}:${exp}`; const expected=crypto.createHmac("sha256",getSessionSecret()).update(payload).digest("hex"); return timingSafeEqualHex(sig,expected);
}
