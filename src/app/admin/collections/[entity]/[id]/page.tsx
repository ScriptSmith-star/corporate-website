import Link from "next/link"; import { notFound, redirect } from "next/navigation"; import { eq, desc } from "drizzle-orm"; import { getCurrentUser } from "@/lib/auth"; import { getDb } from "@/db"; import { revisions, media, categories, teamMembers } from "@/db/schema"; import { ENTITIES } from "@/lib/admin-config"; import { TABLES } from "@/server/admin-service"; import { saveEntityAction, deleteEntityAction, duplicateAction, restoreRevisionAction, moveAction } from "../../../actions"; import MarkdownEditor from "@/components/MarkdownEditor"; import { signPreview } from "@/lib/auth"; import { seoIssues } from "@/lib/seo"; import ConfirmButton from "@/components/ConfirmButton"; import { Eye, Trash2, Copy } from "lucide-react";
export const dynamic="force-dynamic";
function fieldValue(row:any,f:any){
  if(!row) return f.type==="select"&&f.name==="status"? (f.options?.includes("draft")?"draft":f.options?.[0]||"") : f.type==="checkbox"?false:"";
  if(f.name.startsWith("seo")){
    const map:any={seoTitle:"title",seoDescription:"description",seoOgMediaId:"ogMediaId",seoNoindex:"noindex"};
    return row.seo?.[map[f.name]] ?? "";
  }
  const v=row[f.name];
  if(Array.isArray(v)) return f.type==="lines"? v.join("\n") : v.join(", ");
  if(v && typeof v==="object") return JSON.stringify(v,null,2);
  if(f.type==="date" && v) return String(v).slice(0,16);
  return v??"";
}
export default async function EditorPage({params,searchParams}:{params:Promise<{entity:string,id:string}>,searchParams:Promise<{saved?:string,error?:string,restored?:string}>}){
  const {entity,id}=await params; const sp=await searchParams; const def=ENTITIES[entity]; if(!def) notFound();
  const r=await getCurrentUser(); if(!r) redirect("/admin/login");
  const isNew=id==="new"; const table=TABLES[entity]; const db=getDb(); let row:any=null;
  if(!isNew){ const rows=await db.select().from(table).where(eq(table.id,Number(id))).limit(1); row=rows[0]; if(!row) notFound(); }
  const revs=!isNew? await db.select().from(revisions).where(eq(revisions.entityType,entity)).orderBy(desc(revisions.id)).then((x:any)=>x.filter((y:any)=>y.entityId===row.id).slice(0,20)):[];
  const allMedia=await db.select().from(media).orderBy(desc(media.id)).limit(100);
  const cats=await db.select().from(categories); const team=await db.select().from(teamMembers);
  const previewToken=!isNew? signPreview(entity,row.id):"";
  const previewPath=`/preview/${entity}/${row?.id||""}?token=${previewToken}`;
  const issues=row? seoIssues({...row,seo:{...(row.seo||{}),title:row.seo?.title||row.title,description:row.seo?.description||row.excerpt||row.summary}}):[];
  const pubUrl=row?.slug? `${def.pathPrefix}${def.pathPrefix==="/"?row.slug:row.slug}`:"";
  return (<div><div className="flex flex-wrap items-center justify-between gap-3"><div><Link href={`/admin/collections/${entity}`} className="text-tealdark text-sm font-semibold hover:underline">← {def.label}</Link><h1 className="font-serif text-3xl text-ink font-semibold mt-1">{isNew?`New ${def.label.replace(/s$/,"").toLowerCase()}`:`Edit: ${row.title||row.name||row.clientName||`#${row.id}`}`}</h1></div>
  <div className="flex flex-wrap gap-2 items-center">{!isNew && <a href={previewPath} target="_blank" rel="noreferrer" className="btn-secondary !py-2.5"><Eye size={16}/> Preview draft (1h link)</a>}{row?.slug && (row.status==="published"||row.status==="open") && <a href={pubUrl} target="_blank" rel="noreferrer" className="btn-secondary !py-2.5">View live</a>}</div></div>
  {sp.saved && <p role="status" className="mt-4 bg-green-50 border border-green-200 text-green-900 rounded-xl p-4">Saved. Public pages revalidated — check the live page.</p>}
  {sp.restored && <p role="status" className="mt-4 bg-green-50 border border-green-200 text-green-900 rounded-xl p-4">Revision restored.</p>}
  {sp.error && <p role="alert" className="mt-4 bg-red-50 border border-red-200 text-red-900 rounded-xl p-4">{sp.error}</p>}
  {issues.length>0 && <div className="mt-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-4"><p className="font-semibold">SEO checker</p><ul className="list-disc pl-5 mt-1 text-sm">{issues.map((i:string,k:number)=>(<li key={k}>{i}</li>))}</ul></div>}
  <div className="mt-6 grid lg:grid-cols-12 gap-6 items-start"><form id="entity-form" action={saveEntityAction} className="lg:col-span-8 min-w-0">
    <input type="hidden" name="_entity" value={entity}/>{!isNew && <input type="hidden" name="id" value={row.id}/>}
    <div className="bg-white border border-line rounded-2xl p-6 space-y-5">
      {def.fields.filter((f:any)=>!f.name.startsWith("seo")).map((f:any)=>{
        const val=fieldValue(row,f);
        if(f.type==="md") return <MarkdownEditor key={f.name} name={f.name} label={f.label} defaultValue={String(val||"")}/>;
        if(f.type==="textarea") return (<div key={f.name}><label htmlFor={`f-${f.name}`} className="block font-semibold text-ink mb-1.5">{f.label}</label><textarea id={`f-${f.name}`} name={f.name} defaultValue={String(val||"")} rows={f.rows||4} className="field"/></div>);
        if(f.type==="lines"||f.type==="json") return (<div key={f.name}><label htmlFor={`f-${f.name}`} className="block font-semibold text-ink mb-1.5">{f.label}</label><textarea id={`f-${f.name}`} name={f.name} defaultValue={String(val||"")} rows={f.type==="json"?6:4} className="field font-mono !text-sm" placeholder={f.type==="json"?'[{"title":"Step","text":"Detail"}]':""}/>{f.hint&&<p className="text-xs text-muted mt-1">{f.hint}</p>}</div>);
        if(f.type==="select") return (<div key={f.name}><label htmlFor={`f-${f.name}`} className="block font-semibold text-ink mb-1.5">{f.label}</label><select id={`f-${f.name}`} name={f.name} defaultValue={String(val||"")} className="field">{(f.options||[]).map((o:string)=>(<option key={o} value={o}>{o}</option>))}</select></div>);
        if(f.type==="checkbox") return (<div key={f.name}><label className="flex gap-2.5 items-center font-medium"><input type="checkbox" name={f.name} defaultChecked={!!val} className="w-5 h-5 accent-[#0F766E]"/> {f.label}</label></div>);
        if(f.type==="date") return (<div key={f.name}><label htmlFor={`f-${f.name}`} className="block font-semibold text-ink mb-1.5">{f.label}</label><input id={`f-${f.name}`} name={f.name} type="datetime-local" defaultValue={String(val||"")} className="field"/>{f.hint&&<p className="text-xs text-muted mt-1">{f.hint} Times are interpreted by your browser and stored in UTC.</p>}<p className="text-xs text-muted">Current stored value: {row?.[f.name]?String(row[f.name]):"—"}</p></div>);
        // text/number (+ special hints for ids)
        return (<div key={f.name}><label htmlFor={`f-${f.name}`} className="block font-semibold text-ink mb-1.5">{f.label}</label><input id={`f-${f.name}`} name={f.name} type={f.type==="number"?"number":"text"} defaultValue={String(val??"")} className="field"/>{f.hint&&<p className="text-xs text-muted mt-1">{f.hint}</p>}
        {f.name==="coverMediaId"||f.name==="avatarMediaId"||f.name==="seoOgMediaId" ? <p className="text-xs text-muted mt-1">Recent media: {allMedia.slice(0,8).map((m:any)=>`${m.id}:${m.filename.replace(/-/g," ").slice(0,24)}`).join(" · ")||"none"} — open <Link className="text-tealdark underline" href="/admin/media">Media library</Link> for IDs.</p>:null}
        {f.name==="authorId"&&<p className="text-xs text-muted mt-1">Team: {team.map((t:any)=>`${t.id}:${t.name}`).join(" · ")}</p>}
        {f.name==="categoryId"&&<p className="text-xs text-muted mt-1">Categories: {cats.map((c:any)=>`${c.id}:${c.name} (${c.slug})`).join(" · ")}</p>}
        </div>);
      })}

      {def.fields.some((f:any)=>f.name.startsWith("seo")) && (<div className="border-t border-line pt-6 mt-2"><h2 className="font-serif text-xl font-semibold text-ink">SEO panel</h2><div className="space-y-4 mt-4">{def.fields.filter((f:any)=>f.name.startsWith("seo")).map((f:any)=>{ const v=fieldValue(row,f); if(f.type==="checkbox") return <label key={f.name} className="flex gap-2 items-center"><input type="checkbox" name={f.name} defaultChecked={!!v} className="w-5 h-5 accent-[#0F766E]"/> {f.label}</label>; return (<div key={f.name}><label htmlFor={`f-${f.name}`} className="block text-sm font-semibold mb-1">{f.label} <span className="text-muted font-normal">({String(v||"").length} chars · aim title ≤60, desc ≤155)</span></label>{f.type==="textarea"?<textarea id={`f-${f.name}`} name={f.name} defaultValue={String(v||"")} rows={3} className="field"/>:<input id={`f-${f.name}`} name={f.name} type={f.type==="number"?"number":"text"} defaultValue={String(v??"")} className="field"/>}</div>); })}</div><div className="mt-5 border border-line rounded-xl p-4 bg-paper"><p className="text-xs text-muted mb-2">Google-style preview</p><p className="text-xs text-tealdark">meridian-group.example</p><p className="text-[#1a0dab] text-lg leading-snug">{row?.seo?.title||row?.title||"Untitled"} | Meridian Consulting Group</p><p className="text-sm text-muted line-clamp-2">{row?.seo?.description||row?.excerpt||row?.summary||"No description yet — add one above."}</p></div></div>)}
    </div></form>
    <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-28">
      <div className="bg-white border border-line rounded-2xl p-6"><h2 className="font-serif font-semibold text-ink">Publish</h2><p className="text-sm text-muted mt-2">Status is set in the main form. <strong>Publish now:</strong> choose <em>published</em>. <strong>Schedule:</strong> choose <em>scheduled</em> and set a future date-time — a job publishes it within a minute of that time.</p>
      <button form="entity-form" className="btn-primary w-full justify-center mt-4" type="submit">Save {isNew?"and continue editing":"changes"}</button>
      <p className="text-xs text-muted mt-3">Saving revalidates public pages. Drafts/scheduled items never appear publicly.</p>
      {!isNew && <div className="border-t border-line mt-5 pt-4 space-y-2"><p className="text-sm font-semibold text-ink">Danger / copy</p>
        <form action={duplicateAction} className="flex gap-2"><input type="hidden" name="_entity" value={entity}/><input type="hidden" name="id" value={row.id}/><button className="btn-secondary !py-2 w-full justify-center text-sm"><Copy size={15}/> Duplicate as draft</button></form>
      </div>}
      </div>
      {!isNew && revs.length>0 && (<div className="bg-white border border-line rounded-2xl p-6"><h2 className="font-serif font-semibold text-ink">Revisions (last {revs.length})</h2><ul className="mt-3 space-y-3">{revs.map((rev:any)=>(<li key={rev.id} className="border border-line rounded-xl p-3"><p className="text-sm font-medium">{String(rev.createdAt).slice(0,19).replace("T"," ")} · by user #{rev.userId||"—"}</p><p className="text-xs text-muted line-clamp-2 mt-1">{JSON.stringify(rev.snapshot).slice(0,180)}</p><form action={restoreRevisionAction} className="mt-2"><input type="hidden" name="revId" value={rev.id}/><ConfirmButton confirm="Restore this revision? Current version will be saved as a new revision first." className="text-tealdark font-semibold text-sm hover:underline">Restore this version</ConfirmButton></form></li>))}</ul></div>)}
      {!isNew && (<div className="bg-red-50 border border-red-200 rounded-2xl p-6"><h2 className="font-serif font-semibold text-red-900">Delete this item</h2><p className="text-sm text-red-800 mt-1">Permanent. A revision snapshot is kept in the database for possible manual restore.</p><form action={deleteEntityAction} className="mt-3"><input type="hidden" name="_entity" value={entity}/><input type="hidden" name="id" value={row.id}/><ConfirmButton confirm="Delete this item permanently?" className="btn-secondary !py-2 w-full justify-center text-red-700 border-red-300 text-sm"><Trash2 size={15}/> Delete</ConfirmButton></form></div>)}
    </div>
  </div></div>);
}
