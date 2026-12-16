import crypto from "crypto"; import { contactSchema, normalizeText, type ContactInput } from "./contact-schema"; import { getDb } from "@/db"; import { messages } from "@/db/schema"; import { hashIp } from "./utils"; import { logger } from "./logger";
declare global { var __contactRL: Map<string,number[]>|undefined }
export function checkRateLimit(key:string){
  if(!globalThis.__contactRL) globalThis.__contactRL=new Map();
  const now=Date.now(); const windowMs=15*60*1000;
  const arr=(globalThis.__contactRL.get(key)||[]).filter(t=>now-t<windowMs);
  if(arr.length>=5) return {allowed:false,waitSeconds:Math.ceil((windowMs-(now-arr[0]))/1000)};
  arr.push(now); globalThis.__contactRL.set(key,arr); return {allowed:true,waitSeconds:0};
}
export function countUrls(s:string){ return (s.match(/https?:\/\/|www\./gi)||[]).length; }
export async function processContact(input:unknown, meta:{ip:string,ua:string,origin?:string|null,host?:string|null}){
  // Origin check if provided
  if(meta.origin && meta.host){
    try{ const o=new URL(meta.origin); if(o.host!==meta.host) return {ok:false,error:"Your request could not be verified. Please try again from the contact page."}; }catch{ return {ok:false,error:"Your request could not be verified."}; }
  }
  const parsed=contactSchema.safeParse(input);
  if(!parsed.success){
    const fieldErrors:Record<string,string>={}; const formErrors: string[]=[];
    for(const issue of parsed.error.issues){ const f=String(issue.path[0]||"form"); fieldErrors[f]=issue.message; }
    return {ok:false,fieldErrors,error:"Please fix the highlighted fields and try again."};
  }
  const data:ContactInput=parsed.data;
  // honeypot
  if(data.website && data.website.trim()!==""){ logger.info("honeypot triggered"); return {ok:true,silent:true,ref:"MSG-000000"}; }
  // timing
  if(data.startedAt){ const t=Number(data.startedAt); if(t && Date.now()-t<1500){ return {ok:true,silent:true,ref:"MSG-000000"}; } }
  if(countUrls(data.message)>2) return {ok:false,error:"Please remove extra links from your message and try again.",fieldErrors:{message:"Please remove extra links."}};
  const rlKey=hashIp(meta.ip,meta.ua);
  const rl=checkRateLimit(rlKey);
  if(!rl.allowed) return {ok:false,error:`You've sent several messages recently. Please wait ${Math.max(1,Math.ceil(rl.waitSeconds/60))} minute(s) and try again.`,status:429};
  const ref="MSG-"+crypto.randomBytes(3).toString("hex").toUpperCase()+Math.floor(Math.random()*90+10);
  const db=getDb();
  const clean={name:normalizeText(data.name),email:data.email.trim().toLowerCase(),phone:data.phone?normalizeText(data.phone):null,company:data.company?normalizeText(data.company):null,topic:data.topic,jobSlug:data.job||null,message:data.message.trim(),consent:true};
  const notify:any={email:false,webhook:false};
  // try notify after insert, failure isolated
  const inserted=await db.insert(messages).values({ref,...clean,status:"new",ipHash:hashIp(meta.ip,meta.ua),userAgent:meta.ua.slice(0,300),notify}).returning();
  // optional notify
  try{
    if(process.env.SMTP_HOST && process.env.DEMO_MODE!=="true"){
      const nodemailer=(await import("nodemailer")).default;
      const transporter=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:false,auth:process.env.SMTP_USER?{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}:undefined});
      await transporter.sendMail({from:process.env.SMTP_FROM||"noreply@meridian-group.example",to:process.env.CONTACT_TO||"hello@meridian-group.example",subject:`New contact ${ref} — ${clean.topic}`,text:`From ${clean.name} <${clean.email}>\n\n${clean.message}`});
      notify.email=true;
    }
    if(process.env.WEBHOOK_URL && process.env.DEMO_MODE!=="true"){
      const r=await fetch(process.env.WEBHOOK_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ref,...clean}),signal:AbortSignal.timeout(5000)});
      notify.webhook=r.ok;
    }
    if(notify.email||notify.webhook){ await db.update(messages).set({notify}).where((await import("drizzle-orm")).eq(messages.ref,ref)); }
  }catch(e){ notify.error="notify_failed"; logger.warn({e},"notify failed"); }
  return {ok:true,ref,message:inserted?.[0]};
}
