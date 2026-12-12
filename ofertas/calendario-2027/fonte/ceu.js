const A=require('astronomy-engine');
const SIGNOS=['Áries','Touro','Gêmeos','Câncer','Leão','Virgem','Libra','Escorpião','Sagitário','Capricórnio','Aquário','Peixes'];
const brt=t=>{const d=new Date(t.date.getTime()-3*3600e3);return d.toISOString().slice(0,16).replace('T',' ');};
const lon=(body,t)=>A.Ecliptic(A.GeoVector(body,t,true)).elon;
const moonLon=t=>A.EclipticGeoMoon(t).lon;
const signo=l=>SIGNOS[Math.floor(((l%360)+360)%360/30)];
const start=A.MakeTime(new Date('2027-01-01T03:00:00Z')), end=new Date('2028-01-01T03:00:00Z');
const out={fuso:'Horário de Brasília (UTC-3)',fases:[],ingressos_sol:[],eclipses:[],retro_mercurio:[],sabbats:[],lua_signo_dia:{}};
// fases
let q=A.SearchMoonQuarter(A.MakeTime(new Date('2026-12-31T00:00:00Z')));
const NF=['Lua Nova','Quarto Crescente','Lua Cheia','Quarto Minguante'];
while(q.time.date<end){ if(q.time.date>=start.date){ const l=moonLon(q.time); out.fases.push({fase:NF[q.quarter],q:q.quarter,quando:brt(q.time),signo:signo(l)});} q=A.NextMoonQuarter(q);}
// sun ingress
for(let k=0;k<12;k++){ const target=(k*30); const t=A.SearchSunLongitude(target,A.MakeTime(new Date('2027-01-01T00:00:00Z')),366); out.ingressos_sol.push({signo:SIGNOS[k],quando:brt(t)});}
out.ingressos_sol.sort((a,b)=>a.quando<b.quando?-1:1);
// eclipses
let e=A.SearchLunarEclipse(A.MakeTime(new Date('2027-01-01T00:00:00Z')));
while(e.peak.date<end){ out.eclipses.push({tipo:'Eclipse lunar '+e.kind,quando:brt(e.peak),signo:signo(moonLon(e.peak))}); e=A.NextLunarEclipse(e.peak);}
let s=A.SearchGlobalSolarEclipse(A.MakeTime(new Date('2027-01-01T00:00:00Z')));
while(s.peak.date<end){ out.eclipses.push({tipo:'Eclipse solar '+s.kind,quando:brt(s.peak),signo:signo(moonLon(s.peak))}); s=A.NextGlobalSolarEclipse(s.peak);}
// mercury retro: scan daily
let prev=null, st=null;
for(let d=new Date('2026-12-01T15:00:00Z');d<new Date('2028-01-15');d=new Date(d.getTime()+86400e3)){
 const t=A.MakeTime(d), t2=A.MakeTime(new Date(d.getTime()+3600e3)); let dl=lon('Mercury',t2)-lon('Mercury',t); if(dl>180)dl-=360; if(dl<-180)dl+=360; const r=dl<0;
 if(prev!==null&&r!==prev){ if(r) st={inicio:brt(t).slice(0,10),signo:signo(lon('Mercury',t))}; else if(st){st.fim=brt(t).slice(0,10);st.signo_fim=signo(lon('Mercury',t));out.retro_mercurio.push(st);st=null;}} prev=r;}
// moon sign per day at noon BRT
for(let d=new Date('2027-01-01T15:00:00Z');d<end;d=new Date(d.getTime()+86400e3)){ out.lua_signo_dia[d.toISOString().slice(0,10)]=signo(moonLon(A.MakeTime(d)));}
// sabbats south
const sea=A.Seasons(2027);
out.sabbats=[
 {nome:'Lammas (Lughnasadh)',data:'2027-02-01',tema:'primeira colheita, gratidão'},
 {nome:'Mabon',data:brt(sea.mar_equinox).slice(0,10),tema:'equinócio de outono, equilíbrio'},
 {nome:'Samhain',data:'2027-04-30',tema:'ancestrais, encerramentos'},
 {nome:'Yule',data:brt(sea.jun_solstice).slice(0,10),tema:'solstício de inverno, renascimento da luz'},
 {nome:'Imbolc',data:'2027-08-01',tema:'purificação, sementes'},
 {nome:'Ostara',data:brt(sea.sep_equinox).slice(0,10),tema:'equinócio de primavera, fertilidade'},
 {nome:'Beltane',data:'2027-10-31',tema:'fogo, amor, vitalidade'},
 {nome:'Litha',data:brt(sea.dec_solstice).slice(0,10),tema:'solstício de verão, plenitude'}];
console.log(JSON.stringify(out));
