const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:720,height:1280},recordVideo:{dir:'/home/user/eg/vid',size:{width:720,height:1280}}});
const p=await c.newPage();await p.goto('file:///home/user/eg/tpl/v.html');await p.waitForTimeout(11500);await c.close();await b.close();})();
