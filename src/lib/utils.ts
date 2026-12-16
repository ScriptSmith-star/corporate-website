import crypto from "crypto";
export function slugify(input:string){
  return input.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,80) || "item";
}
export function sha256(v:string){ return crypto.createHash("sha256").update(v).digest("hex"); }
export function timingSafeEqualHex(a:string,b:string){ const ba=Buffer.from(a), bb=Buffer.from(b); if(ba.length!==bb.length) return false; return crypto.timingSafeEqual(ba,bb); }
export function hashIp(ip:string, ua:string){ const secret=process.env.SESSION_SECRET||"meridian-dev-secret-change-me"; return crypto.createHmac("sha256",secret).update(`${ip}|${ua}`).digest("hex").slice(0,32); }
export function escapeHtml(s:string){ return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
export function readingMinutes(md:string){ const words=(md||"").trim().split(/\s+/).filter(Boolean).length; return Math.max(1,Math.round(words/200)); }
export function uniqueSlug(base:string, existing:string[], except?:string){ const s=base||"item"; let i=2; const set=new Set(existing.filter(x=>x!==except)); if(!set.has(s)) return s; while(set.has(`${s}-${i}`)) i++; return `${s}-${i}`; }
export function detectLoop(from:string,to:string, redirects:{fromPath:string,toPath:string,active?:boolean}[]){
  // follow chain
  const map=new Map(redirects.filter(r=>r.active!==false).map(r=>[normalizePath(r.fromPath),normalizePath(r.toPath)]));
  let cur=normalizePath(to); const seen=new Set([normalizePath(from)]);
  for(let i=0;i<20;i++){ if(seen.has(cur)) return true; seen.add(cur); const nxt=map.get(cur); if(!nxt) return false; cur=nxt; }
  return true;
}
export function normalizePath(p:string){ let x=p.trim(); if(!x.startsWith("/")) x="/"+x; x=x.split("?")[0]; if(x.length>1) x=x.replace(/\/$/,""); return x; }
export function formatDate(iso?:string|null){ if(!iso) return ""; try{ return new Date(iso).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});}catch{return iso} }
