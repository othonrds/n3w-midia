import ephem, json, datetime as dt
TZ=dt.timedelta(hours=-3)
def brt(d): return (ephem.Date(d).datetime()+TZ)
out={}
# fases
ph=[]; d=ephem.Date('2026/12/01')
while True:
    cands=[(ephem.next_new_moon(d),'nova'),(ephem.next_first_quarter_moon(d),'crescente'),(ephem.next_full_moon(d),'cheia'),(ephem.next_last_quarter_moon(d),'minguante')]
    t,n=min(cands); d=ephem.Date(t+1/1440)
    b=brt(t)
    if b.year>2027 or (b.year==2028): break
    # signo da lua
    m=ephem.Moon(t); ecl=ephem.Ecliptic(m, epoch=t); 
    ph.append(dict(t=b.strftime('%Y-%m-%d %H:%M'),fase=n,signo=int(ecl.lon*180/3.14159265/30)))
out['fases']=[p for p in ph if p['t']>='2026-12-01']
# estações
est=[]
for f,nm in [(ephem.next_equinox,'eq'),(ephem.next_solstice,'sol')]:
    d=ephem.Date('2026/12/01')
    for i in range(4):
        t=f(d); est.append((brt(t).strftime('%Y-%m-%d %H:%M'),nm)); d=ephem.Date(t+1)
out['estacoes']=sorted(est)
# mercurio retro
def lon(p,t):
    p.compute(t); return ephem.Ecliptic(p,epoch=t).lon
retro=[]; prev=None; st=None
t=ephem.Date('2026/12/01'); M=ephem.Mercury()
last=lon(M,t)
while t<ephem.Date('2028/01/02'):
    t2=ephem.Date(t+1/24); l=lon(M,t2); dl=(l-last+3.14159)%(6.28318)-3.14159
    r=dl<0
    if prev is not None and r!=prev:
        retro.append((brt(t2).strftime('%Y-%m-%d %H:%M'),'R' if r else 'D'))
    prev=r; last=l; t=t2
out['mercurio']=retro
# sol no signo (ingressos)
ing=[]; S=ephem.Sun(); t=ephem.Date('2026/12/01'); last=int(lon(S,t)*180/3.14159265/30)
while t<ephem.Date('2028/01/02'):
    t2=ephem.Date(t+1/24); s=int(lon(S,t2)*180/3.14159265/30)
    if s!=last: ing.append((brt(t2).strftime('%Y-%m-%d %H:%M'),s))
    last=s; t=t2
out['sol_ingressos']=ing
json.dump(out,open('ceu.json','w'),ensure_ascii=False,indent=0)
print(out['estacoes']); print(out['mercurio']); print(len(out['fases']), out['fases'][:6])
# diário: signo da lua ao meio-dia BRT e iluminação
dias={}
d0=dt.datetime(2026,12,1,15,0)  # 12h BRT = 15 UTC
for i in range(400):
    t=d0+dt.timedelta(days=i)
    if t.year>2027 and t.month>1: break
    m=ephem.Moon(t); e=ephem.Ecliptic(m,epoch=t)
    dias[(t+TZ).strftime('%Y-%m-%d')]=dict(ls=int(e.lon*180/3.14159265/30), il=round(m.phase))
out['dias']=dias
pl={}
for nm,P in [('jupiter',ephem.Jupiter()),('saturno',ephem.Saturn())]:
    seq=[];last=None
    for i in range(0,400,2):
        t=dt.datetime(2027,1,1)+dt.timedelta(days=i)
        P.compute(t); s=int(ephem.Ecliptic(P,epoch=t).lon*180/3.14159265/30)
        if s!=last: seq.append((t.strftime('%Y-%m-%d'),s)); last=s
    pl[nm]=seq
out['lentos']=pl
json.dump(out,open('ceu.json','w'),ensure_ascii=False,indent=0)
print(pl)
