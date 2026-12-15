const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1040,height:760}});
for(const k of (process.argv[2]||'md an bi tk ho ca ag vp nm dc kn cm').split(' ')){await p.goto('http://localhost:8766/vit.html?k='+k);await p.waitForTimeout(500);await p.screenshot({path:`/tmp/v/out/${k}.jpg`,type:'jpeg',quality:82});}
await b.close();})();
