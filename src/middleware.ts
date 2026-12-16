import { NextRequest, NextResponse } from "next/server";
export function middleware(req:NextRequest){
  const {pathname}=req.nextUrl;
  const res=NextResponse.next();
  res.headers.set("x-pathname",pathname);
  if(pathname.startsWith("/admin") && !pathname.startsWith("/admin/login")){
    const token=req.cookies.get("meridian_session")?.value;
    if(!token){ const url=req.nextUrl.clone(); url.pathname="/admin/login"; url.searchParams.set("next",pathname); return NextResponse.redirect(url); }
  }
  return res;
}
export const config={matcher:["/((?!_next/static|_next/image|favicon.ico|media/).*)"]};
