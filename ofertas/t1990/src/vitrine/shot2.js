const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
p.route(/supabase|workers\.dev|facebook/,r=>r.abort());
await p.goto('http://localhost:8765/ca/meu/?demo=1&nome=Maria');await p.addStyleTag({content:'img{visibility:hidden}'});await p.waitForTimeout(800);
await p.evaluate(()=>scrollTo(0,330));await p.waitForTimeout(200);await p.screenshot({path:'/tmp/v/raw/ca-1.jpg',quality:85,type:'jpeg'});
await p.evaluate(()=>scrollTo(0,1500));await p.waitForTimeout(200);await p.screenshot({path:'/tmp/v/raw/ca-2.jpg',quality:85,type:'jpeg'});
await b.close();})();
