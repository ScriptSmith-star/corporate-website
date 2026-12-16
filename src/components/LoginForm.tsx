"use client";
import { useActionState } from "react"; import { loginAction } from "@/app/admin/actions"; import Link from "next/link";
export default function LoginForm({demo}:{demo:boolean}){
  const [state,action,pending]=useActionState(loginAction as any,{} as any);
  return (<main className="min-h-screen grid place-items-center p-5"><div className="w-full max-w-md bg-white border border-line rounded-[20px] p-8 shadow-sm">
  <div className="flex items-center gap-3"><svg width="40" height="40" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="12" fill="#12263F"/><path d="M14 44V20l18 16 18-16v24" fill="none" stroke="#FAF8F4" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><div><p className="font-serif text-xl text-ink leading-tight">Meridian Admin</p><p className="text-sm text-muted">Sign in to manage content</p></div></div>
  {state?.error && <div role="alert" className="mt-6 bg-red-50 border border-red-200 text-red-900 rounded-xl p-4 text-sm">{state.error}</div>}
  <form action={action} className="mt-6 space-y-4" noValidate>
    <div><label htmlFor="email" className="block font-semibold text-ink mb-1.5">Email address</label><input id="email" name="email" type="email" autoComplete="username" required className="field"/></div>
    <div><label htmlFor="password" className="block font-semibold text-ink mb-1.5">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required className="field"/></div>
    <button disabled={pending} className="btn-primary w-full justify-center disabled:opacity-60">{pending?"Signing in…":"Sign in"}</button>
  </form>
  {demo && <div className="mt-6 bg-paper border border-line rounded-xl p-4 text-sm text-muted"><p className="font-semibold text-ink">Demo credentials (DEMO_MODE)</p><p className="mt-1">Admin: <code>admin@meridian-group.example</code> · <code>MeridianDemo2026!</code><br/>Editor: <code>editor@meridian-group.example</code> · <code>MeridianEditor2026!</code></p><p className="mt-2 text-xs">Demo — data resets daily. This is a fictional project.</p></div>}
  <p className="text-center text-sm mt-5"><Link href="/" className="text-tealdark underline">← Back to website</Link></p>
  </div></main>);
}
