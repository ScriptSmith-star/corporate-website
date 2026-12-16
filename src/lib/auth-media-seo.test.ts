import { describe, it, expect, beforeAll } from "vitest"; import { hashPassword, verifyPassword, tokenHash, signPreview, verifyPreview } from "./auth"; import { detectMime } from "./media"; import { seoIssues, jsonLdScript, orgJsonLd } from "./seo"; import { isVisible } from "./queries";
beforeAll(()=>{ process.env.SESSION_SECRET="test-secret-for-vitest-only"; delete (globalThis as any).__secret; });
describe("password hashing",()=>{
  it("hashes and verifies",async()=>{ const h=await hashPassword("CorrectHorse2026!"); expect(h).not.toContain("CorrectHorse"); expect(await verifyPassword(h,"CorrectHorse2026!")).toBe(true); expect(await verifyPassword(h,"wrong")).toBe(false); });
  it("token hash is deterministic sha256 and not the token",()=>{ expect(tokenHash("abc")).toHaveLength(64); expect(tokenHash("abc")).not.toBe("abc"); });
});
describe("preview tokens",()=>{
  it("signs and verifies, rejects tamper/expiry",()=>{ const t=signPreview("post",42); expect(verifyPreview("post",42,t)).toBe(true); expect(verifyPreview("post",43,t)).toBe(false); expect(verifyPreview("post",42,"123.bad")).toBe(false); expect(verifyPreview("post",42,`${Date.now()-1000}.deadbeef`)).toBe(false); });
});
describe("media magic bytes",()=>{
  it("detects jpeg/png/webp",()=>{ expect(detectMime(Buffer.from([0xFF,0xD8,0xFF,0]))).toBe("image/jpeg"); expect(detectMime(Buffer.from([0x89,0x50,0x4E,0x47]))).toBe("image/png"); const webp=Buffer.concat([Buffer.from("RIFF"),Buffer.alloc(4),Buffer.from("WEBP")]); expect(detectMime(webp)).toBe("image/webp"); });
  it("rejects svg and text",()=>{ expect(detectMime(Buffer.from("<svg xmlns='x'></svg>"))).toBeNull(); expect(detectMime(Buffer.from("hello"))).toBeNull(); });
});
describe("seo helpers",()=>{
  it("flags long titles and missing descriptions",()=>{ const issues=seoIssues({title:"x".repeat(80),seo:{}}); expect(issues.some(i=>i.includes("80 chars"))).toBe(true); expect(issues.some(i=>i.includes("Meta description"))).toBe(true); });
  it("escapes < in JSON-LD",()=>{ expect(jsonLdScript({x:"<script>"})).not.toContain("<script>"); expect(jsonLdScript({x:"<"})).toContain("\\u003c"); });
  it("org JSON-LD has SearchAction",()=>{ const j:any=orgJsonLd(); expect(JSON.stringify(j)).toContain("SearchAction"); });
});
describe("visibility rule",()=>{
  it("draft/scheduled-future/archived never visible; scheduled-due visible",()=>{ expect(isVisible("draft")).toBe(false); expect(isVisible("archived")).toBe(false); expect(isVisible("scheduled",new Date(Date.now()+86400000).toISOString())).toBe(false); expect(isVisible("scheduled",new Date(Date.now()-1000).toISOString())).toBe(true); expect(isVisible("published")).toBe(true); });
});
