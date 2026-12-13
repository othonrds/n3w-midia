/* Motor de signo, data e céu 2027 (Central N3w). Reaproveitável: Mapa do Dinheiro 2027, Teste do Anjo, Número Mestre.
   Tudo determinístico: cada número sai de uma conta (numerologia pitagórica) ou do céu real de 2027 (astronomy-engine, fuso de Brasília).
   Uso: MOTOR.perfil({d,m,a,nome}) -> perfil; MOTOR.ano(perfil, TEMA) -> 12 meses com nota, dias fortes, dias de cuidado. */
var MOTOR=(function(){
var CEU=__CEU__;
var SIG=[["Áries","♈",3,21,"fogo"],["Touro","♉",4,20,"terra"],["Gêmeos","♊",5,21,"ar"],["Câncer","♋",6,21,"água"],["Leão","♌",7,23,"fogo"],["Virgem","♍",8,23,"terra"],["Libra","♎",9,23,"ar"],["Escorpião","♏",10,23,"água"],["Sagitário","♐",11,22,"fogo"],["Capricórnio","♑",12,22,"terra"],["Aquário","♒",1,20,"ar"],["Peixes","♓",2,19,"água"]];
var MESES=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
var DIM=[31,28,31,30,31,30,31,31,30,31,30,31];
function nomeIdx(n){for(var i=0;i<12;i++)if(SIG[i][0]===n)return i;return -1}
function signoDe(d,m){for(var i=0;i<12;i++){var s=SIG[i],n=SIG[(i+1)%12];if((m===s[2]&&d>=s[3])||(m===n[2]&&d<n[3]))return i}return 0}
/* dias possíveis de um signo: [[mes,[dias]],[mes,[dias]]] */
function diasDoSigno(i){var s=SIG[i],n=SIG[(i+1)%12],a=[],b=[];for(var d=s[3];d<=DIM[s[2]-1]+(s[2]===2?1:0);d++)a.push(d);for(d=1;d<n[3];d++)b.push(d);return [[s[2],a],[n[2],b]]}
function soma(n){return String(n).split("").reduce(function(x,c){return x+(+c||0)},0)}
function reduz(n,mestre){while(n>9&&!(mestre&&(n===11||n===22||n===33)))n=soma(n);return n}
function anoPessoal(d,m,ano){return reduz(soma(d)+soma(m)+soma(ano))}
function caminho(d,m,a){return reduz(reduz(soma(d),1)+reduz(soma(m),1)+reduz(soma(a),1),1)}
function mesPessoal(ap,mes){return reduz(ap+mes)}
function diaPessoal(mp,dia){return reduz(mp+soma(dia))}
function iso(m,d){return "2027-"+(m<10?"0":"")+m+"-"+(d<10?"0":"")+d}
function jup(dt){var s=CEU.jupiter[0][1];CEU.jupiter.forEach(function(j){if(dt>=j[0])s=j[1]});return s}
function casa(sIdx,planeta){return ((nomeIdx(planeta)-sIdx+12)%12)+1}
function retroEm(dt){for(var k=0;k<CEU.retro.length;k++)if(dt>=CEU.retro[k][0]&&dt<=CEU.retro[k][1])return CEU.retro[k];return null}
function eclipseEm(dt){for(var k=0;k<CEU.eclipses.length;k++)if(CEU.eclipses[k][0]===dt)return CEU.eclipses[k];return null}
/* fase do dia: 0 nova..crescente(1) cheia(2) minguante(3), a partir da última virada de fase */
function fase(dt){var f=[ "2026-12-31",3];for(var k=0;k<CEU.fases.length;k++){if(CEU.fases[k][0]<=dt)f=CEU.fases[k];else break}return f[1]}
function luaSigno(m,d){var n=0;for(var i=0;i<m-1;i++)n+=DIM[i];return SIG[parseInt(CEU.luaDia[n+d-1],16)][0]}
function perfil(o){var d=+o.d,m=+o.m,a=+o.a,s=signoDe(d,m);return {nome:String(o.nome||"").trim().split(" ")[0],d:d,m:m,a:a,si:s,signo:SIG[s][0],simbolo:SIG[s][1],elemento:SIG[s][4],ap:anoPessoal(d,m,2027),cv:caminho(d,m,a),idade:2027-a}}
/* nota do dinheiro de 1 a 5 para cada mês; TEMA = textos por número */
var BASE={1:4,2:3,3:4,4:3,5:3,6:3,7:2,8:5,9:3};
function ano(p,TEMA){var out=[];
 for(var m=1;m<=12;m++){var mp=mesPessoal(p.ap,m),meio=iso(m,15),cj=casa(p.si,jup(meio)),nota=BASE[mp],por=[];
  if(cj===2||cj===10||cj===6||cj===11){nota++;por.push("Júpiter, o planeta da expansão, ativa a sua casa "+cj+" ("+({2:"do dinheiro",6:"do trabalho",10:"da carreira",11:"dos ganhos"})[cj]+")")}
  CEU.fases.forEach(function(f){if(f[1]===0&&+f[0].slice(5,7)===m&&casa(p.si,f[2])===2){nota++;por.push("Lua nova em "+f[2]+" no dia "+f[0].slice(8)+", na sua casa do dinheiro: dia de plantar um pedido")}});
  if(cj===12||cj===8){por.push("Júpiter passa pela sua casa "+cj+": ganhos que vêm de forma indireta")}
  var rt=null,ec=[],fortes=[],cuidado=[];
  for(var d=1;d<=DIM[m-1];d++){var dt=iso(m,d),r=retroEm(dt),e=eclipseEm(dt),dp=diaPessoal(mp,d),f=fase(dt);
   if(r&&!rt)rt=r;if(e)ec.push(e);
   if(e)cuidado.push({d:d,por:e[1]+" em "+e[2]});
   else if(r&&(dt===r[0]||dt===r[1]))cuidado.push({d:d,por:dt===r[0]?"Mercúrio começa a retrogradar":"Mercúrio volta a andar para a frente"});
   else if(!r&&(dp===8||dp===1||dp===3)&&(f===0||f===1))fortes.push({d:d,dp:dp,por:(dp===8?"dia pessoal 8 (dinheiro)":dp===1?"dia pessoal 1 (começos)":"dia pessoal 3 (vendas e conversas)")+" com lua "+(f===0?"nova crescendo":"crescente")});
   else if(dp===7&&f===3&&cuidado.length<3)cuidado.push({d:d,por:"dia pessoal 7 com lua minguante: dia de pausa"});
  }
  if(rt){nota--;por.push("Mercúrio retrógrado de "+rt[0].slice(8)+"/"+rt[0].slice(5,7)+" a "+rt[1].slice(8)+"/"+rt[1].slice(5,7)+": revise antes de assinar")}
  ec.forEach(function(e){por.push(e[1]+" em "+e[2]+" no dia "+e[0].slice(8)+(casa(p.si,e[2])===1||casa(p.si,e[2])===2?": mexe direto com você":""))});
  fortes.sort(function(x,y){var o={8:0,1:1,3:2};return o[x.dp]-o[y.dp]||x.d-y.d});fortes=fortes.slice(0,4).sort(function(x,y){return x.d-y.d});
  nota=Math.max(1,Math.min(5,nota));
  out.push({m:m,nome:MESES[m-1],mp:mp,nota:nota,casaJupiter:cj,jupiter:jup(meio),retro:rt,eclipses:ec,fortes:fortes,cuidado:cuidado.slice(0,3),por:por,tx:TEMA&&TEMA.mes?TEMA.mes[mp]:null});
 }
 var ord=out.slice().sort(function(x,y){return y.nota-x.nota||(x.mp===8?-1:y.mp===8?1:0)||x.m-y.m});
 return {meses:out,virada:ord.slice(0,3).map(function(x){return x.m}).sort(function(a,b){return a-b}),piores:ord.slice(-2).map(function(x){return x.m})}}
/* calendário dia a dia (plano completo): nota de 1 a 3 por dia */
function dia(p,m,d){var mp=mesPessoal(p.ap,m),dt=iso(m,d),dp=diaPessoal(mp,d),f=fase(dt),r=retroEm(dt),e=eclipseEm(dt),n=2;
 if(dp===8||dp===1||dp===3)n++;if(dp===7||dp===4&&f===3)n--;if(f===1||f===0)n+=0;if(r||e)n=Math.min(n,1);
 return {d:d,dp:dp,fase:f,lua:luaSigno(m,d),nota:Math.max(1,Math.min(3,n)),retro:!!r,eclipse:e?e[1]:null}}
return {CEU:CEU,SIG:SIG,MESES:MESES,DIM:DIM,signoDe:signoDe,diasDoSigno:diasDoSigno,reduz:reduz,anoPessoal:anoPessoal,caminho:caminho,mesPessoal:mesPessoal,diaPessoal:diaPessoal,perfil:perfil,ano:ano,dia:dia,luaSigno:luaSigno,fase:fase,casa:casa}
})();
if(typeof module!=="undefined")module.exports=MOTOR;
