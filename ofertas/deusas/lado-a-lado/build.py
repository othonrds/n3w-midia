import json,base64,io
from PIL import Image
P=json.load(open('pares.json'))
def uri(path,w):
    im=Image.open(path).convert('RGB')
    if im.width!=w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    b=io.BytesIO(); im.save(b,'JPEG',quality=70); return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
O='/mnt/project-files/deusa/original/';N='/mnt/project-files/deusa/nosso/'
sec=[dict(k=s['k'],nome=s['nome'],itens=[dict(nome=a,o=uri(O+o+'.png',390),n=uri(N+n+'.png',390),nota=t,fica=f) for a,o,n,t,f in s['itens']]) for s in P['secoes']]
cr=[dict(nome=a,o=uri(o,480),n=uri(n,480),nota=t,fica=f) for a,o,n,t,f in P['criativos']]
html=open('modelo.html').read().replace('__DATA__',json.dumps(dict(secoes=sec,criativos=cr)))
open('index.html','w').write(html); print(len(html)//1024,'KB')
