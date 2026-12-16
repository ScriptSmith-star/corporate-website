"use client";
import { useRouter } from "next/navigation"; import Link from "next/link";
export default function InsightsFilters({categories,tags,current}:{categories:any[],tags:string[],current:any}){
  const router=useRouter();
  function go(fd:FormData){ const qs=new URLSearchParams(); ["category","tag","q"].forEach(k=>{ const v=String(fd.get(k)||"").trim(); if(v) qs.set(k,v); }); router.push(`/insights${qs.toString()?`?${qs}`:""}`); }
  return (<form method="get" action="/insights" onChange={(e)=>{ go(new FormData(e.currentTarget)); }} onSubmit={(e)=>{ e.preventDefault(); go(new FormData(e.currentTarget)); }} className="flex flex-wrap gap-3 items-end bg-paper border border-line rounded-2xl p-4" role="search">
    <div className="flex-1 min-w-[180px]"><label htmlFor="iq" className="block text-sm font-semibold mb-1.5">Search articles</label><input id="iq" name="q" type="search" defaultValue={current.q||""} placeholder="Search title or content" className="field"/></div>
    <div><label htmlFor="icat" className="block text-sm font-semibold mb-1.5">Category</label><select id="icat" name="category" defaultValue={current.category||""} className="field !w-auto"><option value="">All categories</option>{categories.map((c:any)=>(<option key={c.slug} value={c.slug}>{c.name}</option>))}</select></div>
    <div><label htmlFor="itag" className="block text-sm font-semibold mb-1.5">Tag</label><select id="itag" name="tag" defaultValue={current.tag||""} className="field !w-auto"><option value="">All tags</option>{tags.map((t:string)=>(<option key={t} value={t}>{t}</option>))}</select></div>
    <button className="btn-secondary !py-2.5" type="submit">Search</button><Link className="text-tealdark font-semibold text-sm pb-2.5 hover:underline" href="/insights">Clear</Link>
  </form>);
}
