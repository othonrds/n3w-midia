(function(){
var q=new URLSearchParams(location.search),$=function(i){return document.getElementById(i)};
var utm={};["utm_source","utm_medium","utm_campaign","utm_content","utm_term"].forEach(function(k){if(q.get(k))utm[k]=q.get(k)});
try{if(Object.keys(utm).length)sessionStorage.setItem("t9utm",JSON.stringify(utm));else utm=JSON.parse(sessionStorage.getItem("t9utm")||"{}")}catch(e){}
if((utm.utm_content||"").slice(-2)==="-b"&&IMGB)$("hero").src=IMGB;
function ck(n){var m=document.cookie.match(new RegExp("(^| )"+n+"=([^;]+)"));return m?m[2]:""}
var fbc=ck("_fbc");if(!fbc&&q.get("fbclid"))fbc="fb.1."+Date.now()+"."+q.get("fbclid");
var VAL=19.9,desc=false,ref="",pixOk=false,polling=null;
try{fbq("track","InitiateCheckout",{value:19.9,currency:"BRL",content_name:"t1990-"+K})}catch(e){}
function setDesc(){desc=true;VAL=9.95;$("pv").textContent="9,95";$("bv").textContent="9,95";$("preco").classList.add("desc");$("preco").querySelector(".de").innerHTML="<b style='color:#c0392b'>50% de desconto liberado</b> · de R$ 19,90 por";}
function api(b){return fetch(API,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)}).then(function(r){return r.json()})}
// voltou pelo e-mail com desconto
var r0=q.get("r");if(r0){api({acao:"pedido",ref:r0}).then(function(j){if(!j||!j.ref)return;if(j.status==="pago"){location.href="/"+K+"/meu/?ref="+j.ref;return}ref=j.ref;$("nome").value=j.nome||"";$("email").value=j.email||"";if(NASC&&j.nasc)$("nasc").value=j.nasc.split("-").reverse().join("/");setDesc()})}
function nascIso(s){var m=String(s||"").replace(/\D/g,"");if(m.length!==8)return"";var d=m.slice(0,2),mo=m.slice(2,4),a=m.slice(4);if(+mo<1||+mo>12||+d<1||+d>31||+a<1910||+a>2020)return"";return a+"-"+mo+"-"+d}
if(NASC){$("nasc").addEventListener("input",function(e){var v=e.target.value.replace(/\D/g,"").slice(0,8);if(v.length>4)v=v.slice(0,2)+"/"+v.slice(2,4)+"/"+v.slice(4);else if(v.length>2)v=v.slice(0,2)+"/"+v.slice(2);e.target.value=v})}
$("go").onclick=function(){
 var nome=$("nome").value.trim(),email=$("email").value.trim(),nasc=NASC?nascIso($("nasc").value):"";
 if(nome.length<2){$("erro").textContent="Digite o seu nome.";return}
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){$("erro").textContent="Digite um e-mail válido.";return}
 if(NASC&&!nasc){$("erro").textContent="Digite a sua data de nascimento (dia/mês/ano).";return}
 var dom=email.split("@")[1].toLowerCase(),fix={"gmail.con":"gmail.com","gmial.com":"gmail.com","gmai.com":"gmail.com","gamil.com":"gmail.com","hotmail.con":"hotmail.com","hotmal.com":"hotmail.com","outlok.com":"outlook.com","yahoo.com.b":"yahoo.com.br"};
 if(fix[dom]&&confirm("Você quis dizer "+email.split("@")[0]+"@"+fix[dom]+"?")){email=email.split("@")[0]+"@"+fix[dom];$("email").value=email}
 $("erro").textContent="";$("go").disabled=true;$("go").textContent="Gerando o Pix…";
 api({acao:"pix",k:K,ref:ref||undefined,desconto:desc,dados:{nome:nome,email:email,nasc:nasc},utm:utm,fbp:ck("_fbp"),fbc:fbc,url:location.href.slice(0,300)}).then(function(j){
  if(j.pago){location.href="/"+K+"/meu/?ref="+j.ref;return}
  if(!j.qr){$("erro").textContent=j.erro||"Não consegui gerar o Pix. Tente de novo.";$("go").disabled=false;$("go").innerHTML="GERAR PIX DE R$ <span id='bv'>"+(desc?"9,95":"19,90")+"</span>";return}
  ref=j.ref;pixOk=true;$("form").style.display="none";$("pix").style.display="block";$("qr").src="data:image/png;base64,"+j.qr64;$("cc").value=j.qr;
  $("av").innerHTML="📩 <b>Também enviamos por e-mail.</b> Assim que o Pix cair, o seu pedido chega em <b>"+email.replace(/</g,"")+"</b>. Se não achar, olhe em Promoções ou Spam.";
  try{fbq("track","AddPaymentInfo",{value:j.valor,currency:"BRL",content_name:"t1990-"+K})}catch(e){}
  $("pix").scrollIntoView({behavior:"smooth"});
  clearInterval(polling);polling=setInterval(conf,4000);
 }).catch(function(){$("erro").textContent="Sem conexão. Tente de novo.";$("go").disabled=false});
};
$("cp").onclick=function(){var t=$("cc");t.select();try{navigator.clipboard.writeText(t.value)}catch(e){document.execCommand("copy")}$("cp").textContent="CÓDIGO COPIADO ✓";setTimeout(function(){$("cp").textContent="COPIAR CÓDIGO PIX"},2500)};
function conf(){if(!ref)return;api({acao:"status",ref:ref}).then(function(j){if(j&&j.pago){clearInterval(polling);$("pix").style.display="none";$("ok").style.display="block";
 try{if(!sessionStorage.getItem("t9p"+ref)){fbq("track","Purchase",{value:j.valor,currency:"BRL",content_name:"t1990-"+K},{eventID:"t1990-"+ref});sessionStorage.setItem("t9p"+ref,"1")}}catch(e){}
 setTimeout(function(){location.href="/"+K+"/meu/?ref="+ref},900)}})}
// desconto de saída: 1x por sessão, só antes de gerar o Pix
var dvJa=false;try{dvJa=!!sessionStorage.getItem("t9dv")}catch(e){}
function abreDv(){if(dvJa||pixOk||desc)return false;dvJa=true;try{sessionStorage.setItem("t9dv","1")}catch(e){}$("dv").style.display="flex";try{fbq("trackCustom","DescontoSaida",{content_name:"t1990-"+K})}catch(e){}return true}
$("dvok").onclick=function(){setDesc();$("dv").style.display="none";$("nome").focus()};$("dvx").onclick=function(){$("dv").style.display="none"};
try{history.pushState({t9:1},"",location.href);window.addEventListener("popstate",function(){if(abreDv())history.pushState({t9:1},"",location.href);else history.back()})}catch(e){}
document.addEventListener("mouseout",function(e){if(!e.relatedTarget&&e.clientY<5)abreDv()});
var saiu=0;document.addEventListener("visibilitychange",function(){if(document.hidden)saiu=Date.now();else if(saiu&&Date.now()-saiu>3000)abreDv()});
})();
