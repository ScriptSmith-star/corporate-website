import { describe, it, expect } from "vitest"; import { slugify, uniqueSlug, detectLoop, normalizePath, readingMinutes, escapeHtml } from "./utils";
describe("slugify",()=>{
  it("transliterates and hyphenates",()=>{ expect(slugify("Héllo Wörld! 2026")).toBe("hello-world-2026"); });
  it("falls back for empty",()=>{ expect(slugify("!!!")).toBe("item"); });
  it("uniqueSlug suffixes collisions",()=>{ expect(uniqueSlug("a",["a","a-2"])).toBe("a-3"); expect(uniqueSlug("a",["a"],"a")).toBe("a"); });
});
describe("redirect loops",()=>{
  const rs=[{fromPath:"/a",toPath:"/b"},{fromPath:"/b",toPath:"/c"}];
  it("detects direct loop",()=>{ expect(detectLoop("/c","/a",rs)).toBe(true); });
  it("allows acyclic",()=>{ expect(detectLoop("/x","/a",rs)).toBe(false); });
  it("normalizes slashes",()=>{ expect(normalizePath("old/")).toBe("/old"); expect(normalizePath("/")).toBe("/"); });
});
describe("misc utils",()=>{
  it("reading minutes min 1",()=>{ expect(readingMinutes("")).toBe(1); expect(readingMinutes("word ".repeat(400))).toBe(2); });
  it("escapeHtml escapes tags",()=>{ expect(escapeHtml("<script>")).toBe("&lt;script&gt;"); });
});
