// Leva 3 (26/12): 9 FORMATOS ÚNICOS com origem validada (regra Othon 22/12: nada de variação de cor de criativo ativo). 1080x1350, só código.
const { chromium } = require('playwright');
const fs = require('fs');
const img = f => 'data:image/' + (f.endsWith('.png') ? 'png' : 'jpeg') + ';base64,' + fs.readFileSync('/tmp/ref/' + f).toString('base64');
const BACK = img('back_purple.png'), CREAM = img('back_cream.png');
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800;900&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,600&family=Caveat:wght@500;700&family=Playfair+Display:wght@700;900&family=Courier+Prime:wght@400;700&display=swap" rel="stylesheet">';
const base = (css, body) => `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;font-family:Montserrat,sans-serif;position:relative}
.btn{display:inline-block;padding:26px 62px;border-radius:999px;font-weight:800;font-size:36px}
.c3{display:flex;gap:18px;justify-content:center}.c3 img{width:120px;border-radius:10px;box-shadow:0 8px 18px rgba(0,0,0,.3)}
${css}</style></head><body>${body}</body></html>`;
const c3 = (src = BACK, w = 120) => `<div class="c3">${[0, 1, 2].map(() => `<img src="${src}" style="width:${w}px">`).join('')}</div>`;
const L = [];
const add = (k, titulo, origem, desc, fam, conta, html) => L.push({ k, titulo, origem, desc, fam, conta, html });

// 1 notificação na tela de bloqueio
add('lv3-notif', 'Notificação dele na tela', '08 Reencontro + 10 Quando seu ex volta', 'Tela de bloqueio do celular com notificação "Ele: oi… ainda pensa em mim?" (formato novo: print de celular)', 'outros', 'ZX01', base(`
body{background:linear-gradient(160deg,#3b2b5c,#1b1430 60%,#0e0a1a);color:#fff;text-align:center}
.ph{position:absolute;left:190px;top:70px;width:700px;height:1000px;border-radius:70px;background:linear-gradient(180deg,#6d5aa6,#2a1f4a);border:12px solid #0b0814;box-shadow:0 30px 80px rgba(0,0,0,.6);overflow:hidden}
.tm{margin-top:90px;font-size:150px;font-weight:300;letter-spacing:-4px}.dt{font-size:30px;opacity:.85}
.nt{margin:70px 34px 0;background:rgba(255,255,255,.82);color:#111;border-radius:30px;padding:26px 30px;text-align:left;backdrop-filter:blur(8px)}
.nt .a{display:flex;justify-content:space-between;font-size:22px;color:#555;margin-bottom:8px}.nt b{font-size:28px}.nt p{font-size:30px;margin-top:6px}
.n2{margin:18px 34px 0;background:rgba(255,255,255,.55);color:#222;border-radius:30px;padding:20px 30px;text-align:left;font-size:24px}
.cap{position:absolute;bottom:70px;left:0;right:0}.cap h1{font-family:'Cormorant Garamond';font-size:66px;line-height:1.05;margin-bottom:28px}
.btn{background:#f0c977;color:#1b1430}`,
`<div class="ph"><div class="tm">23:47</div><div class="dt">quinta-feira, 26 de dezembro</div>
<div class="nt"><div class="a"><span>💬 MENSAGENS</span><span>agora</span></div><b>Ele</b><p>oi… você ainda pensa em mim?</p></div>
<div class="n2">✦ Estrela Guia: as cartas já sabem se ele volta</div></div>
<div class="cap"><h1>Ele vai te procurar?</h1><span class="btn">Tirar 3 cartas</span></div>`));

// 2 cartão de embarque
add('lv3-embarque', 'Cartão de embarque: reencontro', '10 Quando seu ex volta + 07 Chance de volta', 'Bilhete de embarque "Destino: reencontro" com data prevista e as cartas como portão (formato novo: bilhete)', 'outros', 'Conta B', base(`
body{background:#dfe9f3;color:#16243a;display:flex;flex-direction:column;align-items:center;justify-content:center}
h1{font-family:'Playfair Display';font-size:74px;text-align:center;line-height:1.05;margin-bottom:50px}
.bp{width:940px;background:#fff;border-radius:34px;box-shadow:0 24px 60px rgba(22,36,58,.2);overflow:hidden}
.top{background:#16243a;color:#fff;padding:28px 44px;display:flex;justify-content:space-between;font-weight:800;font-size:28px;letter-spacing:2px}
.rt{display:flex;align-items:center;justify-content:space-between;padding:44px 50px 20px}.rt div{text-align:center}.rt b{display:block;font-size:84px;font-weight:900}.rt span{font-size:24px;opacity:.6;letter-spacing:2px}
.pl{font-size:60px;opacity:.5}
.gr{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:20px 50px 36px}.gr span{display:block;font-size:20px;opacity:.55;letter-spacing:2px}.gr b{font-size:34px}
.cut{border-top:4px dashed #c9d3df;margin:0 30px}.bt{display:flex;align-items:center;justify-content:space-between;padding:30px 50px}
.bc{height:80px;width:380px;background:repeating-linear-gradient(90deg,#16243a 0 4px,#fff 4px 8px,#16243a 8px 10px,#fff 10px 15px)}
.cta{margin-top:50px}.btn{background:#16243a;color:#fff}`,
`<h1>Seu voo de volta<br>para ele já tem data?</h1>
<div class="bp"><div class="top"><span>✦ ESTRELA GUIA AIRLINES</span><span>CARTÃO DE EMBARQUE</span></div>
<div class="rt"><div><b>VOCÊ</b><span>SAUDADE</span></div><div class="pl">✈</div><div><b>ELE</b><span>REENCONTRO</span></div></div>
<div class="gr"><div><span>DATA</span><b>?? / 2027</b></div><div><span>PORTÃO</span><b>3 cartas</b></div><div><span>ASSENTO</span><b>ao lado</b></div></div>
<div class="cut"></div><div class="bt"><div class="bc"></div>${c3(BACK, 90)}</div></div>
<div class="cta"><span class="btn">Ver a data nas cartas</span></div>`));

// 3 checklist de sinais
add('lv3-sinais', '5 sinais de que ele pensa em você', 'E1 O que ele sente + 04 Ele está te ignorando', 'Lista de 5 sinais com caixinhas marcadas à mão e 3 cartas no rodapé (formato novo: checklist)', 'cartas', 'ZX01', base(`
body{background:#fbf3ea;color:#2c1d17;padding:90px 80px}
h1{font-family:'Cormorant Garamond';font-weight:700;font-size:86px;line-height:1}
h1 i{color:#b23a48}.sub{font-size:32px;margin:22px 0 46px;opacity:.75}
.it{display:flex;align-items:center;gap:30px;font-size:38px;font-weight:600;padding:22px 0;border-bottom:2px solid #ead9c6}
.bx{width:62px;height:62px;border:4px solid #2c1d17;border-radius:12px;flex:none;position:relative}
.bx.on:after{content:'✓';position:absolute;left:6px;top:-26px;font-family:Caveat;font-size:96px;color:#b23a48}
.ft{margin-top:50px;display:flex;align-items:center;justify-content:space-between}
.ft p{font-family:Caveat;font-size:50px;color:#b23a48;line-height:1}`,
`<h1>5 sinais de que ele<br>ainda <i>pensa em você</i></h1><div class="sub">Quantos você já notou?</div>
${[['Visualiza seus stories na hora', 1], ['Curtiu uma foto antiga sua', 1], ['Perguntou de você para alguém', 0], ['Sonhou com ele mais de uma vez', 1], ['Sente que ele está por perto', 0]].map(([t, on]) => `<div class="it"><div class="bx ${on ? 'on' : ''}"></div>${t}</div>`).join('')}
<div class="ft"><p>as cartas<br>confirmam →</p>${c3(BACK, 130)}</div>`));

// 4 carta manuscrita
add('lv3-bilhete', 'A carta que ele nunca te mandou', 'E1 O que ele sente + 04 Ele está te ignorando porque…', 'Carta escrita à mão, com trechos riscados, e uma carta de tarô por cima (formato novo: bilhete manuscrito)', 'cartas', 'BM V2', base(`
body{background:radial-gradient(circle at 40% 30%,#4a3528,#21160f 80%);color:#f6ead8}
.pp{position:absolute;left:90px;top:70px;width:820px;height:900px;background:#f8f0de;transform:rotate(-4deg);box-shadow:0 30px 70px rgba(0,0,0,.6);padding:80px 70px;color:#2b2a5a;font-family:Caveat;font-size:58px;line-height:1.28;
 background-image:repeating-linear-gradient(180deg,transparent 0 73px,rgba(43,42,90,.12) 73px 75px)}
.pp s{opacity:.7}.pp .bl{display:inline-block;background:#2b2a5a;height:40px;border-radius:6px;vertical-align:middle}
.cd{position:absolute;right:60px;top:620px;width:290px;transform:rotate(12deg);border-radius:16px;box-shadow:0 24px 50px rgba(0,0,0,.6)}
.cap{position:absolute;left:0;right:0;bottom:0;padding:34px 0 50px;text-align:center;background:linear-gradient(180deg,rgba(33,22,15,0),#21160f 30%)}
.cap h1{font-family:'Cormorant Garamond';font-weight:700;font-size:62px;margin-bottom:22px;text-shadow:0 4px 18px rgba(0,0,0,.6)}.btn{background:#f0c977;color:#21160f}`,
`<div class="pp">Oi, eu sei que <s>sumi</s> errei.<br>Eu nunca tive coragem de<br>te dizer que <span class="bl" style="width:300px"></span><br>e que ainda <span class="bl" style="width:220px"></span>…<br>Penso em você <s>às vezes</s><br>todo dia.</div>
<img class="cd" src="${CREAM}"><div class="cap"><h1>O que ele não tem coragem de te dizer</h1><span class="btn">Revelar com as cartas</span></div>`));

// 5 compatibilidade
add('lv3-compat', 'Compatibilidade: você + ele', '11 Nome do futuro marido + K1 casada', 'Duas iniciais e um anel de compatibilidade de 87% (formato novo: medidor de casal)', 'casar', 'ZX01', base(`
body{background:linear-gradient(180deg,#ffe6ea,#ffd0d8);color:#4a1424;text-align:center;padding-top:100px}
h1{font-family:'Playfair Display';font-size:76px;line-height:1.05}.sub{font-size:32px;margin:20px 0 50px;opacity:.8}
.row{display:flex;justify-content:center;align-items:center;gap:40px}
.in{width:200px;height:200px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-family:'Playfair Display';font-size:110px;box-shadow:0 12px 30px rgba(74,20,36,.18)}
.pl{font-size:80px;color:#d6455d}
.ring{width:420px;height:420px;margin:50px auto 30px;border-radius:50%;background:conic-gradient(#d6455d 0 87%,#fff 87% 100%);display:flex;align-items:center;justify-content:center}
.ring div{width:340px;height:340px;border-radius:50%;background:#ffe3e8;display:flex;flex-direction:column;align-items:center;justify-content:center}
.ring b{font-size:120px;font-weight:900}.ring span{font-size:28px;letter-spacing:2px}
.btn{background:#4a1424;color:#fff}`,
`<h1>Você e ele<br>dão certo?</h1><div class="sub">Coloque a inicial de vocês dois</div>
<div class="row"><div class="in">A</div><div class="pl">+</div><div class="in">?</div></div>
<div class="ring"><div><b>87%</b><span>COMPATÍVEIS</span></div></div><span class="btn">Fazer o teste do casal</span>`));

// 6 roleta das iniciais
const letras = 'ABCDEFGJLMPR'.split('');
add('lv3-roleta', 'Roleta: a inicial do futuro marido', '11 Nome do futuro marido + 12 Convite de casamento', 'Roda com 12 letras e ponteiro parando numa delas (formato novo: roleta)', 'casar', 'Conta B', base(`
body{background:radial-gradient(circle at 50% 55%,#2c1a4d,#120a22 75%);color:#fff;text-align:center;padding-top:80px}
h1{font-family:'Cormorant Garamond';font-weight:700;font-size:84px;line-height:1.02}h1 i{color:#f0c977}
.wh{position:relative;width:760px;height:760px;margin:60px auto 0}
.w{width:100%;height:100%;border-radius:50%;border:14px solid #f0c977;background:conic-gradient(${letras.map((_, i) => `${i % 2 ? '#3d2a6b' : '#5b3fa0'} ${i * 30}deg ${(i + 1) * 30}deg`).join(',')});transform:rotate(-18deg);box-shadow:0 0 80px rgba(240,201,119,.35)}
.l{position:absolute;left:50%;top:50%;width:0;height:0}.l span{position:absolute;left:-30px;top:-330px;width:60px;text-align:center;font-family:'Playfair Display';font-size:58px;font-weight:900}
.hub{position:absolute;left:50%;top:50%;width:150px;height:150px;margin:-75px;border-radius:50%;background:#f0c977;color:#120a22;display:flex;align-items:center;justify-content:center;font-size:70px}
.pt{position:absolute;left:50%;top:-40px;margin-left:-36px;border-left:36px solid transparent;border-right:36px solid transparent;border-top:80px solid #fff;filter:drop-shadow(0 4px 8px rgba(0,0,0,.5))}
.btn{background:#f0c977;color:#120a22;margin-top:56px}`,
`<h1>Gire e descubra a<br><i>inicial do seu marido</i></h1>
<div class="wh"><div class="w"></div>${letras.map((c, i) => `<div class="l" style="transform:rotate(${i * 30 - 3}deg)"><span>${c}</span></div>`).join('')}<div class="hub">✦</div><div class="pt"></div></div>
<span class="btn">Girar a roleta</span>`));

// 7 envelope lacrado
add('lv3-envelope', 'Seu convite chegou (envelope lacrado)', '12 Convite de casamento + 21 Convite florido', 'Envelope fechado com lacre de cera: "abra e veja com quem você casa" (formato novo: envelope, não o convite aberto)', 'casar', 'BM V2', base(`
body{background:#efe7dc;color:#3a2a1f;text-align:center;padding-top:110px}
h1{font-family:'Cormorant Garamond';font-weight:700;font-size:88px;line-height:1}.sub{font-size:32px;margin:22px 0 70px;opacity:.75}
.env{position:relative;width:860px;height:560px;margin:0 auto;background:#fbf6ee;border-radius:14px;box-shadow:0 26px 60px rgba(58,42,31,.25);overflow:hidden}
.fl{position:absolute;left:0;top:0;width:0;height:0;border-left:430px solid transparent;border-right:430px solid transparent;border-top:330px solid #f3eadc;filter:drop-shadow(0 6px 6px rgba(0,0,0,.08))}
.bt1{position:absolute;left:0;bottom:0;border-left:430px solid #f6efe4;border-top:280px solid transparent;width:0}.bt2{position:absolute;right:0;bottom:0;border-right:430px solid #f6efe4;border-top:280px solid transparent;width:0}
.seal{position:absolute;left:50%;top:270px;width:150px;height:150px;margin-left:-75px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#c4414f,#7e1824);box-shadow:0 8px 18px rgba(0,0,0,.35);color:#f7d9c4;font-family:'Cormorant Garamond';font-size:76px;line-height:150px}
.to{position:absolute;left:0;right:0;bottom:40px;font-family:Caveat;font-size:48px;color:#6a5444}
.btn{background:#3a2a1f;color:#fff;margin-top:70px}`,
`<h1>O seu convite<br>de casamento chegou</h1><div class="sub">Abra e veja com quem e quando você casa</div>
<div class="env"><div class="bt1"></div><div class="bt2"></div><div class="fl"></div><div class="seal">✦</div><div class="to">para: você · 2027</div></div>
<span class="btn">Abrir o convite</span>`));

// 8 jornal
add('lv3-jornal', 'Jornal: manchete do seu 2027', 'C1 Tarô do dia + 13 Relatório lunar', 'Capa de jornal "Edição 2027" com a manchete do amor e a carta do ano (formato novo: jornal)', 'outros', 'Conta B', base(`
body{background:#e9e4d8;color:#1b1b1b;padding:60px 64px;font-family:Georgia,serif}
.mh{text-align:center;border-bottom:6px double #1b1b1b;padding-bottom:16px}.mh b{font-family:'Playfair Display';font-weight:900;font-size:104px;letter-spacing:-2px}
.mt{display:flex;justify-content:space-between;font-family:'Courier Prime';font-size:22px;padding:10px 0;border-bottom:2px solid #1b1b1b}
h1{font-family:'Playfair Display';font-weight:900;font-size:96px;line-height:.98;margin:34px 0 20px}
.lead{font-size:34px;line-height:1.35;font-style:italic;margin-bottom:30px}
.cols{display:flex;gap:40px}.cols img{width:290px!important;flex:none;border:3px solid #1b1b1b;filter:grayscale(.2)}
.cols p{font-size:34px;line-height:1.45;column-count:1}.cols p:first-letter{font-family:'Playfair Display';font-size:90px;float:left;line-height:.8;margin:8px 10px 0 0}
.ft{position:absolute;bottom:56px;left:64px;right:64px;background:#1b1b1b;color:#e9e4d8;text-align:center;font-family:Montserrat;font-weight:800;font-size:34px;padding:24px;border-radius:12px}`,
`<div class="mh"><b>O Destino</b></div><div class="mt"><span>EDIÇÃO 2027</span><span>✦ ESTRELA GUIA</span><span>SÓ PARA VOCÊ</span></div>
<h1>2027: o ano em que o amor bate à sua porta</h1><div class="lead">As cartas já mostram o mês exato. A sua edição está pronta.</div>
<div class="cols"><img src="${CREAM}"><p>Fontes ligadas ao tarô confirmam: o próximo ano traz uma virada no amor para quem nasceu sob a sua data. A reportagem completa revela o mês, o sinal e o que fazer quando ele chegar.</p></div>
<div class="ft">LER A MINHA EDIÇÃO →</div>`));

// 9 bloco de notas do celular
add('lv3-notas', 'Bloco de notas: o que vem em 2027', 'C1 Tarô do dia + 13 Relatório lunar + 02 Data rosa', 'Print do app de notas com a lista "2027" marcada pelas cartas (formato novo: notas do celular)', 'outros', 'BM V2', base(`
body{background:#f2f2f7;color:#111}
.bar{display:flex;justify-content:space-between;padding:40px 60px 0;font-weight:700;font-size:30px}
.nav{display:flex;justify-content:space-between;padding:40px 50px 10px;color:#e2a400;font-size:36px;font-weight:600}
.pg{background:#fff;margin:20px 40px 0;border-radius:30px;padding:50px 56px;height:1020px}
.dt{text-align:center;color:#999;font-size:24px;margin-bottom:24px}h1{font-size:62px;font-weight:800;margin-bottom:30px}
.li{display:flex;gap:26px;align-items:flex-start;font-size:42px;line-height:1.3;margin-bottom:36px}
.ck{width:48px;height:48px;border-radius:50%;border:3px solid #c7c7cc;flex:none;margin-top:4px}.ck.on{background:#e2a400;border-color:#e2a400;position:relative}.ck.on:after{content:'✓';position:absolute;left:10px;top:-2px;color:#fff;font-size:34px;font-weight:900}
.li.on span{color:#8e8e93;text-decoration:line-through}.li u{text-decoration:none;background:#fff2b8}
.sg{margin-top:40px;font-size:30px;color:#8e8e93}.sg b{color:#111}`,
`<div class="bar"><span>9:41</span><span>●●● 5G ▮</span></div><div class="nav"><span>‹ Notas</span><span>⋯</span></div>
<div class="pg"><div class="dt">26 de dezembro de 2026 às 23:12</div><h1>2027 segundo as cartas ✨</h1>
<div class="li on"><div class="ck on"></div><span>Deixar ir quem não ficou</span></div>
<div class="li"><div class="ck"></div><span>Conhecer alguém em <u>março</u> (carta: Os Amantes)</span></div>
<div class="li"><div class="ck"></div><span>Ele volta a falar comigo? <u>sim, em maio</u></span></div>
<div class="li"><div class="ck"></div><span>Viagem que muda tudo</span></div>
<div class="li"><div class="ck"></div><span>Pedido em <u>outubro</u> 💍</span></div>
<div class="sg">✦ Fiz a minha leitura na <b>Estrela Guia</b>. Faça a sua: escolha 3 cartas.</div><div style="margin-top:40px">${c3(BACK,150)}</div></div>`));

(async () => {
  const out = process.argv[2]; fs.mkdirSync(out + '/thumbs', { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const x of L) { await pg.setContent(x.html, { waitUntil: 'networkidle' }); await pg.waitForTimeout(300); await pg.screenshot({ path: `${out}/${x.k}.jpg`, type: 'jpeg', quality: 92 }); }
  await b.close();
  fs.writeFileSync(out + '/meta.json', JSON.stringify(L.map(({ html, ...r }) => r), null, 1));
})();
