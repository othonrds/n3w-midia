const { chromium } = require('playwright');
(async () => {
  const [,, html, pdf, shots] = process.argv;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1.5 });
  await p.goto('file://' + html); await p.evaluate(() => document.fonts.ready);
  if (pdf !== '-') await p.pdf({ path: pdf, format: 'A4', printBackground: true, preferCSSPageSize: true });
  if (shots) { const secs = await p.$$('section.pg'); for (const i of shots.split(',').map(Number)) { await secs[i].screenshot({ path: `${pdf.replace('.pdf','')}-p${i}.png` }); } }
  // posições dos dias para o carimbo de aniversário
  const pos = await p.evaluate(() => { const ps=[...document.querySelectorAll('section.pg')]; const o={}; document.querySelectorAll('.day[data-dia]').forEach(e=>{const s=e.closest('section'); const r=e.getBoundingClientRect(), R=s.getBoundingClientRect(); const l=e.querySelector('.r').getBoundingClientRect(); o[e.dataset.dia]=[ps.indexOf(s), +(l.left-R.left).toFixed(1), +(r.top-R.top).toFixed(1), +(l.width).toFixed(1), +(r.height).toFixed(1)]}); return {n:ps.length, W:ps[0].getBoundingClientRect().width, H:ps[0].getBoundingClientRect().height, dias:o}; });
  require('fs').writeFileSync(pdf.replace('.pdf','') + '-pos.json', JSON.stringify(pos));
  await b.close();
})();
