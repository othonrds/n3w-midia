/* Seu Número Mestre 2027: numerologia pitagórica (caminho de vida com 11/22/33, ano pessoal, mês pessoal). Usa /motor.js */
var NUM={
1:["O Pioneiro","Você nasceu pra abrir caminho. Tem iniciativa, ideias próprias e não gosta de depender de ninguém. O seu desafio é não carregar tudo sozinha."],
2:["O Conciliador","Você nasceu pra unir. Sente o que os outros sentem, tem tato e paciência. O seu desafio é não se apagar pra agradar."],
3:["O Comunicador","Você nasceu pra expressar. Tem alegria, criatividade e facilidade com as palavras. O seu desafio é terminar o que começa."],
4:["O Construtor","Você nasceu pra construir. É firme, organizada e confiável. O seu desafio é aceitar mudanças sem perder a segurança."],
5:["O Livre","Você nasceu pra mudar e experimentar. Tem curiosidade, coragem e adaptação. O seu desafio é criar raízes sem se sentir presa."],
6:["O Cuidador","Você nasceu pra cuidar. Família, casa e amor são o seu centro. O seu desafio é cuidar de si com o mesmo carinho."],
7:["O Sábio","Você nasceu pra buscar respostas. Tem intuição, fé e vida interior profunda. O seu desafio é confiar nas pessoas."],
8:["O Realizador","Você nasceu pra realizar e prosperar. Tem força, visão e capacidade de liderar. O seu desafio é equilibrar trabalho e coração."],
9:["O Humanitário","Você nasceu pra servir e encerrar ciclos. Tem compaixão e uma alma antiga. O seu desafio é soltar o passado."],
11:["Número Mestre 11 · O Iluminado","Você carrega um número mestre. O 11 é o número da intuição elevada e da inspiração: você sente antes de ver, e as pessoas se inspiram em você. Vibra também como 2 (sensibilidade), por isso o seu desafio é não se deixar abalar pela energia dos outros."],
22:["Número Mestre 22 · O Mestre Construtor","Você carrega um número mestre. O 22 é o mais poderoso da numerologia: transforma sonhos grandes em coisas reais e duradouras. Vibra também como 4 (trabalho), por isso o seu desafio é não se cobrar demais."],
33:["Número Mestre 33 · O Mestre do Amor","Você carrega o número mestre mais raro. O 33 é o número do amor que cura e ensina: sua presença acalma e transforma. Vibra também como 6 (cuidado), por isso o seu desafio é não se sacrificar por todos."]};
var ANO={
1:"Ano 1: começo de um ciclo de 9 anos. É hora de plantar: projeto novo, decisão adiada, mudança de rumo. O que você começar em 2027 dá o tom dos próximos anos.",
2:"Ano 2: ano de parceria e de paciência. As coisas andam mais devagar, mas andam. Bom pra relacionamentos, sociedades e acordos. Não force: espere a resposta.",
3:"Ano 3: ano de expressão e alegria. Apareça, fale, crie, venda. Vida social em alta. Cuidado só com a dispersão e com os gastos por impulso.",
4:"Ano 4: ano de trabalho e de base. Organize as contas, a casa, a saúde. Não é ano de sorte fácil, é ano de construir o que vai durar.",
5:"Ano 5: ano de mudança e de movimento. Viagens, novidades, mudanças de casa ou de trabalho. Esteja aberta: o inesperado traz oportunidade.",
6:"Ano 6: ano da família, do amor e das responsabilidades. Casamento, filhos, casa. Bom pra cuidar das relações e do lar.",
7:"Ano 7: ano de recolhimento e de fé. Estudo, espiritualidade, autoconhecimento. Menos agitação, mais escuta. As respostas vêm de dentro.",
8:"Ano 8: ano de colheita e de dinheiro. O esforço aparece, promoções, negócios, reconhecimento. Cobre o que é seu e pense grande.",
9:"Ano 9: ano de fechar ciclos. Termine, perdoe, doe, limpe. É preparação: o que você soltar agora abre espaço para o ano 1 que vem."};
var MES={1:["Agir","começar"],2:["Esperar","negociar e ouvir"],3:["Agir","falar e vender"],4:["Esperar","organizar"],5:["Agir","mudar e viajar"],6:["Cuidar","família e casa"],7:["Esperar","descansar e estudar"],8:["Agir","dinheiro e decisões"],9:["Esperar","encerrar e limpar"]};
var MES_N=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
function render(j){var cv=MOTOR.caminho(j.d,j.m,j.a),ap=MOTOR.anoPessoal(j.d,j.m,2027),N=NUM[cv],nome=j.nome||"",mestre=cv>9;
 var t='<div class="cap"><div class="mini">O seu número</div><h1>'+cv+'</h1><p class="lead">'+nome+', somando os números da sua data de nascimento ('+j.d+'/'+j.m+'/'+j.a+') pela numerologia pitagórica, o seu número de destino é o <b>'+cv+'</b>: '+N[0]+'.</p></div>';
 t+='<h2>'+N[0]+'</h2><p>'+N[1]+'</p>';
 if(!mestre)t+='<p class="nota">Os números mestres (11, 22 e 33) aparecem quando a soma da data para neles antes de ser reduzida. A sua data reduz para o '+cv+'. Em 2027, o ano universal (2+0+2+7) é o <b>11</b>, um ano mestre pra todo mundo: a intuição fica mais forte e os sinais ficam mais claros, inclusive pra você.</p>';
 else t+='<p class="nota">E 2027 soma 11 (2+0+2+7): um ano mestre pra todo mundo. Pra quem já carrega um número mestre, é um ano de despertar e de dar um passo grande.</p>';
 t+='<h2>O seu ano pessoal de 2027: '+ap+'</h2><p>'+ANO[ap]+'</p><h2>Meses de agir e meses de esperar</h2><table class="tb">';
 for(var m=1;m<=12;m++){var mp=MOTOR.mesPessoal(ap,m),x=MES[mp];t+='<tr><td>'+MES_N[m-1]+'</td><td class="'+(x[0]==="Agir"?"ag":x[0]==="Cuidar"?"cu":"es")+'">'+x[0]+'</td><td>'+x[1]+'</td></tr>'}
 t+='</table><h2>Ritual de virada de 7 minutos</h2><ol><li>Na noite de 31/12, pegue um papel e uma caneta e acenda uma vela.</li><li>Escreva o seu número ('+cv+') no topo e o número do seu ano ('+ap+') embaixo dele.</li><li>Escreva 3 coisas que você deixa em 2026 e risque cada uma.</li><li>Escreva 3 coisas que você quer em 2027, uma frase cada, no presente ("Eu tenho…", "Eu sou…").</li><li>Leia em voz alta, respire fundo 7 vezes e diga: <i>"Eu aceito o meu caminho de '+cv+' e o meu ano '+ap+'."</i></li><li>Dobre o papel e guarde na carteira ou na bolsa até o fim de janeiro.</li></ol>';
 return t}
