// Acha a gravação do nome (13–23/12). Ordem: grafia exata; mesmo som com outra grafia (Hellena = Helena, Sofya = Sofia);
// primeiro nome quando o resto é sobrenome ou segundo nome sem gravação. Devolve a chave de nomes.json ou ''.
// ATENÇÃO: a mesma função está copiada em public/index.html (a prévia tem de tocar o MESMO nome do vídeo). Mudou aqui, mude lá.
export const slug = n => (n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const som = s => s.replace(/ph/g, 'f').replace(/th/g, 't').replace(/([^cln]|^)h/g, '$1').replace(/y/g, 'i').replace(/w/g, 'v').replace(/k/g, 'c').replace(/([aeiou])z(?=[aeiou])/g, '$1s').replace(/z$/, 's').replace(/([a-z])\1+/g, '$1');
function umNome(s, nomes) {
  if (!s) return '';
  if (nomes[s]) return s;
  if (s === 'mariah') return ''; // muita gente fala "Mariá", não é a gravação "Maria"
  const alvo = som(s);
  return Object.keys(nomes).find(k => som(k) === alvo) || '';
}
export function achaNome(nome, nomes = {}) {
  const s = slug(nome), inteiro = umNome(s, nomes);
  if (inteiro) return inteiro;
  if (/[,.&+/]|\se\s/i.test(nome || '')) return ''; // duas crianças no mesmo campo: não chama só uma
  const p = s.split('-');
  if (p.length < 2) return '';
  return umNome(p.slice(0, 2).join('-'), nomes) || umNome(p[0], nomes);
}
