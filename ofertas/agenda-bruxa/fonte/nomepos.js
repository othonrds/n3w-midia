const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 794, height: 1123 } });
  await p.goto('file:///home/user/ab/out/agenda-leao.html'); await p.evaluate(() => document.fonts.ready);
  const r = await p.evaluate(() => { const ps=[...document.querySelectorAll('section.pg')]; const f=id=>{const e=document.getElementById(id); const s=e.closest('section'); const a=e.getBoundingClientRect(), R=s.getBoundingClientRect(); return [ps.indexOf(s), a.left-R.left, a.top-R.top, a.width, a.height];}; return {capa:f('nome-capa'), pert:f('nome-pert')}; });
  const fs=require('fs'); const pos=JSON.parse(fs.readFileSync('out/agenda-leao-pos.json')); Object.assign(pos,r); fs.writeFileSync('out/pos.json', JSON.stringify(pos)); console.log(r); await b.close(); })();
