"use client";
import { useEffect, useRef, useState } from "react";
export default function MarkdownEditor({name,defaultValue,label}:{name:string,defaultValue?:string,label:string}){
  const ref=useRef<HTMLTextAreaElement>(null); const [preview,setPreview]=useState(""); const [show,setShow]=useState(false); const [wordCount,setWordCount]=useState(0);
  const timer=useRef<any>(null);
  async function render(val:string){ try{ const {renderMarkdown}=await import("@/lib/markdown"); const html=await renderMarkdown(val); setPreview(html); }catch{ setPreview("<p>Preview unavailable</p>"); } }
  useEffect(()=>{ const v=defaultValue||""; setWordCount(v.trim()?v.trim().split(/\s+/).length:0); if(v) render(v); },[]);
  function wrap(before:string,after=""){ const el=ref.current; if(!el) return; const start=el.selectionStart||0,end=el.selectionEnd||0; const sel=el.value.slice(start,end)||"text"; const nv=el.value.slice(0,start)+before+sel+after+el.value.slice(end); el.value=nv; el.focus(); setWordCount(nv.trim().split(/\s+/).filter(Boolean).length); }
  function linePrefix(p:string){ const el=ref.current; if(!el) return; const start=el.selectionStart||0; const lineStart=el.value.lastIndexOf("\n",start-1)+1; el.value=el.value.slice(0,lineStart)+p+el.value.slice(lineStart); el.focus(); }
  return (<div><div className="flex flex-wrap items-center gap-1.5 mb-2" role="toolbar" aria-label="Markdown formatting">
    {[["B","bold","**","**"],["I","italic","_","_"],["H2","heading 2","## ",""],["Link","link","[", "](https://)"],["List","bullet list","- ",""],["Quote","quote","> ",""],["Code","code","`","`"]].map(([label,tip,b,a])=>(
      <button key={tip} type="button" title={tip} aria-label={tip} onClick={()=> b.startsWith("##")||b.startsWith("-")||b.startsWith(">")?linePrefix(b):wrap(b,a)} className="px-2.5 py-1.5 text-sm border border-line rounded-lg bg-white hover:border-tealbrand font-medium min-h-[36px]">{label}</button>))}
    <button type="button" onClick={()=>wrap("![Alt text here](/media/)")} className="px-2.5 py-1.5 text-sm border border-line rounded-lg bg-white hover:border-tealbrand min-h-[36px]">Image</button>
    <button type="button" onClick={()=>linePrefix("| Col | Col |\n|---|---| \n| Cell | Cell |\n")} className="px-2.5 py-1.5 text-sm border border-line rounded-lg bg-white hover:border-tealbrand min-h-[36px]">Table</button>
    <button type="button" aria-pressed={show} onClick={async()=>{ setShow(!show); if(!show) await render(ref.current?.value||""); }} className="ml-auto px-3 py-1.5 text-sm rounded-lg bg-navy text-white min-h-[36px]">{show?"Hide preview":"Preview"}</button>
  </div>
  <label htmlFor={`md-${name}`} className="block font-semibold text-ink mb-1.5 text-sm">{label}</label>
  <textarea ref={ref} id={`md-${name}`} name={name} defaultValue={defaultValue} rows={16} className="field font-mono !text-[0.9rem] leading-relaxed" onChange={(e)=>{ setWordCount(e.target.value.trim()?e.target.value.trim().split(/\s+/).length:0); clearTimeout(timer.current); timer.current=setTimeout(()=>render(e.target.value),600); }} />
  <p className="text-xs text-muted mt-1.5" aria-live="polite">{wordCount} words · ~{Math.max(1,Math.round(wordCount/200))} min read · HTML is sanitised — scripts and unsafe links are stripped.</p>
  {show && <div className="mt-3 border border-line rounded-xl bg-paper p-5"><p className="text-xs font-bold tracking-widest uppercase text-muted mb-3">Live preview (sanitised)</p><div className="prose-meridian" dangerouslySetInnerHTML={{__html:preview}}/></div>}
  </div>);
}
