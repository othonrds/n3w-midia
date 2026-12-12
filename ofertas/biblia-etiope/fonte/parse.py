import re,json,html
from xml.etree import ElementTree as ET
NS='{http://www.bibletechnologies.net/2003/OSIS/namespace}'
def parse(path):
  t=ET.parse(path).getroot(); caps={}
  for v in t.iter(NS+'verse'):
    oid=v.get('osisID') or ''
    m=re.match(r'.*\.(\d+)\.(\d+)$',oid)
    if not m: continue
    txt=' '.join(''.join(v.itertext()).split())
    caps.setdefault(int(m.group(1)),[]).append((int(m.group(2)),txt))
  return caps
A='/tmp/src/apo/osis-documents/'; E='/tmp/src/1-enoch-osis/documents/'
L=[('tobias','Tobias',A+'Tobit.xml'),('judite','Judite',A+'Judith.xml'),('sabedoria','Sabedoria',A+'Wisdom_of_Solomon.xml'),('eclesiastico','Eclesiástico',A+'Ecclesiasticus_(Wisdom_of_Sirach).xml'),('baruque','Baruque',A+'Baruch.xml'),('carta-jeremias','Carta de Jeremias',A+'Letter_of_Jeremiah.xml'),('1-macabeus','1 Macabeus',A+'1_Maccabees.xml'),('2-macabeus','2 Macabeus',A+'2_Maccabees.xml'),('acrescimos-ester','Acréscimos a Ester',A+'Additions_to_Esther.xml'),('3-esdras','3 Esdras',A+'1_Esdras.xml'),('4-esdras','4 Esdras',A+'2_Esdras.xml'),('oracao-manasses','Oração de Manassés',A+'Prayer_of_Manasseh.xml'),('salmo-151','Salmo 151',A+'Psalm_151.xml'),('enoque','Enoque',E+'1-enoch.xml'),('jubileus','Jubileus',E+'jubilees.xml')]
out=[];tot=0
for slug,nome,p in L:
  c=parse(p); w=sum(len(t.split()) for v in c.values() for _,t in v); tot+=w
  out.append(dict(slug=slug,nome=nome,caps={k:v for k,v in sorted(c.items())}))
  print(slug,len(c),'caps',w,'palavras')
print('total',tot)
json.dump(out,open('/tmp/bib/en.json','w'),ensure_ascii=False)
