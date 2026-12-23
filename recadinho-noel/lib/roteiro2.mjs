// Roteiro v2 do vídeo de entrega (13/12): 8 cenas, voz "Noel Natal".
// Regra de sincronia: toda fala toca (a) num clipe cuja boca foi gerada a partir daquele áudio, ou (b) numa cena sem boca visível. Nunca voz sobre boca que não é dela.
import { QUEM, ORG, GOS, TRA, MIS } from './roteiro.mjs';
import { achaNome, slug } from './nome.mjs';
const HF = 'https://d8j0ntlcm91z4.cloudfront.net/user_38lL1t3zHzVQDjU5qT29V8iXM0u/';
const V = 'https://cdtfglylekiyxdmrgbne.supabase.co/storage/v1/object/public/wa-midia/noel/vozes/';
const QK = ['mamae', 'papai', 'mamae-e-papai', 'vovo-a', 'vovo-o', 'vovo-e-vovo', 'dinda', 'dindo', 'titia', 'titio', 'familia'];
// Clipes com boca sincronizada (Seedance gerado a partir do áudio). Chave = o que é falado.
export const CLIPES = {
  abre: { url: HF + 'hf_20261213_001154_379b26c8-2239-4ebb-8956-bbb85e2e0d0c.mp4', t: 6.85 },
  despedida: { url: HF + 'hf_20261213_064401_48945bf1-6906-4e85-98b1-3cc85b4ef77d.mp4' },
  // 'c1:dimas-gabriel:dinda' (c6a12d12) FORA: a transcrição ouviu "Damas Gabriel" e "Ginda" no áudio refeito pelo gerador.
  'c1:eloa:dinda': { url: HF + 'hf_20261213_064401_20886636-891c-456b-b994-4819dfe21651.mp4' },
  'c1:helena:vovo-a:7': { url: HF + 'hf_20261213_061322_62040364-8913-430c-a1ab-06560e21b84b.mp4', comIdade: true },
  'x:dimas-gabriel': { url: HF + 'hf_20261213_064401_a3b79ab9-babf-4b45-83bd-b27671d0e675.mp4' },
  'x:eloa': { url: HF + 'hf_20261213_064401_c77f44d1-ab1b-4c36-9be4-c205f034fe53.mp4' },
};
const ix = (arr, v) => arr.indexOf(v);
// d: {nome, genero, quem, idade, orgulho:[], gosto:[], travessura, missao, juntos, recado}; nomes = chaves n-* gravadas (slug -> true)
export function roteiro2(d, nomes = {}, clipes = CLIPES) {
  const s = achaNome(d.nome, nomes) || slug(d.nome); const menina = /menina/i.test(d.genero || '');
  const tem = !!nomes[s] || !!d.vozNome; // vozNome: "Olá, [nome]!" com a pronúncia que o pai gravou (fn noel-nome)
  const q = QK[Math.max(0, ix(QUEM, d.quem))];
  const idade = Math.min(12, Math.max(1, parseInt(d.idade) || 5));
  const org = (d.orgulho || []).map(o => ix(ORG, o)).filter(i => i >= 0).slice(0, 4);
  const gos = (d.gosto || []).map(o => ix(GOS, o)).filter(i => i >= 0).slice(0, 2);
  const tra = ix(TRA, d.travessura), mis = ix(MIS, d.missao);
  const pv = k => V + 'pv2/' + k + '.mp3', ev = k => V + 'ev1/' + k + '.mp3';
  // nunca "amiguinho": sem o nome na voz, /api/render não monta o vídeo do pedido
  const nOla = d.vozNome || pv('n-' + s);
  const ok = k => clipes[k] && clipes[k].url;
  const seg = [];
  // 1. a cartinha chega
  // Do clipe de abertura só entra a risada (0–2 s). O resto do áudio que o gerador de vídeo refez saiu com palavras trocadas
  // (transcrição: "Olá, Miguel" e "Polo Nó"), então "chegou uma cartinha…" toca com a voz ORIGINAL sobre a carta (sem boca).
  seg.push({ clip: clipes.abre.url, t: 2.0, vol: -4.5 });
  const CARTA = 'v/abre-carta.mp3';
  let idadeDita = false;
  const k1i = `c1:${s}:${q}:${idade}`, k1 = `c1:${s}:${q}`;
  if (!d.vozNome && ok(k1i)) { seg.push({ img: 'i/1.jpg', audio: [CARTA] }, { clip: clipes[k1i].url }); idadeDita = true; }
  else if (!d.vozNome && ok(k1)) seg.push({ img: 'i/1.jpg', audio: [CARTA] }, { clip: clipes[k1].url });
  else seg.push({ img: 'i/1.jpg', audio: [CARTA, nOla, pv('q-' + q)], texto: d.nome });
  // Recadinho curto (plano e-curto do teste de preço, ~30 s): abertura com o nome, a idade no Livro Mágico e a despedida. Sem conquistas, gostos, travessura, missão nem recado.
  const curto = d.pl === 'e-curto';
  if (curto) { if (!idadeDita) seg.push({ img: 'i/2.jpg', audio: [ev('f-livro'), pv('i-' + idade)], texto: d.nome, texY: 0.5 }); } // se o clipe já falou a idade, o livro ficaria sem nada para ler
  else {
  // 2. o Livro Mágico
  seg.push({ img: 'i/2.jpg', audio: [ev('f-livro'), ...(idadeDita ? [] : [pv('i-' + idade)]), ...org.slice(0, 2).map(i => ev('o-' + i))], texto: d.nome, texY: 0.5 });
  // 3. o que os duendes cochicharam + 4. o presente
  const a3 = [ev('f-cochicho')];
  if (org.length > 2) a3.push(ev('f-mais'), ...org.slice(2).map(i => ev('o-' + i)));
  if (org.length) a3.push(ev('f-orgulho'));
  a3.push(...gos.map(i => ev('g-' + i)));
  seg.push({ img: 'i/3.jpg', audio: a3 });
  if (tra >= 0 && tra < 5) seg.push({ img: 'i/5.jpg', audio: [ev('t-' + tra)] });
  seg.push({ img: 'i/3.jpg', sobe: true, audio: [ev('f-presente')] });
  // 5. o certificado
  if (org.length) seg.push({ img: 'i/6.jpg', fixo: true, audio: [ev('f-porque'), ...org.slice(0, 1).map(i => ev('o-' + i))], texto: d.nome, texY: 0.455, cor: '#8a1414' });
  // 6. a missão secreta
  if (mis >= 0) seg.push({ img: 'i/1.jpg', audio: [ev('f-missao'), ev('m-' + mis)] });
  // 7. o recado da família (só texto)
  const rec = String(d.recado || '').trim().slice(0, 200);
  if (rec) seg.push({ img: 'i/5.jpg', silencio: Math.min(8, 3.5 + rec.length / 28), bloco: rec, titulo: 'Um recado pra você:' });
  }
  // 8. despedida
  seg.push({ clip: clipes.despedida.url });
  if (!curto && /longe/i.test(d.juntos || '')) seg.push({ img: 'i/4.jpg', audio: [ev('f-longe')] });
  else seg.push({ img: 'i/4.jpg', silencio: 1.6 });
  const kx = 'x:' + s;
  if (ok(kx)) seg.push({ clip: clipes[kx].url, texto: 'Feliz Natal, ' + d.nome + '!', fim: true });
  else seg.push({ img: 'i/4.jpg', sobe: true, audio: [d.vozNatal || 'v/feliz-natal.mp3'], texto: 'Feliz Natal, ' + d.nome + '!', fim: true, cauda: 1.2 });
  return { seg, nomeNaBiblioteca: tem, curto };
}
