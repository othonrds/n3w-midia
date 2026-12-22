// Gera a leva 1 (22/12) de variações das vencedoras de menor CPA: 02 data rosa, E1, K1, C1. 1080x1350.
const { chromium } = require('playwright');
const fs = require('fs');
const R = 'file:///tmp/ref/';
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;700;800;900&family=Cormorant+Garamond:wght@500;600;700&display=swap" rel="stylesheet">';
const base = (css, body) => `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>
*{box-sizing:border-box;margin:0;padding:0}body{width:1080px;height:1350px;overflow:hidden;font-family:Montserrat,sans-serif}body.v{display:flex;flex-direction:column;justify-content:center;padding-bottom:30px}
.brand{font-size:24px;letter-spacing:1px;opacity:.75;text-align:center}
.btn{display:inline-block;padding:26px 64px;border-radius:999px;font-weight:700;font-size:38px}
.num{display:inline-block;width:92px;height:46px;border-radius:999px;border:2px solid currentColor;font-size:26px;line-height:42px;text-align:center;opacity:.8}
${css}</style></head><body class="${/\.grid\{/.test(css)?'v':''}">${body}</body></html>`;

const signos = [['Áries', '21/03 – 19/04'], ['Touro', '20/04 – 20/05'], ['Gêmeos', '21/05 – 20/06'], ['Câncer', '21/06 – 22/07'], ['Leão', '23/07 – 22/08'], ['Virgem', '23/08 – 22/09'], ['Libra', '23/09 – 22/10'], ['Escorpião', '23/10 – 21/11'], ['Sagitário', '22/11 – 21/12'], ['Capricórnio', '22/12 – 19/01'], ['Aquário', '20/01 – 18/02'], ['Peixes', '19/02 – 20/03']];
const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const faixas = ['22 JAN – 20 FEV', '21 FEV – 22 MAR', '23 MAR – 21 ABR', '22 ABR – 22 MAI', '23 MAI – 22 JUN', '23 JUN – 24 JUL', '25 JUL – 24 AGO', '25 AGO – 24 SET', '25 SET – 25 OUT', '26 OUT – 24 NOV', '25 NOV – 23 DEZ', '24 DEZ – 21 JAN'];
const grid = (items, pill) => `<div class="grid">${items.map(pill).join('')}</div>`;
const cartas = (img, n, w) => `<div class="cards">${Array.from({ length: n }, (_, i) => `<div class="c"><img src="${R}${img}" style="width:${w}px"><div class="num">${i + 1}</div></div>`).join('')}</div>`;

const L = [];
// ---------- 02 Data de nascimento (CPA ABO R$11) ----------
L.push(['02a-signo-noite', '02 Data de nascimento rosa', 'Grade de signos em céu noturno (fundo trocado, signo no lugar da data)', base(`
body{background:radial-gradient(circle at 50% 10%,#2a2f5e 0,#0f1230 60%,#080a1e 100%);color:#f3e7c9}
.st{position:absolute;inset:0;background-image:radial-gradient(#fff 1px,transparent 1.5px);background-size:57px 61px;opacity:.18}
h1{font-family:'Cormorant Garamond';font-weight:600;font-size:110px;line-height:1;text-align:center;margin:0 60px 24px}
p{text-align:center;font-size:36px;opacity:.85;margin-bottom:56px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;padding:0 56px}
.grid div{border:2px solid #c9a75a;border-radius:999px;padding:26px 0;text-align:center;background:rgba(201,167,90,.08)}
.grid b{display:block;font-family:'Cormorant Garamond';font-size:44px;font-weight:700}.grid span{font-size:21px;opacity:.8}`,
`<div class="st"></div><h1>Toque no<br>seu signo</h1><p>e veja o que as cartas dizem sobre o seu amor</p>${grid(signos, s => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`)}`)]);
L.push(['02b-mes-lavanda', '02 Data de nascimento rosa', 'Mês de nascimento em fundo lavanda (mesma mecânica de tocar na sua data)', base(`
body{background:linear-gradient(180deg,#efe6f7,#ddcdee);color:#3d2a55}
h1{font-family:'Cormorant Garamond';font-weight:600;font-size:112px;line-height:1;text-align:center;margin:0 60px 80px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:26px 22px;padding:0 60px}
.grid div{background:#fbf7ff;border-radius:999px;padding:48px 0;text-align:center;font-family:'Cormorant Garamond';font-size:50px;font-weight:700;box-shadow:0 6px 18px rgba(61,42,85,.15)}`,
`<h1>Toque no mês<br>em que você nasceu</h1>${grid(meses, m => `<div>${m}</div>`)}`)]);
L.push(['02c-data-dele-rosa', '02 Data de nascimento rosa', 'A data de nascimento DELE (pergunta sobre ele, mesmo layout rosa claro)', base(`
body{background:linear-gradient(180deg,#fbe9ec,#f4d2d9);color:#5a2232}
h1{font-family:'Cormorant Garamond';font-weight:600;font-size:100px;line-height:1.02;text-align:center;margin:0 50px 22px}
p{text-align:center;font-size:36px;margin-bottom:56px;opacity:.85}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;padding:0 44px}
.grid div{background:#fff7f8;border:2px solid #e3aab7;border-radius:999px;padding:44px 0;text-align:center;font-family:'Cormorant Garamond';font-size:38px;font-weight:700}`,
`<h1>Toque na data de<br>nascimento dele</h1><p>e veja o que ele sente por você</p>${grid(faixas, f => `<div>${f}</div>`)}`)]);
L.push(['02d-dia-calendario', '02 Data de nascimento rosa', 'Dia do nascimento (1 a 31) como folha de calendário', base(`
body{background:#f6efe4;color:#3b2f25}
h1{font-family:'Cormorant Garamond';font-weight:600;font-size:104px;line-height:1;text-align:center;margin:0 60px 22px}
p{text-align:center;font-size:36px;margin-bottom:46px;opacity:.8}
.cal{margin:0 70px;background:#fffaf2;border-radius:28px;box-shadow:0 10px 30px rgba(0,0,0,.12);padding:34px}
.cal .t{background:#b8434e;color:#fff;border-radius:16px;text-align:center;font-weight:800;font-size:30px;padding:14px;margin-bottom:24px;letter-spacing:2px}
.grid{display:grid;grid-template-columns:repeat(7,1fr);gap:14px}
.grid div{aspect-ratio:1;border-radius:50%;border:2px solid #d9c6ad;display:flex;align-items:center;justify-content:center;font-family:'Cormorant Garamond';font-size:40px;font-weight:700}`,
`<h1>Toque no dia<br>em que você nasceu</h1><p>cada dia tem uma carta do amor</p><div class="cal"><div class="t">O DIA DO SEU NASCIMENTO</div>${grid(Array.from({ length: 31 }, (_, i) => i + 1), d => `<div>${d}</div>`)}</div>`)]);
// ---------- E1 O que ele sente (CPA R$21,38) ----------
const e1css = (bg, cor, h) => `body{background:${bg};color:${cor};text-align:center}
.brand{margin-top:70px}h1{font-weight:900;font-size:${h}px;line-height:1.12;text-transform:uppercase;margin:34px 56px 60px}
.cards{display:flex;justify-content:center;gap:36px}.c{display:flex;flex-direction:column;align-items:center;gap:22px}
.c img{border-radius:18px;box-shadow:0 12px 30px rgba(0,0,0,.35)}.foot{margin-top:70px}`;
L.push(['e1a-pensando-noite', 'E1 O que ele sente (carta)', 'Mesma escolha de 3 cartas, pergunta "ele está pensando em você", fundo azul-noite', base(e1css('linear-gradient(180deg,#151a3d,#0b0e24)', '#f4ecd8', 64) + '.btn{background:#e7c56b;color:#1b1630}',
  `<div class="brand">✦ Estrela Guia</div><h1>Escolha uma carta<br>e veja se ele está<br>pensando em você</h1>${cartas('back_purple.png', 3, 270)}<div class="foot"><span class="btn">Ver minha carta</span></div>`)]);
L.push(['e1b-procurar-rosa', 'E1 O que ele sente (carta)', 'Escolha de 3 cartas, pergunta "ele vai te procurar", fundo rosa e cartas claras', base(e1css('#f7dfe4', '#4a1c2b', 64) + '.btn{background:#4a1c2b;color:#fff}',
  `<div class="brand">✦ Estrela Guia</div><h1>Escolha uma carta<br>e veja se ele vai<br>te procurar</h1>${cartas('back_cream.png', 3, 270)}<div class="foot"><span class="btn">Faça o teste</span></div>`)]);
L.push(['e1c-nao-diz-preto', 'E1 O que ele sente (carta)', '4 cartas em fundo preto, pergunta "o que ele não tem coragem de te dizer"', base(e1css('#0d0b10', '#fff', 60) + '.btn{background:#fff;color:#0d0b10}.cards{gap:22px}',
  `<div class="brand">✦ Estrela Guia</div><h1>Escolha uma carta<br>e descubra o que ele<br>não tem coragem<br>de te dizer</h1>${cartas('back_purple.png', 4, 215)}<div class="foot"><span class="btn">Faça o teste</span></div>`)]);
// ---------- K1 Você é casada? (CPA R$25,34) ----------
L.push(['k1a-solteira', 'K1 Você é casada? (carta)', 'Pergunta direta trocando o público: solteira, quando o amor chega', base(e1css('#fff', '#111', 62) + '.btn{background:#111;color:#fff}',
  `<div class="brand">✦ Estrela Guia</div><h1>É solteira? Escolha<br>uma carta e veja<br>quando o amor chega</h1>${cartas('back_cream.png', 3, 270)}<div class="foot"><span class="btn">Faça o teste</span></div>`)]);
L.push(['k1b-namorando', 'K1 Você é casada? (carta)', 'Pergunta direta para quem namora, futuro dos dois, cartas roxas', base(e1css('#f3efe8', '#1d1530', 62) + '.btn{background:#1d1530;color:#fff}',
  `<div class="brand">✦ Estrela Guia</div><h1>Namorando? Escolha<br>uma carta e veja o<br>futuro de vocês dois</h1>${cartas('back_purple.png', 3, 270)}<div class="foot"><span class="btn">Faça o teste</span></div>`)]);
L.push(['k1c-casada-2027-vinho', 'K1 Você é casada? (carta)', 'Mesma pergunta da K1 com 2027, fundo vinho e alianças', base(e1css('linear-gradient(180deg,#5b1626,#33080f)', '#fbeee6', 58) + '.btn{background:#f0cf7a;color:#33080f}.r{width:230px;margin:-20px 0 30px}h1{margin-bottom:20px}',
  `<div class="brand">✦ Estrela Guia</div><h1>É casada? Escolha uma<br>carta e veja o que 2027<br>reserva pro seu casamento</h1><img class="r" src="${R}rings.png">${cartas('back_cream.png', 3, 245)}<div class="foot" style="margin-top:50px"><span class="btn">Faça o teste</span></div>`)]);
// ---------- C1 Tarô do dia (CPA R$25,05) ----------
const c1 = (card, tit, sub, bg) => base(`body{background:${bg};display:flex;align-items:center;justify-content:center}
.card{position:relative;width:820px;height:1300px;border-radius:30px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.card img{width:100%;height:100%;object-fit:cover}
.ov{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.05) 0,rgba(0,0,0,.55) 35%,rgba(0,0,0,.6) 65%,rgba(0,0,0,.1) 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;padding:0 50px}
.h{font-size:24px;opacity:.85;margin-bottom:24px}h1{font-weight:900;font-size:96px;line-height:1;text-transform:uppercase;text-shadow:0 4px 16px rgba(0,0,0,.5)}
hr{width:60%;border:0;border-top:3px solid #fff;margin:30px 0}p{font-size:40px;font-weight:700;line-height:1.2;margin-bottom:40px}.btn{background:#111;color:#fff;font-size:36px}`,
  `<div class="card"><img src="${R}${card}"><div class="ov"><div class="h">@EstrelaGuia</div><h1>${tit}</h1><hr><p>${sub}</p><span class="btn">PERGUNTAR AO TARÔ</span></div></div>`);
L.push(['c1a-carta-amor-enamorados', 'C1 Tarô do dia', 'Mesma carta grande com chamada, trocando O Mago por Os Enamorados e o tema para amor', c1('rws_06_Lovers.jpg', 'A carta do<br>seu amor hoje', 'Escolha 5 cartas e veja o que elas revelam sobre vocês dois', 'linear-gradient(180deg,#6a3d2a,#3a2016)')]);
L.push(['c1b-estrela-2027', 'C1 Tarô do dia', 'Mesma carta grande com chamada, carta A Estrela e tema 2027', c1('rws_17_Star.jpg', 'O seu tarô<br>para 2027', 'Escolha 5 cartas e veja o que o novo ano reserva para você', 'linear-gradient(180deg,#1d2a4a,#0c1326)')]);

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  fs.mkdirSync('/tmp/gen/out', { recursive: true }); const meta = [];
  for (const [k, ori, desc, html] of L) {
    fs.writeFileSync('/tmp/gen/t.html', html); await p.goto('file:///tmp/gen/t.html'); await p.waitForTimeout(1200);
    await p.screenshot({ path: `/tmp/gen/out/${k}.jpg`, type: 'jpeg', quality: 92 }); meta.push({ k, ori, desc });
  }
  fs.writeFileSync('/tmp/gen/out/meta.json', JSON.stringify(meta, null, 1)); await b.close();
})();
