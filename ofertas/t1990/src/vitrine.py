# Põe a vitrine "Veja o que você recebe" e o selo Mercado Pago/Pix nos checkouts (site/<k>/index.html) e no modelo.
# Imagens: site/img/<k>-entrega.jpg (geradas por src/vitrine/vit.html + r.js). Rodar de dentro de src/.
import glob,os,re
CSS='''.vit{margin:6px 0 14px}.vit h3{font-size:17px;margin:0 0 8px;color:#333}.vit img{width:100%;height:auto;display:block;border-radius:12px}
.selo{border:1px solid #e3e8ee;border-radius:12px;padding:12px;margin:4px 0 6px;background:#f8fbff}
.selo .l1{display:flex;align-items:center;gap:10px}.selo .l1 svg{flex:0 0 34px}
.selo .t{font-size:13.5px;line-height:1.35;color:#333}.selo .t b{display:block;font-size:15px;color:#16794c}
.mpl{display:inline-flex;align-items:center;background:#009ee3;border-radius:8px;padding:2px 8px;margin-top:3px}.mpl img{height:30px;width:auto;display:block}
.entrega{background:#eaf7ee;border:1px solid #b6e2c3;border-radius:10px;padding:9px 10px;font-size:13.5px;line-height:1.4;text-align:center;color:#14532d;margin:0 0 8px}
.selo .l2{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 12px;margin-top:10px;font-size:12px;color:#555;font-weight:700}
.selo .l2 span{display:flex;align-items:center;gap:4px;white-space:nowrap}
'''
ESCUDO='<svg viewBox="0 0 24 24" width="34" height="34"><path d="M12 2l8 3v6c0 5-3.5 9.3-8 11-4.5-1.7-8-6-8-11V5z" fill="#16a34a"/><path d="M8 12l3 3 5-6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
PIX='<svg viewBox="0 0 20 20" width="16" height="16"><rect x="4" y="4" width="12" height="12" rx="3" transform="rotate(45 10 10)" fill="#32bcad"/><rect x="7.2" y="7.2" width="5.6" height="5.6" rx="1" transform="rotate(45 10 10)" fill="#fff"/></svg>'
SELO=('<div class="entrega">✅ <b>Abre na hora nesta tela pra baixar</b> e chega uma cópia no seu e-mail</div><div class="selo"><div class="l1">'+ESCUDO+'<div class="t"><b>Compra 100% segura</b>Pagamento processado pelo<br><span class="mpl"><img src="https://http2.mlstatic.com/frontend-assets/dx-template-lib/assets/logo-mercadopago-footer.svg" alt="Mercado Pago" width="62" height="30"></span></div></div>'
 '<div class="l2"><span>'+PIX+' Pix aprovado na hora</span><span>🔒 Dados protegidos</span></div></div>')
def vit(k): return f'<div class="vit"><img src="/img/{k}-entrega.jpg?v=1" alt="O que você recebe" loading="lazy" width="1040" height="760"></div>'
def patch(t,k):
  if 'class="vit"' in t: return t
  t=t.replace('</style>',CSS+'</style>',1)
  t=t.replace('</ul>\n<div class="preco"','</ul>\n'+vit(k)+'\n<div class="preco"',1)
  t=re.sub(r'<div class="seg">.*?</div>',SELO,t,count=1)
  assert 'class="vit"' in t and 'class="selo"' in t,k
  return t
for f in sorted(glob.glob('../site/*/index.html')):
  k=f.split('/')[-2]
  if not os.path.exists(f'../site/img/{k}-entrega.jpg'): continue
  t=patch(open(f).read(),k); open(f,'w').write(t); print('ok',k)
m=open('checkout.html').read()
if 'class="vit"' not in m:
  m=patch(m,'{{k}}'); open('checkout.html','w').write(m); print('ok modelo')
