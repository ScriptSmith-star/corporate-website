import { redirect } from "next/navigation"; import { getCurrentUser } from "@/lib/auth"; import { getAllSettings } from "@/lib/settings"; import { saveSiteSettingsAction, saveSettingsAction } from "../actions"; import { isDemo } from "@/lib/env";
export const dynamic="force-dynamic";
export default async function SettingsPage({searchParams}:{searchParams:Promise<{saved?:string,error?:string}>}){
  const sp=await searchParams; const r=await getCurrentUser(); if(!r) redirect("/admin/login"); if(r.user.role!=="admin") redirect("/admin?error=admin-only");
  const all=await getAllSettings(); const demo=isDemo();
  return (<div><h1 className="font-serif text-3xl text-ink font-semibold">Settings</h1><p className="text-muted mt-2">Site-wide content. Changes revalidate the public site immediately.{demo&&" In demo mode most settings still save (except user/import locks) so you can try them."}</p>
  {sp.saved && <p role="status" className="mt-4 bg-green-50 border border-green-200 text-green-900 rounded-xl p-4">Saved: {sp.saved}</p>}{sp.error && <p role="alert" className="mt-4 bg-red-50 border border-red-200 text-red-900 rounded-xl p-4">{sp.error}</p>}
  <div className="grid lg:grid-cols-2 gap-6 mt-6 items-start">
    <form action={saveSiteSettingsAction} className="bg-white border border-line rounded-2xl p-6 space-y-4"><input type="hidden" name="_group" value="site"/><h2 className="font-serif text-xl font-semibold">General — site &amp; banner</h2>
      <div><label htmlFor="s-name" className="block text-sm font-semibold mb-1">Site name</label><input id="s-name" name="name" defaultValue={all.site?.name||""} className="field"/></div>
      <div><label htmlFor="s-tag" className="block text-sm font-semibold mb-1">Tagline</label><input id="s-tag" name="tagline" defaultValue={all.site?.tagline||""} className="field"/></div>
      <button className="btn-primary !py-2.5">Save general</button></form>
    <form action={saveSiteSettingsAction} className="bg-white border border-line rounded-2xl p-6 space-y-4"><input type="hidden" name="_group" value="banner"/><h2 className="font-serif text-xl font-semibold">Announcement banner</h2>
      <label className="flex gap-2.5 items-center"><input type="checkbox" name="enabled" defaultChecked={!!all.banner?.enabled} className="w-5 h-5 accent-[#0F766E]"/> Show banner</label>
      <div><label htmlFor="b-text" className="block text-sm font-semibold mb-1">Banner text</label><textarea id="b-text" name="text" defaultValue={all.banner?.text||""} rows={3} className="field"/></div>
      <button className="btn-primary !py-2.5">Save banner</button></form>
    <form action={saveSiteSettingsAction} className="bg-white border border-line rounded-2xl p-6 space-y-4"><input type="hidden" name="_group" value="contact"/><h2 className="font-serif text-xl font-semibold">Contact details</h2>
      {(["email","phone","address","hours"] as const).map(k=>(<div key={k}><label htmlFor={`c-${k}`} className="block text-sm font-semibold mb-1 capitalize">{k}</label><input id={`c-${k}`} name={k} defaultValue={all.contact?.[k]||""} className="field"/></div>))}
      <button className="btn-primary !py-2.5">Save contact</button></form>
    <form action={saveSettingsAction} className="bg-white border border-line rounded-2xl p-6 space-y-4"><input type="hidden" name="_key" value="nav"/><h2 className="font-serif text-xl font-semibold">Navigation (JSON)</h2><p className="text-sm text-muted">Array of {"{label, href}"}. Validated server-side; hrefs should start with /.</p>
      <label htmlFor="navv" className="sr-only">Navigation JSON</label><textarea id="navv" name="value" rows={7} defaultValue={JSON.stringify(all.nav||[],null,2)} className="field font-mono !text-sm"/>
      <button className="btn-primary !py-2.5">Save navigation</button></form>
    <form action={saveSettingsAction} className="bg-white border border-line rounded-2xl p-6 space-y-4"><input type="hidden" name="_key" value="seoDefaults"/><h2 className="font-serif text-xl font-semibold">SEO defaults (JSON)</h2><p className="text-sm text-muted">titleTemplate uses %s. ogMediaId is a media ID or null.</p>
      <label htmlFor="seov" className="sr-only">SEO defaults JSON</label><textarea id="seov" name="value" rows={6} defaultValue={JSON.stringify(all.seoDefaults||{},null,2)} className="field font-mono !text-sm"/>
      <button className="btn-primary !py-2.5">Save SEO defaults</button></form>
    <form action={saveSettingsAction} className="bg-white border border-line rounded-2xl p-6 space-y-4"><input type="hidden" name="_key" value="offices"/><h2 className="font-serif text-xl font-semibold">Offices (JSON array)</h2>
      <label htmlFor="offv" className="sr-only">Offices JSON</label><textarea id="offv" name="value" rows={7} defaultValue={JSON.stringify(all.offices||[],null,2)} className="field font-mono !text-sm"/>
      <button className="btn-primary !py-2.5">Save offices</button></form>
    <form action={saveSettingsAction} className="bg-white border border-line rounded-2xl p-6 space-y-4"><input type="hidden" name="_key" value="home"/><h2 className="font-serif text-xl font-semibold">Home page (JSON)</h2><p className="text-sm text-muted">heroTitle, heroSub, stats[], approach[].</p>
      <label htmlFor="homev" className="sr-only">Home JSON</label><textarea id="homev" name="value" rows={10} defaultValue={JSON.stringify(all.home||{},null,2)} className="field font-mono !text-sm"/>
      <button className="btn-primary !py-2.5">Save home</button></form>
  </div></div>);
}
