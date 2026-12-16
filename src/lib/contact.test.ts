import { describe, it, expect } from "vitest"; import { contactSchema } from "./contact-schema"; import { checkRateLimit, countUrls, processContact } from "./contact-service";
const valid={name:"Jo Smith",email:"jo@example.com",topic:"general",message:"Hello, I would like to talk about our operations.",consent:true};
describe("contact schema",()=>{
  it("accepts valid",()=>{ expect(contactSchema.safeParse(valid).success).toBe(true); });
  it("rejects bad email with human copy",()=>{ const r=contactSchema.safeParse({...valid,email:"not-an-email"}); expect(r.success).toBe(false); if(!r.success) expect(r.error.issues[0].message).toContain("missing @"); });
  it("rejects short message and missing consent",()=>{ expect(contactSchema.safeParse({...valid,message:"hi"}).success).toBe(false); expect(contactSchema.safeParse({...valid,consent:undefined}).success).toBe(false); });
});
describe("anti-spam helpers",()=>{
  it("counts urls",()=>{ expect(countUrls("see https://a.example and www.b.example ok")).toBe(2); });
  it("rate limits after 5",()=>{ const key="test-key-"+Math.random(); for(let i=0;i<5;i++) expect(checkRateLimit(key).allowed).toBe(true); expect(checkRateLimit(key).allowed).toBe(false); });
  it("honeypot silently succeeds without storing",async()=>{ const res:any=await processContact({...valid,website:"spammy"},{ip:"1.2.3.4",ua:"test"}); expect(res.ok).toBe(true); expect(res.silent).toBe(true); });
  it("too-fast submit silently succeeds",async()=>{ const res:any=await processContact({...valid,startedAt:String(Date.now())},{ip:"1.2.3.4",ua:"test"}); expect(res.ok).toBe(true); expect(res.silent).toBe(true); });
  it("too many urls rejected",async()=>{ const res:any=await processContact({...valid,message:"x ".repeat(10)+" https://a.example https://b.example https://c.example"},{ip:"5.5.5.5",ua:"t2-"+Math.random()}); expect(res.ok).toBe(false); });
  it("origin mismatch rejected",async()=>{ const res:any=await processContact(valid,{ip:"9.9.9.9",ua:"test",origin:"https://evil.example",host:"localhost:3000"}); expect(res.ok).toBe(false); });
});
