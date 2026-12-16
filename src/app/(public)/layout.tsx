import Header from "@/components/Header"; import SmoothScroll from "@/components/SmoothScroll"; import Footer from "@/components/Footer"; import Banner from "@/components/Banner"; import { publishedServices } from "@/lib/queries"; import { getAllSettings } from "@/lib/settings"; import { orgJsonLd, jsonLdScript } from "@/lib/seo"; import { requestBaseUrl } from "@/lib/env";
export const revalidate=3600;
export default async function PublicLayout({children}:{children:React.ReactNode}){
  const services=await publishedServices().catch(()=>[]); const all=await getAllSettings().catch(()=>({} as any));
  const base=await requestBaseUrl(); const nav=all.nav?.length?all.nav:[{label:"Services",href:"/services"},{label:"Case studies",href:"/case-studies"},{label:"Insights",href:"/insights"},{label:"About",href:"/about"},{label:"Careers",href:"/careers"}];
  return (<div className="min-h-screen flex flex-col">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLdScript(orgJsonLd(base))}}/>
    <SmoothScroll/><Banner enabled={!!all.banner?.enabled} text={all.banner?.text||"Fictional demo project — Meridian Consulting Group is not a real firm."}/>
    <Header services={services} nav={nav}/>
    <main id="main" className="flex-1">{children}</main>
    <Footer services={services} contact={all.contact} offices={all.offices}/>
  </div>);
}
