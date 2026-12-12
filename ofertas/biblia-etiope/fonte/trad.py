import json,os,sys,time,urllib.request,concurrent.futures as cf
F='https://cdtfglylekiyxdmrgbne.supabase.co/functions/v1/biblia-etiope'; K=open('/tmp/bib/.key').read().strip()
EN=json.load(open('/tmp/bib/en.json'))
# baruque: tira o cap 6 (vira Carta de Jeremias)
for b in EN:
  if b['slug']=='baruque': b['caps'].pop('6',None)
os.makedirs('/tmp/bib/pt',exist_ok=True)
NOMES={'tobias':'Tobit','judite':'Judith','sabedoria':'Wisdom of Solomon','eclesiastico':'Sirach','baruque':'Baruch','carta-jeremias':'Letter of Jeremiah','1-macabeus':'1 Maccabees','2-macabeus':'2 Maccabees','acrescimos-ester':'Additions to Esther','3-esdras':'1 Esdras','4-esdras':'2 Esdras','oracao-manasses':'Prayer of Manasseh','salmo-151':'Psalm 151','enoque':'1 Enoch','jubileus':'Jubilees'}
jobs=[]
for b in EN:
  for c,vs in b['caps'].items():
    ch=[];w=0
    for n,t in vs:
      if ch and (len(ch)>=35 or w+len(t.split())>1300): jobs.append((b['slug'],int(c),ch)); ch=[];w=0
      ch.append((n,t)); w+=len(t.split())
    if ch: jobs.append((b['slug'],int(c),ch))
cache='/tmp/bib/pt/cache.json'
done=json.load(open(cache)) if os.path.exists(cache) else {}
def key(j): return f"{j[0]}|{j[1]}|{j[2][0][0]}"
todo=[j for j in jobs if key(j) not in done]
print('jobs',len(jobs),'faltam',len(todo),flush=True)
uso=[0,0]
def run(j):
  body=json.dumps({'acao':'traduzir','livro':NOMES[j[0]],'cap':j[1],'versos':[t for _,t in j[2]]}).encode()
  for k in range(3):
    try:
      r=urllib.request.urlopen(urllib.request.Request(F,data=body,headers={'x-n3w-key':K,'content-type':'application/json'}),timeout=150)
      d=json.load(r); return j,d
    except Exception as e: time.sleep(3)
  return j,None
with cf.ThreadPoolExecutor(10) as ex:
  for i,(j,d) in enumerate(ex.map(run,todo)):
    if d and 'v' in d:
      done[key(j)]=[[n,v] for (n,_),v in zip(j[2],d['v'])]; uso[0]+=d['uso']['prompt_tokens']; uso[1]+=d['uso']['completion_tokens']
    else: print('FALHA',key(j),flush=True)
    if i%10==0:
      json.dump(done,open(cache,'w'),ensure_ascii=False); print(i,len(todo),uso,flush=True)
json.dump(done,open(cache,'w'),ensure_ascii=False); print('fim',len(done),len(jobs),uso,flush=True)
