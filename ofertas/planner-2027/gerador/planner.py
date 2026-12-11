# Gera o Planner Ano Bom 2027 (PDF com links, para tablet e para imprimir em A4).
# uso: python3 planner.py <estilo> <saida.pdf>
import sys, datetime as dt, calendar
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

F = "/home/user/pl/fonts/"
for n, f in [("L", "Lora-Regular"), ("LB", "Lora-Bold"), ("LS", "Lora-SemiBold"), ("LI", "Lora-Italic"),
             ("LSI", "Lora-SemiBoldItalic"), ("M", "Montserrat-Regular"), ("MS", "Montserrat-SemiBold"), ("GV", "GreatVibes-Regular")]:
    pdfmetrics.registerFont(TTFont(n, F + f + ".ttf"))

ESTILOS = {
    # nome: (papel, tinta, destaque, suave, linha, aba)
    "rosa":    ("#FFFBFA", "#4A2E35", "#D9889B", "#FBE7EC", "#EBCFD6", "#F3C9D3"),
    "classico": ("#FFFDF7", "#2B2622", "#A8865B", "#F4ECDD", "#E2D6C2", "#E9DCC4"),
    "lavanda": ("#FCFAFE", "#3D3350", "#9C86C4", "#EEE8F7", "#DCD2EC", "#D9CDEE"),
    "vinho":   ("#FFFBF9", "#3E1F26", "#8E3B4C", "#F5E4E6", "#E6CBD0", "#DDB2BB"),
    "salvia":  ("#FAFCF9", "#2E3B33", "#7FA38B", "#E7F0E9", "#CFE0D4", "#C6DCCC"),
    "grafite": ("#FBFBFA", "#262626", "#6E6A66", "#EEEDEB", "#DAD8D5", "#D6D3CF"),
}
NOMES_ESTILO = {"rosa": "Rosa", "classico": "Clássico", "lavanda": "Lavanda", "vinho": "Vinho", "salvia": "Sálvia", "grafite": "Grafite"}

W, H = 595.0, 842.0  # A4 retrato
TAB = 30            # faixa de abas à direita
X0, X1 = 38, W - TAB - 22
ANO = 2027
MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"]
DSEM = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"]
DS = ["D", "S", "T", "Q", "Q", "S", "S"]

def pascoa(y):
    a = y % 19; b = y // 100; c = y % 100; d = b // 4; e = b % 4; f = (b + 8) // 25; g = (b - f + 1) // 3
    h = (19 * a + b - d - g + 15) % 30; i = c // 4; k = c % 4; l = (32 + 2 * e + 2 * i - h - k) % 7
    m = (a + 11 * h + 22 * l) // 451; mo = (h + l - 7 * m + 114) // 31; da = ((h + l - 7 * m + 114) % 31) + 1
    return dt.date(y, mo, da)
P = pascoa(ANO)
FERIADOS = {dt.date(ANO, 1, 1): "Confraternização", P - dt.timedelta(48): "Carnaval", P - dt.timedelta(47): "Carnaval",
            P - dt.timedelta(2): "Sexta-feira Santa", P: "Páscoa", dt.date(ANO, 4, 21): "Tiradentes", dt.date(ANO, 5, 1): "Dia do Trabalho",
            P + dt.timedelta(60): "Corpus Christi", dt.date(ANO, 9, 7): "Independência", dt.date(ANO, 10, 12): "N. Sra. Aparecida",
            dt.date(ANO, 11, 2): "Finados", dt.date(ANO, 11, 15): "Proclamação da República", dt.date(ANO, 11, 20): "Consciência Negra",
            dt.date(ANO, 12, 25): "Natal"}

DIAS = [dt.date(ANO, 1, 1) + dt.timedelta(i) for i in range(365)]
seg0 = dt.date(ANO, 1, 1) - dt.timedelta(dt.date(ANO, 1, 1).weekday())  # segunda da 1ª semana
SEMANAS = []
s = seg0
while s <= dt.date(ANO, 12, 31):
    SEMANAS.append(s); s += dt.timedelta(7)

def wk_of(d):
    return (d - seg0).days // 7

SECOES = [("Índice", "indice"), ("Ano", "ano"), ("Metas", "metas"), ("Hábitos", "habitos"), ("Finanças", "financas"),
          ("Bem-estar", "autocuidado"), ("Diário", "diario"), ("Notas", "notas")]


class Planner:
    def __init__(self, estilo, out):
        self.e = estilo
        p, t, a, su, li, ab = [HexColor(x) for x in ESTILOS[estilo]]
        self.papel, self.tinta, self.dest, self.suave, self.linha, self.aba = p, t, a, su, li, ab
        self.c = canvas.Canvas(out, pagesize=(W, H), pageCompression=1)
        self.c.setTitle(f"Planner Ano Bom {ANO}")
        self.c.setAuthor("Ano Bom")
        self.c.setSubject("Planner 2027 para tablet e para imprimir")
        self.mes_atual = None
        self.mapa = {}

    # ---------- utilidades ----------
    def txt(self, x, y, s, f="L", sz=10, cor=None, al="l"):
        c = self.c; c.setFont(f, sz); c.setFillColor(cor or self.tinta)
        (c.drawString if al == "l" else c.drawCentredString if al == "c" else c.drawRightString)(x, y, s)

    def link(self, dest, x, y, w, h):
        self.c.linkRect("", dest, (x, y, x + w, y + h), relative=0, thickness=0)

    def linhas(self, x, y_top, w, n, gap=18, cor=None):
        c = self.c; c.setStrokeColor(cor or self.linha); c.setLineWidth(0.6)
        for i in range(n):
            yy = y_top - gap * (i + 1); c.line(x, yy, x + w, yy)
        return y_top - gap * n

    def pontos(self, x, y_top, w, h, gap=14):
        c = self.c; c.setFillColor(self.linha)
        yy = y_top - gap
        while yy > y_top - h:
            xx = x + gap / 2
            while xx < x + w:
                c.rect(xx - 0.6, yy - 0.6, 1.2, 1.2, stroke=0, fill=1); xx += gap
            yy -= gap

    def caixa(self, x, y, w, h, titulo=None, fundo=None, r=8):
        c = self.c
        c.setFillColor(fundo or self.papel); c.setStrokeColor(self.linha); c.setLineWidth(0.8)
        c.roundRect(x, y, w, h, r, stroke=1, fill=1)
        if titulo:
            self.txt(x + 10, y + h - 16, titulo.upper(), "MS", 6.8, self.dest)

    def check(self, x, y, s=7):
        c = self.c; c.setStrokeColor(self.dest); c.setLineWidth(0.7); c.roundRect(x, y, s, s, 1.5, stroke=1, fill=0)

    def pagina(self, dest, titulo, sub=None, mes=None):
        c = self.c
        if getattr(self, "_aberta", False):
            c.showPage()
        self._aberta = True
        c.setFillColor(self.papel); c.rect(0, 0, W, H, stroke=0, fill=1)
        if dest:
            c.bookmarkPage(dest); self.mapa[dest] = c.getPageNumber() - 1
        self.abas(mes)
        # cabeçalho
        self.txt(X0, H - 58, titulo, "LI", 24)
        if sub:
            self.txt(X0, H - 76, sub, "M", 8, self.dest)
        c.setStrokeColor(self.dest); c.setLineWidth(0.8); c.line(X0, H - 86, X1, H - 86)
        # voltar ao índice (canto)
        self.txt(X1, H - 34, "ÍNDICE ⌂", "MS", 6.5, self.dest, "r")
        self.link("indice", X1 - 50, H - 40, 50, 14)
        self.txt(X0, 22, f"Ano Bom · Planner {ANO}", "LI", 7, self.dest)

    def abas(self, mes_ativo):
        c = self.c
        x = W - TAB
        c.setFillColor(self.suave); c.rect(x, 0, TAB, H, stroke=0, fill=1)
        # seções (topo)
        y = H - 20
        for nome, dest in SECOES:
            hh = 52
            y -= hh
            c.setFillColor(self.aba); c.roundRect(x + 3, y + 2, TAB - 3, hh - 4, 4, stroke=0, fill=1)
            c.saveState(); c.translate(x + TAB / 2 + 3, y + hh / 2); c.rotate(-90)
            c.setFont("MS", 6.3); c.setFillColor(self.tinta); c.drawCentredString(0, 0, nome.upper()); c.restoreState()
            self.link(dest, x, y, TAB, hh)
        # meses
        y -= 10
        hh = (y - 20) / 12
        for i, m in enumerate(MESES):
            yy = y - hh * (i + 1)
            ativo = (mes_ativo == i)
            c.setFillColor(self.dest if ativo else self.papel)
            c.roundRect(x + 3, yy + 1.5, TAB - 3, hh - 3, 4, stroke=0, fill=1)
            c.saveState(); c.translate(x + TAB / 2 + 3, yy + hh / 2); c.rotate(-90)
            c.setFont("MS", 6.3); c.setFillColor(white if ativo else self.tinta); c.drawCentredString(0, -2, m[:3].upper()); c.restoreState()
            self.link(f"m{i+1}", x, yy, TAB, hh)

    def mini_mes(self, x, y, m, w=120, link_dias=True, titulo=True):
        """mini calendário (domingo primeiro). y = topo."""
        cw = w / 7
        if titulo:
            self.txt(x, y - 10, MESES[m - 1], "LSI", 10)
            self.link(f"m{m}", x, y - 14, w, 14)
        for i, d in enumerate(DS):
            self.txt(x + cw * i + cw / 2, y - 24, d, "MS", 6, self.dest, "c")
        cal = calendar.Calendar(firstweekday=6).monthdayscalendar(ANO, m)
        for r, sem in enumerate(cal):
            for i, d in enumerate(sem):
                if d:
                    dd = dt.date(ANO, m, d)
                    cor = self.dest if dd in FERIADOS else self.tinta
                    yy = y - 36 - r * 11
                    self.txt(x + cw * i + cw / 2, yy, str(d), "L", 7, cor, "c")
                    if link_dias:
                        self.link(f"d{dd.isoformat()}", x + cw * i, yy - 3, cw, 10)

    # ---------- páginas ----------
    ETQ = {"rosa": (0.49, 0.93, 0.20), "classico": (0.30, 0.90, 0.16), "lavanda": (0.14, 0.76, 0.20), "vinho": (0.07, 0.56, 0.18),
           "salvia": (0.14, 0.78, 0.72), "grafite": (0.12, 0.80, 0.20)}  # x0, x1, topo (fração da página)

    def capa(self):
        c = self.c
        self._aberta = True
        c.bookmarkPage("capa"); self.mapa["capa"] = 0
        from reportlab.lib.utils import ImageReader
        from PIL import Image
        im = Image.open(f"/home/user/pl/capas/{self.e}.png").convert("RGB")
        iw, ih = im.size; alvo = W / H
        cw = int(ih * alvo); x0 = (iw - cw) // 2
        im = im.crop((x0, 0, x0 + cw, ih)).resize((1240, int(1240 / alvo)))
        import io; bio = io.BytesIO(); im.save(bio, "JPEG", quality=86); bio.seek(0)
        c.drawImage(ImageReader(bio), 0, 0, W, H)
        fx0, fx1, ft = self.ETQ[self.e]
        ex, ew, eh = W * fx0, W * (fx1 - fx0), 118
        ey = H * (1 - ft) - eh
        c.setFillColor(HexColor("#FFFDF8")); c.setStrokeColor(self.dest); c.setLineWidth(0.8)
        c.roundRect(ex, ey, ew, eh, 9, stroke=1, fill=1)
        c.roundRect(ex + 5, ey + 5, ew - 10, eh - 10, 6, stroke=1, fill=0)
        self.txt(ex + ew / 2, ey + eh - 24, "P L A N N E R", "MS", 7, self.dest, "c")
        self.txt(ex + ew / 2, ey + 16, str(ANO), "LSI", 13, self.tinta, "c")
        self.etiqueta = (ex, ey, ew, eh)
        self.mapa["etiqueta"] = [ex, ey, ew, eh]

    def boas_vindas(self):
        self.pagina("boasvindas", "Seja bem-vinda ao seu ano bom", "COMO USAR O SEU PLANNER")
        y = H - 120
        itens = [
            ("No tablet", "Abra o arquivo num app de PDF com caneta (GoodNotes, Noteful, Samsung Notes, Xodo ou Flexcil). As abas da direita e os dias dos calendários são links: um toque e você vai direto para a página."),
            ("Para imprimir", "Imprima em A4 só as páginas que vai usar, ou o planner inteiro, e encaderne em espiral numa papelaria. Dica: imprima os meses aos poucos, conforme o ano anda."),
            ("Comece pelas metas", "Antes de janeiro, preencha a página de metas e a roda da vida. Depois, quebre cada meta em passos no mês e na semana."),
            ("Um dia de cada vez", "Não precisa preencher tudo. Use as páginas que fazem sentido para você. Perdeu uns dias? Volte na página de hoje e siga."),
        ]
        for t, d in itens:
            self.caixa(X0, y - 92, X1 - X0, 84, None, self.suave)
            self.txt(X0 + 16, y - 30, t, "LSI", 14)
            self.wrap(d, X0 + 16, y - 50, X1 - X0 - 32, "L", 9.5, 13)
            y -= 104
        self.txt((X0 + X1) / 2, 120, "Este planner é seu. Escreva com carinho.", "LI", 12, self.dest, "c")

    def wrap(self, s, x, y, w, f="L", sz=10, lh=13, cor=None, al="l"):
        palavras = s.split(); linha = ""
        for p in palavras:
            t = (linha + " " + p).strip()
            if pdfmetrics.stringWidth(t, f, sz) > w and linha:
                self.txt(x, y, linha, f, sz, cor, al); y -= lh; linha = p
            else:
                linha = t
        if linha:
            self.txt(x, y, linha, f, sz, cor, al); y -= lh
        return y

    def indice(self):
        self.pagina("indice", "Índice", f"PLANNER {ANO}")
        self.nome_y = H - 104; self.mapa["nome_y"] = self.nome_y  # linha "Este planner pertence a" (personalização)
        self.txt(X0, self.nome_y, "Este planner pertence a:", "LI", 10, self.dest)
        y = H - 130
        blocos = [("Planejamento do ano", [("Calendário 2027", "ano"), ("Datas importantes", "datas"), ("Metas do ano", "metas"), ("Roda da vida", "roda"), ("Mural dos sonhos", "mural"), ("Revisão do ano", "revisao")]),
                  ("Rotina e saúde", [("Hábitos do ano", "habitos"), ("Autocuidado", "autocuidado"), ("Cardápio da semana", "cardapio"), ("Movimento", "movimento"), ("Água e sono", "aguasono")]),
                  ("Dinheiro", [("Finanças do ano", "financas"), ("Dívidas e metas de poupança", "poupanca")]),
                  ("Memórias", [("Diário", "diario"), ("Leituras", "leituras"), ("Filmes e séries", "filmes"), ("Viagens", "viagens"), ("Notas", "notas")])]
        for titulo, itens in blocos:
            self.txt(X0, y, titulo.upper(), "MS", 7, self.dest); y -= 8
            cols = 3; cw = (X1 - X0) / cols
            for i, (n, d) in enumerate(itens):
                cx = X0 + (i % cols) * cw; cy = y - 22 - (i // cols) * 26
                self.c.setFillColor(self.suave); self.c.roundRect(cx, cy, cw - 8, 20, 10, stroke=0, fill=1)
                self.txt(cx + (cw - 8) / 2, cy + 6.5, n, "L", 8.5, None, "c"); self.link(d, cx, cy, cw - 8, 20)
            y -= 22 + ((len(itens) - 1) // cols + 1) * 26 - 4
            y -= 14
        self.txt(X0, y, "MESES", "MS", 7, self.dest); y -= 8
        cw = (X1 - X0) / 4
        for i, m in enumerate(MESES):
            cx = X0 + (i % 4) * cw; cy = y - 22 - (i // 4) * 26
            self.c.setFillColor(self.suave); self.c.roundRect(cx, cy, cw - 8, 20, 10, stroke=0, fill=1)
            self.txt(cx + (cw - 8) / 2, cy + 6.5, m, "L", 8.5, None, "c"); self.link(f"m{i+1}", cx, cy, cw - 8, 20)
        y -= 22 + 3 * 26
        self.txt(X0, y, "SEMANAS", "MS", 7, self.dest); y -= 6
        cols = 9; cw = (X1 - X0) / cols
        for i, s in enumerate(SEMANAS):
            cx = X0 + (i % cols) * cw; cy = y - 16 - (i // cols) * 18
            self.c.setStrokeColor(self.linha); self.c.roundRect(cx, cy, cw - 4, 14, 7, stroke=1, fill=0)
            self.txt(cx + (cw - 4) / 2, cy + 4, f"{i+1:02d}", "M", 7, None, "c"); self.link(f"w{i}", cx, cy, cw - 4, 14)

    def ano(self):
        self.pagina("ano", f"Calendário {ANO}", "TOQUE EM UM DIA PARA ABRIR A PÁGINA DELE")
        cw = (X1 - X0) / 3
        for m in range(1, 13):
            x = X0 + ((m - 1) % 3) * cw; y = H - 110 - ((m - 1) // 3) * 165
            self.mini_mes(x + 4, y, m, cw - 22)
        # feriados
        y = 70
        fer = sorted(FERIADOS.items())
        self.txt(X0, y + 4, "FERIADOS NACIONAIS: " + " · ".join(f"{d.day:02d}/{d.month:02d} {n}" for d, n in fer[:7]), "M", 5.6, self.dest)
        self.txt(X0, y - 6, " · ".join(f"{d.day:02d}/{d.month:02d} {n}" for d, n in fer[7:]), "M", 5.6, self.dest)

    def datas(self):
        self.pagina("datas", "Datas importantes", "ANIVERSÁRIOS, CONSULTAS, VIAGENS, CONTAS")
        cw = (X1 - X0) / 2
        for i in range(12):
            x = X0 + (i % 2) * cw; y = H - 104 - (i // 2) * 118
            self.txt(x, y - 10, MESES[i], "LSI", 11); self.link(f"m{i+1}", x, y - 14, 80, 14)
            self.linhas(x, y - 14, cw - 16, 5, 17)

    def metas(self):
        self.pagina("metas", "Metas do ano", "SONHE GRANDE, ANDE EM PASSOS PEQUENOS")
        areas = ["Saúde e corpo", "Dinheiro", "Família e amor", "Trabalho e estudos", "Casa", "Eu e minha paz"]
        cw = (X1 - X0) / 2
        for i, a in enumerate(areas):
            x = X0 + (i % 2) * cw; y = H - 100 - (i // 2) * 210
            self.caixa(x, y - 200, cw - 10, 196, a)
            yy = y - 30
            for k in range(3):
                self.check(x + 12, yy - 15, 8); self.c.setStrokeColor(self.linha); self.c.line(x + 26, yy - 15, x + cw - 24, yy - 15)
                self.txt(x + 26, yy - 30, "1º passo:", "LI", 7.5, self.dest); self.c.line(x + 64, yy - 31, x + cw - 24, yy - 31)
                yy -= 52
        # palavra do ano
        self.c.setStrokeColor(self.dest)

    def roda(self):
        import math
        self.pagina("roda", "Roda da vida", "PINTE DE 1 A 10 COMO ESTÁ CADA ÁREA HOJE. REFAÇA NO MEIO DO ANO")
        c = self.c
        cx, cy, R = (X0 + X1) / 2, H - 330, 200
        areas = ["Saúde", "Dinheiro", "Família", "Amor", "Amizades", "Trabalho", "Estudos", "Lazer", "Espiritualidade", "Casa"]
        n = len(areas)
        c.setStrokeColor(self.linha); c.setLineWidth(0.6)
        for k in range(1, 11):
            c.circle(cx, cy, R * k / 10, stroke=1, fill=0)
        for i, a in enumerate(areas):
            ang = math.pi / 2 - 2 * math.pi * i / n
            c.line(cx, cy, cx + R * math.cos(ang), cy + R * math.sin(ang))
            am = ang - math.pi / n
            self.txt(cx + (R + 22) * math.cos(am), cy + (R + 22) * math.sin(am) - 3, a, "LSI", 9, None, "c")
        self.caixa(X0, 60, X1 - X0, 150, "O que eu quero mudar primeiro")
        self.linhas(X0 + 12, 186, X1 - X0 - 24, 6, 18)

    def mural(self):
        self.pagina("mural", "Mural dos sonhos", "COLE FOTOS, RECORTES OU FIGURINHAS DO QUE VOCÊ QUER VIVER EM 2027")
        c = self.c
        boxes = [(X0, 470, 250, 260), (X0 + 260, 560, X1 - X0 - 260, 170), (X0 + 260, 380, X1 - X0 - 260, 170), (X0, 200, 160, 260), (X0 + 170, 200, X1 - X0 - 170, 170), (X0, 60, X1 - X0, 130)]
        for (x, y, w, h) in boxes:
            c.setFillColor(self.suave); c.setStrokeColor(self.linha); c.setDash(3, 3); c.roundRect(x, y, w, h, 8, stroke=1, fill=1); c.setDash()
        self.txt(X0 + 125, 600, "minha palavra do ano", "LI", 10, self.dest, "c")

    def revisao(self):
        self.pagina("revisao", "Revisão do ano", "PARA PREENCHER EM DEZEMBRO")
        perguntas = ["O que deu certo em 2027?", "Do que eu me orgulho?", "O que eu aprendi?", "O que eu deixo para trás?", "Três palavras para 2028"]
        y = H - 100
        for p in perguntas:
            self.txt(X0, y - 14, p, "LSI", 11); y = self.linhas(X0, y - 18, X1 - X0, 5, 19) - 16

    def mes(self, m):
        # página 1: visão do mês
        self.pagina(f"m{m}", MESES[m - 1], f"{ANO} · VISÃO DO MÊS", mes=m - 1)
        c = self.c
        cal = calendar.Calendar(firstweekday=6).monthdayscalendar(ANO, m)
        top = H - 100; gw = (X1 - X0) / 7; gh = 84 if len(cal) <= 5 else 70
        for i, d in enumerate(["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"]):
            self.txt(X0 + gw * i + gw / 2, top - 10, d, "MS", 6.8, self.dest, "c")
        for r, sem in enumerate(cal):
            for i, d in enumerate(sem):
                x = X0 + gw * i; y = top - 16 - gh * (r + 1)
                c.setStrokeColor(self.linha); c.setLineWidth(0.6)
                c.setFillColor(self.suave if not d else self.papel); c.rect(x, y, gw, gh, stroke=1, fill=1)
                if d:
                    dd = dt.date(ANO, m, d)
                    self.txt(x + 5, y + gh - 12, str(d), "LS", 9, self.dest if dd in FERIADOS else self.tinta)
                    if dd in FERIADOS:
                        self.wrap(FERIADOS[dd], x + 5, y + gh - 22, gw - 8, "M", 5, 6, self.dest)
                    self.link(f"d{dd.isoformat()}", x, y, gw, gh)
        yb = top - 16 - gh * len(cal) - 12
        hb = yb - 44
        cw = (X1 - X0) / 3
        self.caixa(X0, 44, cw - 8, hb, "Foco do mês"); self.linhas(X0 + 10, 44 + hb - 22, cw - 28, int((hb - 30) / 17), 17)
        self.caixa(X0 + cw, 44, cw - 8, hb, "Não esquecer"); self.linhas(X0 + cw + 10, 44 + hb - 22, cw - 28, int((hb - 30) / 17), 17)
        self.caixa(X0 + 2 * cw, 44, cw - 8, hb, "Semanas")
        sems = sorted({wk_of(dt.date(ANO, m, d)) for d in range(1, calendar.monthrange(ANO, m)[1] + 1)})
        for k, w in enumerate(sems):
            yy = 44 + hb - 34 - k * 22
            s0 = SEMANAS[w]
            c.setFillColor(self.suave); c.roundRect(X0 + 2 * cw + 10, yy, cw - 28, 17, 8, stroke=0, fill=1)
            self.txt(X0 + 2 * cw + 18, yy + 5, f"Semana {w+1:02d} · {s0.day:02d}/{s0.month:02d}", "L", 7.5)
            self.link(f"w{w}", X0 + 2 * cw + 10, yy, cw - 28, 17)

        # página 2: metas + hábitos do mês
        self.pagina(f"m{m}h", f"{MESES[m-1]}: metas e hábitos", "MARQUE CADA DIA QUE CUMPRIR", mes=m - 1)
        self.caixa(X0, H - 290, X1 - X0, 190, "Metas do mês")
        yy = H - 126
        for k in range(8):
            self.check(X0 + 14, yy - 2, 8); c.setStrokeColor(self.linha); c.line(X0 + 28, yy - 2, X1 - 14, yy - 2); yy -= 20
        nd = calendar.monthrange(ANO, m)[1]
        top = H - 312; lw = 110; cw2 = (X1 - X0 - lw) / nd
        self.txt(X0, top, "HÁBITO", "MS", 6.5, self.dest)
        for d in range(1, nd + 1):
            self.txt(X0 + lw + cw2 * (d - 1) + cw2 / 2, top, str(d), "M", 5.5, self.dest, "c")
        for r in range(14):
            y = top - 8 - (r + 1) * 22
            c.setStrokeColor(self.linha); c.line(X0, y, X0 + lw - 6, y)
            for d in range(nd):
                c.circle(X0 + lw + cw2 * d + cw2 / 2, y + 7, min(cw2 / 2 - 1, 5), stroke=1, fill=0)

        # página 3: finanças do mês
        self.pagina(f"m{m}f", f"{MESES[m-1]}: dinheiro", "ENTRADAS, GASTOS E O QUE SOBROU", mes=m - 1)
        half = (X1 - X0) / 2
        self.caixa(X0, H - 250, half - 8, 150, "Entradas")
        self.tabela(X0 + 8, H - 120, half - 24, 6, ["Descrição", "Valor"])
        self.caixa(X0 + half, H - 250, half - 8, 150, "Resumo")
        for k, l in enumerate(["Entrou", "Gastos fixos", "Gastos do dia a dia", "Dívidas", "Guardei", "Sobrou"]):
            yy = H - 128 - k * 19
            self.txt(X0 + half + 12, yy, l, "L", 8.5); c.setStrokeColor(self.linha); c.line(X0 + half + 110, yy - 2, X1 - 16, yy - 2)
        self.caixa(X0, 300, X1 - X0, H - 562, "Contas fixas")
        self.tabela(X0 + 8, H - 280, X1 - X0 - 16, 11, ["Conta", "Vence", "Valor", "Pago"])
        self.caixa(X0, 44, X1 - X0, 246, "Gastos do mês")
        self.tabela(X0 + 8, 270, X1 - X0 - 16, 11, ["Dia", "Com o quê", "Forma", "Valor"])

        # página 4: reflexão
        self.pagina(f"m{m}r", f"{MESES[m-1]}: como foi", "FECHE O MÊS COM CARINHO", mes=m - 1)
        y = H - 100
        for p in ["O melhor momento do mês", "O que eu conquistei", "O que não funcionou e por quê", "Gratidão", "Para o próximo mês"]:
            self.txt(X0, y - 14, p, "LSI", 11); y = self.linhas(X0, y - 18, X1 - X0, 5, 19) - 14
        c.setStrokeColor(self.dest)
        self.txt(X0, 50, "Meu mês em uma nota:", "LI", 10, self.dest)
        for k in range(10):
            c.circle(X0 + 120 + k * 22, 53, 7, stroke=1, fill=0); self.txt(X0 + 120 + k * 22, 50.5, str(k + 1), "M", 6, self.dest, "c")

    def tabela(self, x, y_top, w, n, cols):
        c = self.c
        pesos = {2: [0.7, 0.3], 4: [0.16, 0.5, 0.17, 0.17]}.get(len(cols), [1 / len(cols)] * len(cols))
        if len(cols) == 4 and cols[-1] == "Pago":
            pesos = [0.5, 0.17, 0.2, 0.13]
        xx = x
        for cl, p in zip(cols, pesos):
            self.txt(xx + 3, y_top - 8, cl.upper(), "MS", 6, self.dest); xx += w * p
        c.setStrokeColor(self.linha); c.setLineWidth(0.6)
        for r in range(n):
            yy = y_top - 14 - (r + 1) * 17; c.line(x, yy, x + w, yy)
        xx = x
        for p in pesos[:-1]:
            xx += w * p; c.line(xx, y_top - 12, xx, y_top - 14 - n * 17)

    def semana(self, i, s0):
        s1 = s0 + dt.timedelta(6)
        m = s0.month - 1 if s0.year == ANO else 0
        self.pagina(f"w{i}", f"Semana {i+1:02d}", f"{s0.day:02d}/{s0.month:02d} A {s1.day:02d}/{s1.month:02d}", mes=m)
        c = self.c
        colw = (X1 - X0) / 2; top = H - 98; bh = 168
        for k in range(7):
            d = s0 + dt.timedelta(k)
            x = X0 + (k % 2) * colw; y = top - (k // 2 + 1) * bh
            if k == 6:
                x = X0 + colw
            c.setStrokeColor(self.linha); c.setFillColor(self.papel); c.roundRect(x + 2, y + 6, colw - 10, bh - 10, 6, stroke=1, fill=1)
            fora = d.year != ANO
            self.txt(x + 12, y + bh - 20, f"{DSEM[k]}", "LSI", 11, self.tinta)
            self.txt(x + colw - 18, y + bh - 20, f"{d.day:02d}/{d.month:02d}", "MS", 7.5, self.dest, "r")
            if d in FERIADOS:
                self.txt(x + 12, y + bh - 32, FERIADOS[d], "M", 6, self.dest)
            if not fora:
                self.link(f"d{d.isoformat()}", x + 2, y + bh - 28, colw - 10, 22)
            yy = y + bh - 40
            for r in range(6):
                self.check(x + 12, yy - 2, 6); c.setStrokeColor(self.linha); c.line(x + 24, yy - 2, x + colw - 18, yy - 2); yy -= 18
        # caixa extra (posição 6 esquerda)
        x = X0; y = top - 4 * bh
        self.caixa(x + 2, y + 6, colw - 10, bh - 10, "Prioridades da semana")
        yy = y + bh - 34
        for r in range(6):
            self.txt(x + 12, yy - 2, f"{r+1}.", "LS", 8, self.dest); c.setStrokeColor(self.linha); c.line(x + 24, yy - 3, x + colw - 18, yy - 3); yy -= 18
        # navegação
        if i > 0:
            self.txt(X0, 36, "‹ semana anterior", "MS", 6.5, self.dest); self.link(f"w{i-1}", X0, 32, 80, 12)
        if i < len(SEMANAS) - 1:
            self.txt(X1, 36, "próxima semana ›", "MS", 6.5, self.dest, "r"); self.link(f"w{i+1}", X1 - 80, 32, 80, 12)

    def dia(self, d):
        nome = DSEM[d.weekday()]
        self.pagina(f"d{d.isoformat()}", f"{nome}, {d.day} de {MESES[d.month-1].lower()}",
                    (FERIADOS[d].upper() + " · " if d in FERIADOS else "") + f"DIA {d.timetuple().tm_yday} DE 365 · SEMANA {wk_of(d)+1:02d}", mes=d.month - 1)
        c = self.c
        self.link(f"w{wk_of(d)}", X0, H - 82, 200, 12)
        half = (X1 - X0) / 2
        # agenda
        self.caixa(X0, 300, half - 8, H - 400, "Agenda")
        top = H - 126
        for k, h in enumerate(range(6, 23)):
            yy = top - k * 25
            self.txt(X0 + 10, yy, f"{h:02d}h", "M", 7, self.dest); c.setStrokeColor(self.linha); c.line(X0 + 34, yy - 2, X0 + half - 18, yy - 2)
        # tarefas
        self.caixa(X0 + half, 470, half - 8, H - 570, "Tarefas")
        yy = H - 128
        for k in range(10):
            self.check(X0 + half + 12, yy - 2, 7); c.setStrokeColor(self.linha); c.line(X0 + half + 26, yy - 2, X1 - 16, yy - 2); yy -= 21
        # água / humor
        self.caixa(X0 + half, 300, half - 8, 160, "Água · humor · sono")
        for k in range(8):
            x = X0 + half + 14 + k * 26; c.setStrokeColor(self.dest); c.roundRect(x, 400, 16, 22, 4, stroke=1, fill=0)
        for k, e in enumerate(["ótimo", "bem", "ok", "cansada", "triste"]):
            x = X0 + half + 14 + k * 46; c.circle(x + 6, 370, 6, stroke=1, fill=0); self.txt(x + 6, 354, e, "M", 5.5, self.dest, "c")
        self.txt(X0 + half + 14, 320, "dormi às ____  acordei às ____", "L", 8)
        # gratidão / notas
        self.caixa(X0, 44, half - 8, 246, "Notas")
        self.pontos(X0 + 6, 266, half - 20, 214)
        self.caixa(X0 + half, 44, half - 8, 246, "Hoje eu agradeço")
        self.linhas(X0 + half + 12, 266, half - 32, 11, 19)
        i = DIAS.index(d)
        if i > 0:
            self.txt(X0, 32, "‹ ontem", "MS", 6.5, self.dest); self.link(f"d{DIAS[i-1].isoformat()}", X0, 28, 50, 12)
        if i < 364:
            self.txt(X1, 32, "amanhã ›", "MS", 6.5, self.dest, "r"); self.link(f"d{DIAS[i+1].isoformat()}", X1 - 50, 28, 50, 12)

    def habitos(self):
        self.pagina("habitos", "Hábitos do ano", "UMA BOLINHA POR DIA. PERDEU UM? A RODA CONTINUA, E VOCÊ TAMBÉM")
        c = self.c
        for h in range(4):
            x = X0 + (h % 2) * ((X1 - X0) / 2); y = H - 110 - (h // 2) * 360
            self.txt(x, y, "Hábito: ________________", "LSI", 10)
            top = y - 16
            for m in range(12):
                self.txt(x, top - m * 26 - 10, MESES[m][:3], "MS", 6, self.dest)
                for d in range(31):
                    if d < calendar.monthrange(ANO, m + 1)[1]:
                        c.setStrokeColor(self.linha); c.circle(x + 26 + (d % 16) * 13.5, top - m * 26 - 6 - (d // 16) * 11, 4.5, stroke=1, fill=0)

    def simples(self, dest, titulo, sub, cols, n=28):
        self.pagina(dest, titulo, sub)
        self.tabela(X0, H - 100, X1 - X0, n, cols)

    def autocuidado(self):
        self.pagina("autocuidado", "Autocuidado", "PEQUENOS GESTOS QUE TE DEVOLVEM PARA VOCÊ")
        ideias = ["Caminhar 20 minutos", "Ler 10 páginas", "Ligar para quem eu amo", "Dormir cedo", "Tomar sol", "Um chá com calma", "Arrumar uma gaveta", "Dançar uma música", "Escrever 3 gratidões", "Desligar o celular 1h", "Alongar ao acordar", "Um banho demorado"]
        cw = (X1 - X0) / 3
        for i, t in enumerate(ideias):
            x = X0 + (i % 3) * cw; y = H - 140 - (i // 3) * 46
            self.c.setFillColor(self.suave); self.c.roundRect(x, y, cw - 8, 36, 8, stroke=0, fill=1)
            self.check(x + 10, y + 14, 8); self.txt(x + 24, y + 14, t, "L", 8.5)
        self.caixa(X0, 44, X1 - X0, H - 380, "Meu ritual de autocuidado")
        self.linhas(X0 + 12, H - 360, X1 - X0 - 24, 18, 19)

    def cardapio(self):
        for k in range(4):
            self.pagina("cardapio" if k == 0 else None, "Cardápio da semana", "PLANEJE AS REFEIÇÕES E A LISTA DE COMPRAS")
            c = self.c
            refeicoes = ["Café", "Almoço", "Lanche", "Jantar"]
            lw = 60; cw = (X1 - X0 - lw) / 4; top = H - 100
            for j, r in enumerate(refeicoes):
                self.txt(X0 + lw + cw * j + cw / 2, top - 10, r.upper(), "MS", 6.5, self.dest, "c")
            for i, d in enumerate(DSEM):
                y = top - 20 - (i + 1) * 62
                self.txt(X0, y + 28, d, "LSI", 9)
                for j in range(4):
                    c.setStrokeColor(self.linha); c.roundRect(X0 + lw + cw * j + 2, y + 4, cw - 4, 56, 5, stroke=1, fill=0)
            self.caixa(X0, 44, X1 - X0, 170 - 44 + 20, "Lista de compras")
            for col in range(3):
                yy = 150
                for r in range(5):
                    self.check(X0 + 12 + col * 175, yy, 6); c.setStrokeColor(self.linha); c.line(X0 + 24 + col * 175, yy, X0 + 170 + col * 175, yy); yy -= 18

    def run(self):
        self.capa()
        self.boas_vindas()
        self.indice()
        self.ano(); self.datas(); self.metas(); self.roda(); self.mural()
        for m in range(1, 13):
            self.mes(m)
            for i, s0 in enumerate(SEMANAS):
                if (s0.month == m and s0.year == ANO) or (i == 0 and m == 1):
                    if not (i == 0 and m != 1):
                        self.semana(i, s0)
            for d in DIAS:
                if d.month == m:
                    self.dia(d)
        self.habitos()
        self.autocuidado()
        self.cardapio()
        self.simples("movimento", "Movimento", "O QUE EU FIZ PELO MEU CORPO", ["Data", "Atividade", "Tempo", "Como me senti"])
        self.pagina("aguasono", "Água e sono", "UM COPO = UMA BOLINHA · ANOTE AS HORAS DE SONO")
        c = self.c
        for m in range(12):
            y = H - 120 - m * 56
            self.txt(X0, y, MESES[m], "LSI", 9)
            for d in range(calendar.monthrange(ANO, m + 1)[1]):
                c.setStrokeColor(self.linha); c.circle(X0 + 70 + (d % 16) * 26, y + 2 - (d // 16) * 20, 6, stroke=1, fill=0)
                self.txt(X0 + 70 + (d % 16) * 26, y - 0.5 - (d // 16) * 20, str(d + 1), "M", 4.5, self.dest, "c")
        self.pagina("financas", "Finanças do ano", "MÊS A MÊS: QUANTO ENTROU, SAIU E SOBROU")
        self.tabela(X0, H - 100, X1 - X0, 12, ["Mês", "Entrou", "Saiu", "Sobrou"])
        for m in range(12):
            self.txt(X0 + 4, H - 100 - 14 - (m + 1) * 17 + 4, MESES[m], "L", 8)
        self.caixa(X0, 44, X1 - X0, 330, "Para onde vai o meu dinheiro")
        self.tabela(X0 + 8, 350, X1 - X0 - 16, 16, ["Categoria", "Quanto", "% do mês", "Posso cortar?"])
        self.pagina("poupanca", "Dívidas e poupança", "PINTE UM QUADRADO A CADA VALOR PAGO OU GUARDADO")
        for k in range(2):
            y0 = H - 110 - k * 350
            self.txt(X0, y0, ["Dívida: ______________  total R$ ________", "Meta de poupança: ______________  R$ ________"][k], "LSI", 10)
            for r in range(10):
                for q in range(20):
                    c.setStrokeColor(self.linha); c.rect(X0 + q * 25, y0 - 30 - r * 28, 22, 24, stroke=1, fill=0)
        for i in range(6):
            self.pagina("diario" if i == 0 else None, "Diário", "ESCREVA, COLE FOTOS E GUARDE O SEU ANO")
            self.txt(X1, H - 104, "data: ___/___", "L", 9, self.dest, "r")
            self.linhas(X0, H - 110, X1 - X0, 36, 19)
        self.simples("leituras", "Leituras", "LIVROS QUE EU QUERO LER E JÁ LI", ["Livro", "Autor", "Terminei", "Nota"])
        self.simples("filmes", "Filmes e séries", "PARA ASSISTIR E O QUE EU ACHEI", ["Título", "Onde", "Vi em", "Nota"])
        for i in range(2):
            self.pagina("viagens" if i == 0 else None, "Viagens e passeios", "PARA ONDE EU QUERO IR")
            self.caixa(X0, H - 360, (X1 - X0) / 2 - 6, 260, "Destino e datas"); self.linhas(X0 + 10, H - 124, (X1 - X0) / 2 - 26, 12, 19)
            self.caixa(X0 + (X1 - X0) / 2 + 6, H - 360, (X1 - X0) / 2 - 6, 260, "Levar na mala")
            yy = H - 128
            for r in range(12):
                self.check(X0 + (X1 - X0) / 2 + 16, yy, 6); c.setStrokeColor(self.linha); c.line(X0 + (X1 - X0) / 2 + 28, yy, X1 - 12, yy); yy -= 19
            self.caixa(X0, 44, X1 - X0, H - 420, "Roteiro e gastos"); self.linhas(X0 + 10, H - 400, X1 - X0 - 20, 17, 19)
        for i in range(10):
            self.pagina("notas" if i == 0 else None, "Notas", None)
            if i % 2 == 0:
                self.linhas(X0, H - 96, X1 - X0, 37, 19)
            else:
                self.pontos(X0, H - 92, X1 - X0, H - 140, 14)
        self.revisao()
        self.c.showPage()
        self.c.save()


if __name__ == "__main__":
    est = sys.argv[1] if len(sys.argv) > 1 else "rosa"
    out = sys.argv[2] if len(sys.argv) > 2 else f"/home/user/pl/out/planner-{est}.pdf"
    p = Planner(est, out); p.run()
    import json; json.dump(p.mapa, open(out.replace('.pdf', '.mapa.json'), 'w'))
    print(out, "etiqueta", p.etiqueta, "nome_y", p.nome_y)
