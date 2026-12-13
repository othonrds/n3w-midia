/* Mandala das Deusas · comum (servidor, mandala, pop-up de planos, Pix) */
var API="https://cdtfglylekiyxdmrgbne.supabase.co/functions/v1/deusas";
var PIXEL="1825115638683940"; /* PROVISÓRIO 12/12: pixel da Estrela Guia até o Othon criar o da marca */
var ORD=["AT","AF","PE","AR","DE","HE"];
var PRECO={1:27,2:47,3:57};
var PRECO_D={1:13.5,2:23.5,3:28.5}; /* desconto de saída 50% (fn deusas-desc) */
function brl(v){return v%1?v.toFixed(2).replace(".",","):String(v)}
function $(s,r){return (r||document).querySelector(s)}
function el(h){var d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function qs(k){return new URLSearchParams(location.search).get(k)||""}
function utm(){var o={},p=new URLSearchParams(location.search);["utm_source","utm_medium","utm_campaign","utm_content","utm_term"].forEach(function(k){if(p.get(k))o[k]=p.get(k)});try{var s=JSON.parse(sessionStorage.getItem("ds_utm")||"{}");for(var k in s)if(!o[k])o[k]=s[k];sessionStorage.setItem("ds_utm",JSON.stringify(o))}catch(e){}return o}
function ck(n){var m=document.cookie.match(new RegExp("(^| )"+n+"=([^;]+)"));return m?m[2]:""}
function api(acao,b){b=b||{};b.acao=acao;b.utm=utm();b.fbp=ck("_fbp");b.fbc=ck("_fbc");b.url=location.href.split("#")[0];
 return fetch(API,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)}).then(function(r){return r.json()})}
function apiD(acao,b){b=b||{};b.acao=acao;return fetch(API+"-desc",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)}).then(function(r){return r.json()})}
function px(ev,d){try{if(window.fbq)fbq("track",ev,d||{})}catch(e){}}
if(PIXEL){!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',PIXEL);fbq('track','PageView')}
function toast(t,s){var o=$(".toast");if(o)o.remove();var d=el('<div class="toast"><b>✦ '+t+'</b>'+s+'<i>×</i></div>');document.body.appendChild(d);d.querySelector("i").onclick=function(){d.remove()};setTimeout(function(){d.style.opacity=0;setTimeout(function(){d.remove()},500)},3800)}
/* mandala (radar) */
function mandala(sc,w,ex){w=w||300;var c=w/2,R=w*0.3,n=6,ang=function(i){return -Math.PI/2+i*2*Math.PI/n};
 var nomes=["Atena","Afrodite","Perséfone","Ártemis","Deméter","Hera"],k=["AT","AF","PE","AR","DE","HE"],cores=["#8fa8d6","#d98a8a","#a68ac4","#9fb88f","#c99a5b","#c9a24a"];
 var s='<svg viewBox="0 0 '+w+' '+w+'" width="100%" style="max-width:'+w+'px;display:block;margin:auto"><defs><radialGradient id="g"><stop offset="0" stop-color="#c9a24a" stop-opacity=".35"/><stop offset="1" stop-color="#c9a24a" stop-opacity=".05"/></radialGradient></defs>';
 [1,.66,.33].forEach(function(f){s+='<circle cx="'+c+'" cy="'+c+'" r="'+R*f+'" fill="none" stroke="rgba(230,201,143,.18)"/>'});
 var pts=[];for(var i=0;i<n;i++){var a=ang(i),x=c+Math.cos(a)*R,y=c+Math.sin(a)*R;s+='<line x1="'+c+'" y1="'+c+'" x2="'+(c+Math.cos(a)*R*1.12)+'" y2="'+(c+Math.sin(a)*R*1.12)+'" stroke="rgba(230,201,143,.18)"/>';
  var v=Math.max(0,(sc[k[i]]+14)/56);pts.push([c+Math.cos(a)*R*(.15+.85*v),c+Math.sin(a)*R*(.15+.85*v)]);
  var lx=c+Math.cos(a)*R*1.32,ly=c+Math.sin(a)*R*1.32+4;s+='<text x="'+lx+'" y="'+ly+'" fill="'+cores[i]+'" font-family="Space Mono,monospace" font-size="'+(w/30)+'" text-anchor="middle">'+nomes[i]+'</text>'}
 s+='<polygon points="'+pts.map(function(p){return p.join(",")}).join(" ")+'" fill="url(#g)" stroke="#d7b46d" stroke-width="2"/>';
 pts.forEach(function(p,i){s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(w/55)+'" fill="'+cores[i]+'"/>'});
 return s+'</svg>'}
/* pop-up de planos + Pix */
var PED={ref:"",email:"",nome:"",principal:"amor",criado:0};
function planos(principal,ref,email){PED.principal=principal;PED.ref=ref||PED.ref;PED.email=email||PED.email;
 var o=["id","amor","din"].filter(function(x){return x!==principal});var A=window.AREAS;
 var ops=[{m:[principal],t:A[principal].mapa,s:"Só este mapa"},{m:[principal,o[0]],t:nomeCurto(principal)+" + "+nomeCurto(o[0]),s:"2 mapas · de R$ 54 · economize R$ 7"},{m:[principal,o[1]],t:nomeCurto(principal)+" + "+nomeCurto(o[1]),s:"2 mapas · de R$ 54 · economize R$ 7"},{m:[principal,o[0],o[1]],t:nomeCurto(principal)+" + "+nomeCurto(o[0])+" + "+nomeCurto(o[1]),s:"3 mapas · de R$ 81 · economize R$ 24",tag:1}];
 var m=$("#modal");if(!m){m=el('<div class="modal" id="modal"><div class="box"></div></div>');document.body.appendChild(m)}
 var h='<button class="fx" onclick="fecha()">×</button><span class="lab">Leve mais e economize</span><h2 style="font-size:28px">Quer levar os outros mapas junto?</h2><p class="c mut" style="font-size:14px;margin:10px 0 6px">Cada mapa é escrito para a sua mandala. Juntos, eles mostram você por inteiro.</p>';
 ops.forEach(function(p,i){h+='<div class="op'+(i==0?' on':'')+'" data-i="'+i+'"><div class="rd"></div><div class="nm">'+(p.tag?'<span class="pill sol" style="font-size:9px;padding:3px 8px;margin-bottom:6px">mais indicado</span><br>':'')+p.t+'<small>'+p.s+'</small></div><div class="pr">R$ '+PRECO[p.m.length]+'</div></div>'});
 h+=(presenteAtivo()?'<p class="c mut" style="font:12px Space Mono,monospace;margin:14px 0">✦ Com presente: fichas das 6 deusas · faltam <b class="tmr" style="color:var(--marfim)"></b></p>':'<div style="height:12px"></div>')+'<button class="btn larga" id="irpag">Ir para o pagamento · R$ 27</button><div class="selo">🔒 Pix na hora · Garantia de 7 dias</div>';
 m.querySelector(".box").innerHTML=h;m.classList.add("on");PED.ops=ops;PED.sel=0;if(!PED.hist){PED.hist=1;try{history.pushState({o:1},"")}catch(e){}}
 m.querySelectorAll(".op").forEach(function(d){d.onclick=function(){m.querySelectorAll(".op").forEach(function(x){x.classList.remove("on")});d.classList.add("on");PED.sel=+d.dataset.i;$("#irpag").textContent="Ir para o pagamento · R$ "+PRECO[ops[PED.sel].m.length]}});
 $("#irpag").onclick=function(){telaPix(ops[PED.sel].m)};px("InitiateCheckout",{value:27,currency:"BRL"});tick()}
function nomeCurto(m){return {id:"Identidade",amor:"Amor",din:"Dinheiro e carreira"}[m]}
function fecha(){var m=$("#modal");if(m&&m.classList.contains("on")&&mostraDesc())return;if(m)m.classList.remove("on");clearInterval(PED.poll)}
/* desconto de saída: fechar (×), voltar ou sair e voltar com o pagamento aberto → 50% uma vez por visita (padrão dos produtos) */
var DESCV=false;
function modalAberto(){var m=$("#modal");return !!(m&&m.classList.contains("on"))}
function mostraDesc(){if(DESCV||PED.pix||!PED.ops||!modalAberto())return false;DESCV=true;var mp=PED.ops[PED.sel||0].m,n=mp.length;
 var nome=n==1?window.AREAS[mp[0]].mapa:n+" mapas";
 $("#modal .box").innerHTML='<button class="fx" onclick="DESCV=true;fecha()">×</button><div class="c" style="font-size:40px">🎁</div><span class="lab">Espere</span><h2 style="font-size:28px">Um desconto só para você</h2><p class="c mut" style="font-size:15px;margin:10px 0 4px">'+esc(nome)+' com <b style="color:var(--marfim)">50% de desconto</b>:</p><p class="c mut" style="margin:6px 0 0"><s>R$ '+PRECO[n]+'</s></p><p class="c" style="font:500 44px Cormorant Garamond,serif;color:var(--ouro);margin:0 0 6px">R$ '+brl(PRECO_D[n])+'</p><p class="c mut" style="font:12px Space Mono,monospace;margin-bottom:16px">Pix na hora · garantia de 7 dias · válido por 48 horas</p><button class="btn larga" id="dsim">Quero com 50% de desconto</button><p class="c" style="margin-top:14px"><a href="#" id="dnao" class="mut" style="font-size:13px">Não, obrigada</a></p>';
 $("#dsim").onclick=function(){PED.desc_em=new Date().toISOString();telaPix(mp,true)};
 $("#dnao").onclick=function(e){e.preventDefault();fecha()};
 return true}
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")setTimeout(mostraDesc,400)});
window.addEventListener("popstate",function(){if(modalAberto()&&!DESCV&&!PED.pix){try{history.pushState({o:1},"")}catch(e){}mostraDesc()}});
function telaPix(mapas,desc){var b=$("#modal .box");var v=desc?PRECO_D[mapas.length]:PRECO[mapas.length];
 b.innerHTML='<button class="fx" onclick="fecha()">×</button><span class="lab">Pagamento</span><h2 style="font-size:26px">'+mapas.map(function(x){return window.AREAS[x].mapa}).join(" + ")+'</h2><p class="c" style="font:500 40px Cormorant Garamond,serif;color:var(--ouro);margin:8px 0">'+(desc?'<s style="font-size:20px;color:var(--mut,#999)">R$ '+PRECO[mapas.length]+'</s> ':'')+'R$ '+brl(v)+'</p>'+
 '<label class="flab">Seu melhor e-mail</label><input class="campo" id="pxm" type="email" autocomplete="email" placeholder="voce@email.com" value="'+esc(PED.email)+'"><p class="mut" style="font-size:13px;margin:8px 0 16px">É para esse e-mail que vai o acesso ao seu mapa. Confira se está certinho.</p>'+
 '<button class="btn larga" id="gerapix">Gerar o Pix</button><div id="pxout"></div><div class="selo">🔒 Pagamento processado pelo <b style="color:var(--marfim)">Mercado Pago</b></div>';
 $("#gerapix").onclick=function(){var e=$("#pxm").value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)){alertaCampo("#pxm");return}PED.email=e;this.disabled=true;this.textContent="Gerando o Pix...";
  (desc?apiD:api)("pix",{ref:PED.ref,email:e,mapas:mapas,desc_em:PED.desc_em||""}).then(function(r){if(r.pago){vaiMapa();return}if(!r.qr){$("#gerapix").disabled=false;$("#gerapix").textContent="Gerar o Pix";$("#pxout").innerHTML='<p style="color:var(--rosa)">'+esc(r.erro||"Tente de novo.")+'</p>';return}
   PED.pix=1;px("AddPaymentInfo",{value:v,currency:"BRL"});$("#gerapix").style.display="none";
   $("#pxout").innerHTML='<div class="qr"><img src="data:image/png;base64,'+r.qr64+'" alt="QR Code Pix"></div><p class="c mut" style="font-size:14px">Ou copie o código e pague no app do seu banco:</p><textarea class="cc" readonly id="cc">'+esc(r.qr)+'</textarea><button class="btn2" id="copia" style="margin-top:8px">Copiar código Pix</button><div style="margin:14px 0;padding:12px 14px;border-radius:12px;background:#eefaf1;border:1px solid #b9e4c5;color:#1d4d2b;font-size:14px;line-height:1.45;text-align:left">📩 <b>Como você recebe:</b> o seu mapa abre nesta tela assim que o Pix cair e também vai para <b>'+esc(e)+'</b>, enviado por <b>deusas@minhaleitura.com</b>. Pode fechar esta tela sem medo. Não achou? Olhe as abas <b>Promoções</b> e <b>Spam</b>.</div>';
   $("#copia").onclick=function(){var t=$("#cc");t.select();try{navigator.clipboard.writeText(t.value)}catch(x){document.execCommand("copy")}this.textContent="Código copiado ✓"};
   clearInterval(PED.poll);PED.poll=setInterval(function(){api("status",{ref:PED.ref}).then(function(s){if(s.pago){clearInterval(PED.poll);px("Purchase",{value:v,currency:"BRL"});vaiMapa(s)}})},4000)})}}
function vaiMapa(s){if(s&&!s.tem_teste){location.href="/deusas/?ref="+encodeURIComponent(PED.ref)+"&pago=1"}else location.href="/deusas/mapa/?ref="+encodeURIComponent(PED.ref)}
function alertaCampo(s){var i=$(s);i.style.borderColor="#e39a9a";i.focus()}
/* presente: 30 minutos a partir do resultado / da entrada */
function presenteAtivo(){return PED.criado&&Date.now()-PED.criado<30*60e3}
function fmt(ms){ms=Math.max(0,ms);var m=Math.floor(ms/60e3),s=Math.floor(ms%60e3/1e3);return(m<10?"0":"")+m+":"+(s<10?"0":"")+s}
function tick(){clearInterval(window._tk);var f=function(){var r=PED.criado+30*60e3-Date.now();document.querySelectorAll(".tmr").forEach(function(e){e.textContent=fmt(r)});if(r<=0){document.querySelectorAll(".so-presente").forEach(function(e){e.style.display="none"})}};f();window._tk=setInterval(f,1000)}
