import { unified } from "unified"; import remarkParse from "remark-parse"; import remarkGfm from "remark-gfm"; import remarkRehype from "remark-rehype"; import rehypeSanitize, { defaultSchema } from "rehype-sanitize"; import rehypeSlug from "rehype-slug"; import rehypeAutolink from "rehype-autolink-headings"; import rehypeStringify from "rehype-stringify";
// Explicit allow-list extending default but stripping dangerous attrs
const schema:any = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames||[]),"h1","h2","h3","h4","img","figure","figcaption","table","thead","tbody","tr","th","td","input"],
  attributes: {
    ...(defaultSchema.attributes||{}),
    a: ["href", ["rel","noopener","noreferrer"]],
    img: ["src","alt","width","height","loading"],
    th: ["align"], td: ["align"],
    h2:["id"], h3:["id"], h4:["id"], h1:["id"],
  },
  protocols: { ...(defaultSchema.protocols||{}), href:["http","https","mailto","#"], src:["http","https","data"] },
};
// Remove data: for href explicitly, src data images limited handled by sanitize? Keep src http/https only by overriding
schema.protocols.src=["http","https"];

function rehypeDemoteH1(){ return (tree:any)=>{ const walk=(node:any)=>{ if(node.tagName==="h1") node.tagName="h2"; (node.children||[]).forEach(walk); }; walk(tree); }; }
function rehypeExternalRel(){ return (tree:any)=>{ const walk=(node:any)=>{ if(node.tagName==="a"){ const href=node.properties?.href||""; if(typeof href==="string" && /^https?:\/\//.test(href)){ node.properties.rel=["noopener","noreferrer"]; } } (node.children||[]).forEach(walk); }; walk(tree); }; }

export async function renderMarkdown(md:string):Promise<string>{
  if(!md) return "";
  const file = await unified().use(remarkParse).use(remarkGfm).use(remarkRehype,{allowDangerousHtml:false}).use(rehypeSanitize,schema).use(rehypeExternalRel).use(rehypeDemoteH1).use(rehypeSlug).use(rehypeAutolink,{behavior:"wrap"}).use(rehypeStringify).process(md);
  return String(file);
}
export function stripMarkdown(md:string){ return (md||"").replace(/[#>*_`~\[\]()!|-]/g," ").replace(/\s+/g," ").trim(); }
export function extractToc(md:string){
  const lines=(md||"").split("\n"); const toc:{level:number,text:string,id:string}[]=[];
  for(const l of lines){ const m=l.match(/^(#{2,3})\s+(.+)$/); if(m){ const text=m[2].replace(/[*_`]/g,"").trim(); const id=text.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""); toc.push({level:m[1].length,text,id}); } }
  return toc;
}
