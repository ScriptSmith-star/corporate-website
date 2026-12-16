import { notFound } from "next/navigation"; import { eq } from "drizzle-orm"; import { getDb } from "@/db"; import { services, posts, caseStudies, pages } from "@/db/schema"; import { verifyPreview } from "@/lib/auth"; import { renderMarkdown } from "@/lib/markdown"; import { buildMetadata } from "@/lib/seo";
export async function generateMetadata(){ return buildMetadata({title:"Preview",noindex:true,path:"/preview"}); }
const TABLES:any={service:services,post:posts,case:caseStudies,page:pages,services:services,posts:posts};
export default async function PreviewPage({params,searchParams}:{params:Promise<{type:string,id:string}>,searchParams:Promise<{token?:string}>}){
  const {type,id}=await params; const sp=await searchParams; const token=sp.token||""; const numId=Number(id);
  if(!verifyPreview(type,numId,token)) notFound();
  const table=TABLES[type]; if(!table) notFound();
  const db=getDb(); const rows=await db.select().from(table).where(eq(table.id,numId)).limit(1); if(!rows.length) notFound(); const row=rows[0];
  const title=row.title||row.slug; const body=row.body||row.challenge||"";
  const html=await renderMarkdown(body);
  return (<div><div className="bg-amberbrand text-white text-center py-2.5 text-sm font-semibold" role="status">Preview — this content is {row.status||"draft"} and not live. · <a className="underline" href="/admin">Back to admin</a></div><main className="container-x py-10 max-w-[800px]"><p className="text-xs uppercase tracking-widest text-muted">Preview · {type} #{numId}</p><h1 className="font-serif text-4xl text-ink font-semibold mt-3">{title}</h1><div className="prose-meridian mt-8" dangerouslySetInnerHTML={{__html:html}}/></main></div>);
}
