import Link from "next/link"; import { ArrowUp } from "lucide-react";
export default function Footer({services,contact,offices}:{services:any[],contact:any,offices:any[]}){
  return (<footer className="bg-navy text-white mt-0 border-t border-white/10">
    <div className="container-x py-16 grid gap-12 md:grid-cols-2 lg:grid-cols-4">
      <div><div className="flex items-center gap-3"><svg width="36" height="36" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="12" fill="#FAF8F4"/><path d="M14 44V20l18 16 18-16v24" fill="none" stroke="#12263F" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><span className="font-serif text-lg">Meridian</span></div><p className="text-white/70 mt-4 text-[0.95rem] leading-relaxed">{contact?.address}<br/>{contact?.phone}<br/><a className="underline" href={`mailto:${contact?.email}`}>{contact?.email}</a><br/>{contact?.hours}</p></div>
      <nav aria-label="Services"><h2 className="text-xs tracking-[0.18em] uppercase text-white/85 mb-4">Services</h2><ul className="space-y-2.5">{services.map((s:any)=>(<li key={s.slug}><Link className="hover:underline" href={`/services/${s.slug}`}>{s.title}</Link></li>))}</ul></nav>
      <nav aria-label="Company"><h2 className="text-xs tracking-[0.18em] uppercase text-white/85 mb-4">Company</h2><ul className="space-y-2.5">{[["About","/about"],["Case studies","/case-studies"],["Insights","/insights"],["Team","/team"],["Careers","/careers"],["Contact","/contact"]].map(([l,h])=>(<li key={h}><Link className="hover:underline" href={h}>{l}</Link></li>))}</ul></nav>
      <div><h2 className="text-xs tracking-[0.18em] uppercase text-white/85 mb-4">Offices (fictional)</h2><ul className="space-y-3 text-white/70 text-[0.95rem]">{(offices||[]).map((o:any,i:number)=>(<li key={i}><span className="text-white font-medium">{o.city}</span><br/>{o.address}</li>))}</ul></div>
    </div>
    <div className="border-t border-white/10"><div className="container-x py-6 flex flex-wrap items-center gap-4 justify-between text-sm text-white/85">
      <p>© {new Date().getFullYear()} Meridian Consulting Group. <span className="text-white/80">Fictional demo project — not a real company.</span></p>
      <div className="flex items-center gap-5"><Link href="/privacy" className="hover:underline">Privacy</Link><Link href="/terms" className="hover:underline">Terms</Link><a href="#main" className="inline-flex items-center gap-1 hover:underline"><ArrowUp size={15}/> Back to top</a></div>
    </div></div>
  </footer>);
}
