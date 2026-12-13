import sys
I='file:///home/user/cv/img/'
CSS="""*{box-sizing:border-box;margin:0;padding:0}body{width:1080px;height:1350px;overflow:hidden;font-family:Inter,sans-serif}
.c{position:absolute}.r{border-radius:22px}"""
A={}
A['n1']=f"""<div style="width:1080px;height:1350px;position:relative;background:radial-gradient(circle at 50% 45%,#0d5a33 0%,#062b18 55%,#03170c 100%);color:#fff">
<div class=c style="left:60px;top:46px;font-weight:800;font-size:30px;letter-spacing:1px">VIRADA <span style="color:#3ff08a">SEM DÍVIDAS</span></div>
<div class=c style="right:60px;top:50px;font-size:20px;letter-spacing:3px;opacity:.8;text-align:right">OFERTA DE<br>FIM DE ANO</div>
<div class=c style="left:0;width:100%;top:120px;text-align:center;font-family:'Inter Display';font-weight:900;font-size:112px;letter-spacing:-3px;text-shadow:0 0 30px rgba(63,240,138,.35)">PAGUE UMA VEZ.</div>
<div class=c style="left:0;width:100%;top:252px;text-align:center;font-weight:900;font-size:50px;line-height:1.05;color:#3ff08a">SAIA DAS DÍVIDAS<br><span style="color:#fff">EM 2027.</span></div>
<img class="c" src="{I}kit.jpg" style="left:290px;top:400px;width:500px;border-radius:28px;box-shadow:0 0 0 3px #3ff08a,0 0 70px rgba(63,240,138,.55)">
""" + "".join(f'<div class=c style="{s};width:220px;padding:16px 18px;border:2px solid #3ff08a;border-radius:18px;background:rgba(5,40,22,.85);box-shadow:0 0 18px rgba(63,240,138,.35);font-size:23px;font-weight:700;line-height:1.15">{t}</div>' for s,t in [("left:20px;top:430px","Guia em<br><span style=color:#3ff08a>7 passos</span>"),("left:20px;top:560px","Cartas<br><span style=color:#3ff08a>prontas</span>"),("left:20px;top:690px","Planilha<br><span style=color:#3ff08a>Dívida Zero</span>"),("right:20px;top:430px","Cartão de<br><span style=color:#3ff08a>crédito</span>"),("right:20px;top:560px","Cheque<br><span style=color:#3ff08a>especial</span>"),("right:20px;top:690px","Consignado<br><span style=color:#3ff08a>sem sufoco</span>")]) + f"""
<div class=c style="left:620px;top:880px;width:400px;padding:22px 0 18px;text-align:center;border:3px solid #3ff08a;border-radius:24px;background:#063a20;box-shadow:0 0 50px rgba(63,240,138,.6);transform:rotate(-4deg)">
<div style="font-size:24px;font-weight:800;letter-spacing:1px">PROTOCOLO + 6 BÔNUS</div>
<div style="font-family:'Inter Display';font-size:120px;font-weight:900;line-height:1;color:#3ff08a">R$37</div>
<div style="display:inline-block;margin-top:6px;background:#3ff08a;color:#03170c;font-weight:900;font-size:26px;padding:6px 22px;border-radius:10px">UMA ÚNICA VEZ</div></div>
<div class=c style="left:60px;top:960px;font-size:32px;font-weight:700;line-height:1.3;color:#cfeedd;font-style:italic">Sem mensalidade.<br>Acesso na hora<br>no seu e-mail.</div>
<div class=c style="left:140px;top:1120px;width:800px;height:96px;border-radius:60px;background:linear-gradient(#5cff9f,#22c56a);color:#03170c;font-size:38px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 0 40px rgba(63,240,138,.5)">→ QUERO O PROTOCOLO →</div>
<div class=c style="left:0;width:100%;top:1250px;display:flex;justify-content:space-around;font-size:21px;color:#bfe8cf;padding:0 40px">
<span>◎ Pix · pagamento único</span><span>⚡ Acesso imediato</span><span>✓ Garantia de 7 dias</span></div></div>"""

A['n2']=f"""<div style="width:1080px;height:1350px;position:relative;background:linear-gradient(160deg,#f3fbf5 0%,#e4f6e9 60%,#cfeeda 100%);color:#10301f">
<div class=c style="right:-120px;top:-80px;width:600px;height:600px;border-radius:50%;background:#bfe9cc"></div>
<div class=c style="left:0;width:100%;top:44px;text-align:center;font-weight:900;font-size:40px;color:#1d9a52">✦ Virada Sem Dívidas</div>
<div class=c style="left:60px;top:130px;font-family:'Inter Display';font-weight:900;font-size:80px;line-height:1.02;letter-spacing:-2px">Seu salário<br><span style="color:#1d9a52">não sumiu.</span></div>
<div class=c style="left:60px;top:315px;font-weight:800;font-size:52px;line-height:1.15">Ele está indo<br><span style="background:#c9f0d5;padding:0 10px;border-radius:10px">pro banco</span><br>em juros.</div>
<div class=c style="left:60px;top:540px;width:430px;font-size:26px;line-height:1.35;color:#2c4a3a">O Protocolo mostra a ordem de quitar, o valor justo de cada dívida e as cartas prontas para pedir desconto.</div>
""" + "".join(f'<div class=c style="left:60px;top:{700+i*92}px;width:410px;height:78px;background:#fff;border-radius:16px;box-shadow:0 6px 18px rgba(16,48,31,.08);display:flex;align-items:center;gap:16px;padding:0 18px;font-size:24px;font-weight:600"><span style="width:46px;height:46px;border-radius:12px;background:#1d9a52;color:#fff;display:flex;align-items:center;justify-content:center;font-size:24px">{e}</span>{t}</div>' for i,(e,t) in enumerate([("1","Guia em 7 passos"),("✉","Cartas prontas de negociação"),("▦","Planilha Dívida Zero 2027"),("＝","Calculadora do valor justo")])) + f"""
<img class=c src="{I}planilha.jpg" style="left:500px;top:300px;width:560px;border-radius:24px;box-shadow:0 30px 60px rgba(16,48,31,.25);transform:rotate(3deg)">
<img class=c src="{I}k_main.png" style="left:640px;top:610px;width:300px;border-radius:14px;box-shadow:0 30px 50px rgba(16,48,31,.35);transform:rotate(-4deg)">
<div class=c style="left:490px;top:920px;width:540px;padding:20px 26px;border-radius:26px;background:linear-gradient(#22a85d,#137a3f);color:#fff;box-shadow:0 20px 40px rgba(19,122,63,.35)">
<div style="display:inline-block;background:#c9f0d5;color:#0f5a30;font-weight:800;font-size:22px;padding:5px 16px;border-radius:30px">★ Oferta de fim de ano</div>
<div style="display:flex;align-items:baseline;gap:14px;margin-top:6px"><span style="font-size:34px;font-weight:700">Tudo por</span><span style="font-family:'Inter Display';font-size:100px;font-weight:900;line-height:1;white-space:nowrap">R$ 37</span></div>
<div style="font-size:24px;font-weight:700;background:rgba(0,0,0,.18);border-radius:12px;padding:6px 14px;display:inline-block">🔒 Pague uma vez, no Pix</div></div>
<div class=c style="left:60px;top:1225px;width:960px;height:90px;background:#fff;border-radius:24px;box-shadow:0 8px 24px rgba(16,48,31,.1);display:flex;align-items:center;gap:20px;padding:0 26px;font-size:28px;font-weight:600">
<span style="width:56px;height:56px;border-radius:50%;background:#1d9a52;color:#fff;display:flex;align-items:center;justify-content:center;font-size:30px">→</span>Toque em <b style="color:#1d9a52">Saiba mais</b> e comece a quitar em 2027</div></div>"""

A['n3']=f"""<div style="width:1080px;height:1350px;position:relative;background:radial-gradient(circle at 50% 30%,#1a2f6e 0%,#0b1a45 55%,#060f2c 100%);color:#fff;font-family:'DejaVu Serif',serif">
<div class=c style="left:30px;top:30px;right:30px;bottom:30px;border:2px solid #b8954a;border-radius:6px"></div>
<div class=c style="left:0;width:100%;top:80px;text-align:center"><span style="border:2px solid #d4b062;color:#e8cf8a;border-radius:40px;padding:10px 34px;font-size:26px;letter-spacing:6px;font-family:Inter">KIT COMPLETO · 7 ITENS</span></div>
<div class=c style="left:0;width:100%;top:170px;text-align:center;font-size:72px;font-weight:700;line-height:1.12">Pagou o mínimo<br>de novo?<br><span style="color:#e3bf63">E agora?</span></div>
<div class=c style="left:120px;width:840px;top:455px;text-align:center;font-size:31px;line-height:1.4;color:#d7dcef">Enquanto você paga só o mínimo, os juros crescem todo mês. Existe uma ordem certa para negociar.</div>
<img class=c src="{I}k_cartao.png" style="left:95px;top:650px;width:250px;border-radius:8px;box-shadow:0 25px 50px rgba(0,0,0,.6);transform:rotate(-5deg)">
<img class=c src="{I}k_main.png" style="left:375px;top:600px;width:330px;border-radius:8px;box-shadow:0 30px 60px rgba(0,0,0,.7)">
<img class=c src="{I}k_consig.png" style="left:735px;top:650px;width:250px;border-radius:8px;box-shadow:0 25px 50px rgba(0,0,0,.6);transform:rotate(5deg)">
<div class=c style="left:0;width:100%;top:1010px;text-align:center;font-size:30px;color:#d7dcef">“Protocolo Dívida Zero 2027” + planilha + cartas + 4 guias</div>
<div class=c style="left:0;width:100%;top:1065px;display:flex;justify-content:center;align-items:flex-end;gap:22px">
<div style="font-size:34px;color:#d7dcef;text-align:right;line-height:1.2;padding-bottom:16px">tudo<br>por apenas</div>
<div style="font-size:150px;font-weight:700;line-height:1;background:linear-gradient(#f5dc93,#b98a2e);-webkit-background-clip:text;color:transparent"><span style="font-size:60px;vertical-align:top">R$</span>37</div></div>
<div class=c style="left:270px;top:1232px;width:540px;height:80px;border-radius:12px;background:linear-gradient(#2fa765,#1b7c48);display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:700">Quero o kit completo</div></div>"""

A['n4']=f"""<div style="width:1080px;height:1350px;position:relative;background:#fff;color:#0e1b2c">
<div class=c style="left:70px;top:70px;font-family:'Inter Display';font-weight:900;font-size:104px;letter-spacing:-3px;line-height:1">Kit <span style="color:#6a2bc2">Virada</span><br><span style="font-size:76px">Sem Dívidas</span></div>
<div class=c style="left:70px;top:290px;width:940px;font-size:38px;font-weight:700;line-height:1.3"><span style="background:#6a2bc2;color:#fff;border-radius:10px;padding:0 12px">7 materiais</span>: o plano para quitar e as cartas para pedir desconto</div>
<img class=c src="{I}k_main.png" style="left:70px;top:450px;width:390px;border-radius:12px;box-shadow:0 30px 50px rgba(14,27,44,.3);transform:rotate(-3deg)">
<div class=c style="left:480px;top:600px;font-size:130px;font-weight:900;color:#6a2bc2">+</div>
<img class=c src="{I}k_cartasbox.png" style="left:600px;top:500px;width:420px;border-radius:12px;box-shadow:0 30px 50px rgba(14,27,44,.3);transform:rotate(3deg)">
<div class=c style="left:620px;top:870px;width:400px;font-size:27px;font-weight:600;line-height:1.35;color:#3a4657">+ Planilha Dívida Zero 2027<br>+ Calculadora do valor justo<br>+ Guias do cartão, cheque especial e consignado</div>
<div class=c style="left:70px;top:1010px;display:flex;align-items:center;gap:30px">
<span style="font-size:130px;font-weight:900;color:#6a2bc2">=</span>
<span style="font-size:80px;font-weight:900;align-self:flex-start;margin-top:30px">R$</span>
<span style="font-family:'Inter Display';font-size:270px;font-weight:900;line-height:.9;letter-spacing:-10px;text-shadow:8px 8px 0 #d9c5f5">37</span></div>
<div class=c style="left:680px;top:1110px;font-size:32px;font-weight:700">Pagamento único</div>
<div class=c style="left:680px;top:1160px;background:#6a2bc2;color:#fff;font-size:27px;font-weight:800;padding:10px 20px;border-radius:12px">no Pix · acesso na hora</div>
<div class=c style="left:70px;top:1275px;font-size:28px;font-weight:800;color:#6a2bc2">Virada Sem Dívidas</div></div>"""

items=["Protocolo Dívida Zero 2027 (7 passos)","Planilha Dívida Zero 2027","Cartas Prontas de Negociação","Calculadora do Valor Justo","Protocolo Cartão Quitado","Protocolo Cheque Especial Quitado","Protocolo Consignado sem Sufoco"]
A['n5']=f"""<div style="width:1080px;height:1350px;position:relative;background:#101010;color:#fff">
<div class=c style="left:70px;top:70px;font-size:34px;font-weight:600;display:flex;align-items:center;gap:16px"><span style="width:30px;height:30px;border-radius:8px;background:#c6f432"></span>Virada Sem Dívidas</div>
<div class=c style="left:70px;top:140px;font-size:92px;font-weight:600;line-height:1.05;letter-spacing:-2px">Kit completo<br>para sair das<br>dívidas em 2027</div>
""" + "".join(f'<div class=c style="left:70px;top:{480+i*58}px;font-size:33px"><b style="color:#c6f432;display:inline-block;width:68px">0{i+1}</b>{t}</div>' for i,t in enumerate(items)) + f"""
<div class=c style="left:70px;top:905px;width:820px;height:100px;border-radius:60px;background:#c6f432;color:#101010;font-size:38px;font-weight:800;display:flex;align-items:center;justify-content:space-between;padding:0 18px 0 46px;box-shadow:0 0 40px rgba(198,244,50,.35)">Tudo por R$ 37, pagamento único<span style="width:66px;height:66px;border-radius:50%;background:#101010;color:#c6f432;display:flex;align-items:center;justify-content:center">→</span></div>
<img class=c src="{I}k_cartao.png" style="left:60px;top:1080px;width:200px;border-radius:8px;transform:rotate(-4deg)">
<img class=c src="{I}k_main.png" style="left:270px;top:1050px;width:250px;border-radius:8px">
<img class=c src="{I}planilha.jpg" style="left:540px;top:1090px;width:330px;border-radius:12px">
<img class=c src="{I}k_consig.png" style="left:880px;top:1080px;width:170px;border-radius:8px;transform:rotate(4deg)"></div>"""

A['n6']=f"""<div style="width:1080px;height:1350px;position:relative;background:radial-gradient(circle at 50% 55%,#1d2f6b 0%,#0f1838 60%,#080d22 100%);color:#fff">
<div class=c style="left:0;width:100%;top:80px;text-align:center;font-weight:900;font-size:64px;letter-spacing:-1px;white-space:nowrap">PROTOCOLO DÍVIDA ZERO 2027:</div>
<div class=c style="left:0;width:100%;top:175px;text-align:center;font-weight:500;font-size:48px">7 Passos + Planilha + Cartas Prontas</div>
<img class=c src="{I}kit.jpg" style="left:110px;top:290px;width:860px;border-radius:30px;box-shadow:0 40px 90px rgba(0,0,0,.6),0 0 0 2px rgba(227,191,99,.6)">
<div class=c style="left:60px;top:1175px;padding:18px 30px;border:3px solid #e3bf63;border-radius:20px;background:#0b1430">
<div style="font-size:40px;font-weight:900;color:#e3bf63">ACESSO IMEDIATO</div><div style="font-size:28px;font-weight:700">+ 6 BÔNUS · R$ 37 NO PIX</div></div>
<div class=c style="left:820px;top:1130px;width:190px;height:190px;border-radius:50%;background:radial-gradient(#f5dc93,#b98a2e);color:#1a1300;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;box-shadow:0 0 0 6px #0b1430,0 0 0 9px #e3bf63"><span style="font-size:22px">GARANTIA</span><span style="font-size:66px;line-height:1">7</span><span style="font-size:22px">DIAS</span></div></div>"""

A['n7']=f"""<div style="width:1080px;height:1350px;position:relative;background:#0b0b0b;color:#f4b324">
<div class=c style="left:50px;top:50px;width:560px;font-size:84px;line-height:1.04;font-weight:300;letter-spacing:1px">NÃO SABE<br><b style="font-weight:900">QUAL<br>DÍVIDA<br>PAGAR<br>PRIMEIRO</b><br>NEM O QUE<br>FALAR PARA<br>O BANCO?</div>
<div class=c style="left:630px;top:60px;width:400px;font-size:36px;font-weight:800;line-height:1.2">Receba o passo a passo com a ordem certa de quitar e cartas prontas para pedir desconto e limpar seu nome.</div>
<img class=c src="{I}k_cartasbox.png" style="left:600px;top:470px;width:440px;border-radius:14px;box-shadow:0 0 0 4px #f4b324">
<img class=c src="{I}k_main.png" style="left:640px;top:860px;width:340px;border-radius:12px;transform:rotate(4deg);box-shadow:0 20px 40px rgba(0,0,0,.6)">
<div class=c style="left:50px;top:960px;width:520px;text-align:center;font-size:42px;font-weight:900;line-height:1.15">TOQUE EM<br>“SAIBA MAIS”<br>POR APENAS R$ 37</div>
<div class=c style="left:130px;top:1140px;width:360px;height:100px;border-radius:60px;background:#f4b324;color:#0b0b0b;font-size:44px;font-weight:900;display:flex;align-items:center;justify-content:center">SAIBA MAIS</div>
<div class=c style="left:50px;top:1280px;font-size:24px;color:#8a8a8a">Virada Sem Dívidas · pagamento único no Pix</div></div>"""


for k,h in A.items():
    if len(sys.argv)>1 and k not in sys.argv[1:]: continue
    open(f'/home/user/cv/{k}.html','w').write(f'<!doctype html><meta charset=utf-8><style>{CSS}</style>{h}')
