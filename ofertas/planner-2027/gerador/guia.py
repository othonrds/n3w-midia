# Guia para imprimir e encadernar (bônus do plano completo)
import sys
sys.argv = [sys.argv[0], "rosa", "/dev/null"]
import importlib.util
spec = importlib.util.spec_from_file_location("pl", "/home/user/pl/gen/planner.py"); pl = importlib.util.module_from_spec(spec); spec.loader.exec_module(pl)
from reportlab.pdfgen import canvas
W, H = pl.W, pl.H
out = "/home/user/pl/out/guia-imprimir.pdf"
P = pl.Planner("rosa", out)
P.c.setTitle("Guia para imprimir e encadernar · Planner Ano Bom 2027")
P.abas = lambda m=None: None
c = P.c
X0, X1 = 48, W - 48
pl.X0, pl.X1 = X0, X1

def pagina(t, s=None):
    if getattr(P, "_aberta", False):
        c.showPage()
    P._aberta = True
    c.setFillColor(P.papel); c.rect(0, 0, W, H, stroke=0, fill=1)
    P.txt(X0, H - 62, t, "LI", 24)
    if s: P.txt(X0, H - 80, s, "M", 8, P.dest)
    c.setStrokeColor(P.dest); c.setLineWidth(0.8); c.line(X0, H - 90, X1, H - 90)
    P.txt(X0, 26, "Ano Bom · Planner 2027", "LI", 7, P.dest)

pagina("Guia para imprimir e encadernar", "BÔNUS · PLANNER ANO BOM 2027")
secoes = [
 ("1. Escolha o que imprimir", "Você não precisa imprimir as 505 páginas de uma vez. Uma boa ideia é imprimir as páginas do começo (capa, índice, calendário, metas, roda da vida e mural) e o mês que vai começar. No fim de cada mês, imprima o próximo. Assim o planner fica leve e você gasta só o que usa."),
 ("2. Quais páginas formam um mês", "Cada mês tem 4 páginas de abertura (visão do mês, metas e hábitos, dinheiro, como foi o mês), depois as semanas e os dias daquele mês. No leitor de PDF, use \"Imprimir intervalo de páginas\" e digite, por exemplo, 9-48 para janeiro. O número da página aparece no próprio leitor."),
 ("3. Papel", "Papel sulfite A4 75 g serve bem. Se quiser um toque mais bonito, use 90 g (a caneta não marca o verso). Para a capa, peça papel couchê 250 g ou papel fotográfico, que deixa as cores da capa mais vivas."),
 ("4. Configuração da impressora", "Tamanho A4, retrato, \"tamanho real\" ou 100% (sem \"ajustar à página\"). Para economizar papel, imprima frente e verso. Em impressora jato de tinta, o modo \"normal\" já fica ótimo; o modo \"rascunho\" deixa as linhas claras demais."),
 ("5. Encadernar", "Leve as folhas a uma papelaria ou copiadora e peça espiral com capa de plástico transparente na frente e papelão atrás. Para um mês só, um grampo ou uma pasta com elástico resolve. Se quiser trocar páginas durante o ano, prefira fichário com furos (furador de 2 ou 4 furos)."),
 ("6. Imprimir na papelaria", "Mande o PDF por e-mail ou leve num pen drive. Peça impressão colorida só da capa e preto e branco do miolo, se quiser gastar menos: as páginas foram desenhadas para ficar bonitas também em tons de cinza."),
 ("7. Usar no tablet", "Abra o PDF num app com caneta: GoodNotes ou Noteful (iPad), Samsung Notes (Samsung), Xodo ou Flexcil (Android). Importe como documento, não como imagem, para os links continuarem funcionando. As abas da direita levam a cada mês e seção."),
 ("8. Trocar o nome da capa", "Na página de download, você pode digitar outro nome e baixar o planner de novo. Use isso para fazer um planner de presente para alguém da família."),
]
y = H - 112
for t, d in secoes:
    if y < 150:
        pagina("Guia para imprimir e encadernar", "CONTINUAÇÃO")
        y = H - 112
    P.txt(X0, y, t, "LSI", 14)
    y = P.wrap(d, X0, y - 20, X1 - X0, "L", 10.5, 15) - 18
c.showPage(); c.save()
print(out)
