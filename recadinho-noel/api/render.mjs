// Monta o vídeo, a carta e o certificado de um pedido pago e devolve os arquivos ao Storage (URL assinada). Chamado pela função `noel` do Supabase.
import fs from 'node:fs/promises';
import path from 'node:path';
import ffmpegPath from 'ffmpeg-static';
import { renderVideo } from '../lib/render.mjs';
import { gerarPdfs } from '../lib/pdfs.mjs';

const FN = 'https://cdtfglylekiyxdmrgbne.supabase.co/functions/v1/noel';
const ROOT = path.join(import.meta.dirname, '..', 'assets');
const chamar = async (corpo) => { const r = await fetch(FN, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch { /* */ } return { status: r.status, j, t }; };
async function sobe(url, buf, tipo) {
  const f = new FormData(); f.append('cacheControl', '3600'); f.append('', new Blob([buf], { type: tipo }));
  const r = await fetch(url, { method: 'PUT', headers: { 'x-upsert': 'true' }, body: f });
  if (!r.ok) throw new Error('upload ' + r.status + ' ' + (await r.text()).slice(0, 200));
}
export const config = { maxDuration: 300 };
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'metodo' });
  const ref = String((req.body && req.body.ref) || '');
  if (!/^NO[0-9A-F]{10}$/.test(ref)) return res.status(400).json({ erro: 'ref' });
  const t0 = Date.now();
  try {
    const ini = await chamar({ acao: 'render_ini', ref });
    if (ini.status !== 200 || !ini.j) return res.status(200).json({ erro: 'ini', status: ini.status, t: ini.t.slice(0, 200) });
    if (ini.j.ja) return res.status(200).json({ ja: true });
    const { dados, up } = ini.j;
    const nomes = JSON.parse(await fs.readFile(path.join(ROOT, 'nomes.json'), 'utf8'));
    const get = async (p) => path.join(ROOT, p);
    const tmp = '/tmp/r_' + ref;
    await fs.mkdir(tmp, { recursive: true });
    const bin = '/tmp/ffmpeg';
    try { await fs.access(bin); } catch { await fs.copyFile(ffmpegPath, bin); await fs.chmod(bin, 0o755); }
    const v = await renderVideo({ dados, nomes, get, ffmpeg: bin, ffprobe: bin, tmp });
    const pdfs = await gerarPdfs({ dados, get });
    await sobe(up.video, await fs.readFile(v.arquivo), 'video/mp4');
    await sobe(up.carta, Buffer.from(pdfs.carta), 'application/pdf');
    await sobe(up.cert, Buffer.from(pdfs.cert), 'application/pdf');
    const fim = await chamar({ acao: 'render_fim', ref });
    await fs.rm(tmp, { recursive: true, force: true });
    return res.status(200).json({ ok: true, seg: Math.round((Date.now() - t0) / 1000), duracao: v.duracao, nomeNaBiblioteca: v.nomeNaBiblioteca, fim: fim.j });
  } catch (e) {
    console.error('render', ref, e);
    let dbg = {};
    try { dbg = { cwd: process.cwd(), ls: await fs.readdir(process.cwd()), dir: import.meta.dirname, lsDir: await fs.readdir(path.join(import.meta.dirname, '..')) }; } catch { /* */ }
    return res.status(500).json({ erro: String(e && e.message || e).slice(0, 300), dbg });
  }
}
