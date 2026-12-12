import json,sys
api=sys.argv[1] if len(sys.argv)>1 else "https://cdtfglylekiyxdmrgbne.supabase.co/functions/v1/calendario"
t=open('tpl-meu.html').read().replace('__CEU__',open('ceu-2027.json').read()).replace('__CONT__',open('conteudo.json').read()).replace('__API__',api)
open('site/calendario/meu/index.html','w').write(t); print(len(t))
