import fs from "fs"; import path from "path"; import { getDb, ensureFts, syncFts } from "@/db"; import { users, pages, services, caseStudies, posts, categories, teamMembers, testimonials, jobs, media, settings, messages, redirects } from "@/db/schema"; import { eq } from "drizzle-orm";
import { SERVICES, TEAM, CASES, TESTIMONIALS, JOBS, POSTS } from "./seed-data"; import { hashPassword } from "./auth"; import { slugify, readingMinutes } from "./utils"; import { setSetting } from "./settings";
function svg(seedStr:string,title:string,palette:number){
  let h=0; for(const c of seedStr) h=(h*31+c.charCodeAt(0))>>>0;
  const palettes=[["#12263F","#0F766E","#B45309"],["#0E1B2C","#2A9D8F","#E9C46A"],["#12263F","#5B8DEF","#E5E0D6"],["#0F766E","#12263F","#E9C46A"]];
  const [a,b,c]=palettes[palette%palettes.length];
  let shapes=""; let rng=h;
  const rnd=()=>{ rng=(rng*1103515245+12345)&0x7fffffff; return rng/0x7fffffff; };
  for(let i=0;i<22;i++){ const x=Math.floor(rnd()*1150), y=Math.floor(rnd()*580), w=30+Math.floor(rnd()*260), ht=6+Math.floor(rnd()*70); const col=[b,c,a][Math.floor(rnd()*3)]; shapes+=`<rect x="${x}" y="${y}" width="${w}" height="${ht}" rx="4" fill="${col}" opacity="${0.25+Math.floor(rnd()*40)/100}"/>`; }
  for(let i=0;i<5;i++){ const x=90+i*230+Math.floor(rnd()*50); shapes+=`<circle cx="${x}" cy="${500-Math.floor(rnd()*140)}" r="${16+Math.floor(rnd()*42)}" fill="${b}" opacity="0.55"/><circle cx="${x}" cy="${500-Math.floor(rnd()*140)}" r="${8+Math.floor(rnd()*18)}" fill="${c}" opacity="0.8"/>`; }
  shapes+=`<path d="M0 470 L1200 300" stroke="${c}" stroke-width="3" opacity="0.5"/><path d="M0 500 L1200 330" stroke="${b}" stroke-width="10" opacity="0.35"/>`;
  const serial=h.toString().slice(0,4);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="${a}"/>${shapes}<text x="960" y="588" font-family="Arial,sans-serif" font-size="20" letter-spacing="5" fill="#FAF8F4" opacity="0.85">MERIDIAN · ${serial}</text></svg>`;
}
function avatarSvg(name:string){
  const initials=name.split(" ").map(x=>x[0]).join("").slice(0,2).toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="#12263F"/><circle cx="200" cy="200" r="120" fill="#0F766E"/><text x="200" y="225" font-family="Georgia,serif" font-size="96" fill="#FAF8F4" text-anchor="middle">${initials}</text></svg>`;
}
export async function seedDatabase(force=false){
  const db=getDb(); await ensureFts();
  const existingUsers=await db.select().from(users).limit(1);
  if(existingUsers.length && !force){ console.log("Seed skipped: database already has users. Use reset-demo to reseed."); return {skipped:true}; }
  if(force){
    // clear content tables (keep simple delete all rows)
    for(const t of [posts,caseStudies,services,pages,teamMembers,testimonials,jobs,media,messages,redirects,categories]){ try{ await db.delete(t as any); }catch{} }
  }
  // clean FTS
  try{ const {raw}=await import("@/db"); await raw(`DELETE FROM content_fts`); }catch{}
  // media generation
  const uploadDir=process.env.DATA_DIR? path.join(process.env.DATA_DIR,"uploads") : path.join(process.cwd(),"data/uploads");
  fs.mkdirSync(uploadDir,{recursive:true});
  const mediaMap=new Map<string,number>();
  async function createMedia(key:string, filename:string, content:string, alt:string){
    fs.writeFileSync(path.join(uploadDir,filename),content);
    const bytes=Buffer.byteLength(content);
    const rows=await db.select().from(media).where(eq(media.filename,filename)).limit(1);
    if(rows.length){ mediaMap.set(key,rows[0].id); return rows[0].id; }
    const ins=await db.insert(media).values({filename,mime:"image/svg+xml",width:1200,height:630,bytes,alt,decorative:false,variants:{}}).returning();
    mediaMap.set(key,ins[0].id); return ins[0].id;
  }
  const ogId=await createMedia("og","og-default.svg",svg("meridian-og","Clarity for complex decisions.",0),"Meridian Consulting Group abstract cover in navy and teal");
  // services first (need ids for cases)
  const serviceIds=new Map<string,number>();
  for(let i=0;i<SERVICES.length;i++){
    const s:any=SERVICES[i];
    const exist=await db.select().from(services).where(eq(services.slug,s.slug)).limit(1);
    let id:number;
    const seo={title:`${s.title} | Meridian Consulting Group`,description:s.summary,ogMediaId:ogId};
    if(exist.length){ id=exist[0].id; await db.update(services).set({...s,order:i,seo,updatedAt:new Date().toISOString()}).where(eq(services.id,id)); }
    else { const ins=await db.insert(services).values({...s,order:i,status:"published",seo,updatedAt:new Date().toISOString()}).returning(); id=ins[0].id; }
    serviceIds.set(s.slug,id); await syncFts("service",id,s.title,s.summary+" "+s.body,s.slug);
  }
  // categories
  const catNames=[{slug:"strategy",name:"Strategy",description:"Choices, growth and positioning."},{slug:"operations",name:"Operations",description:"Flow, capacity and reliability."},{slug:"technology",name:"Technology",description:"Digital, data and secure delivery."}];
  const catMap=new Map<string,number>();
  for(const c of catNames){ const ex=await db.select().from(categories).where(eq(categories.slug,c.slug)).limit(1); if(ex.length) catMap.set(c.slug,ex[0].id); else { const ins=await db.insert(categories).values(c).returning(); catMap.set(c.slug,ins[0].id);} }
  // team
  const teamCatIssue=TEAM;
  for(let i=0;i<teamCatIssue.length;i++){
    const t:any=teamCatIssue[i];
    const avId=await createMedia("avatar-"+t.slug,`avatar-${t.slug}.svg`,avatarSvg(t.name),`Portrait placeholder with initials for ${t.name}`);
    // avatar dimensions wrong but ok; update not needed
    const ex=await db.select().from(teamMembers).where(eq(teamMembers.slug,t.slug)).limit(1);
    if(ex.length) await db.update(teamMembers).set({...t,avatarMediaId:avId,order:i,status:"published",linkedinUrl:`https://www.linkedin.com/in/${t.slug}-fictional`,updatedAt:new Date().toISOString()}).where(eq(teamMembers.id,ex[0].id));
    else await db.insert(teamMembers).values({...t,avatarMediaId:avId,order:i,status:"published",linkedinUrl:`https://www.linkedin.com/in/${t.slug}-fictional`});
  }
  // team ids for posts
  const teamRows=await db.select().from(teamMembers);
  const teamByName=new Map(teamRows.map((r:any)=>[r.name,r.id]));
  // cases
  const caseServiceMap:Record<string,string[]>={"northfield-foods-supply":["operational-excellence"],"atlas-freight-network":["operational-excellence"],"corvid-health-digital":["digital-transformation"],"linden-bank-costing":["finance-and-performance"],"helix-components-flow":["operational-excellence"],"brightpath-learning":["people-and-change"]};
  for(let i=0;i<CASES.length;i++){
    const cs:any=CASES[i];
    const coverId=await createMedia("case-"+cs.slug,`case-${cs.slug}.svg`,svg(cs.slug,cs.clientName,i+1),`Abstract cover artwork for ${cs.clientName} case study`);
    const sids=(caseServiceMap[cs.slug]||[]).map(s=>serviceIds.get(s)!).filter(Boolean);
    const seo={title:`${cs.clientName}: ${cs.title.slice(0,40)} | Meridian`,description:cs.challenge.replace(/[#>*`\-\n]/g," ").slice(0,150),ogMediaId:coverId};
    const dec={...cs,coverMediaId:coverId,serviceIds:sids,status:"published",publishedAt:new Date(Date.now()-(6-i)*30*86400000).toISOString(),seo,updatedAt:new Date().toISOString()};
    const ex=await db.select().from(caseStudies).where(eq(caseStudies.slug,cs.slug)).limit(1);
    if(ex.length) await db.update(caseStudies).set(dec).where(eq(caseStudies.id,ex[0].id));
    else await db.insert(caseStudies).values(dec);
    const row=ex[0]||(await db.select().from(caseStudies).where(eq(caseStudies.slug,cs.slug)).limit(1))[0];
    await syncFts("case",row.id,cs.title+" "+cs.clientName,cs.challenge+cs.approach+cs.results,cs.slug);
  }
  // posts: first 8 published, secure scheduled, plus draft
  const allPosts:any[]=[...POSTS,
    {slug:"draft-leadership-notes",title:"Draft notes: leading in public",cat:"Strategy",tags:["leadership"],excerpt:"Draft article — not yet published. Working notes on leading well when decisions are public and stakes are high.",body:"## Draft\n\nThis is a draft kept in the CMS to demonstrate draft workflow. It should never appear on the public site, in search, sitemap or RSS.\n\nWe are drafting guidance on communicating decisions under uncertainty, with examples from fictional engagements and a checklist for town-hall preparation."}
  ];
  const authors=["Elena Marsh","James Okafor","Priya Natarajan","Tom Ries","Sofia Lindqvist","Marcus Doe","Aisha Khan","Lucas Vermeer"];
  for(let i=0;i<allPosts.length;i++){
    const p:any=allPosts[i];
    const coverId=await createMedia("post-"+p.slug,`post-${p.slug}.svg`,svg(p.slug,p.title,i+2),`Abstract cover artwork for the article “${p.title}”`);
    const catSlug=p.cat.toLowerCase(); const catId=catMap.get(catSlug);
    const authorId=teamByName.get(authors[i%authors.length]);
    let status="published"; let publishedAt: string|null = new Date(Date.now()-(10-i)*7*86400000).toISOString();
    if(p.slug==="secure-by-design-delivery"){ status="scheduled"; publishedAt=new Date(Date.now()+2*86400000).toISOString(); }
    if(p.slug.startsWith("draft-")){ status="draft"; publishedAt=null; }
    const seo={title:p.title,description:p.excerpt?.slice(0,155),ogMediaId:coverId};
    const vals={slug:p.slug,title:p.title,excerpt:p.excerpt,body:p.body,coverMediaId:coverId,authorId,categoryId:catId,tags:p.tags,readingMinutes:readingMinutes(p.body),status,publishedAt:publishedAt as any,seo,updatedAt:new Date().toISOString()};
    const ex=await db.select().from(posts).where(eq(posts.slug,p.slug)).limit(1);
    if(ex.length) await db.update(posts).set(vals).where(eq(posts.id,ex[0].id));
    else await db.insert(posts).values(vals);
    const row=ex[0]||(await db.select().from(posts).where(eq(posts.slug,p.slug)).limit(1))[0];
    await syncFts("post",row.id,p.title,p.body,p.slug);
  }
  // testimonials
  for(let i=0;i<TESTIMONIALS.length;i++){ const ex=await db.select().from(testimonials); if(i>=ex.length) await db.insert(testimonials).values({...TESTIMONIALS[i],order:i,status:"published"}); }
  // jobs
  for(const j of JOBS){ const ex=await db.select().from(jobs).where(eq(jobs.slug,j.slug)).limit(1); if(ex.length) await db.update(jobs).set(j).where(eq(jobs.id,ex[0].id)); else await db.insert(jobs).values(j); }
  // pages
  const PAGES=[
    {key:"about",slug:"about",title:"About Meridian Consulting Group",body:`
# About Meridian Consulting Group

Meridian Consulting Group is a **fictional** management consulting firm created as a portfolio demonstration. The people, clients and numbers on this site are invented to show how a real firm's website and content system would work.

## Our story

Meridian began in 2008 (in this fictional history) when three consultants decided that good advice should come with honest evidence and practical delivery. We grew by word of mouth: one careful engagement at a time, without a sales army.

Today — in the story this demo tells — our consultants work in small senior teams across strategy, operations, digital, finance and people. We take fewer clients than we could, so we can staff each engagement properly.

## Our mission

To help leadership teams make complex decisions clearly — and to build the capability to keep making them well after we leave.

## Our values

1. **Evidence before opinion.** We would rather say 'we don't know yet' than dress a guess as a finding.
2. **Fewer, deeper engagements.** We limit concurrent work so senior people stay hands-on.
3. **Teach, don't trap.** Every engagement leaves playbooks and skill behind.
4. **Say the hard thing kindly.** Trade-offs named early are gifts; named late, they are crises.

## How we work

- Small senior teams, no hand-offs to juniors you never meet
- Weekly rhythm with your team, decisions in the room — not in decks sent afterwards
- Measures agreed up front, reviewed honestly, including when results disappoint
- Fees and scope in plain language, with stop points if value does not appear

## Fictional disclosure

This entire website — Meridian Consulting Group, its team, clients, case studies and figures — is a fictional concept project built for portfolio demonstration. It is not a real company, not a real client, and offers no real services. Contact details use reserved fictional data.`,seo:{title:"About | Meridian Consulting Group",description:"Who Meridian Consulting Group is (a fictional firm), how we work, our values, timeline and offices.",ogMediaId:ogId}},
    {key:"privacy",slug:"privacy",title:"Privacy policy",body:`
# Privacy policy

*This is a fictional demo site. In a real deployment, replace this text with reviewed legal copy.*

## What we collect

When you use the contact form we store your name, email, optional phone and company, your chosen topic, your message, and a note of your consent. We store your IP address only as a salted hash (we cannot reconstruct it) for spam and rate-limit protection.

## How long we keep it

Contact messages are retained in this demo for up to **12 months**, then deleted. The demo resets its database daily in DEMO_MODE.

## Cookies and trackers

This site sets **no advertising or analytics cookies and no trackers**. The only cookie is the secure session cookie used after staff sign in to the admin panel, and a local preference if you dismiss the announcement banner. Nothing is sold or shared for marketing.

## Your rights

Write to hello@meridian-group.example to ask for a copy or deletion of your message. We respond with the message reference (for example MSG-AB12CD) if you have one.`,seo:{title:"Privacy policy | Meridian Consulting Group",description:"What the contact form stores, how long we keep it, and how to request deletion.",ogMediaId:ogId}},
    {key:"terms",slug:"terms",title:"Terms of use",body:`
# Terms of use

*This is a fictional demo site. In a real deployment, replace this text with reviewed legal copy.*

This website is a fictional concept project built for portfolio demonstration. Meridian Consulting Group is not a real firm; its people, clients, case studies, testimonials and figures are invented. Nothing here is advice, an offer of services, or a statement about any real organisation.

Content is provided for demonstration. In a production deployment, terms would cover acceptable use, intellectual property, liability and governing law for the operating jurisdiction.`,seo:{title:"Terms of use | Meridian Consulting Group",description:"Terms for using this fictional demonstration website.",ogMediaId:ogId}},
  ];
  for(const pg of PAGES){ const ex=await db.select().from(pages).where(eq(pages.key,pg.key)).limit(1); if(ex.length) await db.update(pages).set({...pg,status:"published",updatedAt:new Date().toISOString()}).where(eq(pages.id,ex[0].id)); else await db.insert(pages).values({...pg,status:"published"}); const row=ex[0]||(await db.select().from(pages).where(eq(pages.key,pg.key)).limit(1))[0]; await syncFts("page",row.id,pg.title,pg.body,pg.slug); }
  // settings
  await setSetting("seoDefaults",{titleTemplate:"%s | Meridian Consulting Group",description:"Meridian Consulting Group helps leadership teams set direction, improve operations and deliver lasting change. Clarity for complex decisions.",ogMediaId:ogId});
  // users
  const adminEmail=(process.env.ADMIN_EMAIL||"admin@meridian-group.example").toLowerCase();
  let adminPassword=process.env.ADMIN_PASSWORD;
  const existingAdmin=await db.select().from(users).where(eq(users.email,adminEmail)).limit(1);
  if(!existingAdmin.length){
    if(!adminPassword){ const crypto=await import("crypto"); adminPassword="Meridian-"+crypto.randomBytes(4).toString("hex")+"!Demo2026"; console.log("\n=== DEMO ADMIN PASSWORD (shown once) ==="); console.log(`Email: ${adminEmail}`); console.log(`Password: ${adminPassword}`); console.log("Store it safely. Set ADMIN_PASSWORD in env to control this.\n"); }
    const hash=await hashPassword(adminPassword);
    await db.insert(users).values({email:adminEmail,name:"Meridian Admin",passwordHash:hash,role:"admin",active:true,mustChangePassword:false});
  }
  const editorEmail="editor@meridian-group.example";
  const existingEditor=await db.select().from(users).where(eq(users.email,editorEmail)).limit(1);
  if(!existingEditor.length){
    let editorPw=process.env.EDITOR_PASSWORD;
    if(!editorPw){
      if(process.env.DEMO_MODE!=="false"){ editorPw="MeridianEditor2026!"; }
      else { const crypto=await import("crypto"); editorPw="Editor-"+crypto.randomBytes(4).toString("hex")+"!Demo2026"; console.log("\n=== DEMO EDITOR PASSWORD (shown once) ==="); console.log(`Email: ${editorEmail}`); console.log(`Password: ${editorPw}`); console.log("Set EDITOR_PASSWORD in env to control this.\n"); }
    }
    const hash=await hashPassword(editorPw); await db.insert(users).values({email:editorEmail,name:"Demo Editor",passwordHash:hash,role:"editor",active:true});
  }
  console.log("Seed complete.");
  return {ok:true,adminEmail};
}
