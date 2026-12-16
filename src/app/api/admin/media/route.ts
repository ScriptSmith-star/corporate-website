import { NextRequest } from "next/server"; import { getCurrentUser, audit } from "@/lib/auth"; import { processUpload } from "@/lib/media"; import { getDb } from "@/db"; import { media } from "@/db/schema"; import { isDemo } from "@/lib/env"; import { eq } from "drizzle-orm";
export async function POST(req:NextRequest){
  const r=await getCurrentUser(); if(!r) return Response.json({error:"Unauthenticated"},{status:401});
  const origin=req.headers.get("origin"); if(origin){ try{ const o=new URL(origin); if(o.host!==req.headers.get("host")) return Response.json({error:"Origin check failed"},{status:403}); }catch{} }
  const fd=await req.formData(); const file=fd.get("file") as File; const alt=String(fd.get("alt")||"").trim(); const decorative=fd.get("decorative")==="true";
  if(!file) return Response.json({error:"No file"},{status:400});
  if(!alt && !decorative) return Response.json({error:"Alt text is required, or tick Decorative."},{status:400});
  const buf=Buffer.from(await file.arrayBuffer());
  try{ const info=await processUpload(buf,file.name,isDemo());
    const db=getDb(); const ins=await db.insert(media).values({filename:info.filename,mime:info.mime,width:info.width,height:info.height,bytes:info.bytes,alt:decorative?"":alt,decorative,variants:info.variants,uploadedBy:r.user.id}).returning();
    await audit(r.user.id,"create","media",ins[0].id,`Uploaded ${info.filename}`);
    return Response.json({ok:true,media:ins[0]});
  }catch(e:any){ return Response.json({error:e.message||"Upload failed"},{status:400}); }
}
export async function DELETE(req:NextRequest){
  const r=await getCurrentUser(); if(!r||r.user.role!=="admin"&&r.user.role!=="editor") return Response.json({error:"Forbidden"},{status:403});
  const {id}=await req.json(); const db=getDb(); await db.delete(media).where(eq(media.id,Number(id))); await audit(r.user.id,"delete","media",Number(id),"Deleted media"); return Response.json({ok:true});
}
