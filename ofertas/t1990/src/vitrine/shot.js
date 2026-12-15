const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
p.route(/supabase|workers\.dev|facebook/,r=>r.abort());
const L={md:'/md/meu/?demo=1&n=Ana&p=2',an:'/an/meu/?demo=1&n=Maria',vp:'/vp/meu/?demo=1&n=Maria',nm:'/nm/meu/?demo=1&n=Maria',ca:'/ca/meu/?demo=1&nome=Maria'};
for(const [k,u] of Object.entries(L)){await p.goto('http://localhost:8765'+u);await p.waitForTimeout(1200);
 await p.screenshot({path:`/tmp/v/raw/${k}-1.jpg`,quality:85,type:'jpeg'});
 await p.evaluate(()=>scrollTo(0,900));await p.waitForTimeout(300);await p.screenshot({path:`/tmp/v/raw/${k}-2.jpg`,quality:85,type:'jpeg'});}
await b.close();})();
