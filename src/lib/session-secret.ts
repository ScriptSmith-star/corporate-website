import fs from "fs"; import path from "path"; import crypto from "crypto";
declare global { var __secret:string|undefined }
export function getSessionSecret(){
  if(globalThis.__secret) return globalThis.__secret;
  if(process.env.SESSION_SECRET){ globalThis.__secret=process.env.SESSION_SECRET; return it(); }
  const dir=process.env.DATA_DIR||"./data"; const file=path.join(dir,".session-secret");
  try{ fs.mkdirSync(dir,{recursive:true}); if(fs.existsSync(file)){ const s=fs.readFileSync(file,"utf8").trim(); if(s){ globalThis.__secret=s; return s; } } const s=crypto.randomBytes(32).toString("hex"); fs.writeFileSync(file,s,{mode:0o600}); console.warn("Generated SESSION_SECRET into "+file+" — set env in production"); globalThis.__secret=s; return s; }catch{ const s=process.env.SESSION_SECRET||"dev-secret-change-in-production"; globalThis.__secret=s; return s; }
  function it(){ return globalThis.__secret!; }
}
