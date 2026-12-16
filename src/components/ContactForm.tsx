"use client";
import { useActionState, useEffect, useRef, useState } from "react"; import Link from "next/link"; import { submitContact } from "@/app/actions/contact"; import { contactSchema, humanError } from "@/lib/contact-schema";
export default function ContactForm({initialTopic,initialJob,jobs}:{initialTopic:string,initialJob:string,jobs:any[]}){
  const [state,action,pending]=useActionState(submitContact as any,{} as any);
  const [topic,setTopic]=useState(initialTopic||"general"); const [msg,setMsg]=useState(""); const [errors,setErrors]=useState<Record<string,string>>({});
  const startedRef=useRef<HTMLInputElement>(null); const summaryRef=useRef<HTMLDivElement>(null); const formRef=useRef<HTMLFormElement>(null);
  useEffect(()=>{ if(startedRef.current) startedRef.current.value=String(Date.now()); },[]);
  useEffect(()=>{ if(state?.fieldErrors && Object.keys(state.fieldErrors).length){ setErrors(state.fieldErrors); summaryRef.current?.focus(); } },[state]);
  function validateField(name:string,value:any){
    const obj:any={name:"",email:"",topic,message:"",consent:true}; // base valid
    // build candidate
    let candidate:any={};
    if(name==="email") candidate={name:"Jo",email:value,topic:"general",message:"x".repeat(25),consent:true};
    else if(name==="name") candidate={name:value,email:"a@b.co",topic:"general",message:"x".repeat(25),consent:true};
    else if(name==="message") candidate={name:"Jo",email:"a@b.co",topic:"general",message:value,consent:true};
    else return "";
    const r=contactSchema.safeParse(candidate); if(r.success) { setErrors((e:any)=>({...e,[name]:undefined})); return ""; }
    const iss=r.error.issues.find((i:any)=>String(i.path[0])===name); const m=iss?humanError(name,iss.message):""; setErrors((e:any)=>({...e,[name]:m})); return m;
  }
  const fieldErr=(n:string)=> errors[n]||state?.fieldErrors?.[n]||"";
  const hasSummary=(state?.error && state.error!=="") || Object.values(errors).some(Boolean);
  const sentOk=!!(state as any)?.ok && !hasSummary;
  const sentRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{ if((state as any)?.ok){ formRef.current?.reset(); setMsg(""); } },[state]);
  return (<form ref={formRef} action={action} noValidate className="space-y-5" aria-describedby={hasSummary?"form-summary":undefined}>
    {sentOk && (<div ref={sentRef} tabIndex={-1} role="status" className="border border-teal-300 bg-teal-50 text-tealdark rounded-xl p-5"><p className="font-semibold">Thank you — your message has been received.</p><p className="mt-1 text-sm">We reply within one business day. If you included a reference number elsewhere, keep it handy.</p></div>)}
    {hasSummary && (<div ref={summaryRef} tabIndex={-1} id="form-summary" role="alert" className="border border-red-300 bg-red-50 text-red-900 rounded-xl p-5"><p className="font-semibold">Please fix {Object.keys(errors).length||1} thing{Object.keys(errors).length===1?"":"s"}:</p><ul className="list-disc pl-5 mt-2">{Object.entries(errors).filter(([k,v])=>v).map(([k,v])=>(<li key={k}><a className="underline" href={`#field-${k}`}>{v}</a></li>))}{state?.error && !Object.values(errors).some(Boolean) && <li>{state.error}</li>}</ul></div>)}
    <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" defaultValue=""/>
    <input type="hidden" name="startedAt" ref={startedRef}/>
    <div className="grid md:grid-cols-2 gap-5">
      <div><label htmlFor="field-name" className="block font-semibold text-ink mb-1.5">Your name *</label><input id="field-name" name="name" required autoComplete="name" aria-invalid={!!fieldErr("name")} aria-describedby={fieldErr("name")?"err-name":undefined} className="field" onBlur={(e)=>validateField("name",e.target.value)}/>{fieldErr("name") && <p id="err-name" className="text-error text-sm mt-1.5" role="alert">{fieldErr("name")}</p>}</div>
      <div><label htmlFor="field-email" className="block font-semibold text-ink mb-1.5">Email address *</label><input id="field-email" name="email" type="email" required autoComplete="email" aria-invalid={!!fieldErr("email")} aria-describedby={fieldErr("email")?"err-email":"email-hint"} className="field" onBlur={(e)=>validateField("email",e.target.value)}/><p id="email-hint" className="text-sm text-muted mt-1">We reply to this address within one business day.</p>{fieldErr("email") && <p id="err-email" className="text-error text-sm mt-1.5" role="alert">{fieldErr("email")}</p>}</div>
    </div>
    <div className="grid md:grid-cols-2 gap-5">
      <div><label htmlFor="field-phone" className="block font-medium text-ink mb-1.5">Phone <span className="text-muted font-normal">(optional)</span></label><input id="field-phone" name="phone" type="tel" autoComplete="tel" className="field"/></div>
      <div><label htmlFor="field-company" className="block font-medium text-ink mb-1.5">Company <span className="text-muted font-normal">(optional)</span></label><input id="field-company" name="company" autoComplete="organization" className="field"/></div>
    </div>
    <div><label htmlFor="field-topic" className="block font-semibold text-ink mb-1.5">Topic *</label><select id="field-topic" name="topic" value={topic} onChange={(e)=>setTopic(e.target.value)} required aria-invalid={!!fieldErr("topic")} className="field" aria-describedby={fieldErr("topic")?"err-topic":undefined}><option value="general">General question</option><option value="sales">Talking to an advisor</option><option value="careers">Careers / applying</option><option value="media">Media enquiry</option><option value="partnerships">Partnerships</option></select>{fieldErr("topic") && <p id="err-topic" className="text-error text-sm mt-1.5">{fieldErr("topic")}</p>}</div>
    {topic==="careers" && (<div><label htmlFor="field-job" className="block font-semibold text-ink mb-1.5">Role you are applying for</label><select id="field-job" name="job" defaultValue={initialJob} className="field"><option value="">Not sure yet / general careers</option>{jobs.map((j:any)=>(<option key={j.slug} value={j.slug}>{j.title}</option>))}</select><p className="text-sm text-muted mt-1.5">Paste a LinkedIn-style summary or portfolio link in your message — we do not accept file uploads.</p></div>)}
    {topic!=="careers" && <input type="hidden" name="job" value={initialJob||""}/>}
    <div><div className="flex justify-between items-baseline mb-1.5"><label htmlFor="field-message" className="font-semibold text-ink">Your message *</label><span className="text-sm text-muted tabular" aria-live="polite">{msg.trim().length}/2000 · min 20</span></div><textarea id="field-message" name="message" required rows={7} value={msg} onChange={(e)=>{setMsg(e.target.value); if(e.target.value.length>10) validateField("message",e.target.value);}} onBlur={(e)=>validateField("message",e.target.value)} aria-invalid={!!fieldErr("message")} aria-describedby={fieldErr("message")?"err-message":"msg-hint"} maxLength={2000} className="field"/><p id="msg-hint" className="text-sm text-muted mt-1">What decision are you facing? A few honest sentences beat a polished brief.</p>{fieldErr("message") && <p id="err-message" className="text-error text-sm mt-1.5" role="alert">{fieldErr("message")}</p>}</div>
    <div><label className="flex gap-3 items-start cursor-pointer"><input id="field-consent" name="consent" type="checkbox" required className="mt-1.5 w-5 h-5 accent-[#0F766E]" aria-invalid={!!fieldErr("consent")} aria-describedby={fieldErr("consent")?"err-consent":undefined}/><span>I agree to Meridian storing this message so you can reply. See our <Link href="/privacy" className="text-tealdark underline">privacy policy</Link>. *</span></label>{fieldErr("consent") && <p id="err-consent" className="text-error text-sm mt-1.5">{fieldErr("consent")}</p>}</div>
    <button type="submit" disabled={pending} className="btn-primary w-full justify-center md:w-auto disabled:opacity-60">{pending?"Sending…":"Send message"}</button>
    <p className="text-sm text-muted">Protected by honeypot, timing checks and rate limiting. Your IP is stored only as a salted hash.</p>
  </form>);
}
