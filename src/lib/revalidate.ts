import { revalidateTag } from "next/cache";
export function revalidateContent(tags:string[]){ tags.forEach(t=>{ try{ revalidateTag(t); }catch{} }); }
