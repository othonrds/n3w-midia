# -*- coding: utf-8 -*-
# Gera o HTML da Agenda da Bruxa 2027 para um signo (nome entra depois, por carimbo no PDF).
import json, sys, math, datetime as dt
from conteudo import *

C = json.load(open('/home/user/ab/ceu.json'))
DIAS_C = C['dias']
FASES = C['fases']
EST = C['estacoes']

def d(s): return dt.date.fromisoformat(s[:10])

def eventos():
    ev = {}
    def add(k, t, cls=''): ev.setdefault(k, []).append((t, cls))
    for f in FASES:
        add(f['t'][:10], f"{FASE_NOME[f['fase']]} em {SIGNOS[f['signo']]} · {f['t'][11:16]}", 'lua')
    for s in SABBATS: add(s['d'], f"{s['n']} · {s['t']}", 'sab')
    add('2026-12-21', 'Litha · Solstício de verão', 'sab')
    for e in ECLIPSES: add(e[0], e[1], 'ecl')
    for t, k in C['mercurio']:
        add(t[:10], 'Mercúrio retrógrado começa' if k == 'R' else 'Mercúrio volta a andar direto', 'mer')
    for t, s in C['sol_ingressos']: add(t[:10], f"Sol entra em {SIGNOS[s]}", 'sol')
    for t, k in EST:
        if t.startswith('2027'):
            pass
    add('2027-01-01', 'Ano novo', '')
    return ev
EV = eventos()

def fase_dia(k):
    # crescente/minguante a partir da iluminação de amanhã
    a = DIAS_C.get(k, {}).get('il', 0)
    t = (d(k) + dt.timedelta(days=1)).isoformat()
    b = DIAS_C.get(t, {}).get('il', a)
    return a, b >= a

def lua_svg(k, size=18):
    il, cresc = fase_dia(k)
    r = size / 2 - 1; cx = cy = size / 2
    f = il / 100.0
    # terminador: elipse de raio horizontal |1-2f|*r
    rx = abs(1 - 2 * f) * r
    lit = '#e9d9a6'; dark = '#1b2350'
    # metade iluminada: direita se crescente (hemisfério sul vê invertido: iluminada à esquerda na crescente)
    side = 0 if cresc else 1  # 0 = esquerda iluminada (visão do Sul)
    sweep_half = f"M{cx},{cy-r} A{r},{r} 0 0,{0 if side==0 else 1} {cx},{cy+r}"
    if f > 0.5:
        term = f"A{rx},{r} 0 0,{0 if side==0 else 1} {cx},{cy-r}"
    else:
        term = f"A{rx},{r} 0 0,{1 if side==0 else 0} {cx},{cy-r}"
    return (f'<svg class="lu" width="{size}" height="{size}" viewBox="0 0 {size} {size}"><circle cx="{cx}" cy="{cy}" r="{r}" fill="{dark}" stroke="#b8893a" stroke-width=".6"/>'
            f'<path d="{sweep_half} {term} Z" fill="{lit}"/></svg>')

CSS = open('/home/user/ab/fonts-local.css').read() + r"""
@page { size: A4; margin: 0 }
* { box-sizing: border-box; margin: 0; padding: 0 }
body { font-family: Lora, Georgia, serif; color: #1f1d24; -webkit-print-color-adjust: exact; print-color-adjust: exact }
.pg { width: 210mm; height: 297mm; position: relative; overflow: hidden; page-break-after: always; padding: 16mm 15mm 14mm; background: #fffdf8 }
.pg::before { content: ''; position: absolute; inset: 7mm; border: .5mm solid #c9a45c; border-radius: 2mm; pointer-events: none }
.pg::after { content: ''; position: absolute; inset: 8.6mm; border: .2mm solid #e3cf9f; border-radius: 1.5mm; pointer-events: none }
.ft { position: absolute; bottom: 9.5mm; left: 0; right: 0; text-align: center; font: 8pt Cinzel; color: #9b7a3c; letter-spacing: .15em }
.ft a { color: #9b7a3c; text-decoration: none }
h1, h2, h3, .cz { font-family: Cinzel, Georgia, serif; font-weight: 600; color: #1b2350 }
h1 { font-size: 26pt; letter-spacing: .04em } h2 { font-size: 18pt; letter-spacing: .05em; text-align: center; margin-bottom: 2mm }
h3 { font-size: 11pt; letter-spacing: .06em }
.sub { font-family: 'Cormorant Garamond'; font-style: italic; color: #b8893a; font-size: 14pt; text-align: center }
.orn { text-align: center; color: #b8893a; font-size: 11pt; letter-spacing: .6em; margin: 2mm 0 4mm }
p { font-size: 10.5pt; line-height: 1.55 }
.lines { background: repeating-linear-gradient(to bottom, transparent 0, transparent 7.2mm, #d9cfb8 7.2mm, #d9cfb8 7.4mm) }
.dark { background: #1b2350 !important; color: #f3ead6 }
.dark::before { border-color: #c9a45c } .dark::after { border-color: #5b5f8a }
.dark h1, .dark h2, .dark h3 { color: #f3ead6 }
.cap { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center }
.cap .moon { width: 46mm; height: 46mm; border-radius: 50%; background: radial-gradient(circle at 38% 38%, #f6e7b8, #d4b06a 60%, #a8823e); box-shadow: 0 0 18mm rgba(233,214,160,.35); margin-bottom: 10mm; position: relative }
.cap .moon::after { content: ''; position: absolute; width: 46mm; height: 46mm; border-radius: 50%; background: #1b2350; left: 13mm; top: -4mm }
.cap h1 { font-size: 40pt; color: #e9d29a; line-height: 1.05 }
.cap .ano { font: 600 54pt Cinzel; color: #e9d29a; letter-spacing: .08em; margin-top: 2mm }
.cap .de { margin-top: 14mm; font: italic 15pt 'Cormorant Garamond'; color: #d9c79c }
.cap .nome { font: 600 24pt Cinzel; color: #f3ead6; min-height: 12mm; margin-top: 2mm; letter-spacing: .05em }
.cap .sg { margin-top: 4mm; font: 12pt Cinzel; color: #c9a45c; letter-spacing: .2em }
.cap .ed { position: absolute; bottom: 18mm; font: 9pt Cinzel; letter-spacing: .25em; color: #c9a45c }
.grid7 { display: grid; grid-template-columns: repeat(7, 1fr); border-top: .3mm solid #c9a45c; border-left: .3mm solid #e3cf9f }
.grid7 > div { border-right: .3mm solid #e3cf9f; border-bottom: .3mm solid #e3cf9f; height: 30mm; padding: 1.2mm 1.5mm; font-size: 7pt; position: relative }
.grid7 .h { height: auto; text-align: center; font: 600 7.5pt Cinzel; background: #1b2350; color: #f3ead6; padding: 1.5mm 0; border-color: #1b2350 }
.grid7 .n { font: 600 11pt Cinzel; color: #1b2350 }
.grid7 .o { color: #c9bfa8 }
.grid7 .lu { position: absolute; right: 1.2mm; top: 1.2mm }
.grid7 .e { font-size: 6.3pt; line-height: 1.25; margin-top: .8mm; color: #6b5a33 }
.e.sab, .x.sab { color: #2f7d58 } .e.ecl, .x.ecl { color: #a13a3a } .e.mer, .x.mer { color: #6a4fa3 }
.wk { display: flex; flex-direction: column; gap: 3mm; height: 245mm }
.day { flex: 1; border: .3mm solid #e3cf9f; border-radius: 1.5mm; display: flex; overflow: hidden; background: #fff }
.day .l { width: 30mm; background: #f6efdf; border-right: .3mm solid #e3cf9f; padding: 2.5mm; display: flex; flex-direction: column; align-items: flex-start; gap: 1mm }
.day .dn { font: 600 22pt Cinzel; color: #1b2350; line-height: 1 }
.day .dw { font: 600 8pt Cinzel; letter-spacing: .1em; color: #9b7a3c }
.day .ls { font-size: 7pt; color: #6b5a33 }
.day .r { flex: 1; padding: 2mm 3mm; position: relative }
.day .x { font-size: 7.5pt; color: #6b5a33; margin-bottom: 1mm; line-height: 1.3 }
.day .r .lines { position: absolute; left: 3mm; right: 3mm; bottom: 1.5mm; top: 7mm }
.box { border: .3mm solid #e3cf9f; border-radius: 1.5mm; padding: 3mm 4mm; background: #fff; margin-bottom: 4mm }
.box h3 { margin-bottom: 1.5mm }
.cards { display: flex; flex-wrap: wrap; gap: 4mm; justify-content: center; margin: 5mm 0 }
.card { width: 30mm; height: 50mm; border: .4mm dashed #c9a45c; border-radius: 2mm; display: flex; align-items: flex-end; justify-content: center; text-align: center; padding: 2mm; font-size: 7pt; color: #6b5a33; background: #fffaf0; position: relative }
.card b { position: absolute; top: 2mm; left: 0; right: 0; font: 600 14pt Cinzel; color: #c9a45c }
.toc a { display: flex; justify-content: space-between; color: #1f1d24; text-decoration: none; font-size: 10.5pt; padding: 1.6mm 0; border-bottom: .2mm dotted #c9a45c }
.toc a span:last-child { font-family: Cinzel; color: #9b7a3c }
table { width: 100%; border-collapse: collapse; font-size: 9pt } td, th { border-bottom: .2mm solid #e3cf9f; padding: 1.6mm 1.5mm; text-align: left; vertical-align: top } th { font: 600 8pt Cinzel; color: #9b7a3c; letter-spacing: .08em }
.mini { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm 5mm }
.mini .m h3 { font-size: 9pt; text-align: center; margin-bottom: 1mm }
.mini .g { display: grid; grid-template-columns: repeat(7, 1fr); gap: .4mm; font-size: 6pt; text-align: center }
.mini .g div { height: 7.5mm; display: flex; flex-direction: column; align-items: center; justify-content: flex-start }
.mini .g .w { height: auto; font: 600 5.5pt Cinzel; color: #9b7a3c }
ul.rit { margin: 2mm 0 0 5mm; font-size: 10.5pt; line-height: 1.6 }
.big { font: 600 30pt Cinzel; color: #c9a45c; text-align: center }
.tag { display: inline-block; font: 600 7.5pt Cinzel; letter-spacing: .12em; background: #1b2350; color: #f3ead6; padding: 1mm 3mm; border-radius: 1mm }
.wheel { width: 120mm; height: 120mm; margin: 6mm auto; border-radius: 50%; border: .5mm solid #c9a45c; position: relative; background: radial-gradient(circle, #fffaf0 30%, #f6efdf 31%, #f6efdf 60%, #fffaf0 61%) }
.wheel .s { position: absolute; width: 34mm; margin-left: -17mm; margin-top: -7mm; text-align: center; font-size: 8pt }
.wheel .s b { display: block; font: 600 10pt Cinzel; color: #1b2350 }
"""

def page(inner, cls='', ft='', id_=''):
    idt = f' id="{id_}"' if id_ else ''
    f = f'<div class="ft">{ft}</div>' if ft else ''
    return f'<section class="pg {cls}"{idt}>{inner}{f}</section>'

def semanas():
    ini = dt.date(2026, 12, 28)
    ws = []
    for i in range(53):
        s = ini + dt.timedelta(weeks=i)
        ws.append(s)
    return ws

def ev_html(k, cls='x'):
    return ''.join(f'<div class="{cls} {c}">{t}</div>' for t, c in EV.get(k, []))

def gerar(sig, nome_placeholder=True):
    S = SIGNOS[sig]
    P = []
    TOC = []
    def toc(t, id_): TOC.append((t, id_))
    FT = f'AGENDA DA BRUXA 2027 · {S.upper()} · <a href="#indice">ÍNDICE</a>'
    # 1 capa
    P.append(page(f'''<div class="cap" style="height:100%"><div class="moon"></div><h1>Agenda da Bruxa</h1><div class="ano">2027</div>
    <div class="de">edição personalizada de</div><div class="nome" id="nome-capa">&nbsp;</div><div class="sg">{SIMB[sig]} {S.upper()} {SIMB[sig]}</div>
    <div class="ed">HEMISFÉRIO SUL · HORÁRIO DE BRASÍLIA</div></div>''', 'dark'))
    # 2 pertence
    P.append(page(f'''<div style="text-align:center;margin-top:30mm"><div class="sub">esta agenda pertence a</div><div class="cz" id="nome-pert" style="font-size:22pt;min-height:14mm;margin:6mm 0;border-bottom:.3mm solid #c9a45c;width:120mm;margin-left:auto;margin-right:auto">&nbsp;</div>
    <div class="cz" style="color:#9b7a3c;font-size:11pt;letter-spacing:.2em">{SIMB[sig]} {S.upper()} · {ELEM[sig].upper()}</div>
    <div class="orn">✦ ☾ ✦</div><h3 style="margin-top:14mm">Minha intenção para 2027</h3><div class="lines" style="height:60mm;margin:4mm 10mm"></div>
    <h3 style="margin-top:8mm">Minha palavra do ano</h3><div style="border-bottom:.3mm solid #c9a45c;width:80mm;height:12mm;margin:0 auto"></div></div>''', ft=FT))
    # 3 índice (preenchido no fim)
    P.append('@@TOC@@')
    # 4 como usar
    P.append(page(f'''<h2>Como usar sua agenda</h2><div class="orn">✦ ☾ ✦</div>
    <div class="box"><h3>Feita para o Sul</h3><p>Todas as fases da Lua, eclipses, retrogradações e sabbats estão nas datas e horários de Brasília. Os sabbats seguem a Roda do Ano do Hemisfério Sul: Samhain em abril, Yule em junho, Beltane em outubro.</p></div>
    <div class="box"><h3>Personalizada para {S}</h3><p>Em cada mês você encontra a página <i>Seu mês</i>: em que área da sua vida o Sol está passando, onde cai a Lua Nova (para plantar intenções) e a Lua Cheia (para colher e soltar), calculadas a partir do signo de {S}. Use também o seu signo ascendente, se souber: leia as duas versões e veja qual ressoa mais.</p></div>
    <div class="box"><h3>Semanas</h3><p>São 53 semanas, de 28/12/2026 a 02/01/2028. Cada dia mostra a fase da Lua, o signo em que a Lua está e os eventos do céu. Escreva seus compromissos, intenções e sinais.</p></div>
    <div class="box"><h3>No celular, no tablet ou impressa</h3><p>O arquivo é A4 com índice clicável: toque no nome do mês para ir direto. Para imprimir, use papel A4 e encaderne em espiral numa gráfica rápida, ou imprima só o mês que vai usar.</p></div>
    <div class="box"><h3>Legenda</h3><p><span style="color:#2f7d58">● sabbat</span> &nbsp; <span style="color:#a13a3a">● eclipse</span> &nbsp; <span style="color:#6a4fa3">● Mercúrio</span> &nbsp; <span style="color:#6b5a33">● Lua e Sol</span></p></div>''', ft=FT))
    # 5 céu de 2027
    toc('O céu de 2027', 'ceu')
    eclr = ''.join(f'<tr><td>{dt.date.fromisoformat(a).strftime("%d/%m")}</td><td><b>{b}</b><br>{c}</td></tr>' for a, b, c in ECLIPSES)
    mer = C['mercurio']; merr = ''.join(f'<tr><td>{d(mer[i][0]).strftime("%d/%m")} a {d(mer[i+1][0]).strftime("%d/%m")}</td><td>Mercúrio retrógrado: revise, releia, evite assinar às pressas.</td></tr>' for i in range(0, len(mer), 2))
    estr = ''.join(f'<tr><td>{t[8:10]}/{t[5:7]} {t[11:16]}</td><td>{"Equinócio" if k=="eq" else "Solstício"} ({ {"03":"outono","06":"inverno","09":"primavera","12":"verão"}[t[5:7]] } no Sul)</td></tr>' for t, k in EST if t.startswith('2027'))
    P.append(page(f'''<h2>O céu de 2027</h2><div class="sub">o que todo mundo vai sentir</div><div class="orn">✦ ☾ ✦</div>
    <h3>Eclipses</h3><table>{eclr}</table><h3 style="margin-top:4mm">Mercúrio retrógrado</h3><table>{merr}</table>
    <h3 style="margin-top:4mm">Estações</h3><table>{estr}</table><h3 style="margin-top:4mm">Planetas lentos</h3><p>{JUPITER} {SATURNO}</p>''', ft=FT, id_='ceu'))
    # 6 seu 2027
    toc(f'Seu 2027 como {S}', 'seu-ano')
    hj1 = (4 - sig) % 12 + 1; hj2 = (5 - sig) % 12 + 1; hs = (0 - sig) % 12 + 1
    rows = ''
    for m in range(12):
        k = f'2027-{m+1:02d}-15'
        ss = [s for t, s in C['sol_ingressos'] if t[:10] <= k][-1]
        h = (ss - sig) % 12 + 1
        rows += f'<tr><td class="cz" style="font-size:8.5pt">{MESES[m]}</td><td>Casa {h}: {CASA_TEMA[h]}</td></tr>'
    P.append(page(f'''<h2>Seu 2027 como {S}</h2><div class="sub">{SIMB[sig]} signo de {ELEM[sig]}</div><div class="orn">✦ ☾ ✦</div>
    <div class="box"><h3>Sorte e expansão (Júpiter)</h3><p>Até o fim de julho, Júpiter passa pela sua casa {hj1}: o ano favorece {CASA_TEMA[hj1]}. De agosto em diante, ele vai para a sua casa {hj2} e a expansão chega a {CASA_TEMA[hj2]}.</p></div>
    <div class="box"><h3>Disciplina e maturidade (Saturno)</h3><p>Saturno fica o ano inteiro na sua casa {hs}: {CASA_TEMA[hs]} pedem paciência, limites e compromisso. O que você construir aqui com calma fica de pé por muitos anos.</p></div>
    <h3 style="margin:2mm 0">Onde o Sol ilumina sua vida, mês a mês</h3><table>{rows}</table>
    <p style="font-size:8pt;color:#8a7a5a;margin-top:3mm">Cálculo por casas solares a partir de {S}. Astrologia mostra tendências e convites, não certezas.</p>''', ft=FT, id_='seu-ano'))
    # 7 calendário lunar anual
    toc('Calendário lunar 2027', 'lunar')
    mini = ''
    for m in range(12):
        first = dt.date(2027, m+1, 1); off = first.weekday()
        cells = ''.join(f'<div class="w">{w[0]}</div>' for w in "STQQSSD")
        cells += '<div></div>' * off
        n = (dt.date(2027 + (m == 11), (m+1) % 12 + 1, 1) - first).days
        for i in range(n):
            k = (first + dt.timedelta(days=i)).isoformat()
            key = any(f['t'][:10] == k for f in FASES)
            cells += f'<div style="{"font-weight:700;color:#1b2350" if key else ""}">{i+1}{lua_svg(k, 11) if key else ""}</div>'
        mini += f'<div class="m"><h3>{MESES[m]}</h3><div class="g">{cells}</div></div>'
    P.append(page(f'<h2>Calendário lunar 2027</h2><div class="sub">fases principais, horário de Brasília</div><div class="orn">✦ ☾ ✦</div><div class="mini">{mini}</div>', ft=FT, id_='lunar'))
    # 8 roda do ano
    toc('Roda do Ano do Sul', 'roda')
    pos = ''
    for i, s in enumerate(SABBATS):
        ang = (i / 8) * 2 * math.pi - math.pi / 2
        x = 60 + 50 * math.cos(ang); y = 60 + 50 * math.sin(ang)
        pos += f'<div class="s" style="left:{x}mm;top:{y}mm"><b>{s["n"]}</b>{d(s["d"]).strftime("%d/%m")}</div>'
    P.append(page(f'''<h2>Roda do Ano do Sul</h2><div class="sub">os 8 sabbats nas datas daqui</div><div class="orn">✦ ☾ ✦</div><div class="wheel">{pos}<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:600 16pt Cinzel;color:#c9a45c">2027</div></div>
    <p>No Hemisfério Sul as estações são invertidas em relação à Europa e aos Estados Unidos. Por isso Samhain cai no fim de abril, Yule em junho e Beltane no fim de outubro. Litha 2026 acontece em 21/12, um pouco antes desta agenda começar, e Litha 2027 fecha o ano em 21/12/2027.</p>''', ft=FT, id_='roda'))
    for s in SABBATS:
        P.append(page(f'''<div style="text-align:center"><span class="tag">{d(s["d"]).strftime("%d/%m/%Y")}</span></div><h2 style="margin-top:4mm;font-size:26pt">{s["n"]}</h2><div class="sub">{s["t"]}</div><div class="orn">✦ ☾ ✦</div>
        <p style="font-size:12pt;text-align:center;margin:0 12mm 6mm">{s["txt"]}</p><div class="box"><h3>Ritual simples</h3><ul class="rit">{"".join(f"<li>{r}</li>" for r in s["rit"])}</ul></div>
        <h3>Minhas anotações de {s["n"]}</h3><div class="lines" style="height:80mm;margin-top:2mm"></div>''', ft=FT))
    # 9 rituais por fase
    toc('Rituais para cada fase da Lua', 'fases')
    first = True
    for k, (t, rs) in FASE_RITUAL.items():
        P.append(page(f'''<h2>{FASE_NOME[k]}</h2><div class="sub">{t}</div><div class="orn">✦ ☾ ✦</div><div class="box"><h3>Ritual</h3><ul class="rit">{"".join(f"<li>{r}</li>" for r in rs)}</ul></div>
        <h3>Minhas intenções nesta fase</h3><div class="lines" style="height:130mm;margin-top:2mm"></div>''', ft=FT, id_='fases' if first else ''))
        first = False
    # 10 fechamento 2026
    toc('Fechamento Mágico 2026', 'fechamento')
    fr = ''.join(f'<div class="box"><h3>{a}</h3><p>{b}</p></div>' for a, b in FECHAMENTO)
    P.append(page(f'<h2>Fechamento Mágico 2026</h2><div class="sub">para usar de hoje até 03/01</div><div class="orn">✦ ☾ ✦</div>{fr}', ft=FT, id_='fechamento'))
    P.append(page(f'<h2>12 desejos para 2027</h2><div class="orn">✦ ☾ ✦</div>' + ''.join(f'<div style="display:flex;gap:3mm;align-items:flex-end;margin-bottom:5.2mm"><span class="cz" style="width:30mm;font-size:9pt">{MESES[m]}</span><span style="flex:1;border-bottom:.3mm solid #d9cfb8;height:6mm"></span></div>' for m in range(12)), ft=FT))
    # 11 meses + semanas
    ws = semanas()
    dias_pos = {}
    for m in range(12):
        mid = f'mes-{m+1:02d}'; toc(MESES[m], mid)
        first = dt.date(2027, m+1, 1); off = first.weekday()
        n = (dt.date(2027 + (m == 11), (m+1) % 12 + 1, 1) - first).days
        cells = ''.join(f'<div class="h">{w[:3]}</div>' for w in DIAS)
        start = first - dt.timedelta(days=off)
        tot = ((off + n + 6) // 7) * 7
        for i in range(tot):
            dd = start + dt.timedelta(days=i); k = dd.isoformat()
            o = 'o' if dd.month != m+1 else ''
            evs = ''.join(f'<div class="e {c}">{t}</div>' for t, c in EV.get(k, [])) if not o else ''
            cells += f'<div class="{o}"><span class="n {o}">{dd.day}</span>{lua_svg(k, 13) if not o else ""}{evs}</div>'
        h = 30 if tot <= 35 else 25
        P.append(page(f'''<div style="display:flex;justify-content:space-between;align-items:baseline"><h1>{MESES[m]}</h1><span class="cz" style="font-size:20pt;color:#c9a45c">2027</span></div><div class="orn" style="text-align:left">✦ ☾ ✦</div>
        <div class="grid7" style="--h:{h}mm">{cells}</div><style>#{mid} .grid7 > div:not(.h){{height:{h}mm}}</style>
        <h3 style="margin-top:5mm">Metas do mês</h3><div class="lines" style="height:{60 if tot<=35 else 50}mm;margin-top:1mm"></div>''', ft=FT, id_=mid))
        # seu mês
        k15 = f'2027-{m+1:02d}-15'
        ss = [s for t, s in C['sol_ingressos'] if t[:10] <= k15][-1]
        hsol = (ss - sig) % 12 + 1
        luas = [f for f in FASES if f['t'][:7] == f'2027-{m+1:02d}' and f['fase'] in ('nova', 'cheia')]
        lb = ''
        for f in luas:
            hh = (f['signo'] - sig) % 12 + 1
            txt = LUA_NOVA_CASA[hh] if f['fase'] == 'nova' else LUA_CHEIA_CASA[hh]
            ecl = [e for e in ECLIPSES if e[0] == f['t'][:10]]
            et = f' <span style="color:#a13a3a">({ecl[0][1]})</span>' if ecl else ''
            lb += f'<div class="box"><h3>{FASE_NOME[f["fase"]]} em {SIGNOS[f["signo"]]} · {f["t"][8:10]}/{f["t"][5:7]} às {f["t"][11:16]}{et}</h3><p>Cai na sua casa {hh} ({CASA_TEMA[hh]}): {txt}.</p></div>'
        P.append(page(f'''<h2>Seu mês de {MESES[m]}</h2><div class="sub">{SIMB[sig]} para {S}</div><div class="orn">✦ ☾ ✦</div>
        <div class="box"><h3>O Sol na sua casa {hsol}</h3><p>{SOL_CASA[hsol]}</p></div>{lb}
        <h3>Minhas intenções</h3><div class="lines" style="height:55mm;margin-top:1mm"></div>''', ft=FT))
        # tiragem
        tm, tn, pos_ = TIRAGENS[m]
        cards = ''.join(f'<div class="card"><b>{i+1}</b>{p}</div>' for i, p in enumerate(pos_))
        P.append(page(f'''<h2>Tiragem de {tm}</h2><div class="sub">{tn}</div><div class="orn">✦ ☾ ✦</div><p style="text-align:center">Embaralhe pensando no mês, tire {len(pos_)} cartas e anote abaixo. O significado de cada carta está no bônus <i>Tarô sem complicação</i>.</p>
        <div class="cards">{cards}</div>''' + ''.join(f'<div style="display:flex;gap:3mm;margin-bottom:4mm"><span class="cz" style="width:8mm;color:#c9a45c">{i+1}</span><span style="flex:1;border-bottom:.3mm solid #d9cfb8;height:7mm"></span></div>' for i in range(len(pos_))) + '<h3 style="margin-top:3mm">O que a tiragem me disse</h3><div class="lines" style="height:45mm"></div>', ft=FT))
        # semanas deste mês (pela quinta-feira; a semana da virada fica em janeiro)
        for wi, s0 in enumerate(ws):
            q = s0 + dt.timedelta(days=3)
            mm = 0 if q.year == 2026 else q.month - 1
            if mm != m: continue
            for half, rng in ((0, range(0, 4)), (1, range(4, 7))):
                blocks = ''
                for i in rng:
                    dd = s0 + dt.timedelta(days=i); k = dd.isoformat()
                    ls = DIAS_C.get(k, {}).get('ls')
                    lst = f'Lua em {SIGNOS[ls]}' if ls is not None else ''
                    blocks += f'''<div class="day" data-dia="{k}"><div class="l"><span class="dw">{DIAS[i].upper()}</span><span class="dn">{dd.day:02d}</span><span class="ls">{MESES[dd.month-1][:3].lower()} · {lst}</span>{lua_svg(k, 20)}</div><div class="r">{ev_html(k)}<div class="lines"></div></div></div>'''
                if half == 1:
                    blocks += '<div class="day" style="flex:1"><div class="r"><h3>Intenção da semana</h3><div class="lines" style="top:8mm"></div></div></div>'
                fim = s0 + dt.timedelta(days=6)
                head = f'<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:3mm"><span class="cz" style="font-size:13pt">Semana {wi+1}</span><span class="cz" style="font-size:9pt;color:#9b7a3c">{s0.strftime("%d/%m")} a {fim.strftime("%d/%m/%Y")}</span></div>'
                P.append(page(head + f'<div class="wk">{blocks}</div>', ft=FT))
    # 12 fim
    toc('Balanço do ano e carta para dezembro', 'balanco')
    P.append(page('<h2>Balanço de 2027</h2><div class="orn">✦ ☾ ✦</div>' + ''.join(f'<h3 style="margin-top:4mm">{t}</h3><div class="lines" style="height:36mm"></div>' for t in ["Minhas maiores conquistas", "O que aprendi", "O que agradeço", "O que levo para 2028"]), ft=FT, id_='balanco'))
    P.append(page('<h2>Carta para a mulher de dezembro de 2027</h2><div class="sub">escreva na virada, leia só em dezembro</div><div class="orn">✦ ☾ ✦</div><div class="lines" style="height:215mm"></div>', ft=FT))
    for i in range(4):
        P.append(page('<h2>Notas</h2><div class="orn">✦ ☾ ✦</div><div class="lines" style="height:230mm"></div>', ft=FT))
    toc_html = '<h2 id="indice">Índice</h2><div class="sub">toque para ir direto</div><div class="orn">✦ ☾ ✦</div><div class="toc">' + ''.join(f'<a href="#{i}"><span>{t}</span><span>›</span></a>' for t, i in TOC) + '</div>'
    html = '\n'.join(P).replace('@@TOC@@', page(toc_html, ft=FT, id_='indice'))
    return f'<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head><body>{html}</body></html>', len(P)

if __name__ == '__main__':
    sig = int(sys.argv[1]) if len(sys.argv) > 1 else 4
    h, n = gerar(sig)
    open(f'/home/user/ab/out/agenda-{SLUG[sig]}.html', 'w').write(h)
    print(SLUG[sig], n, 'páginas')
