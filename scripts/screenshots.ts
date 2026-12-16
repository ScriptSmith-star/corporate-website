import { chromium } from "playwright"; import fs from "fs"; import path from "path";
const BASE=process.env.BASE_URL||"http://127.0.0.1:3100";
const VIEWPORTS=[{name:"mobile",width:390,height:844},{name:"tablet",width:768,height:1024},{name:"desktop",width:1440,height:900}];
const PUBLIC_PAGES:[string,string][]=[["home","/"],["services","/services"],["service","/services/strategy-and-growth"],["case-studies","/case-studies"],["case-study","/case-studies/northfield-foods-supply"],["insights","/insights"],["post","/insights/strategy-is-choosing-what-not-to-do"],["team","/team"],["careers","/careers"],["about","/about"],["contact","/contact"],["search","/search?q=strategy"]];
async function main(){
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:["--no-sandbox"]});
  for(const vp of VIEWPORTS){
    const ctx=await browser.newContext({viewport:{width:vp.width,height:vp.height}}); const page=await ctx.newPage();
    for(const [name,url] of PUBLIC_PAGES){ await page.goto(BASE+(url==="/"?"/?planet-full":url),{waitUntil:"networkidle"}); if(url==="/") await page.waitForTimeout(2000); await page.screenshot({path:`docs/screenshots/public/${vp.name}-${name}.png`,fullPage:false}); console.log("public",vp.name,name); }
    // contact validation errors
    await page.goto(BASE+"/contact",{waitUntil:"networkidle"}); await page.getByRole("button",{name:/send message/i}).click(); await page.waitForTimeout(600); await page.screenshot({path:`docs/screenshots/public/${vp.name}-contact-errors.png`}); console.log("public",vp.name,"contact-errors");
    // contact success
    await page.getByLabel(/your name/i).fill("Screenshot Visitor"); await page.getByLabel(/email address/i).fill("visitor@example.com"); await page.getByLabel(/your message/i).fill("Hello, we would like to talk about improving our operations planning process."); await page.getByLabel(/i agree/i).check(); await page.waitForTimeout(3200); await page.getByRole("button",{name:/send message/i}).click(); await page.waitForURL(/thanks/); await page.evaluate(()=>window.scrollTo(0,0)); await page.waitForTimeout(400); await page.screenshot({path:`docs/screenshots/public/${vp.name}-contact-success.png`}); console.log("public",vp.name,"contact-success");
    await ctx.close();
    // admin
    const actx=await browser.newContext({viewport:{width:vp.width,height:vp.height}}); const ap=await actx.newPage();
    await ap.goto(BASE+"/admin/login",{waitUntil:"networkidle"}); await ap.screenshot({path:`docs/screenshots/admin/${vp.name}-login.png`});
    await ap.getByLabel(/email/i).fill("admin@meridian-group.example"); await ap.getByLabel(/password/i).fill(process.env.ADMIN_PASSWORD||"MeridianDemo2026!"); await ap.getByRole("button",{name:/sign in/i}).click(); await ap.waitForURL(/\/admin$/,{timeout:20000}).catch(()=>{}); await ap.waitForTimeout(800);
    await ap.screenshot({path:`docs/screenshots/admin/${vp.name}-dashboard.png`}); console.log("admin",vp.name,"dashboard");
    await ap.goto(BASE+"/admin/collections/posts",{waitUntil:"networkidle"}); await ap.locator("tr",{hasText:"Strategy is choosing"}).getByRole("link",{name:/edit/i}).click(); await ap.waitForTimeout(800); await ap.screenshot({path:`docs/screenshots/admin/${vp.name}-post-editor.png`}); console.log("admin",vp.name,"post-editor");
    await ap.goto(BASE+"/admin/media",{waitUntil:"networkidle"}); await ap.screenshot({path:`docs/screenshots/admin/${vp.name}-media.png`}); console.log("admin",vp.name,"media");
    await ap.goto(BASE+"/admin/inbox",{waitUntil:"networkidle"}); await ap.screenshot({path:`docs/screenshots/admin/${vp.name}-inbox.png`}); console.log("admin",vp.name,"inbox");
    await ap.goto(BASE+"/admin/audit",{waitUntil:"networkidle"}); await ap.screenshot({path:`docs/screenshots/admin/${vp.name}-audit.png`}); console.log("admin",vp.name,"audit");
    await actx.close();
  }
  await browser.close(); console.log("Screenshots done → docs/screenshots");
}
fs.mkdirSync("docs/screenshots/public",{recursive:true}); fs.mkdirSync("docs/screenshots/admin",{recursive:true});
main().catch(e=>{console.error(e);process.exit(1)});
