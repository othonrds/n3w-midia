// Monta a lista de segmentos do vídeo a partir das respostas do quiz.
export const QUEM=['Mamãe','Papai','Mamãe e Papai','Vovó','Vovô','Vovó e Vovô','Dinda','Dindo','Titia','Titio','A família toda'];
export const ORG=['Aprendeu a ler','Escreve o próprio nome','Andou de bicicleta','Largou a fralda','Deu tchau pra chupeta','Dormiu no próprio quarto','Foi bem na escola','Ajudou em casa','Dividiu os brinquedos','Fez novos amigos'];
export const GOS=['Desenhar e pintar','Jogar bola','Dançar','Cantar','Bichinhos','Dinossauros','Carrinhos','Bonecas','Super-heróis','Ouvir histórias'];
export const TRA=['Enrola pra ir pra cama','Deixa o quarto bagunçado','Foge do banho','Faz careta pra comida','Esquece de escovar os dentes','Não tem travessura este ano'];
export const MIS=['Ouvir a mamãe e o papai','Escovar os dentes sem reclamar','Comer frutas e verduras','Arrumar o quarto','Dormir na hora certa','Guardar os brinquedos'];
export const JUN=['Sim, juntinhos','Este ano a gente está longe'];
export function slug(n){return (n||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'')}
const ix=(arr,v,d=0)=>{const i=arr.indexOf(v);return i<0?d:i};
// d: {nome, quem, idade, orgulho:[], gosto:[], travessura, missao, juntos}
export function roteiro(d,nomes){
  const s=slug(d.nome); const tem=!!nomes[s];
  const N=k=>tem?`n/${s}-${k}.mp3`:`a/N${k}g.mp3`;
  const a=k=>`a/${k}.mp3`;
  const idade=Math.min(12,Math.max(1,parseInt(d.idade)||5));
  const org=(d.orgulho||[]).map(o=>ix(ORG,o,-1)).filter(i=>i>=0).slice(0,3);
  const gos=(d.gosto||[]).map(o=>ix(GOS,o,-1)).filter(i=>i>=0).slice(0,2);
  const seg=[];
  seg.push({clip:'v/c1.mpegts'});
  seg.push({img:'i/1.jpg',audio:[N(1)],texto:d.nome});
  seg.push({idle:'v/idle6.mp4',off:0,audio:[a('Q'+ix(QUEM,d.quem)),a('I'+idade)]});
  seg.push({clip:'v/c2.mpegts'});
  if(org.length) seg.push({img:'i/2.jpg',audio:org.map(i=>a('O'+i))});
  seg.push({clip:'v/c3.mpegts'});
  if(gos.length) seg.push({img:'i/3.jpg',audio:[...gos.map((i,k)=>a('G'+i+(k?'b':'a'))),a('GFIM')]});
  seg.push({idle:'v/idle6.mp4',off:4,audio:[a('T'+ix(TRA,d.travessura,5))]});
  seg.push({img:'i/4.jpg',audio:[a('M'+ix(MIS,d.missao)),N(2)]});
  seg.push({img:'i/5.jpg',audio:[a('J'+ix(JUN,d.juntos))]});
  seg.push({clip:'v/c4.mpegts'});
  seg.push({img:'i/0.jpg',audio:[N(3),a('HOHO')],texto:'Feliz Natal, '+d.nome+'!',fim:true});
  return {seg,nomeNaBiblioteca:tem};
}
