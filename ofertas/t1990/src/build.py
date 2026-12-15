import os,shutil,html,json
exec(open('ofertas.py').read())
S='../site'; shutil.rmtree(S,ignore_errors=True); os.makedirs(S)
PUB="https://cdtfglylekiyxdmrgbne.supabase.co/storage/v1/object/public/teste-1990-pub/cri/"
tpl=open('checkout.html').read(); meu=open('meu.html').read()
NASC='<label for="nasc">Sua data de nascimento</label><input id="nasc" inputmode="numeric" placeholder="dia/mês/ano" maxlength="10">'
for k,o in OF.items():
  os.makedirs(f'{S}/{k}/meu')
  faixa="⏳ Só até 30/12 · preço de lançamento" if k=="dc" else "🔥 Preço de lançamento · pagamento único"
  t=tpl
  for a,b in dict(nome=html.escape(o['nome']),cor=o['cor'],faixa=faixa,img_a=PUB+k+"-a.jpg",img_b=PUB+k+"-b.jpg",titulo=html.escape(o['titulo']),sub=html.escape(o['sub']),
      itens="".join(f"<li>{html.escape(x)}</li>" for x in o['itens']),entrega=html.escape(o['entrega']),campo_nasc=NASC if o['nasc'] else "",k=k,nasc="true" if o['nasc'] else "false").items():
    t=t.replace("{{"+a+"}}",b)
  assert "{{" not in t,k
  open(f'{S}/{k}/index.html','w').write(t)
  if k=="md":
    m=open('mapa-meu.html').read().replace("functions/v1/mapa-dinheiro","functions/v1/t1990").replace("if(j.pago){j.ref=ref;desenha(j)}",'if(j.pago){j.ref=ref;j.plano="2";desenha(j)}')
    assert "t1990" in m and 'j.plano="2"' in m; open(f'{S}/md/meu/index.html','w').write(m)
  elif k=="ca":
    m=open('cal-meu.html').read().replace("functions/v1/calendario","functions/v1/t1990").replace("plano:j.plano",'plano:"2"')
    assert "t1990" in m and 'plano:"2"' in m; open(f'{S}/ca/meu/index.html','w').write(m)
  else:
    sc={"an":"anjo.js","vp":"vida.js","nm":"numero.js"}.get(k)
    mm=meu.replace("{{nome}}",html.escape(o['nome'])).replace("{{cor}}",o['cor']).replace("{{script}}",f'<script src="/{sc}?v=1"></script>' if sc else "")
    open(f'{S}/{k}/meu/index.html','w').write(mm)
for f in ['c.js','motor.js','tema-dinheiro.js','anjo.js','vida.js','numero.js']: shutil.copy(f,S)
open(f'{S}/index.html','w').write('<!DOCTYPE html><meta charset=utf-8><meta name=robots content=noindex><title>Pedido</title><p style="font-family:Arial;padding:30px">Página não encontrada.</p>')
open(f'{S}/robots.txt','w').write("User-agent: *\nDisallow: /\n")
json.dump({"trailingSlash":True,"headers":[{"source":"/(.*).js","headers":[{"key":"Cache-Control","value":"public, max-age=300"}]}]},open(f'{S}/vercel.json','w'))
print(sorted(os.listdir(S)))
