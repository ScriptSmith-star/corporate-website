"use server";
import { headers } from "next/headers"; import { redirect } from "next/navigation"; import { processContact } from "@/lib/contact-service";
export type ContactState={ok?:boolean,fieldErrors?:Record<string,string>,error?:string,ref?:string};
export async function submitContact(prev:any, formData:FormData):Promise<ContactState>{
  const h=await headers(); const ip=(process.env.TRUST_PROXY && h.get("x-forwarded-for") ? h.get("x-forwarded-for")!.split(",")[0] : (process.env.TRUST_PROXY ? h.get("x-real-ip") : null) || "unknown").trim(); const ua=h.get("user-agent")||"";
  const input={name:String(formData.get("name")||""),email:String(formData.get("email")||""),phone:String(formData.get("phone")||""),company:String(formData.get("company")||""),topic:String(formData.get("topic")||"general"),job:String(formData.get("job")||""),message:String(formData.get("message")||""),consent:formData.get("consent")==="on"||formData.get("consent")==="true"?true:undefined,website:String(formData.get("website")||""),startedAt:String(formData.get("startedAt")||"")};
  const result:any=await processContact(input,{ip,ua,origin:h.get("origin"),host:h.get("host")});
  if(result.ok){
    if(result.silent) return {ok:true,ref:"MSG-000000",error:""};
    redirect(`/contact/thanks?ref=${encodeURIComponent(result.ref)}`);
  }
  return {ok:false,fieldErrors:result.fieldErrors||{},error:result.error||"Something went wrong. Please try again."};
}
