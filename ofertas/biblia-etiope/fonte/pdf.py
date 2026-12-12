import json,re,sys
from reportlab.lib.pagesizes import A5
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import BaseDocTemplate,PageTemplate,Frame,Paragraph,Spacer,PageBreak,Image,NextPageTemplate,Flowable
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_JUSTIFY,TA_CENTER
F='/tmp/bib/fonts/'
pdfmetrics.registerFont(TTFont('Cardo',F+'Cardo-Regular.ttf'));pdfmetrics.registerFont(TTFont('CardoB',F+'Cardo-Bold.ttf'));pdfmetrics.registerFont(TTFont('CardoI',F+'Cardo-Italic.ttf'))
from reportlab.pdfbase.pdfmetrics import registerFontFamily
registerFontFamily('Cardo',normal='Cardo',bold='CardoB',italic='CardoI',boldItalic='CardoB')
VIN=HexColor('#6b1d26');OURO=HexColor('#9a7428')
corpo=ParagraphStyle('c',fontName='Cardo',fontSize=10.5,leading=14,alignment=TA_JUSTIFY,spaceAfter=3)
cap=ParagraphStyle('cap',fontName='CardoB',fontSize=12.5,leading=16,textColor=VIN,spaceBefore=8,spaceAfter=4)
liv=ParagraphStyle('l',fontName='CardoB',fontSize=24,leading=28,alignment=TA_CENTER,textColor=VIN,spaceBefore=40,spaceAfter=6)
sub=ParagraphStyle('s',fontName='CardoI',fontSize=10.5,leading=14,alignment=TA_CENTER,textColor=OURO,spaceAfter=18)
sec=ParagraphStyle('sec',fontName='CardoB',fontSize=20,leading=26,alignment=TA_CENTER,textColor=VIN,spaceBefore=150)
toc=ParagraphStyle('t',fontName='Cardo',fontSize=11,leading=17,leftIndent=8)
toch=ParagraphStyle('th',fontName='CardoB',fontSize=12,leading=18,textColor=VIN,spaceBefore=8)
txt=ParagraphStyle('x',fontName='Cardo',fontSize=10.5,leading=15,alignment=TA_JUSTIFY,spaceAfter=8)
esc=lambda s:s.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')
BL={b['abbrev']:b for b in json.load(open('/tmp/bib/BLIVRE.json'))}
PT=json.load(open('/tmp/bib/pt/cache.json'))
def extra(slug):
  caps={}
  for k,vs in PT.items():
    s,c,_=k.split('|')
    if s==slug: caps.setdefault(int(c),[]).extend(vs)
  return [[t for n,t in sorted(caps[c],key=lambda x:x[0])] for c in sorted(caps)]
def blv(ab): return [[v.strip() for v in ch] for ch in BL[ab]['chapters']]
NT=[('Mt','Mateus'),('Mc','Marcos'),('Lc','Lucas'),('Jo','João'),('At','Atos dos Apóstolos'),('Rm','Romanos'),('1Co','1 Coríntios'),('2Co','2 Coríntios'),('Gl','Gálatas'),('Ef','Efésios'),('Fp','Filipenses'),('Cl','Colossenses'),('1Ts','1 Tessalonicenses'),('2Ts','2 Tessalonicenses'),('1Tm','1 Timóteo'),('2Tm','2 Timóteo'),('Tt','Tito'),('Fm','Filemom'),('Hb','Hebreus'),('Tg','Tiago'),('1Pe','1 Pedro'),('2Pe','2 Pedro'),('1Jo','1 João'),('2Jo','2 João'),('3Jo','3 João'),('Jd','Judas'),('Ap','Apocalipse')]
AT=[('Gn','Gênesis'),('Êx','Êxodo'),('Lv','Levítico'),('Nm','Números'),('Dt','Deuteronômio'),('Js','Josué'),('Jz','Juízes'),('Rt','Rute'),('1Sm','1 Samuel'),('2Sm','2 Samuel'),('1Rs','1 Reis'),('2Rs','2 Reis'),('1Cr','1 Crônicas'),('2Cr','2 Crônicas'),('Ed','Esdras'),('Ne','Neemias'),('*tobias','Tobias'),('*judite','Judite'),('Et','Ester'),('*acrescimos-ester','Acréscimos a Ester'),('*1-macabeus','1 Macabeus'),('*2-macabeus','2 Macabeus'),('Jó','Jó'),('Sl','Salmos'),('Pv','Provérbios'),('Ec','Eclesiastes'),('Ct','Cânticos'),('*sabedoria','Sabedoria'),('*eclesiastico','Eclesiástico'),('Is','Isaías'),('Jr','Jeremias'),('Lm','Lamentações'),('*baruque','Baruque'),('*carta-jeremias','Carta de Jeremias'),('Ez','Ezequiel'),('Dn','Daniel'),('Os','Oseias'),('Jl','Joel'),('Am','Amós'),('Ob','Obadias'),('Jn','Jonas'),('Mq','Miqueias'),('Na','Naum'),('Hc','Habacuque'),('Sf','Sofonias'),('Ag','Ageu'),('Zc','Zacarias'),('Ml','Malaquias')]
ET=[('*enoque','Enoque'),('*jubileus','Jubileus'),('*3-esdras','3 Esdras'),('*4-esdras','4 Esdras'),('*oracao-manasses','Oração de Manassés'),('*salmo-151','Salmo 151')]
SECS=[('Antigo Testamento',AT),('Livros guardados pela Igreja Etíope',ET),('Novo Testamento',NT)]
assert sum(len(b) for _,b in SECS)==81, sum(len(b) for _,b in SECS)
EXTRA_NOTA='Tradução própria a partir de texto em domínio público.'
class Marca(Flowable):
  def __init__(s,key,title,level=0,header=None): super().__init__();s.key=key;s.title=title;s.level=level;s.header=header
  def wrap(s,*a): return (0,0)
  def draw(s):
    c=s.canv;c.bookmarkPage(s.key);c.addOutlineEntry(s.title,s.key,level=s.level,closed=True)
    if s.header is not None: c._cab=s.header
def cabec(c,doc):
  c.saveState();c.setFont('CardoI',8.5);c.setFillColor(OURO)
  h=getattr(c,'_cab','')
  if h: c.drawCentredString(A5[0]/2,A5[1]-9*mm,h)
  c.drawCentredString(A5[0]/2,8*mm,str(doc.page));c.restoreState()
doc=BaseDocTemplate(sys.argv[1],pagesize=A5,title='Bíblia Etíope Completa em Português',author='Bíblia Etíope Completa',leftMargin=13*mm,rightMargin=13*mm,topMargin=14*mm,bottomMargin=14*mm)
fr=Frame(13*mm,13*mm,A5[0]-26*mm,A5[1]-27*mm,id='f')
capaf=Frame(0,0,A5[0],A5[1],leftPadding=0,rightPadding=0,topPadding=0,bottomPadding=0)
doc.addPageTemplates([PageTemplate('capa',[capaf]),PageTemplate('n',[fr],onPage=cabec)])
S=[Image('/tmp/be/site/capa.jpg',width=A5[0],height=A5[1]),NextPageTemplate('n'),PageBreak()]
S+= [Paragraph('Bíblia Etíope Completa',liv),Paragraph('em português · 81 livros',sub),
  Paragraph('A Igreja Ortodoxa Etíope guardou na sua Bíblia livros que ficaram fora das Bíblias ocidentais, como Enoque e Jubileus. Este volume reúne, num arquivo só, os 66 livros conhecidos, os livros deuterocanônicos e os livros guardados pela tradição etíope, somando 81 livros.',txt),
  Paragraph('<b>Fontes.</b> Os 66 livros do Antigo e do Novo Testamento são da Bíblia Livre (BLIVRE), Copyright © Diego Santos, Mario Sérgio e Marco Teles, fevereiro de 2018, licença Creative Commons Atribuição 3.0 Brasil (creativecommons.org/licenses/by/3.0/br). Os demais 15 livros são tradução própria para o português a partir de textos em domínio público: a versão inglesa de 1611 dos livros deuterocanônicos e apócrifos, e as traduções de R. H. Charles (1913) do Livro de Enoque e do Livro dos Jubileus.',txt),
  Paragraph('<b>Como usar.</b> Toque no nome de um livro no índice para ir direto a ele. No celular, use também a lista de marcadores do seu leitor de PDF.',txt),
  Paragraph('© 2026 Bíblia Etíope Completa. A seleção, a organização e a tradução dos livros extras são protegidas. É proibido revender ou redistribuir este arquivo.',ParagraphStyle('m',parent=txt,fontSize=8.5,leading=12,textColor=HexColor('#666'))),PageBreak()]
S.append(Paragraph('Índice',liv))
for nome,bs in SECS:
  S.append(Paragraph(nome,toch))
  for ab,n in bs: S.append(Paragraph(f'<a href="#b{ab.strip("*")}" color="#222">{esc(n)}</a>',toc))
S.append(PageBreak())
for nome,bs in SECS:
  S+= [Marca('s'+nome,nome,0,''),Paragraph(nome,sec),PageBreak()]
  for ab,n in bs:
    k='b'+ab.strip('*'); chs=extra(ab[1:]) if ab.startswith('*') else blv(ab)
    S+= [Marca(k,n,1,n),Paragraph(f'<a name="{k}"/>{esc(n)}',liv)]
    S.append(Paragraph(EXTRA_NOTA if ab.startswith('*') else '',sub) if ab.startswith('*') else Spacer(1,10))
    for ci,vs in enumerate(chs,1):
      if len(chs)>1: S.append(Paragraph(f'Capítulo {ci}',cap))
      for i in range(0,len(vs),12):
        S.append(Paragraph(' '.join(f'<font name="CardoB" size="7.5" color="#9a7428"><super>{j+1}</super></font>{esc(v)}' for j,v in enumerate(vs[i:i+12],i)),corpo))
    S.append(PageBreak())
doc.build(S)
print('ok',doc.page)
