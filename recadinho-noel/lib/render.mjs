// Monta o vídeo do Recadinho do Noel juntando os trechos prontos com os áudios do pedido.
// get(path) -> caminho local do arquivo (baixa e guarda em cache quando preciso).
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { roteiro } from './roteiro.mjs';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';

const W = 720, H = 1280, FPS = 30;
const VENC = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-r', String(FPS)];
const AENC = ['-c:a', 'aac', '-ar', '44100', '-ac', '2', '-b:a', '128k'];

function run(bin, args) {
  return new Promise((ok, fail) => {
    const p = spawn(bin, args); let err = '';
    p.stderr.on('data', d => { err += d; if (err.length > 20000) err = err.slice(-8000); });
    p.on('close', (c, sg) => c === 0 ? ok() : fail(new Error('ffmpeg ' + c + ' ' + sg + ': ' + err.slice(-1500))));
  });
}
let FF = 'ffmpeg';
async function dur(_, f) {
  return new Promise((ok, fail) => {
    const p = spawn(FF, ['-hide_banner', '-i', f]); let o = '';
    p.stderr.on('data', d => o += d);
    p.on('close', () => { const m = o.match(/Duration: (\d+):(\d+):([\d.]+)/); ok(m ? (+m[1]) * 3600 + (+m[2]) * 60 + parseFloat(m[3]) : 0); });
    p.on('error', fail);
  });
}
let FONTE_OK = false;
async function textoPng(texto, tam, arq, fonte) {
  if (!FONTE_OK) { GlobalFonts.registerFromPath(fonte, 'PoppinsB'); FONTE_OK = true; }
  const c = createCanvas(W, H), x = c.getContext('2d');
  x.font = `${tam}px PoppinsB`; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.lineJoin = 'round'; x.lineWidth = 8; x.strokeStyle = '#7a1010'; x.fillStyle = '#ffffff';
  let t = texto; while (x.measureText(t).width > W - 60 && tam > 30) { tam -= 4; x.font = `${tam}px PoppinsB`; }
  x.strokeText(t, W / 2, H * 0.80 + tam); x.fillText(t, W / 2, H * 0.80 + tam);
  await fs.writeFile(arq, c.toBuffer('image/png'));
}
const esc = t => t.replace(/\\/g, '\\\\').replace(/'/g, "\u2019").replace(/:/g, '\\:').replace(/%/g, '\\%');

export async function renderVideo({ dados, nomes, get, ffmpeg = 'ffmpeg', ffprobe = 'ffprobe', tmp }) {
  FF = ffmpeg;
  const { seg, nomeNaBiblioteca } = roteiro(dados, nomes);
  await fs.mkdir(tmp, { recursive: true });
  const fonte = await get('f/poppins-b.ttf');
  const partes = [];
  for (let k = 0; k < seg.length; k++) {
    const s = seg[k]; const out = path.join(tmp, `p${k}.mkv`);
    if (s.clip) { partes.push(await get(s.clip)); continue; }
    const auds = []; for (const a of s.audio) auds.push(await get(a));
    let total = 0; for (const a of auds) total += await dur(ffprobe, a) + 0.3;
    total += 0.4;
    const args = ['-y', '-v', 'error'];
    if (s.img) args.push('-loop', '1', '-framerate', String(FPS), '-t', total.toFixed(2), '-i', await get(s.img));
    else args.push('-ss', String(s.off || 0), '-stream_loop', '-1', '-i', await get(s.idle));
    for (const a of auds) args.push('-i', a);
    let vf;
    if (s.img) {
      // zoom lento: recorta uma janela 720x1280 que desce suavemente na imagem 864x1536
      vf = `[0:v]scale=864:1536,crop=${W}:${H}:x='(iw-${W})/2*(1+0.6*t/${total.toFixed(2)})/1.6':y='(ih-${H})*(t/${total.toFixed(2)})',setsar=1`;
    } else vf = `[0:v]scale=${W}:${H},setsar=1,trim=duration=${total.toFixed(2)},setpts=PTS-STARTPTS`;
    let ovIn = null;
    if (s.texto) {
      const png = path.join(tmp, `t${k}.png`);
      await textoPng(s.texto, s.fim ? 64 : 58, png, fonte);
      args.push('-loop', '1', '-framerate', String(FPS), '-t', total.toFixed(2), '-i', png);
      ovIn = 1 + auds.length;
      vf = `${vf}[bg];[${ovIn}:v]format=rgba,fade=in:st=0:d=0.6:alpha=1[ov];[bg][ov]overlay=0:0:format=auto`;
    }
    vf += `,fade=in:st=0:d=0.25,fps=${FPS},format=yuv420p[v]`;
    const ach = auds.map((_, i) => `[${i + 1}:a]aresample=44100,aformat=channel_layouts=stereo,apad=pad_dur=0.3[a${i}]`).join(';');
    const af = `${ach};${auds.map((_, i) => `[a${i}]`).join('')}concat=n=${auds.length}:v=0:a=1,adelay=200|200,apad=whole_dur=${total.toFixed(2)}[a]`;
    args.push('-filter_complex', `${vf};${af}`, '-map', '[v]', '-map', '[a]', '-t', total.toFixed(2), ...VENC, ...AENC, '-f', 'matroska', out);
    try { await run(ffmpeg, args); } catch (e) { e.message += ' ARGS ' + JSON.stringify(args); throw e; }
    partes.push(out);
  }
  const final = path.join(tmp, 'recadinho.mp4');
  const lista = path.join(tmp, 'lista.txt');
  await fs.writeFile(lista, partes.map(p => `file '${p.replace(/'/g, "'\\''")}'`).join('\n'));
  await run(ffmpeg, ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy', '-movflags', '+faststart', final]);
  return { arquivo: final, nomeNaBiblioteca, duracao: await dur(ffprobe, final) };
}
