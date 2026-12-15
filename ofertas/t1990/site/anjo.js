/* Teste do Anjo da Guarda: 72 anjos da tradição cabalística, cada um rege ~5 dias a partir de 21/03. */
var ANJOS=[
["Vehuiah","a vontade e os novos começos","dá coragem pra começar do zero e tirar ideias do papel"],
["Jeliel","o amor e a fidelidade","protege os laços de amor e acalma brigas em casa"],
["Sitael","a proteção nas adversidades","segura você nas fases difíceis e abre saída onde parecia não ter"],
["Elemiah","as viagens e as decisões","ilumina o caminho certo quando você está em dúvida"],
["Mahasiah","a paz e o aprendizado","traz serenidade e facilita aprender coisas novas"],
["Lelahel","a luz e a cura do coração","clareia a mente e ajuda a curar mágoas antigas"],
["Achaiah","a paciência","ensina a esperar a hora certa e entender o porquê das coisas"],
["Cahetel","a bênção e a colheita","abençoa o trabalho e faz o esforço render fruto"],
["Haziel","o perdão e a misericórdia","ajuda a perdoar e a ser perdoada, e reaproxima quem se afastou"],
["Aladiah","a graça","dá uma nova chance e protege a saúde do corpo e da alma"],
["Lauviah","a vitória","fortalece você pra vencer e ser reconhecida"],
["Hahaiah","o refúgio e os sonhos","protege o seu descanso e fala com você pelos sonhos"],
["Iezalel","a amizade e a reconciliação","une famílias e amigos e desfaz mal-entendidos"],
["Mebahel","a justiça e a verdade","defende você de injustiças e traz a verdade à tona"],
["Hariel","a purificação","limpa sentimentos pesados e renova a fé"],
["Hekamiah","a lealdade","protege você de traições e atrai pessoas leais"],
["Lauviah","as revelações","fortalece a intuição e mostra a resposta em sinais"],
["Caliel","o socorro rápido","atende pedidos urgentes e revela o que estava escondido"],
["Leuviah","a memória e a inteligência","ajuda a lembrar, estudar e decidir com calma"],
["Pahaliah","a fé e a vocação","fortalece a fé e mostra o seu propósito"],
["Nelchael","o estudo e a sabedoria","abre a mente para aprender e ensinar"],
["Ieiaiel","a boa sorte","traz oportunidades e boa fama"],
["Melahel","a cura pela natureza","protege a saúde e ensina o poder das plantas"],
["Haheuiah","a proteção contra o mal","afasta inveja, perigos e más intenções"],
["Nith-Haiah","a sabedoria espiritual","aproxima você das coisas de Deus e dos mistérios da vida"],
["Haaiah","a diplomacia","ajuda a resolver conflitos com palavras certas"],
["Ierathel","a liberdade","liberta de pessoas e situações que prendem você"],
["Seheiah","a longevidade","protege contra acidentes e doenças e dá vida longa"],
["Reiiel","a libertação","solta você de medos e pensamentos que pesam"],
["Omael","a fertilidade e a paciência","faz crescer o que você planta, na família e no trabalho"],
["Lecabel","o talento e a prosperidade","mostra os seus dons e como viver deles"],
["Vasariah","a clemência","traz compaixão e protege nas questões de justiça"],
["Iehuiah","o discernimento","mostra em quem confiar e quem evitar"],
["Lehahiah","a calma","acalma a raiva e traz equilíbrio nas relações"],
["Chavakiah","a reconciliação familiar","restaura a paz entre parentes e heranças de família"],
["Menadel","o trabalho","protege o emprego e ajuda a conseguir trabalho"],
["Aniel","a coragem","dá força para quebrar padrões e mudar de vida"],
["Haamiah","a proteção espiritual","guarda a sua casa e as suas orações"],
["Rehael","a saúde e os filhos","protege a saúde e a relação entre pais e filhos"],
["Ieiazel","a consolação","consola nas perdas e devolve a alegria"],
["Hahahel","a missão","fortalece a fé e mostra a sua missão"],
["Mikael","a ordem e a autoridade","ajuda a organizar a vida e a ser respeitada"],
["Veuliah","a prosperidade","atrai abundância e paz interior"],
["Ielahiah","as causas ganhas","protege em processos e decisões importantes"],
["Sealiah","a vitalidade","devolve a energia e a vontade de viver"],
["Ariel","as revelações","mostra caminhos novos e ajuda a achar o que se perdeu"],
["Asaliah","a verdade","ajuda a enxergar a verdade das pessoas e das situações"],
["Mihael","o amor e a harmonia do casal","protege o casamento e a fertilidade"],
["Vehuel","a grandeza de alma","eleva o seu ânimo e a sua generosidade"],
["Daniel","a eloquência e a misericórdia","dá as palavras certas e consola"],
["Hahasiah","a sabedoria que cura","ajuda a encontrar o tratamento e a resposta certa"],
["Imamiah","a proteção nas viagens","protege nos caminhos e contra inimigos"],
["Nanael","a comunicação com o alto","fortalece a oração e a meditação"],
["Nithael","a estabilidade","firma o que você conquistou e traz beleza"],
["Mebahiah","o consolo","consola e ajuda quem deseja ter filhos"],
["Poiel","a fortuna","atrai sorte e realização dos pedidos com humildade"],
["Nemamiah","a prosperidade","dá discernimento pra prosperar e liderar"],
["Ieialel","a força","cura a tristeza e dá força para recomeçar"],
["Harahel","a riqueza da mente","protege a casa, os estudos e os filhos"],
["Mitzrael","a reparação","repara injustiças e cura a mente"],
["Umabel","a amizade","atrai amizades verdadeiras e afinidades"],
["Iah-Hel","a paz interior","traz sabedoria e serenidade"],
["Anauel","a união","protege a família e os negócios"],
["Mehiel","a inspiração","inspira a escrita, as ideias e a criatividade"],
["Damabiah","o sucesso","traz sabedoria e sucesso nos empreendimentos"],
["Manakel","o sono tranquilo","acalma a ansiedade e protege o sono"],
["Eiael","a transformação","ajuda a mudar o que precisa ser mudado"],
["Habuhiah","a cura","protege a saúde e a natureza à sua volta"],
["Rochel","a restituição","ajuda a recuperar o que foi perdido"],
["Jabamiah","a renovação","renova a vida e transforma o velho em novo"],
["Haiaiel","a proteção divina","protege contra todo tipo de ataque"],
["Mumiah","o renascimento","encerra ciclos e abre o recomeço"]];
var MSG2027={
1:"2027 é o seu ano de começo. Eu vou à sua frente: comece o que você vem adiando, porque o que você plantar agora cresce por nove anos.",
2:"2027 é o seu ano de parceria e paciência. Não precisa fazer tudo sozinha: eu coloco as pessoas certas no seu caminho. Escute mais, apresse menos.",
3:"2027 é o seu ano de alegria e de voz. Fale, crie, apareça. Eu abro portas pela sua comunicação: o que você disser com amor volta multiplicado.",
4:"2027 é o seu ano de construir. Organize a casa, as contas e a rotina. Eu protejo cada tijolo: o que você firmar agora fica firme.",
5:"2027 é o seu ano de mudança. Não tenha medo do novo: eu guardo os seus caminhos. Uma porta que fecha é o aviso de outra que abre.",
6:"2027 é o seu ano da família e do coração. Cuide de quem você ama e deixe-se cuidar. Eu protejo o seu lar e as suas relações.",
7:"2027 é o seu ano de silêncio e de fé. Ore, descanse, estude. As respostas que você procura chegam por dentro, e eu falo com você nos sonhos.",
8:"2027 é o seu ano de colheita. O esforço dos últimos anos aparece. Eu fortaleço as suas mãos: cobre o que é seu, aceite o que vier.",
9:"2027 é o seu ano de fechar ciclos. Solte o que já terminou com gratidão. Eu limpo o caminho pra que 2028 comece leve."};
var MESES=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
function anjoDe(d,m){var ini=new Date(2001,2,21),x=new Date(2001,m-1,d);if(x<ini)x=new Date(2002,m-1,d);var dia=Math.round((x-ini)/864e5);var i=Math.min(71,Math.floor(dia/(365/72)));
 var a=new Date(ini.getTime()+Math.ceil(i*365/72)*864e5),b=new Date(ini.getTime()+(Math.ceil((i+1)*365/72)-1)*864e5);return {i:i,de:a,ate:b}}
function rotulo(dt){return dt.getDate()+" de "+MESES[dt.getMonth()]}
function reduz(n){while(n>9)n=String(n).split("").reduce(function(s,c){return s+ +c},0);return n}
function render(j){
 var r=anjoDe(j.d,j.m),A=ANJOS[r.i],nome=j.nome||"",ap=reduz(j.d+j.m+2+0+2+7);
 return '<div class="cap"><div class="mini">O seu Anjo da Guarda</div><h1>'+A[0]+'</h1><p class="lead">'+nome+', você nasceu em '+j.d+' de '+MESES[j.m-1]+'. Pela tradição dos 72 anjos, os dias de '+rotulo(r.de)+' a '+rotulo(r.ate)+' são regidos por <b>'+A[0]+'</b>, o anjo de '+A[1]+'.</p></div>'+
 '<h2>O dom que ele traz</h2><p>'+A[0]+' é o anjo de <b>'+A[1]+'</b>: ele '+A[2]+'. Quem nasce sob a regência dele costuma sentir isso desde cedo: nas horas mais difíceis, alguma coisa sempre aparece pra mostrar o caminho.</p>'+
 '<h2>Como ele age na sua vida</h2><p>O seu anjo não fala alto. Ele age em pequenos sinais: um pensamento que chega na hora certa, uma pessoa que aparece sem você esperar, uma sensação de paz no meio da confusão, um sonho que fica na memória. Quando você sentir isso, agradeça em silêncio: <i>"Obrigada, '+A[0]+'."</i></p><p>Sinais comuns da presença dele: um perfume ou uma brisa sem explicação, números repetidos (11:11, 22:22), penas brancas no caminho, um arrepio bom quando você pensa em alguém.</p>'+
 '<h2>A oração pra chamar o seu anjo</h2><div class="ora">Santo Anjo '+A[0]+', meu guardião,<br>que Deus colocou ao meu lado no dia em que nasci,<br>eu te chamo com fé.<br>Me dá '+A[1]+'.<br>Ilumina os meus passos, guarda a minha casa e as pessoas que eu amo.<br>Afasta de mim todo mal, toda inveja e todo medo.<br>Que eu saiba ouvir os teus sinais e seguir o caminho certo.<br>Amém.</div>'+
 '<p><b>Como fazer:</b> acenda uma vela branca num lugar calmo, de preferência às segundas-feiras ou no seu dia de aniversário. Respire fundo três vezes, diga o nome do seu anjo três vezes e reze a oração. Depois fique um minuto em silêncio e faça o seu pedido com as suas palavras.</p>'+
 '<h2>A mensagem do seu anjo pra 2027</h2><div class="msg">"'+MSG2027[ap]+'"<br><span>— '+A[0]+'</span></div>'+
 '<p class="nota">O seu ano pessoal de 2027 é o <b>'+ap+'</b> (soma do dia e mês do seu nascimento com 2027). Por isso a mensagem fala de '+["","começo","parceria","alegria","construção","mudança","família","fé","colheita","fechamento"][ap]+'.</p>'+
 '<h2>Os dias do seu anjo em 2027</h2><p>Todos os anos, de <b>'+rotulo(r.de)+' a '+rotulo(r.ate)+'</b>, a força do seu anjo fica mais perto. Marque essas datas: são os melhores dias pra fazer pedidos, agradecer e começar coisas novas.</p>';
}
