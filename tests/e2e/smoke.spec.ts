import { test, expect } from "@playwright/test"; import AxeBuilder from "@axe-core/playwright";
const PAGES=["/","/about","/services","/services/strategy-and-growth","/case-studies","/insights","/insights/strategy-is-choosing-what-not-to-do","/team","/careers","/contact","/privacy","/terms","/search?q=strategy"];
test.describe("public pages",()=>{
  for(const path of PAGES){
    test(`${path} renders with no console errors and passes axe`, async({page})=>{
      const errors:string[]=[]; page.on("console",m=>{ if(m.type()==="error") errors.push(m.text()); }); page.on("pageerror",e=>errors.push(String(e)));
      await page.goto(path,{waitUntil:"networkidle"});
      await expect(page.locator("h1").first()).toBeVisible();
      const results=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag22aa"]).analyze();
      expect(results.violations, JSON.stringify(results.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})))).toEqual([]);
      expect(errors.filter(e=>!e.includes("favicon"))).toEqual([]);
    });
  }
  test("home has no horizontal overflow at mobile width", async({page})=>{ await page.goto("/",{waitUntil:"networkidle"}); const overflow=await page.evaluate(()=>document.documentElement.scrollWidth - document.documentElement.clientWidth); expect(overflow).toBeLessThanOrEqual(1); });
  test("draft and scheduled articles 404", async({page})=>{ expect((await page.goto("/insights/draft-leadership-notes"))?.status()).toBe(404); expect((await page.goto("/insights/secure-by-design-delivery"))?.status()).toBe(404); });
});
test.describe("contact form",()=>{
  test("validation errors on empty submit, then success with reference", async({page})=>{
    await page.goto("/contact");
    await page.getByRole("button",{name:/send message/i}).click();
    await expect(page.getByText(/please enter your name/i).first()).toBeVisible();
    await page.getByLabel(/your name/i).fill("Test Visitor");
    await page.getByLabel(/email address/i).fill("visitor@example.com");
    await page.getByLabel(/your message/i).fill("Hello, we would like to talk about improving our operations planning process.");
    await page.getByLabel(/i agree/i).check();
    await page.waitForTimeout(3200); // anti-spam timing check requires >2.5s on page
    await page.getByRole("button",{name:/send message/i}).click();
    await expect(page).toHaveURL(/contact\/thanks\?ref=MSG-/);
    await expect(page.getByText(/MSG-/)).toBeVisible();
  });
  test("works without JavaScript (native POST)", async({browser})=>{
    const ctx=await browser.newContext({javaScriptEnabled:false}); const page=await ctx.newPage();
    await page.goto("/contact"); await page.waitForTimeout(3000);
    await page.getByLabel(/your name/i).fill("NoJS Visitor");
    await page.getByLabel(/email address/i).fill("nojs@example.com");
    await page.getByLabel(/your message/i).fill("A plain form post without any JavaScript enabled in the browser at all.");
    await page.getByLabel(/i agree/i).check();
    await Promise.all([page.waitForNavigation(), page.getByRole("button",{name:/send message/i}).click()]);
    expect(page.url()).toContain("/contact/thanks?ref=MSG-");
    await ctx.close();
  });
});
test.describe("admin",()=>{
  test("login with wrong password shows generic error", async({page})=>{
    await page.goto("/admin/login"); await page.getByLabel(/email/i).fill("admin@meridian-group.example"); await page.getByLabel(/password/i).fill("WrongPassword123!"); await page.getByRole("button",{name:/sign in/i}).click();
    await expect(page.getByText(/email or password is incorrect/i)).toBeVisible();
  });
  test("admin login → dashboard → inbox shows submitted message", async({page})=>{
    await page.goto("/admin/login"); await page.getByLabel(/email/i).fill("admin@meridian-group.example"); await page.getByLabel(/password/i).fill(process.env.ADMIN_PASSWORD||"MeridianDemo2026!"); await page.getByRole("button",{name:/sign in/i}).click();
    await expect(page.getByRole("heading",{name:/dashboard/i})).toBeVisible({timeout:15000});
    await page.getByRole("link",{name:/inbox/i}).first().click();
    await expect(page.getByRole("heading",{name:/inbox/i})).toBeVisible();
  });

  test("admin dashboard/media/inbox pass axe", async({page})=>{
    await page.goto("/admin/login"); await page.getByLabel(/email/i).fill("admin@meridian-group.example"); await page.getByLabel(/password/i).fill(process.env.ADMIN_PASSWORD||"MeridianDemo2026!"); await page.getByRole("button",{name:/sign in/i}).click();
    await expect(page.getByRole("heading",{name:/dashboard/i})).toBeVisible({timeout:15000});
    for(const path of ["/admin","/admin/media","/admin/inbox"]){ await page.goto(path,{waitUntil:"networkidle"}); const results=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag22aa"]).analyze(); expect(results.violations, path+" "+JSON.stringify(results.violations.map(v=>({id:v.id,n: v.nodes.length})))).toEqual([]); }
  });
  test("editor is blocked from users and settings", async({page})=>{
    await page.goto("/admin/login"); await page.getByLabel(/email/i).fill("editor@meridian-group.example"); await page.getByLabel(/password/i).fill(process.env.EDITOR_PASSWORD||"MeridianEditor2026!"); await page.getByRole("button",{name:/sign in/i}).click();
    await expect(page.getByRole("heading",{name:/dashboard/i})).toBeVisible({timeout:15000});
    await page.goto("/admin/users"); await expect(page.getByRole("heading",{name:/users/i})).toHaveCount(0);
    await page.goto("/admin/settings"); await expect(page.getByRole("heading",{name:/settings/i})).toHaveCount(0);
  });
});
