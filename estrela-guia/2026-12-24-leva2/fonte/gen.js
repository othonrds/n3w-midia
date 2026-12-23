// Leva 2 (23/12): FORMATOS ÚNICOS (regra Othon 22/12 18h00Z), 1080x1350, só código, sem crédito.
const { chromium } = require('playwright');
const fs = require('fs');
const R0 = '/tmp/ref/'; const R = new Proxy({}, {}); const img = f => 'data:image/'+(f.endsWith('.png')?'png':'jpeg')+';base64,'+fs.readFileSync(R0+f).toString('base64');
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800;900&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,600&family=Caveat:wght@600;700&display=swap" rel="stylesheet">';
const base = (css, body) => `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>
*{box-sizing:border-box;margin:0;padding:0}body{width:1080px;height:1350px;overflow:hidden;font-family:Montserrat,sans-serif;position:relative}
${css}</style></head><body>${body}</body></html>`;
const L = [];

// ---------- prox-mao-1: linha do casamento (editorial + palma desenhada) ----------
const palm = `<svg viewBox="0 0 600 760" width="600" height="760">
 <defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d2bd"/><stop offset="1" stop-color="#e2b49a"/></linearGradient></defs>
 <path d="M150 740 C120 600 95 520 80 430 C66 350 40 300 30 250 C22 214 60 196 84 228 C110 262 128 316 150 360
  L150 150 C150 110 205 110 205 150 L210 330
  L222 95 C224 52 282 52 282 95 L280 320
  L300 110 C304 68 360 70 358 112 L345 330
  L372 175 C378 136 430 140 426 182 L405 390
  C402 470 400 560 380 640 C370 690 360 720 350 740 Z" fill="url(#sk)" stroke="#b78468" stroke-width="3"/>
 <path d="M175 470 C230 450 300 452 360 470" stroke="#a9765c" stroke-width="3" fill="none" opacity=".7"/>
 <path d="M160 530 C220 520 300 540 370 520" stroke="#a9765c" stroke-width="3" fill="none" opacity=".6"/>
 <path d="M200 700 C190 620 200 560 250 500" stroke="#a9765c" stroke-width="3" fill="none" opacity=".6"/>
 <path d="M392 410 C370 412 356 416 346 424" stroke="#d1182b" stroke-width="9" stroke-linecap="round" fill="none"/>
 <circle cx="392" cy="410" r="6" fill="#d1182b"/>
</svg>`;
L.push(['mao1-linha-casamento', 'prox-mao-1', 'Astroline Mão #20 "a linha do divórcio" + nosso funil que lê a mão',
 'Editorial branco: "A linha do casamento" com a palma desenhada e 1 linha vermelha marcada (formato novo: mão)',
 'outros', base(`body{background:#f7f5f1;color:#1d1a17}
.tx{position:absolute;left:90px;right:90px;top:120px}
h1{font-family:'Cormorant Garamond';font-weight:700;font-size:92px;line-height:1}
p{font-size:38px;line-height:1.35;margin-top:26px;color:#3b3632}
.ph{position:absolute;left:170px;top:470px;width:740px;height:820px;background:#efe4da;border-radius:26px;overflow:hidden;box-shadow:0 14px 40px rgba(0,0,0,.12)}
.ph svg{position:absolute;left:70px;top:60px}
.lb{position:absolute;left:520px;top:300px;font-family:Caveat;font-size:46px;color:#d1182b;line-height:1}
.ar{position:absolute;left:432px;top:395px;width:70px;border-top:3px solid #d1182b;transform:rotate(30deg);transform-origin:left}
.ft{position:absolute;bottom:34px;left:0;right:0;text-align:center;font-size:24px;letter-spacing:1px;opacity:.6}`,
 `<div class="tx"><h1>A linha do casamento</h1><p>Aos 34, você encontra alguém que fica para a vida toda. Veja o que a sua mão diz.</p></div>
 <div class="ph">${palm}<div class="lb">casamento<br>aos 34</div></div><div class="ft">✦ Estrela Guia · leitura da mão</div>`)]);

// ---------- prox-alma-1: retrato desenhado (caderno + lápis + carta) ----------
const rosto = `<svg viewBox="0 0 420 520" width="420" height="520">
 <defs><pattern id="h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="7" stroke="#2c2c2c" stroke-width="2.4" opacity=".9"/></pattern>
 <pattern id="h2" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><line x1="0" y1="0" x2="0" y2="9" stroke="#2c2c2c" stroke-width="1.8" opacity=".7"/></pattern>
 <radialGradient id="fd" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".7" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <mask id="m"><rect width="420" height="520" fill="url(#fd)"/></mask></defs>
 <g mask="url(#m)">
  <path d="M210 70 C150 70 112 118 115 190 C116 230 122 262 132 290 C146 340 175 380 210 392 C245 380 274 340 288 290 C298 262 304 230 305 190 C308 118 270 70 210 70 Z" fill="url(#h)"/>
  <path d="M115 190 C105 120 150 60 210 58 C280 56 318 110 308 190 C290 140 250 120 210 122 C170 120 132 140 115 190 Z" fill="url(#h2)"/>
  <path d="M175 392 L168 460 C200 470 225 470 252 460 L245 392 Z" fill="url(#h)"/>
  <path d="M60 520 C80 470 140 450 175 455 L245 455 C280 450 340 470 360 520 Z" fill="url(#h2)"/>
 </g>
 <path d="M210 70 C150 70 112 118 115 190 C116 230 122 262 132 290 C146 340 175 380 210 392 C245 380 274 340 288 290 C298 262 304 230 305 190 C308 118 270 70 210 70 Z" fill="none" stroke="#2c2c2c" stroke-width="2.2" opacity=".75" stroke-dasharray="380 60 200 40"/>
 <text x="210" y="290" text-anchor="middle" font-family="Cormorant Garamond" font-weight="700" font-size="190" fill="#fbf7ee" opacity=".92">?</text>
</svg>`;
L.push(['alma1-retrato-desenhado', 'prox-alma-1', 'Meu Espelho (BR, 22 ativos) + Astroline Alma #45 "desenho do futuro marido"',
 'Caderno com o rosto dele sendo desenhado a lápis + carta Os Enamorados ao lado (formato novo: desenho)',
 'alma', base(`body{background:radial-gradient(circle at 50% 30%,#3a2a24,#1a120e 75%);color:#f6ead8}
h1{position:absolute;top:70px;left:60px;right:60px;text-align:center;font-family:'Cormorant Garamond';font-weight:700;font-size:84px;line-height:1.02}
h1 i{font-style:italic;color:#f0c977}
.pg{position:absolute;left:110px;top:330px;width:620px;height:780px;background:#fbf7ee;border-radius:10px;transform:rotate(-3deg);box-shadow:0 24px 60px rgba(0,0,0,.55);
 background-image:repeating-linear-gradient(180deg,transparent 0 46px,rgba(80,110,160,.12) 46px 48px)}
.pg svg{position:absolute;left:95px;top:120px}
.nm{position:absolute;left:150px;top:60px;font-family:Caveat;font-size:46px;color:#555;transform:rotate(-2deg)}
.pc{position:absolute;left:440px;top:930px;width:340px;height:26px;border-radius:4px;background:linear-gradient(180deg,#f2c14e,#d39a20);transform:rotate(-38deg);box-shadow:0 6px 12px rgba(0,0,0,.4)}
.pc:before{content:'';position:absolute;left:-46px;top:0;border-right:46px solid #e8cfa6;border-top:13px solid transparent;border-bottom:13px solid transparent}
.cd{position:absolute;right:70px;top:420px;width:290px;transform:rotate(7deg);border-radius:14px;box-shadow:0 20px 40px rgba(0,0,0,.55)}
.bt{position:absolute;bottom:60px;left:0;right:0;text-align:center}
.bt span{display:inline-block;background:#f0c977;color:#1a120e;font-weight:800;font-size:36px;padding:24px 60px;border-radius:999px}`,
 `<h1>As cartas desenham o<br>rosto do <i>seu grande amor</i></h1>
 <div class="pg"><div class="nm">quem é ele?</div>${rosto}</div><div class="pc"></div>
 <img class="cd" src="${img("rws_06_Lovers.jpg")}"><div class="bt"><span>Ver o meu desenho</span></div>`)]);

// ---------- prox-lua-1: cartão de reconciliação ----------
const cartas3 = `<div class="cs">${[0, 1, 2].map(i => `<img src="${img("back_purple.png")}">`).join('')}</div>`;
L.push(['lua1-cartao-volta', 'prox-lua-1', 'Astroline Lua #46 (cartão de reconciliação) + nosso 07',
 'Cartão-resultado "Término de verdade ou só um tempo?" com medidor "chance de volta: MUITO ALTA" e 3 cartas (formato novo: cartão resultado)',
 'volta', base(`body{background:linear-gradient(180deg,#e9e3f4,#d7cfea);color:#231a3b;display:flex;align-items:center;justify-content:center}
.k{width:900px;background:#fff;border-radius:40px;box-shadow:0 30px 70px rgba(35,26,59,.25);padding:64px 60px 56px;text-align:center}
.tg{display:inline-block;background:#f1ecfb;color:#6b4fd8;font-weight:800;font-size:24px;letter-spacing:2px;padding:12px 26px;border-radius:999px}
h1{font-family:'Cormorant Garamond';font-weight:700;font-size:80px;line-height:1.02;margin:30px 0 40px}
.cs{display:flex;justify-content:center;gap:26px;margin-bottom:44px}.cs img{width:200px;border-radius:14px;box-shadow:0 10px 24px rgba(0,0,0,.25)}
.lb{display:flex;justify-content:space-between;font-weight:700;font-size:28px;margin-bottom:14px}.lb b{color:#2f9e6e}
.bar{height:30px;border-radius:999px;background:#eee;overflow:hidden}.bar div{width:86%;height:100%;background:linear-gradient(90deg,#f0b44c,#2f9e6e)}
.sc{display:flex;justify-content:space-between;font-size:22px;opacity:.6;margin-top:10px}
p{font-size:32px;line-height:1.35;margin:40px 0 40px;color:#3d335a}
.bt{display:inline-block;background:#231a3b;color:#fff;font-weight:800;font-size:36px;padding:26px 64px;border-radius:999px}`,
 `<div class="k"><div class="tg">✦ ESTRELA GUIA · RESULTADO</div><h1>Término de verdade<br>ou só um tempo?</h1>${cartas3}
 <div class="lb"><span>Chance de volta</span><b>MUITO ALTA</b></div><div class="bar"><div></div></div><div class="sc"><span>baixa</span><span>média</span><span>alta</span></div>
 <p>Escolha 3 cartas e veja se ele volta para você.</p><span class="bt">Ver o meu resultado</span></div>`)]);

(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  const out = process.argv[2]; fs.mkdirSync(out + '/thumbs', { recursive: true }); const meta = [];
  for (const [k, ori, ref, desc, fam, html] of L) {
    await pg.setContent(html, { waitUntil: 'networkidle' }); await pg.waitForTimeout(400);
    await pg.screenshot({ path: `${out}/${k}.jpg`, type: 'jpeg', quality: 92 });
    await pg.setViewportSize({ width: 1080, height: 1350 });
    meta.push({ k, ori, ref, desc, fam });
  }
  fs.writeFileSync(out + '/meta.json', JSON.stringify(meta, null, 1)); await b.close();
})();
