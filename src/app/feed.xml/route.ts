import { publishedPosts } from "@/lib/queries"; import { requestBaseUrl } from "@/lib/env"; import { escapeHtml } from "@/lib/utils";
export const revalidate=3600;
export async function GET(){ const {posts}=await publishedPosts({perPage:20}); const base=await requestBaseUrl();
 const items=posts.map((p:any)=>`<item><title>${escapeHtml(p.title)}</title><link>${base}/insights/${p.slug}</link><guid>${base}/insights/${p.slug}</guid><description>${escapeHtml(p.excerpt||"")}</description><pubDate>${new Date(p.publishedAt||Date.now()).toUTCString()}</pubDate></item>`).join("\n");
 const xml=`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Meridian Consulting Group — Insights</title><link>${base}/insights</link><description>Practical writing on strategy, operations and technology. Fictional demo project.</description><language>en</language>\n${items}\n</channel></rss>`;
 return new Response(xml,{headers:{"Content-Type":"application/rss+xml; charset=utf-8","Cache-Control":"public, max-age=3600"}}); }
