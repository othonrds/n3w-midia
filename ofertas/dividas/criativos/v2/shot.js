const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const k of process.argv.slice(2)){await p.goto('file:///home/user/cv/'+k+'.html');await p.waitForTimeout(300);await p.screenshot({path:'/home/user/cv/out/'+k+'.jpg',type:'jpeg',quality:90});}
await b.close()})();
