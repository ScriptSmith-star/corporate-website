import fs from "fs"; import path from "path"; import { getDb } from "../src/db"; import * as s from "../src/db/schema";
async function main(){ const db=getDb(); const out:any={schemaVersion:1,exportedAt:new Date().toISOString(),exportedBy:"cli",data:{}};
 for(const [k,t] of Object.entries({users:s.users,settings:s.settings,pages:s.pages,services:s.services,caseStudies:s.caseStudies,categories:s.categories,teamMembers:s.teamMembers,posts:s.posts,testimonials:s.testimonials,jobs:s.jobs,media:s.media,messages:s.messages,redirects:s.redirects})) { out.data[k]=await db.select().from(t as any); }
 const dir=process.env.DATA_DIR||"./data"; fs.mkdirSync(dir,{recursive:true}); const file=path.join(dir,"export.json"); fs.writeFileSync(file,JSON.stringify(out,null,2)); console.log("Wrote",file);
 // also zip-like manifest note: media files listed
}
main().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
