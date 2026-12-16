"use client";
import { useState } from "react"; import { Link2, Check } from "lucide-react";
export default function CopyLink(){ const [done,setDone]=useState(false); return (<button type="button" className="btn-secondary !py-2.5" onClick={async()=>{ try{ await navigator.clipboard.writeText(window.location.href); setDone(true); setTimeout(()=>setDone(false),2000);}catch{} }}>{done?<Check size={16}/>:<Link2 size={16}/>} {done?"Link copied":"Copy link"}</button>); }
