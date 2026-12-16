import { z } from "zod";
export const contactSchema = z.object({
  name: z.string().trim().min(2,"Please enter your name (at least 2 characters).").max(100),
  email: z.string().trim().toLowerCase().email("That email doesn't look right — check for a missing @."),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  topic: z.enum(["general","sales","careers","media","partnerships"],{message:"Please choose a topic."}),
  job: z.string().trim().max(120).optional().or(z.literal("")),
  message: z.string().trim().min(20,"Please tell us a little more (at least 20 characters).").max(2000,"Please keep your message under 2000 characters."),
  consent: z.literal(true,{message:"Please confirm you agree to our privacy policy."}),
  website: z.string().max(200).optional().or(z.literal("")),
  startedAt: z.string().optional(),
});
export type ContactInput = z.infer<typeof contactSchema>;
export function normalizeText(s:string){ return s.replace(/[\u0000-\u001F\u007F]/g," ").replace(/\s+/g," ").trim(); }
export function humanError(field:string,msg:string){
  const map:any={email:"That email doesn't look right — check for a missing @.",name:"Please enter your name.",message:"Please add a message of at least 20 characters.",consent:"Please confirm you agree so we can reply.",topic:"Please choose a topic."};
  return map[field]||msg;
}
