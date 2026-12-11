import sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.formatting.rule import CellIsRule, DataBarRule
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.chart import PieChart, BarChart, Reference

out = sys.argv[1]
completo = len(sys.argv) > 2 and sys.argv[2] == "completo"
wb = Workbook()
ROXO, VERDE, AMAR, CINZA = "4B1D8F", "1E9E4A", "FFD21F", "F3F0FA"
H = Font(bold=True, color="FFFFFF", size=11)
T = Font(bold=True, size=16, color=ROXO)
thin = Side(style="thin", color="DDDDDD")
B = Border(top=thin, bottom=thin, left=thin, right=thin)
RS = '"R$" #,##0.00'

def cab(ws, row, cols, cor=ROXO):
    for i, c in enumerate(cols, 1):
        x = ws.cell(row=row, column=i, value=c)
        x.font = H; x.fill = PatternFill("solid", fgColor=cor); x.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True); x.border = B
    ws.row_dimensions[row].height = 32

def larg(ws, ws_l):
    for i, w in enumerate(ws_l, 1):
        ws.column_dimensions[chr(64 + i)].width = w

# 1. Comece aqui
ws = wb.active; ws.title = "Comece aqui"
ws["A1"] = "Planilha Dívida Zero 2027"; ws["A1"].font = Font(bold=True, size=20, color=ROXO)
passos = [
    "Como usar (10 minutos por mês):",
    "1. Aba 'Minhas dívidas': lance cada dívida (credor, quanto deve hoje, juros ao mês, parcela, atraso).",
    "2. Aba 'Orçamento do mês': lance o que entra e o que sai. A planilha mostra quanto sobra para quitar dívidas.",
    "3. Aba 'Plano de quitação': escolha o método (Avalanche = maior juros primeiro; Bola de neve = menor dívida primeiro).",
    "4. Aba 'Negociações': registre cada proposta do banco e a sua contraproposta. Nunca aceite a primeira.",
    "5. Aba 'Cartões': veja quanto do limite já usou e quando vence cada fatura.",
    "",
    "Células amarelas = você preenche. O resto calcula sozinho.",
    "Funciona no Excel, no Google Planilhas (Arquivo > Importar) e no celular.",
    "Material educativo. Não é assessoria jurídica nem garantia de desconto: o desconto depende de cada credor.",
]
for i, p in enumerate(passos, 3):
    ws.cell(row=i, column=1, value=p).font = Font(size=12, bold=(i == 3))
ws.column_dimensions["A"].width = 110

AM = PatternFill("solid", fgColor="FFF6C7")

# 2. Minhas dívidas
d = wb.create_sheet("Minhas dívidas")
d["A1"] = "Minhas dívidas"; d["A1"].font = T
cab(d, 3, ["Credor (banco/loja)", "Tipo", "Quanto devo hoje (R$)", "Juros ao mês (%)", "Parcela atual (R$)", "Meses em atraso", "Juros por mês em R$", "Prioridade (Avalanche)", "Prioridade (Bola de neve)", "Situação", "Ordem escolhida"])
dv_tipo = DataValidation(type="list", formula1='"Cartão de crédito,Cheque especial,Consignado,Empréstimo pessoal,Financiamento,Loja/crediário,Conta de consumo,Outro"', allow_blank=True)
dv_sit = DataValidation(type="list", formula1='"A negociar,Proposta recebida,Acordo fechado,Quitada"', allow_blank=True)
d.add_data_validation(dv_tipo); d.add_data_validation(dv_sit)
exemplo = [["Banco A (exemplo)", "Cartão de crédito", 4200, 12.5, 380, 3, None, None, None, "A negociar"],
           ["Banco B (exemplo)", "Cheque especial", 1800, 7.9, 0, 1, None, None, None, "A negociar"],
           ["Financeira C (exemplo)", "Empréstimo pessoal", 6500, 5.2, 410, 0, None, None, None, "Proposta recebida"]]
for r in range(4, 24):
    vals = exemplo[r - 4] if r - 4 < len(exemplo) else [None] * 10
    for c in range(1, 11):
        x = d.cell(row=r, column=c, value=vals[c - 1]); x.border = B
        if c in (1, 2, 3, 4, 5, 6, 10): x.fill = AM
    d.cell(row=r, column=3).number_format = RS; d.cell(row=r, column=5).number_format = RS
    d.cell(row=r, column=7, value=f'=IF(C{r}="","",C{r}*D{r}/100)').number_format = RS
    d.cell(row=r, column=8, value=f'=IF(C{r}="","",RANK(D{r},$D$4:$D$23,0)+COUNTIF($D$4:D{r},D{r})-1)')
    d.cell(row=r, column=9, value=f'=IF(C{r}="","",RANK(C{r},$C$4:$C$23,1)+COUNTIF($C$4:C{r},C{r})-1)')
    d.cell(row=r, column=11, value=f'=IF(C{r}="","",IF(\'Plano de quitação\'!$D$4="Avalanche",H{r},I{r}))')
    dv_tipo.add(f"B{r}"); dv_sit.add(f"J{r}")
d["A25"] = "TOTAL"; d["A25"].font = Font(bold=True)
d["C25"] = "=SUM(C4:C23)"; d["E25"] = "=SUM(E4:E23)"; d["G25"] = "=SUM(G4:G23)"
for c in ("C25", "E25", "G25"): d[c].number_format = RS; d[c].font = Font(bold=True, color="C0392B")
d["A27"] = "Juros por mês em R$ = quanto a dívida cresce todo mês se você não fizer nada."
d.conditional_formatting.add("D4:D23", CellIsRule(operator="greaterThan", formula=["8"], fill=PatternFill("solid", fgColor="F8C9C4")))
d.conditional_formatting.add("C4:C23", DataBarRule(start_type="min", end_type="max", color="C0392B"))
larg(d, [26, 20, 18, 14, 16, 12, 16, 14, 14, 18]); d.freeze_panes = "A4"

# 3. Orçamento
o = wb.create_sheet("Orçamento do mês")
o["A1"] = "Orçamento do mês"; o["A1"].font = T
cab(o, 3, ["O que entra", "Valor (R$)"], VERDE)
entra = ["Salário / aposentadoria", "Renda extra", "Pensão / benefício", "Outros"]
for i, e in enumerate(entra, 4):
    o.cell(row=i, column=1, value=e).border = B; x = o.cell(row=i, column=2); x.fill = AM; x.number_format = RS; x.border = B
o["A8"] = "Total que entra"; o["B8"] = "=SUM(B4:B7)"; o["A8"].font = o["B8"].font = Font(bold=True, color=VERDE); o["B8"].number_format = RS
cab(o, 10, ["O que sai (essencial)", "Valor (R$)"], "C0392B")
sai = ["Moradia (aluguel/condomínio)", "Água, luz, gás", "Internet e celular", "Mercado", "Farmácia e saúde", "Transporte", "Escola / filhos", "Outros essenciais"]
for i, e in enumerate(sai, 11):
    o.cell(row=i, column=1, value=e).border = B; x = o.cell(row=i, column=2); x.fill = AM; x.number_format = RS; x.border = B
o["A19"] = "Total essencial"; o["B19"] = "=SUM(B11:B18)"
cab(o, 21, ["O que sai (dá para cortar)", "Valor (R$)"], "E67E22")
corta = ["Delivery e lanches", "Assinaturas (streaming etc.)", "Compras por impulso", "Lazer", "Outros"]
for i, e in enumerate(corta, 22):
    o.cell(row=i, column=1, value=e).border = B; x = o.cell(row=i, column=2); x.fill = AM; x.number_format = RS; x.border = B
o["A27"] = "Total que dá para cortar"; o["B27"] = "=SUM(B22:B26)"
o["A29"] = "Parcelas de dívidas (da aba Minhas dívidas)"; o["B29"] = "='Minhas dívidas'!E25"
o["A31"] = "SOBRA DO MÊS"; o["B31"] = "=B8-B19-B27-B29"
o["A32"] = "Sobra se cortar o que dá"; o["B32"] = "=B8-B19-B29"
o["A33"] = "Mínimo existencial (Decreto 11.150/2022, valor de referência)"; o["B33"] = 600
for c in ("B19", "B27", "B29", "B31", "B32", "B33"): o[c].number_format = RS
o["A31"].font = o["B31"].font = Font(bold=True, size=14, color=ROXO)
o.conditional_formatting.add("B31:B32", CellIsRule(operator="lessThan", formula=["0"], fill=PatternFill("solid", fgColor="F8C9C4")))
o.conditional_formatting.add("B31:B32", CellIsRule(operator="greaterThanOrEqual", formula=["0"], fill=PatternFill("solid", fgColor="C9F2D4")))
larg(o, [52, 18])
pie = PieChart(); pie.title = "Para onde vai o dinheiro"
pie.add_data(Reference(o, min_col=2, min_row=10, max_row=18), titles_from_data=True); pie.set_categories(Reference(o, min_col=1, min_row=11, max_row=18))
pie.height = 9; pie.width = 13; o.add_chart(pie, "D3")

# 4. Plano de quitação
p = wb.create_sheet("Plano de quitação")
p["A1"] = "Plano de quitação"; p["A1"].font = T
p["A3"] = "Quanto posso separar por mês para dívidas:"; p["D3"] = "='Orçamento do mês'!B32"; p["D3"].number_format = RS; p["D3"].fill = AM
p["A4"] = "Método:"; p["D4"] = "Avalanche"; p["D4"].fill = AM
dvm = DataValidation(type="list", formula1='"Avalanche,Bola de neve"'); p.add_data_validation(dvm); dvm.add("D4")
p["A5"] = "Avalanche = economiza mais juros. Bola de neve = vitórias rápidas (motiva). Escolha um e siga até o fim."
cab(p, 7, ["Ordem", "Credor", "Quanto devo", "Meta de proposta à vista (30%)", "Meses para juntar a meta", "Mês previsto"])
for k in range(1, 21):
    r = 7 + k
    p.cell(row=r, column=1, value=k)
    col = "H" if True else "I"
    p.cell(row=r, column=2, value=f'=IFERROR(INDEX(\'Minhas dívidas\'!$A$4:$A$23,MATCH({k},\'Minhas dívidas\'!$K$4:$K$23,0)),"")')
    p.cell(row=r, column=3, value=f'=IFERROR(INDEX(\'Minhas dívidas\'!$C$4:$C$23,MATCH({k},\'Minhas dívidas\'!$K$4:$K$23,0)),"")').number_format = RS
    p.cell(row=r, column=4, value=f'=IF(C{r}="","",C{r}*0.3)').number_format = RS
    prev = f"E{r-1}" if k > 1 else "0"
    p.cell(row=r, column=5, value=f'=IF(OR(D{r}="",$D$3<=0),"",ROUNDUP(D{r}/$D$3,0)+IF({k}=1,0,{prev}))')
    p.cell(row=r, column=6, value=f'=IF(E{r}="","",TEXT(EDATE(TODAY(),E{r}),"mm/aaaa"))')
    for c in range(1, 7): p.cell(row=r, column=c).border = B
p["A30"] = "30% é a meta de partida da proposta à vista (veja o Protocolo, Passo 5). Ajuste conforme a resposta do credor."
larg(p, [8, 30, 16, 22, 18, 14])

# 5. Negociações
n = wb.create_sheet("Negociações")
n["A1"] = "Registro das negociações"; n["A1"].font = T
cab(n, 3, ["Data", "Credor", "Canal (telefone, app, consumidor.gov, Procon, Serasa)", "Protocolo nº", "Proposta do credor (R$)", "Minha contraproposta (R$)", "Desconto obtido (%)", "Próximo passo / data"])
for r in range(4, 34):
    for c in range(1, 9):
        x = n.cell(row=r, column=c); x.border = B
        if c != 7: x.fill = AM
    n.cell(row=r, column=5).number_format = RS; n.cell(row=r, column=6).number_format = RS
    n.cell(row=r, column=7, value=f'=IFERROR(1-E{r}/VLOOKUP(B{r},\'Minhas dívidas\'!$A$4:$C$23,3,0),"")').number_format = "0%"
larg(n, [12, 24, 30, 16, 18, 20, 14, 30])

# 6. Cartões
c = wb.create_sheet("Cartões")
c["A1"] = "Meus cartões"; c["A1"].font = T
cab(c, 3, ["Cartão", "Limite (R$)", "Fatura atual (R$)", "% do limite usado", "Dia do vencimento", "Pago o mínimo? (S/N)"])
for r in range(4, 12):
    for k in range(1, 7):
        x = c.cell(row=r, column=k); x.border = B
        if k != 4: x.fill = AM
    c.cell(row=r, column=2).number_format = RS; c.cell(row=r, column=3).number_format = RS
    c.cell(row=r, column=4, value=f'=IFERROR(C{r}/B{r},"")').number_format = "0%"
c.conditional_formatting.add("D4:D11", CellIsRule(operator="greaterThan", formula=["0.7"], fill=PatternFill("solid", fgColor="F8C9C4")))
c["A13"] = "Pagou só o mínimo? Desde 2024 os juros e encargos do rotativo não podem passar de 100% do valor original da dívida (Lei 14.690/2023)."
larg(c, [24, 16, 18, 16, 16, 20])

if completo:
    s = wb.create_sheet("Desafio 52 semanas")
    s["A1"] = "Desafio 52 semanas 2027"; s["A1"].font = T
    s["A2"] = "Valor inicial (R$):"; s["C2"] = 5; s["C2"].fill = AM; s["C2"].number_format = RS
    cab(s, 4, ["Semana", "Depositar (R$)", "Acumulado (R$)", "Feito? (marque X)"])
    for k in range(1, 53):
        r = 4 + k
        s.cell(row=r, column=1, value=k)
        s.cell(row=r, column=2, value=f"=$C$2*A{r}").number_format = RS
        s.cell(row=r, column=3, value=f"=SUM($B$5:B{r})").number_format = RS
        s.cell(row=r, column=4).fill = AM
        for k2 in range(1, 5): s.cell(row=r, column=k2).border = B
    s["F5"] = "Total guardado até agora:"; s["F6"] = '=SUMIF(D5:D56,"X",B5:B56)'; s["F6"].number_format = RS; s["F6"].font = Font(bold=True, size=14, color=VERDE)
    larg(s, [10, 16, 16, 18, 4, 28])
    m = wb.create_sheet("Calendário 2027")
    m["A1"] = "Calendário financeiro 2027"; m["A1"].font = T
    cab(m, 3, ["Mês", "Contas que chegam", "Meta do mês (R$)", "Guardado (R$)", "Dica"])
    meses = [("Janeiro", "IPVA, IPTU, material escolar, fatura do Natal", "Negocie o IPVA/IPTU à vista com desconto ou parcele sem juros."),
             ("Fevereiro", "Carnaval, matrícula", "Defina um teto para o Carnaval antes de sair."),
             ("Março", "Imposto de Renda (começa)", "Junte recibos de saúde e educação para deduzir."),
             ("Abril", "Declaração do IR", "Restituição? Use para quitar a dívida de maior juros."),
             ("Maio", "Dia das Mães", "Presente à vista, nunca no rotativo."),
             ("Junho", "Festas juninas, 1ª parcela do 13º (aposentados)", "13º antecipado = abater dívida cara."),
             ("Julho", "Férias escolares", "Lazer barato: planeje antes."),
             ("Agosto", "Dia dos Pais", "Revise assinaturas que você não usa."),
             ("Setembro", "—", "Bom mês para pedir portabilidade de consignado."),
             ("Outubro", "Dia das Crianças", "Monte a reserva para janeiro."),
             ("Novembro", "Black Friday, 1ª parcela do 13º", "Mutirões de negociação costumam acontecer no fim do ano: fique atento."),
             ("Dezembro", "Natal, 2ª parcela do 13º", "Separe o IPVA/IPTU de 2028 antes de gastar o 13º.")]
    for i, (mes, contas, dica) in enumerate(meses, 4):
        m.cell(row=i, column=1, value=mes); m.cell(row=i, column=2, value=contas); m.cell(row=i, column=5, value=dica)
        for k in (3, 4): x = m.cell(row=i, column=k); x.fill = AM; x.number_format = RS
        for k in range(1, 6): m.cell(row=i, column=k).border = B; m.cell(row=i, column=k).alignment = Alignment(wrap_text=True, vertical="top")
    larg(m, [12, 40, 16, 16, 50])

for w in wb.worksheets:
    w.sheet_view.showGridLines = False
wb.save(out)
print("ok", out)
