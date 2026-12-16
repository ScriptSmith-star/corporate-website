import { eq } from "drizzle-orm"; import { getDb } from "@/db"; import { settings } from "@/db/schema";
export const DEFAULTS:any={
  site:{name:"Meridian Consulting Group",tagline:"Clarity for complex decisions."},
  contact:{email:"hello@meridian-group.example",phone:"+1 (555) 010-0142",address:"250 Harbor Avenue, Floor 12, Springfield",hours:"Mon–Fri, 9:00–17:30"},
  offices:[{city:"Springfield",address:"250 Harbor Avenue, Floor 12, Springfield",note:"Head office"},{city:"Riverton",address:"18 Market Square, Riverton",note:"Regional office"},{city:"Larkfield",address:"4 Station Road, Larkfield",note:"Regional office"}],
  social:[], nav:[{label:"Services",href:"/services"},{label:"Case studies",href:"/case-studies"},{label:"Insights",href:"/insights"},{label:"About",href:"/about"},{label:"Careers",href:"/careers"}],
  seoDefaults:{titleTemplate:"%s | Meridian Consulting Group",description:"Meridian Consulting Group helps leadership teams set direction, improve operations and deliver lasting change.",ogMediaId:null},
  home:{heroTitle:"Clarity for complex decisions.",heroSub:"We help leadership teams set direction, fix operations and execute change that lasts.",stats:[{value:"18 years",label:"of consulting practice"},{value:"240+",label:"engagements delivered"},{value:"32 countries",label:"where our teams have worked"},{value:"94%",label:"repeat clients (illustrative)"}],approach:[{title:"Diagnose",text:"Understand the real problem with evidence, not assumptions."},{title:"Design",text:"Co-create practical options and a roadmap people can own."},{title:"Deliver",text:"Work side-by-side to implement, measure and adjust."},{title:"Sustain",text:"Build capability so gains endure after we leave."}]},
  banner:{enabled:true,text:"Fictional demo project — Meridian Consulting Group is not a real firm."},
  footer:{note:"© Meridian Consulting Group. Fictional demo project."},
};
export async function getSetting(key:string){
  try{ const db=getDb(); const r=await db.select().from(settings).where(eq(settings.key,key)).limit(1); if(r.length) return r[0].value; }catch{}
  return DEFAULTS[key]||{};
}
export async function getAllSettings(){ const out:any={}; for(const k of Object.keys(DEFAULTS)) out[k]=await getSetting(k); return out; }
export async function setSetting(key:string,value:any,userId?:number){
  const db=getDb(); const existing=await db.select().from(settings).where(eq(settings.key,key)).limit(1);
  if(existing.length) await db.update(settings).set({value,updatedAt:new Date().toISOString()}).where(eq(settings.key,key));
  else await db.insert(settings).values({key,value,updatedAt:new Date().toISOString()});
}
