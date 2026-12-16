import { z } from "zod";
const schema = z.object({
  SITE_URL: z.string().url().default("http://localhost:3000"),
  DATABASE_URL: z.string().optional(),
  DATABASE_AUTH_TOKEN: z.string().optional(),
  DATA_DIR: z.string().default("./data"),
  SESSION_SECRET: z.string().optional(),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().optional(),
  DEMO_MODE: z.enum(["true","false"]).default("true"),
  ALLOW_INDEXING: z.enum(["true","false"]).default("true"),
  TRUST_PROXY: z.string().optional(),
  SMTP_HOST: z.string().optional(), SMTP_PORT: z.string().optional(), SMTP_USER: z.string().optional(), SMTP_PASS: z.string().optional(), SMTP_FROM: z.string().optional(),
  CONTACT_TO: z.string().default("hello@meridian-group.example"),
  WEBHOOK_URL: z.string().optional(),
});
export type Env = z.infer<typeof schema>;
let cached: Env|undefined;
export function env(): Env { if(cached) return cached; const parsed=schema.safeParse(process.env); if(!parsed.success){ console.error("Invalid env", parsed.error.flatten().fieldErrors); throw new Error("Invalid environment"); } cached=parsed.data; return cached; }
export function siteUrl(){ return env().SITE_URL.replace(/\/$/,""); }
export async function requestBaseUrl(){
  const configured=process.env.SITE_URL;
  if(configured){ try{ return new URL(configured).origin; }catch{} }
  try{
    const {headers}=await import("next/headers");
    const h=await headers();
    const trust=process.env.TRUST_PROXY==="true";
    const host=(trust?h.get("x-forwarded-host"):null)||h.get("host");
    if(host){ const proto=(trust?h.get("x-forwarded-proto"):null)||(host.startsWith("localhost")||host.startsWith("127.")?"http":"https"); return `${proto}://${host}`; }
  }catch{}
  return siteUrl();
}
export function isDemo(){ return env().DEMO_MODE==="true"; }
export function allowIndexing(){ return env().ALLOW_INDEXING==="true"; }
