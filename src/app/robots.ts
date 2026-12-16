import type { MetadataRoute } from "next"; import { requestBaseUrl } from "@/lib/env"; import { allowIndexing } from "@/lib/env";
export default async function robots(): Promise<MetadataRoute.Robots> { const base=await requestBaseUrl();
  if(!allowIndexing()) return { rules:{userAgent:"*",disallow:"/"}, sitemap:`${base}/sitemap.xml` };
  return { rules:{userAgent:"*",disallow:["/admin","/api","/preview","/search","/contact/thanks"]}, sitemap:`${base}/sitemap.xml` };
}
