import json,sys
anc = len(sys.argv)>1 and sys.argv[1]=='ancora'
PUB='https://cdtfglylekiyxdmrgbne.supabase.co/storage/v1/object/public/agenda-bruxa-pub'
casas=open('/tmp/casas.json').read()
itens=[('📘 Agenda da Bruxa 2027 (170 páginas, com seu nome)',47),('🃏 Tarô sem complicação',27),('🌿 Botica da Bruxa Brasileira',19),('🕯️ Fechamento Mágico 2026',19),('☀️ Roda do Ano do Sul',19)]
if anc:
    tab=''.join(f'<tr><td>{n}</td><td>R$ {v}</td></tr>' for n,v in itens)+f'<tr class="tot"><td>Valor total</td><td><s>R$ {sum(v for _,v in itens)}</s></td></tr>'
    eco=f'<div class="ec">Você economiza R$ {sum(v for _,v in itens)-27}</div>'
    V=[f'Valor: R$ {itens[0][1]}']+[f'<s>R$ {v}</s> · GRÁTIS' for _,v in itens[1:]]
else:
    tab=''.join(f'<tr><td>{n}</td><td style="color:#23855a">✓ incluso</td></tr>' for n,v in itens)+'<tr class="tot"><td>Seu kit</td><td>5 produtos</td></tr>'
    eco='<div class="ec">Pagamento único, acesso imediato</div>'
    V=['Personalizada para você']+['INCLUSO']*4
s=open('index.src.html').read().replace('@@PUB@@',PUB).replace('@@CASAS@@',casas).replace('@@TABELA@@',tab).replace('@@ECONOMIA@@',eco)
for k,v in zip(['@@V_AGENDA@@','@@V_TAROT@@','@@V_ERVAS@@','@@V_FECH@@','@@V_RODA@@'],V): s=s.replace(k,v)
import os; os.makedirs('dist/minha-agenda',exist_ok=True)
open('dist/index.html' if not anc else 'dist/index-ancora.html','w').write(s)
open('dist/minha-agenda/index.html','w').write(open('minha-agenda.src.html').read().replace('@@PUB@@',PUB))
open('dist/robots.txt','w').write('User-agent: GPTBot\nDisallow: /\nUser-agent: CCBot\nDisallow: /\nUser-agent: ClaudeBot\nDisallow: /\nUser-agent: Google-Extended\nDisallow: /\nUser-agent: *\nDisallow: /minha-agenda/\n')
print('ok',anc)
