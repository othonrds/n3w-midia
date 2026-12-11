# -*- coding: utf-8 -*-
from gerar import CSS, page
from conteudo import *
def tarot():
    P=[]; FT='TARÔ SEM COMPLICAÇÃO · BÔNUS DA AGENDA DA BRUXA 2027'
    P.append(page('<div class="cap" style="height:100%"><div class="moon"></div><h1>Tarô sem complicação</h1><div class="de">as 78 cartas explicadas de um jeito simples</div><div class="ed">BÔNUS · AGENDA DA BRUXA 2027</div></div>','dark'))
    P.append(page('<h2>Como ler</h2><div class="orn">✦ ☾ ✦</div>'+''.join(f'<div class="box"><h3>{a}</h3><p>{b}</p></div>' for a,b in [
      ("Antes de tirar","Respire, segure o baralho e pense numa pergunta clara. Prefira \"o que preciso saber sobre...\" a \"vai acontecer?\"."),
      ("Luz e sombra","Cada carta tem um lado de luz e um de sombra. Leia a sombra quando a carta sair invertida ou quando a situação pedir cuidado."),
      ("Arcanos maiores","As 22 cartas maiores falam dos grandes temas da vida. Quando saem muitas numa tiragem, o momento é importante."),
      ("Arcanos menores","As 56 menores mostram o dia a dia, divididas em quatro naipes: Copas (emoções), Paus (ação), Espadas (mente) e Ouros (matéria)."),
      ("Tiragem de uma carta","Para o dia: tire uma carta de manhã e anote na sua agenda. À noite, veja como ela apareceu."),
      ("Tiragem de três cartas","Passado, presente e futuro; ou situação, obstáculo e conselho."),
    ]),ft=FT))
    for i in range(0,22,2):
        h=''
        for n,t,l,s,c in ARCANOS[i:i+2]:
            h+=f'<div class="box" style="min-height:115mm"><div class="big">{n}</div><h2>{t}</h2><p><b>Luz:</b> {l}</p><p><b>Sombra:</b> {s}</p><p><b>Conselho:</b> {c}</p><div class="lines" style="height:36mm;margin-top:3mm"></div></div>'
        P.append(page(h,ft=FT))
    for nai,el,tema in NAIPES:
        cartas=[(f'{a} de {nai}',b.format(t=tema)) for a,b in NUM]+[(f'{a} de {nai}',b.format(t=tema)) for a,b in CORTE]
        P.append(page(f'<h2>Naipe de {nai}</h2><div class="sub">elemento {el} · {tema}</div><div class="orn">✦ ☾ ✦</div>'+'<table>'+''.join(f'<tr><td class="cz" style="width:45mm">{a}</td><td>{b[0].upper()+b[1:]}.</td></tr>' for a,b in cartas[:7])+'</table>',ft=FT))
        P.append(page(f'<h2>{nai} (continuação)</h2><div class="orn">✦ ☾ ✦</div><table>'+''.join(f'<tr><td class="cz" style="width:45mm">{a}</td><td>{b[0].upper()+b[1:]}.</td></tr>' for a,b in cartas[7:])+'</table>',ft=FT))
    return P
def ervas():
    P=[]; FT='BOTICA DA BRUXA BRASILEIRA · BÔNUS DA AGENDA DA BRUXA 2027'
    P.append(page('<div class="cap" style="height:100%"><div class="moon"></div><h1>Botica da Bruxa Brasileira</h1><div class="de">24 ervas que você encontra na feira daqui</div><div class="ed">BÔNUS · AGENDA DA BRUXA 2027</div></div>','dark'))
    for i in range(0,24,4):
        P.append(page(''.join(f'<div class="box"><h3>{n}</h3><p><b>Para:</b> {p}</p><p><b>Como usar:</b> {u}</p></div>' for n,p,u in ERVAS[i:i+4])+'<p style="font-size:8pt;color:#8a7a5a">Uso ritual e aromático. Não substitui orientação médica. Gestantes, crianças e pets: consulte um profissional antes de usar qualquer erva.</p>',ft=FT))
    return P
for nome,fn in (('tarot',tarot),('ervas',ervas)):
    open(f'/home/user/ab/out/{nome}.html','w').write(f'<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head><body>{"".join(fn())}</body></html>')
    print(nome)
