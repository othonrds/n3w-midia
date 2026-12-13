const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const n of ['04','19']){await p.goto('file:///home/user/eg/pr/p'+n+'.html');await p.waitForTimeout(2500);await p.screenshot({path:'/home/user/eg/pr/eg-print-'+n+'.jpg',type:'jpeg',quality:90});}
await b.close();})();
