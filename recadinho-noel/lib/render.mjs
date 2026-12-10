// Monta o vídeo do Recadinho do Noel juntando os trechos prontos com os áudios do pedido.
// get(path) -> caminho local do arquivo (baixa e guarda em cache quando preciso).
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { roteiro } from './roteiro.mjs';

const W = 720, H = 1280, FPS = 30;
const VENC = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-r', String(FPS)];
const AENC = ['-c:a', 'aac', '-ar', '44100', '-ac', '2', '-b:a', '128k'];

function run(bin, args) {
  return new Promise((ok, fail) => {
    const p = spawn(bin, args); let err = '';
    p.stderr.on('data', d => { err += d; if (err.length > 20000) err = err.slice(-8000); });
    p.on('close', c => c === 0 ? ok() : fail(new Error('ffmpeg ' + c + ': ' + err.slice(-1500))));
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
const esc = t => t.replace(/\\/g, '\\\\').replace(/'/g, "\u2019").replace(/:/g, '\\:').replace(/%/g, '\\%');

export async function renderVideo({ dados, nomes, get, ffmpeg = 'ffmpeg', ffprobe = 'ffprobe', tmp }) {
  FF = ffmpeg;
  const { seg, nomeNaBiblioteca } = roteiro(dados, nomes);
  await fs.mkdir(tmp, { recursive: true });
  const fonte = await get('f/poppins-b.ttf');
  const partes = [];
  for (let k = 0; k < seg.length; k++) {
    const s = seg[k]; const out = path.join(tmp, `p${k}.ts`);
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
    if (s.texto) {
      const t = esc(s.texto);
      const fs_ = s.fim ? 64 : 58;
      vf += `,drawtext=fontfile='${fonte}':text='${t}':fontsize=${fs_}:fontcolor=white:borderw=3:bordercolor=0x7a1010:x=(w-text_w)/2:y=h*0.80:alpha='min(1,t/0.6)'`;
    }
    vf += `,fade=in:st=0:d=0.25,fps=${FPS},format=yuv420p[v]`;
    const ach = auds.map((_, i) => `[${i + 1}:a]aresample=44100,aformat=channel_layouts=stereo,apad=pad_dur=0.3[a${i}]`).join(';');
    const af = `${ach};${auds.map((_, i) => `[a${i}]`).join('')}concat=n=${auds.length}:v=0:a=1,adelay=200|200,apad=whole_dur=${total.toFixed(2)}[a]`;
    args.push('-filter_complex', `${vf};${af}`, '-map', '[v]', '-map', '[a]', '-t', total.toFixed(2), ...VENC, ...AENC, '-f', 'mpegts', out);
    await run(ffmpeg, args);
    partes.push(out);
  }
  const final = path.join(tmp, 'recadinho.mp4');
  await run(ffmpeg, ['-y', '-v', 'error', '-i', 'concat:' + partes.join('|'), '-c', 'copy', '-bsf:a', 'aac_adtstoasc', '-movflags', '+faststart', final]);
  return { arquivo: final, nomeNaBiblioteca, duracao: await dur(ffprobe, final) };
}
