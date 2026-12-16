"use client";
import { useRouter } from "next/navigation"; import Link from "next/link";
export default function CaseFilters({industries,services,current}:{industries:string[],services:any[],current:any}){
  const router=useRouter();
  function onChange(e:React.FormEvent<HTMLFormElement>){ const fd=new FormData(e.currentTarget); const qs=new URLSearchParams(); const ind=String(fd.get("industry")||""); const svc=String(fd.get("service")||""); if(ind) qs.set("industry",ind); if(svc) qs.set("service",svc); router.push(`/case-studies${qs.toString()?`?${qs}`:""}`); }
  return (<form method="get" action="/case-studies" onChange={(e)=>onChange(e as any)} className="flex flex-wrap gap-3 mt-8 bg-paper border border-line rounded-2xl p-4 items-end">
    <div><label htmlFor="f-industry" className="block text-sm font-semibold text-ink mb-1.5">Industry</label><select id="f-industry" name="industry" defaultValue={current.industry||""} className="field !w-auto min-w-[200px]"><option value="">All industries</option>{industries.map(i=>(<option key={i} value={i}>{i}</option>))}</select></div>
    <div><label htmlFor="f-service" className="block text-sm font-semibold text-ink mb-1.5">Service</label><select id="f-service" name="service" defaultValue={current.service||""} className="field !w-auto min-w-[220px]"><option value="">All services</option>{services.map((s:any)=>(<option key={s.slug} value={s.slug}>{s.title}</option>))}</select></div>
    <button type="submit" className="btn-secondary !py-2.5">Apply filters</button>
    <Link href="/case-studies" className="text-tealdark font-semibold text-sm pb-3 hover:underline">Clear</Link>
  </form>);
}
