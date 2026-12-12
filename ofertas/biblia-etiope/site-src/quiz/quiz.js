{
const $=i=>document.getElementById(i),A={},qa=$('qa');document.body.classList.add('qz');
const passo=n=>{$('qb').style.width=(n/7*100)+'%';$('qp').textContent='Passo '+n+' de 7';try{fbq('trackCustom','QuizPasso',{passo:n,content_name:'biblia-etiope'})}catch(e){}};
const tela=html=>{qa.innerHTML='<div class="qt">'+html+'</div>';scrollTo(0,0)};
const opc=(n,tit,sub,ops,cb)=>{passo(n);tela('<h2>'+tit+'</h2>'+(sub?'<p class="sub">'+sub+'</p>':'')+ops.map((o,i)=>'<button class="qo" data-i="'+i+'">'+o[0]+(o[1]?'<small>'+o[1]+'</small>':'')+'</button>').join(''));
 qa.querySelectorAll('.qo').forEach(b=>b.onclick=()=>{b.classList.add('on');setTimeout(()=>cb(+b.dataset.i),180)})};
const esp=(html,cb,bt)=>{tela('<div class="esp2">'+html+'</div><button class="qc" id="qc">'+(bt||'Continuar')+'</button>');$('qc').onclick=cb};
const BIB=['evangelica','evangelica','catolica','nenhuma'];
const FALTA={evangelica:['Enoque','Jubileus','Tobias','Judite','Sabedoria','Eclesiástico','Baruque','Carta de Jeremias','1 Macabeus','2 Macabeus','3 Esdras','4 Esdras','Oração de Manassés','Salmo 151','Acréscimos a Ester'],catolica:['Enoque','Jubileus','3 Esdras','4 Esdras','Oração de Manassés','Salmo 151']};
function p1(){opc(1,'Qual Bíblia você lê hoje?','',[['Almeida','Revista e Corrigida, Atualizada…'],['NVI ou outra evangélica',''],['Católica','Ave-Maria, Jerusalém, CNBB…'],['Não tenho uma','']],i=>{A.b=BIB[i];
 const t=A.b==='catolica'?'<p>A Bíblia católica tem <b>73 livros</b>.</p><p>A Bíblia Etíope tem <b>81</b>, com Enoque e Jubileus.</p>':A.b==='evangelica'?'<p>A sua Bíblia tem <b>66 livros</b>.</p><p>A Bíblia Etíope tem <b>81</b>.</p>':'<p>Então você pode começar pela mais completa:</p><p>a Bíblia Etíope tem <b>81 livros</b>.</p>';
 esp('<div class="ic">📖</div>'+t,p2)})}
function p2(){opc(2,'Você já leu Judas 1:14?','É no Novo Testamento, quase no fim da Bíblia.',[['Sim'],['Não'],['Não lembro']],()=>esp('<div class="ic">✍️</div><blockquote>“E destes profetizou também Enoque, o sétimo depois de Adão…”</blockquote><div class="ref">Judas 1:14</div><p style="margin-top:12px">Judas cita uma profecia do <b>Livro de Enoque</b>.</p><p>Esse livro <b>não está</b> na sua Bíblia.</p>',p3))}
function p3(){opc(3,'Você sabe quem eram os Nefilins?','Gênesis 6:4',[['Sei'],['Já ouvi falar'],['Não sei']],()=>esp('<div class="ic">⚔️</div><p>Gênesis fala deles em <b>um versículo</b>.</p><p>O Livro de Enoque conta essa história em <b>11 capítulos</b> (cap. 6 a 16).</p>',()=>p4(0)))}
const ID=['Já li um trecho e senti que faltava parte da história.','Já ouvi falar do Livro de Enoque, mas nunca li.','Tenho receio de ler algo que não seja da tradição cristã.'];
function p4(k){passo(4);tela('<h2>Você se identifica?</h2><p class="sub">'+(k+1)+' de 3</p><div class="card">“'+ID[k]+'”</div><div class="sn"><button id="nn">Não</button><button class="s" id="ss">Sim</button></div>');
 const f=v=>{A['id'+k]=v;k<2?p4(k+1):esp('<div class="ic">⛪</div><p><b>Enoque e Jubileus</b> fazem parte da Bíblia da Igreja Ortodoxa Etíope <b>há mais de mil anos</b>.</p><p>E o próprio Novo Testamento cita Enoque (Judas 1:14).</p>',p5)};$('nn').onclick=()=>f(0);$('ss').onclick=()=>f(1)}
const TMP=[['5 minutos',1],['15 minutos',3],['30 minutos ou mais',6],['Quase não leio',1]];
function p5(){opc(5,'Quanto tempo por dia você lê a Bíblia?','',TMP.map(t=>[t[0]]),i=>{A.t=i;p6()})}
function p6(){passo(6);tela('<h2>Qual é o seu primeiro nome?</h2><p class="sub">Para montar o seu resultado.</p><input class="qn" id="qnm" autocomplete="given-name" placeholder="Seu primeiro nome" maxlength="30"><div class="err" id="qer" style="margin:4px 0 0"></div><button class="qc" id="qc">Ver meu resultado</button>');
 const ir=()=>{const n=$('qnm').value.trim().split(/\s+/)[0]||'';if(n.length<2){$('qer').textContent='Digite o seu nome.';return}A.n=n.charAt(0).toUpperCase()+n.slice(1);p7()};$('qc').onclick=ir;$('qnm').onkeydown=e=>{if(e.key==='Enter')ir()}}
function p7(){passo(7);tela('<div class="ld"><div class="sp"></div><h2>Comparando a sua Bíblia com a Bíblia Etíope…</h2><ul><li>Contando os livros da sua Bíblia</li><li>Procurando Enoque e Jubileus</li><li>Montando o seu plano de leitura</li></ul></div>');
 const li=qa.querySelectorAll('li');li.forEach((l,i)=>setTimeout(()=>l.classList.add('ok'),700+i*800));setTimeout(res,3300)}
function res(){const f=FALTA[A.b],cap=TMP[A.t][1],dias=Math.ceil(108/cap);
 $('rz').innerHTML=(f?'<h2>'+A.n+', faltam '+f.length+' livros na sua Bíblia</h2><p>Estes livros estão na Bíblia Etíope e não estão na sua:</p><div class="lv">'+f.map(x=>'<span>'+x+'</span>').join('')+'</div>':'<h2>'+A.n+', a sua primeira Bíblia pode ser a mais completa</h2><p>81 livros num PDF só, com Enoque e Jubileus.</p>')+
 '<p class="pl">📅 <b>Seu plano:</b> com '+TMP[A.t][0].toLowerCase().replace('quase não leio','poucos minutos')+' por dia, '+(cap===1?'1 capítulo':cap+' capítulos')+' por dia. Você lê o Livro de Enoque inteiro (108 capítulos) em <b>'+dias+' dias</b>.</p>';
 $('quiz').hidden=true;document.body.classList.remove('qz');$('oferta').hidden=false;$('nm').value=A.n;scrollTo(0,0);
 try{fbq('track','InitiateCheckout',{value:67,currency:'BRL',content_name:'biblia-etiope'})}catch(e){}
 window.__beT0&&__beT0();window.__beArma&&__beArma()}
p1();
}
