import fs from "fs"; import path from "path"; import { uploadsDir } from "@/lib/media";
const MIME:any={".svg":"image/svg+xml",".jpg":"image/jpeg",".jpeg":"image/jpeg",".png":"image/png",".webp":"image/webp",".avif":"image/avif",".gif":"image/gif"};
export async function GET(_req:Request,{params}:{params:Promise<{filename:string}>}){
  const {filename}=await params; const safe=path.basename(decodeURIComponent(filename));
  const dir=path.resolve(uploadsDir()); const full=path.join(dir,safe);
  if(!full.startsWith(dir)) return new Response("Not found",{status:404});
  if(!fs.existsSync(full)) return new Response("Not found",{status:404});
  const ext=path.extname(safe).toLowerCase(); const type=MIME[ext]||"application/octet-stream";
  const buf=fs.readFileSync(full);
  return new Response(buf,{headers:{"Content-Type":type,"Cache-Control":"public, max-age=31536000, immutable","X-Content-Type-Options":"nosniff"}});
}
