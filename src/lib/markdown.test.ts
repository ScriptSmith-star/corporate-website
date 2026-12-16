import { describe, it, expect } from "vitest"; import { renderMarkdown } from "./markdown";
const corpus=[
  ["script tag","Hello <script>alert(1)</script> world"],
  ["javascript url","[click](javascript:alert(1))"],
  ["onerror img",'<img src="x" onerror="alert(1)"> hello'],
  ["svg trick","<svg onload=alert(1)><circle/></svg> text"],
  ["data href","[x](data:text/html,<script>alert(1)</script>)"],
  ["iframe","<iframe src=\"https://evil.example\"></iframe> hi"],
  ["event handler","<div onclick=\"alert(1)\">hi</div>"],
];
describe("markdown sanitizer XSS corpus",()=>{
  for(const [name,md] of corpus){ it(`neutralises ${name}`,async()=>{ const html=await renderMarkdown(md); expect(html).not.toContain("<script"); expect(html).not.toContain("javascript:"); expect(html).not.toContain("onerror"); expect(html).not.toContain("<svg"); expect(html).not.toContain("<iframe"); expect(html).not.toContain("onclick"); expect(html).not.toContain("data:text/html"); }); }
  it("renders headings, lists, tables and safe links",async()=>{ const html=await renderMarkdown("## Hello\n\n- one\n- two\n\n[site](https://example.com)\n\n| A | B |\n|---|---|\n| 1 | 2 |"); expect(html).toContain("<h2"); expect(html).toContain('href="https://example.com"'); expect(html).toContain("<table"); });
  it("external links get noopener",async()=>{ const html=await renderMarkdown("[x](https://example.com)"); expect(html).toContain("noopener"); });
});
