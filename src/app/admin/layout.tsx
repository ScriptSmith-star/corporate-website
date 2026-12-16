import Link from "next/link"; import { redirect } from "next/navigation"; import { headers } from "next/headers"; import { getCurrentUser } from "@/lib/auth"; import { getDb } from "@/db"; import { messages } from "@/db/schema"; import { eq } from "drizzle-orm"; import { logoutAction, resetDemoAction } from "./actions"; import { isDemo } from "@/lib/env";
import { LayoutDashboard, FileText, Briefcase, FolderOpen, Newspaper, Users, MessageSquare, Image, Settings, UserCog, ScrollText, Download, LogOut, ExternalLink } from "lucide-react";
export default async function AdminLayout({children}:{children:React.ReactNode}){
  const h=await headers(); const path=h.get("x-pathname")||"";
  if(path.startsWith("/admin/login")) return <div className="min-h-screen bg-paper">{children}</div>;
  const r=await getCurrentUser(); if(!r) redirect("/admin/login");
  let unread=0; try{ const db=getDb(); const rows=await db.select().from(messages).where(eq(messages.status,"new")); unread=rows.length; }catch{}
  const isAdmin=r.user.role==="admin"; const demo=isDemo();
  const linkCls="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#DDE6F0] hover:bg-white/10 min-h-[44px]";
  return (<div className="min-h-screen bg-[#F7F5F0] lg:grid lg:grid-cols-[260px_1fr]">
    <aside className="bg-navy text-white lg:min-h-screen lg:sticky lg:top-0 lg:h-screen overflow-y-auto">
      <div className="p-5 border-b border-white/10"><Link href="/admin" className="font-serif text-xl">Meridian Admin</Link><p className="text-white/85 text-xs mt-1">Content management · {r.user.role}</p></div>
      <nav aria-label="Admin" className="p-4 space-y-1">
        <p className="text-[0.65rem] tracking-[0.18em] uppercase text-white/85 px-3 pt-2 pb-1">Overview</p>
        <Link className={linkCls} href="/admin"><LayoutDashboard size={17}/> Dashboard</Link>
        <p className="text-[0.65rem] tracking-[0.18em] uppercase text-white/85 px-3 pt-4 pb-1">Content</p>
        <Link className={linkCls} href="/admin/collections/pages"><FileText size={17}/> Pages</Link>
        <Link className={linkCls} href="/admin/collections/services"><Briefcase size={17}/> Services</Link>
        <Link className={linkCls} href="/admin/collections/cases"><FolderOpen size={17}/> Case studies</Link>
        <Link className={linkCls} href="/admin/collections/posts"><Newspaper size={17}/> Insights</Link>
        <Link className={linkCls} href="/admin/collections/team"><Users size={17}/> Team</Link>
        <Link className={linkCls} href="/admin/collections/testimonials"><MessageSquare size={17}/> Testimonials</Link>
        <Link className={linkCls} href="/admin/collections/jobs"><Briefcase size={17}/> Careers</Link>
        <Link className={linkCls} href="/admin/media"><Image size={17}/> Media library</Link>
        <Link className={linkCls} href="/admin/inbox"><MessageSquare size={17}/> Inbox {unread>0 && <span className="ml-auto bg-amberbrand text-white text-xs font-bold rounded-full px-2 py-0.5" aria-label={`${unread} unread`}>{unread}</span>}</Link>
        <p className="text-[0.65rem] tracking-[0.18em] uppercase text-white/85 px-3 pt-4 pb-1">System</p>
        {isAdmin && <><Link className={linkCls} href="/admin/settings"><Settings size={17}/> Settings</Link><Link className={linkCls} href="/admin/settings/redirects"><ExternalLink size={17}/> Redirects</Link></>}
        {isAdmin && <Link className={linkCls} href="/admin/users"><UserCog size={17}/> Users</Link>}
        {isAdmin && <Link className={linkCls} href="/admin/audit"><ScrollText size={17}/> Audit log</Link>}
        {isAdmin && <Link className={linkCls} href="/admin/export-import"><Download size={17}/> Export / Import</Link>}
        <Link className={linkCls} href="/admin/profile"><UserCog size={17}/> My profile &amp; sessions</Link>
      </nav>
      <div className="p-4 border-t border-white/10 text-sm text-white/85"><p className="text-white font-medium truncate">{r.user.name}</p><p className="truncate">{r.user.email}</p></div>
    </aside>
    <div className="min-w-0">
      <div className="bg-white border-b border-line sticky top-0 z-30"><div className="px-5 py-3 flex flex-wrap items-center gap-3 justify-between"><p className="text-sm text-muted">Signed in as <strong className="text-ink">{r.user.email}</strong> ({r.user.role})</p><div className="flex items-center gap-2"><a href="/" target="_blank" rel="noreferrer" className="btn-secondary !py-2 !px-3 text-sm min-h-[40px]"><ExternalLink size={15}/> View site</a><form action={logoutAction}><button className="btn-secondary !py-2 !px-3 text-sm min-h-[40px]"><LogOut size={15}/> Sign out</button></form></div></div>
      {demo && <div className="bg-amberbrand text-white text-sm px-5 py-2 flex flex-wrap gap-3 items-center justify-between"><span><strong>Demo mode</strong> — data resets daily. Login: admin@meridian-group.example / MeridianDemo2026!</span>{isAdmin && <form action={resetDemoAction}><button className="underline font-semibold">Reset demo data now</button></form>}</div>}
      </div>
      <main className="p-5 md:p-8" id="main">{children}</main>
    </div>
  </div>);
}
