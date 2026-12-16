import BannerClose from "@/components/BannerClose";
export default function Banner({enabled,text}:{enabled:boolean;text:string}){
  if(!enabled) return null;
  return (<div className="meridian-banner bg-amberbrand text-white" role="region" aria-label="Announcement"><div className="container-x flex items-center gap-3 py-2.5 text-sm"><p className="flex-1">{text}</p><BannerClose/></div></div>);
}
