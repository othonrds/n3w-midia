const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();
for(const [h,o] of [['pdf-tk.html','fe-que-fica.pdf'],['pdf-ho.html','hooponopono-21-dias.pdf'],['pdf-dc.html','decreto-2027-kit.pdf']]){await p.goto('file://'+__dirname+'/'+h);await p.pdf({path:__dirname+'/'+o,format:'A4',printBackground:true});}
await b.close()})();
