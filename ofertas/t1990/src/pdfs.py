import html
CSS="""@page{size:A4;margin:16mm 16mm}@page:first{margin:0}body{font-family:Georgia,'DejaVu Serif',serif;color:#222;font-size:12.5pt;line-height:1.55}
.capa{height:297mm;width:210mm;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:var(--c);color:#fff;padding:20mm;page-break-after:always}
.capa h1{font-size:40pt;margin:0 0 6mm;line-height:1.1}.capa p{font-size:15pt;opacity:.92;max-width:140mm}.capa .s{font-size:11pt;letter-spacing:.2em;text-transform:uppercase;opacity:.8;margin-bottom:10mm}
h2{color:var(--c);font-size:19pt;margin:0 0 4mm}h3{color:var(--c);font-size:15pt;margin:6mm 0 2mm}.pg{page-break-before:always}
.v{background:#f6f1e7;border-left:4px solid var(--c);padding:3mm 5mm;font-style:italic;margin:3mm 0}.v b{font-style:normal}
.q{border:1px dashed #bbb;border-radius:3mm;padding:3mm 5mm;font-family:Arial,sans-serif;font-size:11pt;color:#444}
.n{font-family:Arial,sans-serif;font-size:10pt;color:#888}.lin{border-bottom:1px solid #999;height:9mm}
.fr{text-align:center;font-size:15pt;color:var(--c);font-weight:bold;margin:4mm 0}
.dia{border:1px solid #ddd;border-radius:3mm;padding:4mm 6mm;margin:0 0 5mm;page-break-inside:avoid}
.cheque{border:2px solid #b08d2e;border-radius:4mm;padding:8mm;background:#fbf6e6;font-family:Arial,sans-serif;margin:6mm 0}
.cheque .t{font-family:Georgia,serif;font-size:18pt;color:#7a5c12;text-align:center;margin-bottom:5mm}
.env{border:1px dashed #555;height:120mm;position:relative;margin-top:6mm}.env:before{content:'';position:absolute;left:0;top:0;right:0;height:50mm;border-bottom:1px dashed #555;background:linear-gradient(to bottom right,transparent 49.6%,#555 50%,transparent 50.4%),linear-gradient(to bottom left,transparent 49.6%,#555 50%,transparent 50.4%)}
.env span{position:absolute;bottom:20mm;width:100%;text-align:center;font-size:16pt;color:#7a5c12}"""
def doc(cor,corpo):return f"<!DOCTYPE html><html><head><meta charset=utf-8><style>:root{{--c:{cor}}}{CSS}</style></head><body>{corpo}</body></html>"
def capa(s,t,p):return f"<div class=capa><div class=s>{s}</div><h1>{t}</h1><p>{p}</p></div>"
exec(open('tk.py').read())
c=capa("Fé que Fica","30 respostas pra fé do seu filho ou neto","As perguntas que as crianças fazem sobre Deus, respondidas do jeito delas, com um versículo em cada uma.")
c+="<h2>Como usar</h2><p>Escolha um momento tranquilo do dia (no café da manhã, antes de dormir, no caminho da escola). Leia uma pergunta por dia, em voz alta, junto com a criança. Depois leia o versículo e faça a pergunta pra conversar. Não precisa ter todas as respostas: o mais importante é a criança saber que pode perguntar e que vocês buscam as respostas juntos.</p><p>Em 30 dias, ela terá ouvido as razões da fé com as suas palavras, e vai lembrar de quem leu com ela.</p><p class=n>Versículos na tradução Almeida.</p>"
for i,(q,r,v,ref,p) in enumerate(QA,1):
  c+=f"<div class=pg></div><div class=n>Dia {i} de 30</div><h2>{i}. {html.escape(q)}</h2><p>{html.escape(r)}</p><div class=v>“{html.escape(v)}”<br><b>{ref}</b></div><div class=q><b>Pra conversar:</b> {html.escape(p)}</div>"
c+="<div class=pg></div><h2>Um bilhete pra você</h2><p>A fé de uma criança não nasce de sermões longos: nasce de conversas curtas, repetidas, com quem ela ama. Se ela fizer uma pergunta que não está aqui, diga: 'Que pergunta boa! Vamos descobrir juntos?', e abram a Bíblia lado a lado.</p><p>Que a fé do seu filho ou neto fique para sempre.</p>"
open('../pdf-tk.html','w').write(doc("#1f3b5c",c))
exec(open('ho.py').read())
c=capa("Guia de 5 minutos por dia","Ho'oponopono 21 Dias","Sinto muito. Me perdoe. Te amo. Sou grata.<br>Solte as mágoas de 2026 e entre leve em 2027.")
c+=f"<h2>O que é</h2><p>{INTRO}</p><div class=fr>Sinto muito · Me perdoe · Te amo · Sou grata</div><h3>Como fazer (5 minutos)</h3><ol>"+"".join(f"<li>{x}</li>" for x in COMO)+"</ol><p class=n>Prática de autocuidado e reflexão. Não substitui acompanhamento psicológico ou médico.</p>"
sem=["Semana 1 · Eu e a minha família","Semana 2 · Os meus relacionamentos","Semana 3 · A minha vida e o meu futuro"]
for i,(t,txt_,fr) in enumerate(DIAS,1):
  if i in (1,8,15): c+=f"<div class=pg></div><h2>{sem[(i-1)//7]}</h2>"
  c+=f"<div class=dia><div class=n>Dia {i}</div><h3 style='margin-top:1mm'>{t}</h3><p>{txt_}</p><div class=v>{fr}</div><div class=n>Como me sinto hoje:</div><div class=lin></div></div>"
c+="<div class=pg></div><h2>Prática especial da virada</h2><ol>"+"".join(f"<li>{x}</li>" for x in VIRADA)+"</ol><h3>Meu diário dos 21 dias</h3><p>O que mudou em mim:</p>"+"<div class=lin></div>"*10
open('../pdf-ho.html','w').write(doc("#0a5c63",c))
exec(open('dc.py').read())
c=capa("Kit da Manifestação","Decreto 2027","Escreva o seu ano antes da virada.<br>3 cartas de intenção · cheque simbólico · envelope · prática da noite de 30/12")
c+=f"<h2>Como funciona</h2><p>{INTRO}</p><h3>O que tem no kit</h3><ul><li>Passo a passo da noite de 30/12</li><li>3 cartas de intenção pra imprimir e preencher</li><li>Cheque simbólico do seu 2027</li><li>Envelope pra recortar e montar</li></ul><p class=n>Imprima em papel comum A4. Se quiser, use papel mais grosso pro cheque e pro envelope.</p>"
c+="<div class=pg></div><h2>A prática da noite de 30/12</h2><ol>"+"".join(f"<li style='margin-bottom:3mm'>{x}</li>" for x in PASSOS)+"</ol>"
for t,inst,ini in CARTAS:
  c+=f"<div class=pg></div><h2>{t}</h2><p class=n>{inst}</p><p style='font-size:14pt;margin-top:6mm'><i>{ini}</i></p>"+"<div class=lin></div>"*17+"<p style='margin-top:8mm'>Assinatura: ____________________________ Data: 30/12/2026</p>"
c+="<div class=pg></div><h2>Cheque simbólico do meu 2027</h2><p class=n>Recorte na linha. É um símbolo do que você recebe em 2027 (não é um valor que cai na conta). Escreva o que você deseja receber: paz, saúde, uma conquista, ou uma quantia que represente o seu objetivo.</p>"
c+="<div class=cheque><div class=t>Banco da Vida · 2027</div><p>Pague-se a <b>__________________________________________</b></p><p>a quantia de / o presente de: <b>______________________________________________</b></p><p>______________________________________________________________</p><p style='margin-top:8mm'>Data: 31 de dezembro de 2027 &nbsp;&nbsp;&nbsp; Assinatura: ______________________</p><p class=n style='margin-top:4mm'>Recebido com gratidão.</p></div>"
c+="<div class=pg></div><h2>Envelope do Decreto</h2><p class=n>Recorte pela linha tracejada, dobre a aba de cima e cole as laterais. Escreva o seu nome na frente.</p><div class=env><span>Decreto 2027 · Abrir em 30/12/2027</span></div>"
open('../pdf-dc.html','w').write(doc("#3b2a12",c))
print("ok")
