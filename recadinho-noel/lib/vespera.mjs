// Vídeo da Véspera de Natal (15/12): bônus de quem indica. ~35 s, voz "Noel Natal", mesma regra de sincronia do roteiro2:
// só a risada do clipe de abertura tem boca; o resto é voz original sobre cenas sem boca.
import { slug } from './roteiro.mjs';
import { CLIPES } from './roteiro2.mjs';
const V = 'https://cdtfglylekiyxdmrgbne.supabase.co/storage/v1/object/public/wa-midia/noel/vozes/';
export function roteiroVespera(d, nomes = {}) {
  const s = slug(d.nome); const menina = /menina/i.test(d.genero || '');
  const tem = !!nomes[s];
  const pv = k => V + 'pv2/' + k + '.mp3', px = k => V + 'px1/' + k + '.mp3';
  const seg = [
    { clip: CLIPES.abre.url, t: 2.0, vol: -4.5 },
    { img: 'i/4.jpg', audio: [pv('n-' + (tem ? s : (menina ? '_a' : '_'))), px('vespera-1')], texto: d.nome },
    { img: 'i/3.jpg', audio: [px('vespera-2')] },
    { img: 'i/5.jpg', audio: [px('vespera-3')] },
    { img: 'i/4.jpg', sobe: true, audio: [px('vespera-4')], texto: 'Feliz Natal, ' + d.nome + '!', fim: true, cauda: 1.2 },
  ];
  return { seg, nomeNaBiblioteca: tem };
}
