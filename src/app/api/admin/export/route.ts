import fs from "fs"; import path from "path"; import { getCurrentUser, audit } from "@/lib/auth"; import { getDb } from "@/db"; import * as s from "@/db/schema"; import { isDemo } from "@/lib/env";
export async function GET(){
  const r=await getCurrentUser(); if(!r) return Response.json({error:"Unauthenticated"},{status:401}); if(r.user.role!=="admin") return Response.json({error:"Forbidden"},{status:403}); if(isDemo()) return Response.json({error:"Export disabled in demo mode in this build — use CLI export-content"},{status:403});
  const db=getDb(); const data:any={};
  for(const [k,t] of Object.entries({settings:s.settings,pages:s.pages,services:s.services,caseStudies:s.caseStudies,categories:s.categories,teamMembers:s.teamMembers,posts:s.posts,testimonials:s.testimonials,jobs:s.jobs,media:s.media,messages:s.messages,redirects:s.redirects})) data[k]=await db.select().from(t as any);
  await audit(r.user.id,"export","content",undefined,"Export all content");
  const payload={schemaVersion:1,exportedAt:new Date().toISOString(),exportedBy:r.user.email,data,mediaManifest:data.media.map((m:any)=>({filename:m.filename,mime:m.mime,alt:m.alt}))};
  return new Response(JSON.stringify(payload,null,2),{headers:{"Content-Type":"application/json","Content-Disposition":`attachment; filename="meridian-export-${new Date().toISOString().slice(0,10)}.json"`}});
}
