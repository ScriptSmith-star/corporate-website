"use client";
import { X } from "lucide-react";
export default function BannerClose(){
  return (<button type="button" aria-label="Dismiss announcement" className="p-2 -m-1" onClick={()=>{ try{ localStorage.setItem("meridian-banner-dismissed","1"); }catch{} document.querySelector(".meridian-banner")?.remove(); }}><X size={18}/></button>);
}
