const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:(process.env.H?+process.env.H:1350)}});
for(const n of process.argv.slice(2)){await p.goto('file:///home/user/eg/tpl/'+n+'.html');await p.waitForTimeout(2500);await p.screenshot({path:'/home/user/eg/out-'+n+'.jpg',type:'jpeg',quality:90});}
await b.close();})();
