const { chromium } = require('playwright');
(async () => { const [,, html, prefix, list] = process.argv;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  await p.goto('file://' + html); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(()=>{const n=document.getElementById('nome-capa'); if(n) n.textContent='Maria Helena'; const m=document.getElementById('nome-pert'); if(m) m.textContent='Maria Helena';});
  const secs = await p.$$('section.pg'); for (const i of list.split(',').map(Number)) await secs[i].screenshot({ path: `${prefix}-${i}.png` });
  await b.close(); })();
