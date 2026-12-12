import re,sys
src=open('/tmp/repo/ofertas/biblia-etiope/site/index.html',encoding='utf-8').read()
h=src
# caminhos relativos (a página fica em /quiz/)
for a,b in [('src="thumb.jpg"','src="../thumb.jpg"'),('src="img/','src="../img/'),('href="termos.html','href="../termos.html'),("'meu-livro/?ref='","'../meu-livro/?ref='")]:
    h=h.replace(a,b)
# InitiateCheckout só quando o resultado (oferta) aparece
h=h.replace("fbq('track','PageView');fbq('track','InitiateCheckout',{value:67,currency:'BRL',content_name:'biblia-etiope'});","fbq('track','PageView');")
h=h.replace('<title>Bíblia Etíope Completa em Português</title>','<title>Teste: a sua Bíblia está completa?</title>')
css=open('/home/user/bibquiz/quiz.css',encoding='utf-8').read()
h=h.replace('</style></head><body><div class="w">','</style><style>'+css+'</style></head><body>'+open('/home/user/bibquiz/quiz.html',encoding='utf-8').read()+'<div class="w" id="oferta" hidden>',1)
# cabeçalho do resultado acima do produto
h=h.replace('<div class="in">\n<div class="prod">','<div class="in">\n<div class="rz" id="rz"></div>\n<div class="prod">',1)
# desconto de saída só depois do resultado
h=h.replace("let poll,DESC=false,VAL=67,PIXG=false,T0=Date.now(),DV=false;","let poll,DESC=false,VAL=67,PIXG=false,T0=Infinity,DV=false;window.__beT0=()=>{T0=Date.now()};")
h=h.replace("try{history.pushState({be:1},'')}catch(e){}\naddEventListener","window.__beArma=()=>{try{history.pushState({be:1},'')}catch(e){}};\naddEventListener")
h=h.replace("</script></body></html>","</script><script>"+open('/home/user/bibquiz/quiz.js',encoding='utf-8').read()+"</script></body></html>")
assert h.count('../thumb.jpg')==1 and 'InitiateCheckout' not in h.split('<style>')[0]
open(sys.argv[1],'w',encoding='utf-8').write(h)
