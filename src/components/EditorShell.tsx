"use client";
import { useEffect, useRef, useState, useTransition } from "react"; import { autosaveAction } from "@/app/admin/actions";
export default function EditorShell({entity,children,initialId,status}:{entity:string,children:React.ReactNode,initialId?:number|null,status?:string}){
  const formRef=useRef<HTMLFormElement>(null); const [dirty,setDirty]=useState(false); const [savedAt,setSavedAt]=useState<string|null>(null); const [pending,start]=useTransition();
  useEffect(()=>{ function h(e:BeforeUnloadEvent){ if(dirty){ e.preventDefault(); e.returnValue=""; } } window.addEventListener("beforeunload",h); return ()=>window.removeEventListener("beforeunload",h); },[dirty]);
  useEffect(()=>{ if(status!=="draft" && status!==undefined) return; const t=setInterval(async()=>{ if(!dirty||!formRef.current) return; const fd=new FormData(formRef.current); const data:Record<string,string>={}; fd.forEach((v,k)=>{ data[k]=String(v); }); data["_entity"]=entity; if(initialId) data["id"]=String(initialId); const res:any=await autosaveAction(entity,data); if(res.ok){ setSavedAt(res.savedAt); setDirty(false); } },20000); return ()=>clearInterval(t); },[dirty,status,entity,initialId]);
  return (<form ref={formRef} action={undefined} onChange={()=>setDirty(true)} onInput={()=>setDirty(true)} id="entity-form">
    <p className="text-sm text-muted mb-4" aria-live="polite">{dirty?"Unsaved changes…":savedAt?`Draft saved ${savedAt}`:""} {status==="draft"&&"· Autosaves drafts every 20s"}</p>
    {children}
  </form>);
}
