// Carta do Papai Noel e Certificado, em PDF, com o nome e as respostas do quiz.
import { PDFDocument, rgb } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import fs from 'node:fs/promises';

const VERM = rgb(0.55, 0.07, 0.07), OURO = rgb(0.72, 0.55, 0.2), TINTA = rgb(0.22, 0.14, 0.08), PAPEL = rgb(0.99, 0.96, 0.89);
const low = s => s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
const QUEM_TXT = { 'Mamãe': 'a sua mamãe', 'Papai': 'o seu papai', 'Mamãe e Papai': 'a sua mamãe e o seu papai', 'Vovó': 'a sua vovó', 'Vovô': 'o seu vovô', 'Vovó e Vovô': 'a sua vovó e o seu vovô', 'Dinda': 'a sua dinda', 'Dindo': 'o seu dindo', 'Titia': 'a sua titia', 'Titio': 'o seu titio', 'A família toda': 'a sua família toda' };

function quebra(txt, font, size, max) {
  const out = []; for (const par of txt.split('\n')) {
    let l = ''; for (const w of par.split(' ')) { const t = l ? l + ' ' + w : w; if (font.widthOfTextAtSize(t, size) > max) { out.push(l); l = w; } else l = t; }
    out.push(l);
  } return out;
}
function moldura(p, w, h) {
  p.drawRectangle({ x: 0, y: 0, width: w, height: h, color: PAPEL });
  p.drawRectangle({ x: 18, y: 18, width: w - 36, height: h - 36, borderColor: VERM, borderWidth: 5 });
  p.drawRectangle({ x: 28, y: 28, width: w - 56, height: h - 56, borderColor: OURO, borderWidth: 1.5 });
}
function centro(p, t, font, size, y, w, color) { p.drawText(t, { x: (w - font.widthOfTextAtSize(t, size)) / 2, y, size, font, color }); }

export async function gerarPdfs({ dados, get }) {
  const [lora, pop, img] = await Promise.all([fs.readFile(await get('f/lora-i.ttf')), fs.readFile(await get('f/poppins-b.ttf')), fs.readFile(await get('i/0.jpg'))]);
  const nome = (dados.nome || '').trim();
  const menina = /menina/i.test(dados.genero || '');
  // ---------- Carta
  const c = await PDFDocument.create(); c.registerFontkit(fontkit);
  const L = await c.embedFont(lora), P = await c.embedFont(pop), foto = await c.embedJpg(img);
  const W = 595, H = 842, pg = c.addPage([W, H]); moldura(pg, W, H);
  pg.drawImage(foto, { x: (W - 110) / 2, y: H - 250, width: 110, height: 196 });
  centro(pg, 'Polo Norte, dezembro', L, 13, H - 275, W, OURO);
  const org = (dados.orgulho || []).map(low);
  const gos = (dados.gosto || []).map(low);
  const linhas = [
    `${menina ? 'Querida' : 'Querido'} ${nome},`,
    '',
    `Recebi a sua cartinha! Quem me escreveu foi ${QUEM_TXT[dados.quem] || 'alguém que ama muito você'}, e me contou tudinho sobre você.`,
    dados.idade ? `Com ${dados.idade} ${dados.idade === '1' ? 'aninho' : 'anos'}, você já está ${menina ? 'tão grande' : 'tão grande'}!` : '',
    org.length ? `Os meus duendes viram que este ano você ${org.join(', ').replace(/, ([^,]*)$/, ' e $1')}. Fiquei muito orgulhoso de você!` : 'Os meus duendes ficaram de olho em você o ano inteiro, e eu fiquei muito orgulhoso!',
    gos.length ? `Também sei que você adora ${gos.join(' e ')}. Aqui no Polo Norte, a gente também adora!` : '',
    dados.missao ? `A sua missão de Natal é: ${low(dados.missao)}. Eu conto com você!` : '',
    dados.recado ? `E ${QUEM_TXT[dados.quem] || 'quem ama você'} deixou um recado pra você na cartinha: “${String(dados.recado).trim()}”` : '',
    '',
    'Continue sendo essa criança tão especial, e nunca deixe de acreditar na magia do Natal.',
    '',
    'Com carinho,',
  ].filter((x, i, a) => x !== '' || (a[i - 1] !== ''));
  let y = H - 315;
  for (const par of linhas) {
    if (!par) { y -= 10; continue; }
    for (const l of quebra(par, L, 15, W - 140)) { pg.drawText(l, { x: 70, y, size: 15, font: L, color: TINTA }); y -= 22; }
  }
  pg.drawText('Papai Noel', { x: 70, y: y - 14, size: 30, font: L, color: VERM });
  const carta = await c.save();
  // ---------- Certificado (A4 deitado)
  const d = await PDFDocument.create(); d.registerFontkit(fontkit);
  const L2 = await d.embedFont(lora), P2 = await d.embedFont(pop);
  const w = 842, h = 595, q = d.addPage([w, h]); moldura(q, w, h);
  centro(q, 'CERTIFICADO OFICIAL DO POLO NORTE', P2, 16, h - 95, w, OURO);
  centro(q, menina ? 'Criança Especial do Natal' : 'Criança Especial do Natal', L2, 40, h - 160, w, VERM);
  centro(q, 'O Papai Noel certifica que', L2, 18, h - 215, w, TINTA);
  let tam = 54; while (P2.widthOfTextAtSize(nome, tam) > w - 160) tam -= 2;
  centro(q, nome, P2, tam, h - 290, w, VERM);
  q.drawLine({ start: { x: 180, y: h - 305 }, end: { x: w - 180, y: h - 305 }, thickness: 1, color: OURO });
  const motivo = org.length ? `por ter ${org[0].replace(/^(aprendeu|andou|largou|deu|dormiu|foi|ajudou|dividiu|fez|escreve)/, m => ({ aprendeu: 'aprendido', andou: 'andado', largou: 'largado', deu: 'dado', dormiu: 'dormido', foi: 'ido', ajudou: 'ajudado', dividiu: 'dividido', fez: 'feito', escreve: 'escrito' }[m]))} este ano,` : 'por ter sido uma criança tão querida este ano,';
  centro(q, motivo, L2, 18, h - 345, w, TINTA);
  centro(q, 'está na Lista das Crianças Especiais do Natal.', L2, 18, h - 372, w, TINTA);
  q.drawText('Papai Noel', { x: 140, y: 110, size: 30, font: L2, color: VERM });
  q.drawLine({ start: { x: 130, y: 100 }, end: { x: 330, y: 100 }, thickness: 1, color: OURO });
  q.drawText('Assinatura', { x: 195, y: 82, size: 11, font: L2, color: OURO });
  q.drawCircle({ x: w - 190, y: 125, size: 58, borderColor: VERM, borderWidth: 3, color: rgb(0.98, 0.9, 0.85) });
  const sel = ['POLO', 'NORTE', 'NATAL'];
  sel.forEach((t, i) => q.drawText(t, { x: w - 190 - P2.widthOfTextAtSize(t, 14) / 2, y: 140 - i * 20, size: 14, font: P2, color: VERM }));
  const cert = await d.save();
  return { carta, cert };
}
