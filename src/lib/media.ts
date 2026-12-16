import sharp from "sharp"; import fs from "fs"; import path from "path"; import crypto from "crypto";
export function dataDir(){ const d=process.env.DATA_DIR||"./data"; fs.mkdirSync(path.join(d,"uploads"),{recursive:true}); return d; }
export function uploadsDir(){ return path.join(dataDir(),"uploads"); }
const MAGIC:{mime:string,check:(b:Buffer)=>boolean}[]=[
  {mime:"image/jpeg",check:b=>b[0]===0xFF&&b[1]===0xD8},
  {mime:"image/png",check:b=>b[0]===0x89&&b[1]===0x50&&b[2]===0x4E},
  {mime:"image/webp",check:b=>b.slice(0,4).toString()==="RIFF"&&b.slice(8,12).toString()==="WEBP"},
  {mime:"image/avif",check:b=>b.slice(4,12).toString().includes("avif")||b.slice(4,8).toString()==="ftyp"},
];
export function detectMime(buf:Buffer){ for(const m of MAGIC) if(m.check(buf)) return m.mime; return null; }
export function sanitizeFilename(name:string){ return name.replace(/[^a-zA-Z0-9._-]/g,"-").replace(/\.\.+$/,"").slice(0,100)||"file"; }
export async function processUpload(buffer:Buffer, originalName:string, demoMode=false){
  const max=demoMode?2*1024*1024:5*1024*1024;
  if(buffer.length>max) throw new Error(`File too large. Maximum ${demoMode?2:5} MB.`);
  const mime=detectMime(buffer); if(!mime) throw new Error("Only JPEG, PNG, WebP and AVIF images are allowed. SVG is not accepted.");
  let meta:any; try{ meta=await sharp(buffer).metadata(); }catch{ throw new Error("Could not read that image file."); }
  if((meta.width||0)>8000||(meta.height||0)>8000) throw new Error("Image dimensions too large (max 8000px).");
  const id=crypto.randomBytes(8).toString("hex");
  const ext=mime==="image/jpeg"?".jpg":mime==="image/png"?".png":mime==="image/webp"?".webp":".avif";
  const filename=`${id}${ext}`;
  const dir=uploadsDir(); await fs.promises.mkdir(dir,{recursive:true});
  // strip EXIF via sharp rotate + webp conversion for original? Keep processed webp as main? Store original processed (strip metadata)
  const processed=await sharp(buffer).rotate().withMetadata({orientation:undefined} as any).toBuffer().catch(()=>buffer);
  // Actually sharp by default strips metadata unless withMetadata; above withMetadata may keep exif? redo:
  const clean=await sharp(buffer).rotate().toBuffer();
  await fs.promises.writeFile(path.join(dir,filename),clean);
  const variants:any={};
  for(const w of [480,960,1600]){
    if(meta.width && meta.width>w){
      const vname=`${id}-${w}.webp`;
      await sharp(buffer).rotate().resize({width:w}).webp({quality:82}).toFile(path.join(dir,vname));
      variants[w]=vname;
    }
  }
  return {filename,mime,width:meta.width||null,height:meta.height||null,bytes:clean.length,variants,originalName:sanitizeFilename(originalName)};
}
export function resolveMediaPath(filename:string){
  const safe=path.basename(filename);
  const full=path.join(uploadsDir(),safe);
  if(!full.startsWith(path.resolve(uploadsDir()))) throw new Error("Invalid path");
  return full;
}
