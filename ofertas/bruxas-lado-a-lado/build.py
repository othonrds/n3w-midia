import json, html, glob, os
E=html.escape
AGV="https://agenda-da-bruxa.vercel.app/img/cri/"
CAV="https://n3w-calendario.vercel.app/calendario/img/"
FB={
'cal09':"https://scontent-iad3-1.xx.fbcdn.net/v/t15.5256-10/902716906_1227440699855015_1889569771571723453_n.jpg?_nc_cat=109&_nc_map=urlgen_bucketless&ccb=1-7&_nc_ohc=UBNrn4xIhucQ7kNvwGZVvHh&_nc_oc=Adq2AxUQGN1EwQFD09JjqWj-Luh-zjinv9m3FGZ0nzzpRvPF2Fe_-MMQ48JfG8zFPwg&_nc_zt=23&_nc_ht=scontent-iad3-1.xx&edm=ALfz3TcEAAAA&_nc_gid=PArLyEcN1KyWjiUlwi57LA&_nc_tpa=Q5bMBQIJxUqc9f__EqnZWtw76MPQcK8lum1GHfCIgXbOHX_49Cm-SLchlcHyUgO5Yu_OK5udd1FhzeNQmog&stp=c0.5000x0.5000f_dst-emg0_p540x960_q75_tt6&ur=d2b52d&_nc_sid=58080a&oh=00_AQVVTQuS30h-CFmYy8IQnRS7ZuP1lyUH9KBnlAQ_pS6nsA&oe=6B2297A1",
'cal08':"https://scontent-iad3-2.xx.fbcdn.net/v/t15.5256-10/906250102_1717733363344734_4523587178664314632_n.jpg?_nc_cat=109&_nc_map=urlgen_bucketless&ccb=1-7&_nc_ohc=g2gOC2CeSIwQ7kNvwEcNvRs&_nc_oc=AdrPtRclyKID11W2HE4_lmENqBpvGt9oJyy36hQYwQkU5f2eadWcqicSRsfYBE4ewXQ&_nc_zt=23&_nc_ht=scontent-iad3-2.xx&edm=ALjApogEAAAA&_nc_gid=1E2svt7bwK4GvAMAQBPWSA&_nc_tpa=Q5bMBQI3OM-e7HOjE4b99S20QcZMaC0COeqT4ANI8E2qZ0UIY4JIji3YB28y9JkMWV2puH3HOHFvZyMmNzI&stp=c0.5000x0.5000f_dst-emg0_p540x960_q75_tt6&ur=d2b52d&_nc_sid=58080a&oh=00_AQUpA9MQfggvMDg11ljj41UpzYyNY30vEQ2_VOh9D9EGtQ&oe=6B22B2C6",
'cal07':"https://scontent-iad3-1.xx.fbcdn.net/v/t15.5256-10/902510026_2085304228838790_3945497046666973961_n.jpg?_nc_cat=109&_nc_map=urlgen_bucketless&ccb=1-7&_nc_ohc=MXPujsjrr_0Q7kNvwEHSC0_&_nc_oc=AdrWNnLyK1i9W9XgguxoXK87GkKa3ZqaHoUwn3MH2q5EiAnSGNPqRrY5KOktJwak-Kk&_nc_zt=23&_nc_ht=scontent-iad3-1.xx&edm=ALfz3TcEAAAA&_nc_gid=sXPJCy70hLa1VdLyeZvpug&_nc_tpa=Q5bMBQKWbIlNfGxnDIZVG4D9QVCFpnd1DFPju7-De5053AMbTdiL_u_t8uZv7Uq9B0P09yQT2BdXwBdHZ-0&stp=c0.5000x0.5000f_dst-emg0_p540x960_q75_tt6&ur=d2b52d&_nc_sid=58080a&oh=00_AQVspqhFgG7eKAeBoM9mKNTSVlOSOOJatSWXhRTb7aibZQ&oe=6B2284A0",
'cal05':"https://scontent-iad3-2.xx.fbcdn.net/v/t15.5256-10/896680491_1152430410822372_4477327163590294431_n.jpg?_nc_cat=101&_nc_map=urlgen_bucketless&ccb=1-7&_nc_ohc=wXw61kFXynsQ7kNvwFN5nj3&_nc_oc=Adq4mPnLWTj50V5Yw_WZ-ICUvUPNQUXe2vn8Ay2Jh3_TE2x02s60I3oFpZV32nQkofA&_nc_zt=23&_nc_ht=scontent-iad3-2.xx&edm=ALfz3TcEAAAA&_nc_gid=JuYWEh9abXqyILr-qR6c6A&_nc_tpa=Q5bMBQK42hYxPWkr5A7IXBEBQs2A0qmuhSwwlXQWuQP5S9F1e763LcMISIW2s_MuWaGVKjMAAQkPfNXx4X0&stp=c0.5000x0.5000f_dst-emg0_p540x960_q75_tt6&ur=d2b52d&_nc_sid=58080a&oh=00_AQXCx9PgQznK6i9cd6nq_CKyKLlBzilcz9yGu00dpYFVbg&oe=6B2286A6",
'cal06':"https://scontent-iad6-1.xx.fbcdn.net/v/t15.5256-10/904568491_1766981424401857_4775156558909298948_n.jpg?_nc_cat=111&_nc_map=urlgen_bucketless&ccb=1-7&_nc_ohc=AjB1yxZWK-AQ7kNvwHDGr-y&_nc_oc=AdpERRbqz8rBPPfbqGUpkAcOqldpealMMg46HwCBJGXNROg0OrLM365nX-1RDCRaIec&_nc_zt=23&_nc_ht=scontent-iad6-1.xx&edm=ALfz3TcEAAAA&_nc_gid=WapawDQOiuyw8-sDsQl-7g&_nc_tpa=Q5bMBQJsu9IgepSo-sPB6a8DBLT627u-DpL0Flh31o441ua1k4tVFS8-lFG2SZvcdYsGe_BzLA-7i-pu-p8&stp=c0.5000x0.5000f_dst-emg0_p540x960_q75_tt6&ur=d2b52d&_nc_sid=58080a&oh=00_AQVG8Y3FvP4t4_a2flYRBs4grbr6QK5htLhS9fL_vYY81Q&oe=6B228273",
'cal04':"https://scontent-iad3-1.xx.fbcdn.net/v/t15.5256-10/901315032_1202461695796350_5643284903598982035_n.jpg?_nc_cat=104&_nc_map=urlgen_bucketless&ccb=1-7&_nc_ohc=Wss4itBrOQ0Q7kNvwH4k2lx&_nc_oc=AdrnTE0oyQUrf10HE7iN5glZAWFTpX2-eM1W_WIK62xXlmfc1LdCbcYyKmi4DS-NPWY&_nc_zt=23&_nc_ht=scontent-iad3-1.xx&edm=ALfz3TcEAAAA&_nc_gid=-1arz3eo5qxr1Y3pf0eGLg&_nc_tpa=Q5bMBQJdMDzwVAyNNdoIShtEbBB8G7uCH8BGKwoHjJSRuTe2lIBf8I3ur0jL_88pX1UleyAOCsI_F95X3Vk&stp=c0.5000x0.5000f_dst-emg0_p540x960_q75_tt6&ur=d2b52d&_nc_sid=58080a&oh=00_AQWcaPDUDV2J8nIwf_SxBn0xDhjbJ8muTDSSZymkIUIdiw&oe=6B228590",
'cal01':"https://scontent-iad6-1.xx.fbcdn.net/v/t15.5256-10/899655362_2953868898322962_6078489008710751990_n.jpg?_nc_cat=103&_nc_map=urlgen_bucketless&ccb=1-7&_nc_ohc=fu3dOF25rYcQ7kNvwF2KSnU&_nc_oc=Adoww6_T2J3LoIOobfhHOp7AN6g2uwfK0SahxJhEZyDLQXwX6JHatRO6a4XtnhulJO8&_nc_zt=23&_nc_ht=scontent-iad6-1.xx&edm=ALfz3TcEAAAA&_nc_gid=h5onlOUQyG6jA0yqkR5Yhg&_nc_tpa=Q5bMBQK_KVTciZmlQuhZ3bxZVo9CkZwwlJahLVgeL-y7aJBK3gZn6pr6VVmhUMHS4jEbyGiekv7Jag9ONEg&stp=c0.5000x0.5000f_dst-emg0_p540x960_q75_tt6&ur=d2b52d&_nc_sid=58080a&oh=00_AQWWg95brjsTOmT6zqYxGZQ95Why9M_9625wa3IeX9XQrw&oe=6B228D34",
'cal02':"https://scontent-iad6-1.xx.fbcdn.net/v/t15.5256-10/902423044_1836455131015017_4631451958609190248_n.jpg?_nc_cat=102&_nc_map=urlgen_bucketless&ccb=1-7&_nc_ohc=dtsj6FYIrdkQ7kNvwEuCJaJ&_nc_oc=AdqBKZVwinudtAGoWztxCWzNfcDMvzyBBwvyIU1nc1tvoZk6vgH_6894jyeNeYzc7hg&_nc_zt=23&_nc_ht=scontent-iad6-1.xx&edm=ALjApogEAAAA&_nc_gid=1E2svt7bwK4GvAMAQBPWSA&_nc_tpa=Q5bMBQLt58eXayZ_fDRYReDUnng00M8jG6NBP0cE0CQGKS1IKXktZ8AXRxQQvbBn9Nmz62olNWVBZnxSLLk&stp=c0.5000x0.5000f_dst-emg0_p540x960_q75_tt6&ur=d2b52d&_nc_sid=58080a&oh=00_AQUFXl5unB34WM5vLpRZc-EP2zNOlfWfrw2NPUNx1NJ9XQ&oe=6B227CF4",
'cal03':"https://scontent-iad3-2.xx.fbcdn.net/v/t15.5256-10/903239970_1158966186982604_1466839220800388985_n.jpg?_nc_cat=111&_nc_map=urlgen_bucketless&ccb=1-7&_nc_ohc=R1-Ie9UrCEoQ7kNvwE7ATnV&_nc_oc=AdqYPHQDBz-ErmBhjxuLwumFoJ6N44hCZVXWdjudwBuOvRp1_UiQBnlm-YOc40hENmU&_nc_zt=23&_nc_ht=scontent-iad3-2.xx&edm=ALjApogEAAAA&_nc_gid=1E2svt7bwK4GvAMAQBPWSA&_nc_tpa=Q5bMBQK7CYOgNkdMjTg3VQpTYDDVs7yqr4lDNB7KEwuBFdvNvfdBBj0hXyI7uNgmLByoG3TxuHpu33rIK5s&stp=c0.5000x0.5000f_dst-emg0_p540x960_q75_tt6&ur=d2b52d&_nc_sid=58080a&oh=00_AQVtpOf7YWidthlSdpg2XuoybSx2lbUPA3aNf9ztv7zt0Q&oe=6B229267",
'calimg':"https://scontent-iad3-2.xx.fbcdn.net/v/t45.1600-4/956298476_122122935651512283_6765642232354565057_n.png?stp=dst-jpg_tt6&_nc_cat=101&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=ff4730&_nc_ohc=G6IdTCf4Y-4Q7kNvwGC3ko5&_nc_oc=AdoxFr_Q0W7Rf7Kx8PDMMwofDOr1hFPdJUQ43S_jrJLqh1ghvakfrCUsEgcmrS9UzFE&_nc_zt=1&_nc_ht=scontent-iad3-2.xx&edm=ALfz3TcEAAAA&_nc_gid=3Y-D1MVR2DeHWJMFmgX2LA&_nc_tpa=Q5bMBQJcHdV7rlPF489WbTP5rr3Yhcw6RzViiTuCvuPSIQFV-RTLIcjvvizK5TZZsnnBzDeZnBUAmy8W-Do&oh=00_AQWgi0BcMgaUp3GMUydCMg49riFO5K73qpYLzhm1PT9BnQ&oe=6B229813",
'ab05':"https://scontent-iad3-2.xx.fbcdn.net/v/t15.5256-10/901118953_4460362834213807_4995534350451180667_n.jpg?_nc_cat=101&_nc_map=urlgen_bucketless&ccb=1-7&_nc_ohc=8TboWKsQrs4Q7kNvwG_tL4S&_nc_oc=AdqrFlBBMPJYOiyLXofa1GC75L2TMvDg1pKKQoQBwcHrgfV5vSlMAok_ZXaNdaum3og&_nc_zt=23&_nc_ht=scontent-iad3-2.xx&edm=ALjApogEAAAA&_nc_gid=1E2svt7bwK4GvAMAQBPWSA&_nc_tpa=Q5bMBQIANz8zNwiqde8mx5O6kUDMVkmHOksZ7F0_E8Ax8NEyCkpjtlkwzeEf_4I2Rlzifub46bDTbjmnK5g&stp=c0.5000x0.5000f_dst-emg0_p540x960_q75_tt6&ur=d2b52d&_nc_sid=58080a&oh=00_AQV5_IZcBPoBUb2ECngIbwJpKIkVHrN-KA6wuJ1ts0ggxw&oe=6B22B0F5",
}
CA_ABO="ZX · CALENDÁRIO DAS BRUXAS · ABO 3 vídeos · 12/12"
CA_CBO="ZX · CALENDÁRIO DAS BRUXAS · CBO 1-1-1 · imagem veja o que tem por dentro · 12/12"
AG="ZX · AGENDA DA BRUXA · ABO 4 criativos · 12/12"
# (anuncio, conjunto, campanha, tipo, thumbs[list], titulo, link, ids, status, alerta)
ag=[
("01 selfie com a agenda","01 selfie com a agenda",AG,"imagem",[AGV+"AB-01_4x5.jpg"],"Agenda da Bruxa 2027 com o seu nome · R$27","agenda-da-bruxa.vercel.app","anúncio 120253232703440457",True,None),
("02 selfie altar","02 selfie altar",AG,"imagem",[AGV+"AB-02_4x5.jpg"],"Sua agenda bruxa 2027, feita para o seu signo","agenda-da-bruxa.vercel.app","anúncio 120253232703550457",True,None),
("03 agenda na mesa","03 agenda na mesa",AG,"imagem",[AGV+"AB-03b_4x5.jpg"],"Kit Bruxa 2027: agenda com o seu nome + 4 bônus · R$27","agenda-da-bruxa.vercel.app","anúncio 120253232703590457",True,"O nome diz “agenda na mesa”, mas a imagem foi trocada para a 03b “kit contraste”. Não é mistura de produto, só nome velho."),
("04 eu em 2026 x 2027","04 eu em 2026 x 2027",AG,"imagem",[AGV+"AB-04_4x5.jpg"],"Agenda da Bruxa 2027 · R$27","agenda-da-bruxa.vercel.app","anúncio 120253232703730457",True,None),
("05 vídeo 3D do kit","05 vídeo 3D do kit",AG,"vídeo 14s",[FB['ab05'],"img/ab05-quadros.jpg"],"Kit Bruxa 2027 · só R$27","agenda-da-bruxa.vercel.app","anúncio 120253233250300457",True,None),
]
ca=[
("04 · tour narrado, tudo o que vem","04 · tour narrado",CA_ABO,"vídeo narrado",[FB['cal04']],"Calendário das Bruxas 2027 com o seu nome","n3w-calendario.vercel.app/calendario/","anúncio 120253233644870457",True,None),
("05 · mulher segurando a capa","05 · mulher segurando a capa",CA_ABO,"vídeo",[FB['cal05']],"Calendário das Bruxas 2027 com o seu nome","n3w-calendario.vercel.app/calendario/","anúncio 120253233713170457",True,None),
("06 · pendurando na parede, faixa amarela","06 · pendurando na parede",CA_ABO,"vídeo",[FB['cal06']],"Receba o Calendário das Bruxas 2027","n3w-calendario.vercel.app/calendario/","anúncio 120253233713620457",True,None),
("07 · páginas dos meses passando","07 · páginas dos meses",CA_ABO,"vídeo",[FB['cal07']],"Calendário das Bruxas 2027 · a partir de R$ 17","n3w-calendario.vercel.app/calendario/","anúncio 120253233714000457",True,None),
("08 · mãos folheando com legenda","08 · mãos folheando",CA_ABO,"vídeo",[FB['cal08']],"Chegou o meu Calendário das Bruxas 2027","n3w-calendario.vercel.app/calendario/","anúncio 120253233714790457",True,None),
("09 · altar e ritual com legenda","09 · altar e ritual",CA_ABO,"vídeo",[FB['cal09']],"Seu 2027 mágico, mês a mês","n3w-calendario.vercel.app/calendario/","anúncio 120253233715150457",True,None),
("01 · imagem veja o que tem por dentro","01 (único conjunto)",CA_CBO,"imagem",[FB['calimg']],"Calendário + Grimório ilustrados, mês a mês","n3w-calendario.vercel.app/calendario/","anúncio 120253233005070457",True,None),
]
ca_p=[
("01 · mãos segurando o calendário impresso","01 · mãos segurando",CA_ABO,"vídeo",[FB['cal01']],"Calendário Encantado 2027 personalizado","n3w-calendario.vercel.app/calendario/","anúncio 120253232718210457",False,"Pausado. Texto ainda diz “Calendário Encantado” (nome antigo)."),
("02 · folhas saindo da impressora","02 · impressora",CA_ABO,"vídeo",[FB['cal02']],"Imprima o seu 2027 encantado","n3w-calendario.vercel.app/calendario/","anúncio 120253232718330457",False,"Pausado. Texto ainda diz “Calendário Encantado”."),
("03 · calendário na parede, anotando","03 · parede anotando",CA_ABO,"vídeo",[FB['cal03']],"Seus dias de sorte de 2027 na parede","n3w-calendario.vercel.app/calendario/","anúncio 120253232718370457",False,"Pausado. Texto ainda diz “Calendário Encantado”."),
]
def card(a):
    n,cj,camp,tipo,th,tit,link,ids,on,al=a
    imgs="".join(f'<img loading="lazy" src="{E(u)}" alt="">' for u in th)
    st='<span class="on">● no ar</span>' if on else '<span class="off">● pausado</span>'
    return f'''<div class="card{'' if on else ' pz'}"><div class="th">{imgs}</div><div class="tx">
<b>{E(n)}</b> {st}<br><span class="m">{E(tipo)} · conjunto “{E(cj)}”</span><br><span class="m">campanha: {E(camp)}</span>
<div class="ti">“{E(tit)}”</div><span class="m">leva para: <a href="https://{link}" target="_blank">{E(link)}</a> ✓ · {E(ids)}</span>
{f'<div class="al">⚠ {E(al)}</div>' if al else ''}</div></div>'''
def strip(prefix):
    fs=sorted(os.path.basename(f) for f in glob.glob(f'img/{prefix}*.jpg'))
    return '<div class="strip">'+"".join(f'<a href="img/{f}" target="_blank"><img src="img/{f}"><span>{i+1}</span></a>' for i,f in enumerate(fs))+'</div>'
rows=[
("O que é","<b>Agenda/planner</b> de 170 páginas A4, uma página por semana, com luas, eclipses e sabbats do Sul. Vem com o nome e o signo da pessoa. Vendido como <b>Kit Bruxa 2027</b> com 4 bônus: Tarô sem complicação, Botica da Bruxa Brasileira, Fechamento Mágico 2026 e Roda do Ano do Sul.","<b>Calendário de parede</b>: 12 meses ilustrados para imprimir e pendurar, com fases da lua, sabás do Sul, grimório do mês (deusa, cristal, erva) e um ritual por mês. Capa com o nome da pessoa, feito para o signo. Bônus: wallpapers, adesivos, atlas do zodíaco, roda do ano, calendário lunar; até 31/12 ganha Ritual da Virada + Seus Dias de Lua."),
("Preço","<b>R$ 27</b> o kit · <b>R$ 37</b> com a leitura “Seu Ano 2027”","<b>R$ 17</b> básica · <b>R$ 37</b> completa · <b>R$ 29</b> oferta na saída da tela"),
("Concorrente de referência","Universo Sagrado · <a href='https://www.agendabruxa.online/' target='_blank'>agendabruxa.online</a> · R$ 27 “de 197”","Calendário Mágico 2027 (Livia Montaury) · <a href='https://recursosmagicos.online/elementor-332/' target='_blank'>recursosmagicos.online</a> · R$ 16 / R$ 36. Nos anúncios ela chama de “Calendário das Bruxas”."),
("Nossa página","<a href='https://agenda-da-bruxa.vercel.app/' target='_blank'>agenda-da-bruxa.vercel.app</a>","<a href='https://n3w-calendario.vercel.app/calendario/' target='_blank'>n3w-calendario.vercel.app/calendario/</a>"),
("Nome antigo","—","Calendário Encantado 2027 (trocado hoje 12/12 às 00h, horário de Brasília)"),
("Campanhas no ar","1 campanha ABO, 5 conjuntos de US$ 10/dia = <b>US$ 50/dia</b>","ABO com 6 conjuntos de US$ 11/dia no ar (3 pausados) = US$ 66 + CBO de imagem US$ 20 = <b>US$ 86/dia</b>"),
("Página do Facebook, pixel e público","Estrela Guia · pixel Estrela Guia (compra) · Brasil aberto","Estrela Guia · pixel Estrela Guia (compra) · Brasil aberto"),
]
tbl="".join(f"<tr><th>{k}</th><td>{a}</td><td>{b}</td></tr>" for k,a,b in rows)
achados=[
("ok","Nenhum anúncio está trocado.","Os 5 anúncios da Agenda levam para a página da Agenda e os 7 anúncios no ar do Calendário levam para a página do Calendário. Conferi o link de cada um na Meta agora."),
("ok","Os dois são produtos diferentes e estão separados nas campanhas.","Agenda = planner semanal de 170 páginas. Calendário = 12 folhas de parede com grimório. Cada um tem a sua campanha, a sua página e o seu servidor de pagamento."),
("al","Os nomes ficaram quase iguais.","“Agenda da Bruxa 2027” e “Calendário das Bruxas 2027” (desde hoje, quando “Encantado” virou “das Bruxas”). Os dois prometem “seu nome e seu signo”, luas e sabbats do Sul, PDF para imprimir, e os dois têm um plano de R$ 37. Para quem vê o anúncio, e para nós, parecem o mesmo produto. É a origem mais provável da confusão."),
("al","Mesma Página do Facebook, mesmo pixel, mesmo público.","Os dois rodam pela página Estrela Guia, otimizam a mesma compra do pixel Estrela Guia e miram o Brasil aberto. Na prática disputam as mesmas pessoas, e a Meta não distingue uma venda da Agenda de uma do Calendário. O painel separa pelos links."),
("al","Nomes de campanha desatualizados.","A Agenda se chama “ABO 4 criativos” e tem 5. O Calendário se chama “ABO 3 vídeos” e tem 9 (6 no ar, 3 pausados). O anúncio “03 agenda na mesa” hoje mostra a imagem 03b “kit contraste”."),
("al","Restos do nome antigo “Calendário Encantado”.","Só nos 3 vídeos pausados do Calendário (01, 02, 03). Nenhum anúncio no ar usa mais o nome antigo."),
("al","O nome novo é o mesmo que a concorrente usa nos anúncios dela.","A Livia vende o “Calendário Mágico”, mas nos anúncios chama de “Calendário das Bruxas”. Vale você decidir se quer manter esse nome."),
]
ach="".join(f'<li class="{c}"><b>{E(t)}</b> {E(d)}</li>' for c,t,d in achados)
cs=lambda L:"".join(card(a) for a in L)
H=f'''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Agenda da Bruxa × Calendário das Bruxas · lado a lado</title><style>
body{{margin:0;font:15px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;background:#f6f4f0;color:#1d1a16}}
.w{{max-width:1280px;margin:0 auto;padding:20px}}h1{{font-size:24px;margin:0 0 4px}}h2{{font-size:19px;margin:30px 0 10px;border-bottom:2px solid #d8d0c2;padding-bottom:4px}}
.sub{{color:#6b6257;font-size:13px}}a{{color:#6a3fb0}}
ul.ach{{list-style:none;padding:0}}ul.ach li{{background:#fff;border-left:5px solid #2e9b57;padding:10px 12px;margin:8px 0;border-radius:6px}}ul.ach li.al{{border-color:#d98c12}}
table{{border-collapse:collapse;width:100%;background:#fff;border-radius:8px;overflow:hidden}}th,td{{padding:9px 11px;border-bottom:1px solid #eee;vertical-align:top;text-align:left}}
thead th{{background:#2b2140;color:#fff;font-size:16px}}tbody th{{width:150px;color:#6b6257;font-weight:600}}
.cols{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px}}.cols>div{{min-width:0}}.col h3{{margin:0 0 8px;padding:8px 12px;border-radius:6px;color:#fff}}.ag h3{{background:#1f3a68}}.ca h3{{background:#5a2a6e}}
.card{{display:flex;gap:10px;background:#fff;border-radius:8px;padding:8px;margin-bottom:10px}}.card.pz{{opacity:.75;background:#eee}}
.th{{flex:0 0 120px;display:flex;flex-direction:column;gap:4px}}.th img{{width:120px;border-radius:5px;background:#ddd;min-height:60px;object-fit:cover}}
.tx{{font-size:13px}}.m{{color:#6b6257;font-size:12px}}.ti{{margin:4px 0;font-style:italic}}.on{{color:#2e9b57;font-size:12px}}.off{{color:#999;font-size:12px}}.al{{background:#fff4dd;padding:5px 7px;border-radius:5px;margin-top:5px}}
.strip{{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px}}.strip a{{flex:0 0 auto;position:relative}}.strip img{{height:300px;border-radius:6px;border:1px solid #ccc}}
.strip span{{position:absolute;top:4px;left:4px;background:#000a;color:#fff;font-size:11px;padding:1px 5px;border-radius:9px}}
.live{{width:390px;max-width:100%;height:700px;border:8px solid #222;border-radius:24px;background:#fff}}
.ref img{{max-width:100%;border-radius:6px}}.tc{{display:flex;flex-wrap:wrap;gap:6px}}.tc img{{width:120px;border-radius:5px}}
@media(max-width:820px){{.cols{{grid-template-columns:1fr}}tbody th{{width:90px}}}}
</style></head><body><div class="w">
<h1>Agenda da Bruxa × Calendário das Bruxas</h1>
<div class="sub">Lado a lado, conferido na Meta e nas páginas em 12/12 às 01h, horário de Brasília. Só leitura: nada foi alterado. As miniaturas dos anúncios vêm da Meta e expiram em alguns dias.</div>
<h2>O que encontrei</h2><ul class="ach">{ach}</ul>
<h2>Os dois produtos</h2><table><thead><tr><th></th><th>Agenda da Bruxa 2027</th><th>Calendário das Bruxas 2027 (ex-Encantado)</th></tr></thead><tbody>{tbl}</tbody></table>
<h2>Criativos na Meta</h2><div class="cols"><div class="col ag"><h3>Agenda da Bruxa · 5 no ar · 0 pausados</h3>{cs(ag)}</div>
<div class="col ca"><h3>Calendário das Bruxas · 7 no ar · 3 pausados</h3>{cs(ca)}<h4>Pausados</h4>{cs(ca_p)}</div></div>
<h2>Nossas páginas, tela a tela (celular)</h2>
<div class="cols"><div class="col ag"><h3>Agenda da Bruxa · <a style="color:#fff" href="https://agenda-da-bruxa.vercel.app/" target="_blank">abrir</a></h3>{strip('t-ag-')}</div>
<div class="col ca"><h3>Calendário das Bruxas · <a style="color:#fff" href="https://n3w-calendario.vercel.app/calendario/" target="_blank">abrir</a></h3>{strip('t-ca-')}<p class="m">Entrega (meu calendário, modo demonstração):</p>{strip('t-cam-')}
<p class="m">Nos prints, os mockups do kit e dos bônus aparecem em branco porque vêm do nosso servidor de mídia; na página ao vivo abaixo eles aparecem.</p></div></div>
<h2>As páginas ao vivo</h2><div class="cols"><div><iframe class="live" src="https://agenda-da-bruxa.vercel.app/" loading="lazy"></iframe></div><div><iframe class="live" src="https://n3w-calendario.vercel.app/calendario/" loading="lazy"></iframe></div></div>
<h2>Concorrentes de referência</h2><div class="cols"><div class="col ag ref"><h3>Universo Sagrado · agenda (modelo da Agenda)</h3>{strip('oa-')}<p class="m">Anúncios dela:</p><img src="img/ta-12.jpg"></div>
<div class="col ca ref"><h3>Calendário Mágico · Livia (modelo do Calendário)</h3>{strip('oc-')}<p class="m">Top 10 anúncios dela na Biblioteca:</p><div class="tc">{"".join(f'<img src="img/tc-t{i:02d}.jpg">' for i in range(1,11))}</div></div></div>
</div></body></html>'''
open('index.html','w').write(H); print(len(H))
