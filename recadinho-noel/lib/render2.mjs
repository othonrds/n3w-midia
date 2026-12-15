// Montagem v2 do vídeo de entrega: clipes com boca sincronizada (áudio do próprio clipe) + cenas sem boca com a voz por cima.
// get(caminho|url) -> arquivo local (baixa e guarda em cache).
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { roteiro2 } from './roteiro2.mjs';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';

const W = 720, H = 1280, FPS = 30;
const VENC = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-r', String(FPS)];
const AENC = ['-c:a', 'aac', '-ar', '44100', '-ac', '2', '-b:a', '128k'];
let FF = 'ffmpeg';
function run(args) {
  return new Promise((ok, fail) => {
    const p = spawn(FF, args); let err = '';
    p.stderr.on('data', d => { err += d; if (err.length > 20000) err = err.slice(-8000); });
    p.on('close', (c, sg) => c === 0 ? ok(err) : fail(new Error('ffmpeg ' + c + ' ' + sg + ': ' + err.slice(-1500))));
  });
}
function info(f) {
  return new Promise((ok, fail) => {
    const p = spawn(FF, ['-hide_banner', '-i', f]); let o = '';
    p.stderr.on('data', d => o += d);
    p.on('close', () => { const m = o.match(/Duration: (\d+):(\d+):([\d.]+)/); ok({ dur: m ? (+m[1]) * 3600 + (+m[2]) * 60 + parseFloat(m[3]) : 0, audio: /Audio:/.test(o) }); });
    p.on('error', fail);
  });
}
let FONTE_OK = false;
function fonteOk(fonte) { if (!FONTE_OK) { GlobalFonts.registerFromPath(fonte, 'PoppinsB'); FONTE_OK = true; } }
async function textoPng(texto, tam, arq, fonte, { y = 0.80, cor = '#ffffff', borda = '#7a1010' } = {}) {
  fonteOk(fonte);
  const c = createCanvas(W, H), x = c.getContext('2d');
  x.font = `${tam}px PoppinsB`; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  while (x.measureText(texto).width > W - 80 && tam > 28) { tam -= 4; x.font = `${tam}px PoppinsB`; }
  x.lineJoin = 'round'; x.lineWidth = 8;
  if (borda) { x.strokeStyle = borda; x.strokeText(texto, W / 2, H * y + tam); }
  x.fillStyle = cor; x.fillText(texto, W / 2, H * y + tam);
  await fs.writeFile(arq, c.toBuffer('image/png'));
}
async function blocoPng(titulo, texto, arq, fonte) {
  fonteOk(fonte);
  const c = createCanvas(W, H), x = c.getContext('2d');
  let tam = 44; x.textAlign = 'center';
  const quebra = () => { x.font = `${tam}px PoppinsB`; const ls = []; let l = ''; for (const p of texto.split(/\s+/)) { const t = l ? l + ' ' + p : p; if (x.measureText(t).width > W - 150 && l) { ls.push(l); l = p; } else l = t; } if (l) ls.push(l); return ls; };
  let ls = quebra(); while (ls.length > 7 && tam > 26) { tam -= 4; ls = quebra(); }
  const alt = ls.length * tam * 1.35 + 150, y0 = (H - alt) / 2;
  x.fillStyle = 'rgba(255,248,235,0.94)'; x.beginPath(); x.roundRect(50, y0, W - 100, alt, 28); x.fill();
  x.strokeStyle = '#b8892b'; x.lineWidth = 4; x.stroke();
  x.fillStyle = '#8a1414'; x.font = '34px PoppinsB'; x.fillText(titulo, W / 2, y0 + 62);
  x.fillStyle = '#3a2a1a'; x.font = `${tam}px PoppinsB`;
  ls.forEach((l, i) => x.fillText(l, W / 2, y0 + 120 + tam + i * tam * 1.35));
  await fs.writeFile(arq, c.toBuffer('image/png'));
}

export async function renderVideo2({ dados, nomes, get, ffmpeg = 'ffmpeg', tmp, clipes, roteiro }) {
  FF = ffmpeg;
  const { seg, nomeNaBiblioteca } = (roteiro || roteiro2)(dados, nomes, clipes);
  await fs.mkdir(tmp, { recursive: true });
  const fonte = await get('f/poppins-b.ttf');
  const partes = []; const conf = [];
  for (let k = 0; k < seg.length; k++) {
    const s = seg[k]; const out = path.join(tmp, `p${k}.mkv`);
    const args = ['-y', '-v', 'error'];
    let total, vf, af, nIn = 1;
    if (s.clip) {
      // clipe com boca gerada a partir do áudio: usa o áudio do próprio clipe (sincronia por construção)
      const f = await get(s.clip); const i = await info(f);
      const ini = s.ini || 0;
      total = Math.min(s.t || 99, i.dur) - ini;
      if (ini) args.push('-ss', ini.toFixed(2));
      args.push('-t', total.toFixed(2), '-i', f);
      vf = `[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},setsar=1,fps=${FPS}`;
      if (!i.audio) throw new Error('clipe sem audio: ' + s.clip);
      af = `[0:a]aresample=44100,aformat=channel_layouts=stereo,afade=t=in:d=0.04,afade=t=out:st=${(total - 0.08).toFixed(2)}:d=0.08,volume=${s.vol || 0}dB,apad=whole_dur=${total.toFixed(2)}[a]`;
      conf.push({ k, tipo: 'boca do proprio audio', dur: +total.toFixed(2) });
    } else {
      const auds = []; for (const a of (s.audio || [])) auds.push(await get(a));
      total = 0; for (const a of auds) total += (await info(a)).dur + 0.3;
      total += auds.length ? 0.4 + (s.cauda || 0) : (s.silencio || 1.5);
      args.push('-loop', '1', '-framerate', String(FPS), '-t', total.toFixed(2), '-i', await get(s.img));
      for (const a of auds) args.push('-i', a);
      nIn = 1 + auds.length;
      const T = total.toFixed(2);
      if (s.fixo) vf = `[0:v]scale=${W}:${H},setsar=1`;
      else vf = `[0:v]scale=864:1536,crop=${W}:${H}:x='(iw-${W})/2*(1+0.6*t/${T})/1.6':y='(ih-${H})*(${s.sobe ? `1-t/${T}` : `t/${T}`})',setsar=1`;
      if (auds.length) {
        const ach = auds.map((_, i) => `[${i + 1}:a]aresample=44100,aformat=channel_layouts=stereo,apad=pad_dur=0.3[a${i}]`).join(';');
        af = `${ach};${auds.map((_, i) => `[a${i}]`).join('')}concat=n=${auds.length}:v=0:a=1,adelay=200|200,apad=whole_dur=${T}[a]`;
      } else { args.push('-f', 'lavfi', '-t', T, '-i', 'anullsrc=r=44100:cl=stereo'); af = `[${nIn}:a]anull[a]`; nIn++; }
      conf.push({ k, tipo: 'cena sem boca', dur: +total.toFixed(2) });
    }
    if (s.texto || s.bloco) {
      const png = path.join(tmp, `t${k}.png`);
      if (s.bloco) await blocoPng(s.titulo || '', s.bloco, png, fonte);
      else await textoPng(s.texto, s.fim ? 60 : 58, png, fonte, { y: s.texY || 0.80, cor: s.cor || '#ffffff', borda: s.cor ? null : '#7a1010' });
      args.push('-loop', '1', '-framerate', String(FPS), '-t', total.toFixed(2), '-i', png);
      vf = `${vf}[bg];[${nIn}:v]format=rgba,fade=in:st=${s.fim && s.clip ? 0.2 : 0.3}:d=0.6:alpha=1[ov];[bg][ov]overlay=0:0:format=auto`;
    }
    vf += `,fade=in:st=0:d=${s.clip ? 0.12 : 0.3}${s.fim ? `,fade=out:st=${(total - 0.5).toFixed(2)}:d=0.5` : ''},fps=${FPS},format=yuv420p[v]`;
    args.push('-filter_complex', `${vf};${af}`, '-map', '[v]', '-map', '[a]', '-t', total.toFixed(2), ...VENC, ...AENC, '-f', 'matroska', out);
    try { await run(args); } catch (e) { e.message += ' ARGS ' + JSON.stringify(args).slice(0, 1500); throw e; }
    partes.push(out);
  }
  const final = path.join(tmp, 'recadinho.mp4');
  const lista = path.join(tmp, 'lista.txt');
  await fs.writeFile(lista, partes.map(p => `file '${p.replace(/'/g, "'\\''")}'`).join('\n'));
  await run(['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy', '-movflags', '+faststart', final]);
  return { arquivo: final, nomeNaBiblioteca, duracao: (await info(final)).dur, conferencia: conf };
}
// get que aceita caminho de assets ou URL (baixa uma vez para o cache)
export function fazGet(root, cache) {
  return async (p) => {
    if (!/^https?:/.test(p)) return path.join(root, p);
    const nome = p.replace(/^https?:\/\//, '').replace(/[^a-zA-Z0-9._-]+/g, '_').slice(-140);
    const arq = path.join(cache, nome);
    try { const st = await fs.stat(arq); if (st.size > 500) return arq; } catch { /* baixa */ }
    await fs.mkdir(cache, { recursive: true });
    const r = await fetch(p); if (!r.ok) throw new Error('baixar ' + r.status + ' ' + p.slice(-60));
    const tmpArq = arq + '.' + process.pid + '.' + Date.now() + '.tmp';
    await fs.writeFile(tmpArq, Buffer.from(await r.arrayBuffer()));
    await fs.rename(tmpArq, arq); // troca atômica: outra montagem nunca lê arquivo pela metade
    return arq;
  };
}
