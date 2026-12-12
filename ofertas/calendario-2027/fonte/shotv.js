const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
const root=path.join(process.cwd(),'site');
await p.route('https://vendas.test/**',r=>{const u=new URL(r.request().url());let f=path.join(root,decodeURIComponent(u.pathname));if(f.endsWith('/'))f+='index.html';r.fulfill({path:f})});
await p.route('**/connect.facebook.net/**',r=>r.fulfill({body:''}));
await p.goto('https://vendas.test/calendario/');await p.waitForTimeout(2500);
const secs=await p.$$eval('section',s=>s.map(e=>[e.className,Math.round(e.getBoundingClientRect().top+scrollY),e.offsetHeight]));console.log(JSON.stringify(secs),await p.evaluate(()=>document.body.scrollHeight));
const marks=[['hero',0]];let i=0;
for(const [cl,top] of secs){await p.evaluate(y=>scrollTo(0,y),Math.max(0,top-(i==0?0:0)));await p.waitForTimeout(300);await p.screenshot({path:`nosso/s${String(i).padStart(2,'0')}.png`});i++;}
// popups
await p.evaluate(()=>escolher('1'));await p.waitForTimeout(400);await p.screenshot({path:'nosso/pop-down.png'});
await p.evaluate(()=>{fechar('mDown');abrirDados('2')});await p.waitForTimeout(400);await p.screenshot({path:'nosso/pop-dados.png'});
await b.close();})();
