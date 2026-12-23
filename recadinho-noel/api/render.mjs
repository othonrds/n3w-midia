// Monta o vídeo, a carta e o certificado de um pedido pago e devolve os arquivos ao Storage (URL assinada). Chamado pela função `noel` do Supabase.
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import ffmpegPath from 'ffmpeg-static';
import { renderVideo2, fazGet } from '../lib/render2.mjs';
import { gerarPdfs } from '../lib/pdfs.mjs';
import { roteiroVespera } from '../lib/vespera.mjs';
import { achaNome } from '../lib/nome.mjs';

const FN = 'https://cdtfglylekiyxdmrgbne.supabase.co/functions/v1/noel';
const FN2 = 'https://cdtfglylekiyxdmrgbne.supabase.co/functions/v1/noel-refazer';
const FN3 = 'https://cdtfglylekiyxdmrgbne.supabase.co/functions/v1/noel-confere';
const FN4 = 'https://cdtfglylekiyxdmrgbne.supabase.co/functions/v1/noel-vespera';
const FN5 = 'https://cdtfglylekiyxdmrgbne.supabase.co/functions/v1/noel-nome';
const ROOT = path.join(import.meta.dirname, '..', 'assets');
const chamar = async (corpo, fn = FN) => { const r = await fetch(fn, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch { /* */ } return { status: r.status, j, t }; };
async function sobe(url, buf, tipo) {
  const f = new FormData(); f.append('cacheControl', '3600'); f.append('', new Blob([buf], { type: tipo }));
  const r = await fetch(url, { method: 'PUT', headers: { 'x-upsert': 'true' }, body: f });
  if (!r.ok) throw new Error('upload ' + r.status + ' ' + (await r.text()).slice(0, 200));
}
// TRAVA: transcreve o áudio do vídeo montado e confere nome, quem mandou e idade. Se não bater, o vídeo NÃO sobe nem é entregue.
async function confereVideo({ arquivo, id, dados, falado, bin, tmp }) {
  const mp3 = path.join(tmp, 'conf.mp3');
  await promisify(execFile)(bin, ['-y', '-v', 'error', '-i', arquivo, '-vn', '-ac', '1', '-ar', '16000', '-b:a', '32k', mp3]);
  const audio = (await fs.readFile(mp3)).toString('base64');
  const r = await chamar({ id, audio, esperado: { nome: dados.nome, quem: dados.quem, idade: dados.idade, falado: !!falado } }, FN3);
  if (r.status !== 200 || !r.j) throw new Error('conferencia indisponivel: ' + r.status + ' ' + r.t.slice(0, 120));
  if (!r.j.ok) { const e = new Error('conferencia reprovou: ' + (r.j.falhas || []).join('; ')); e.transcricao = r.j.texto; throw e; }
  return r.j;
}
// Voz do nome: 1º a gravação que o pai ouviu e confirmou na página; sem ela, o Papai Noel lê o nome (a função confere a leitura); se não der, vale o nome da biblioteca.
const VOZ = /^https:\/\/cdtfglylekiyxdmrgbne\.supabase\.co\/storage\/v1\/object\/public\/wa-midia\/noel\/vozes\/cli\/[0-9a-f-]{36}\.mp3$/;
async function vozDoNome(ref, nome) {
  const pega = async corpo => { const r = await chamar(corpo, FN5).catch(() => null); return (r && r.j) || {}; };
  const daPronuncia = g => ({ vozNome: g.url, ...(VOZ.test(g.natal || '') ? { vozNatal: g.natal } : {}) });
  const g = await pega({ acao: 'ver', ref });
  if (VOZ.test(g.url || '')) return daPronuncia(g);
  for (const corpo of [{ acao: 'auto', nome }, { acao: 'escrito', nome, como: nome }]) {
    const a = await pega(corpo); if (!VOZ.test(a.url || '')) continue;
    // liga a leitura ao pedido: a conferência passa a conhecer essa pronúncia e a despedida também sai com o nome (feita em segundo plano, até ~12 s)
    const st = await chamar({ acao: 'status', ref }).catch(() => null), email = st && st.j && st.j.email;
    if (email && (await pega({ acao: 'usar', id: a.id, nome, email })).ok) for (let i = 0; i < 6; i++) {
      await new Promise(r => setTimeout(r, 2000));
      const v = await pega({ acao: 'ver', ref }); if (VOZ.test(v.natal || '')) return daPronuncia(v);
    }
    return { vozNome: a.url };
  }
  return {};
}
export const config = { maxDuration: 300 };
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'metodo' });
  const t0 = Date.now();
  const preparo = async () => {
    const nomes = JSON.parse(await fs.readFile(path.join(ROOT, 'nomes.json'), 'utf8'));
    const get = fazGet(ROOT, '/tmp/cache_noel');
    const bin = '/tmp/ffmpeg';
    try { await fs.access(bin); } catch { await fs.copyFile(ffmpegPath, bin); await fs.chmod(bin, 0o755); }
    return { nomes, get, bin };
  };
  // refazer/demo: monta só o vídeo novo de um pedido já entregue ou de uma combinação de demonstração (lista fixa na função noel-refazer)
  const rid = String((req.body && req.body.refazer) || '');
  if (rid) {
    if (!/^[A-Za-z0-9-]{3,30}$/.test(rid)) return res.status(400).json({ erro: 'id' });
    try {
      const ini = await chamar({ acao: 'ini', id: rid }, FN2);
      if (ini.status !== 200 || !ini.j) return res.status(200).json({ erro: 'ini', status: ini.status, t: ini.t.slice(0, 200) });
      const { nomes, get, bin } = await preparo();
      if (/^NO/.test(rid)) Object.assign(ini.j.dados, await vozDoNome(rid, ini.j.dados.nome));
      const tmp = '/tmp/x_' + rid;
      const v = await renderVideo2({ dados: ini.j.dados, nomes, get, ffmpeg: bin, tmp });
      const cf = await confereVideo({ arquivo: v.arquivo, id: rid, dados: ini.j.dados, falado: v.nomeNaBiblioteca, bin, tmp });
      v.conferencia.push({ k: 'transcricao', ok: true, ditos: cf.ditos, idades: cf.idades, texto: cf.texto });
      await sobe(ini.j.up.video, await fs.readFile(v.arquivo), 'video/mp4');
      await fs.rm(tmp, { recursive: true, force: true });
      const fim = await chamar({ acao: 'fim', id: rid, duracao: v.duracao, conferencia: v.conferencia, seg: Math.round((Date.now() - t0) / 1000) }, FN2);
      return res.status(200).json({ ok: true, duracao: v.duracao, conferencia: v.conferencia, fim: fim.j });
    } catch (e) {
      console.error('refazer', rid, e);
      await chamar({ acao: 'fim', id: rid, erro: (String(e && e.message || e) + (e && e.transcricao ? ' | TRANSCRICAO: ' + e.transcricao : '')).slice(0, 1800) }, FN2).catch(() => {});
      return res.status(500).json({ erro: String(e && e.message || e).slice(0, 300) });
    }
  }
  // Vídeo da Véspera de Natal (bônus de quem indicou): a função noel-vespera só libera para quem ganhou o bônus; confere o nome pela transcrição antes de entregar
  const vref = String((req.body && req.body.vespera) || '');
  if (vref) {
    if (!/^NO[0-9A-F]{10}$/.test(vref)) return res.status(400).json({ erro: 'ref' });
    const tmp = '/tmp/v_' + vref;
    try {
      const ini = await chamar({ acao: 'ini', ref: vref }, FN4);
      if (ini.status !== 200 || !ini.j || !ini.j.up) return res.status(200).json({ erro: 'ini', status: ini.status, t: ini.t.slice(0, 200) });
      const { nomes, get, bin } = await preparo();
      await fs.mkdir(tmp, { recursive: true });
      const v = await renderVideo2({ dados: ini.j.dados, nomes, get, ffmpeg: bin, tmp, roteiro: roteiroVespera });
      const mp3 = path.join(tmp, 'conf.mp3');
      await promisify(execFile)(bin, ['-y', '-v', 'error', '-i', v.arquivo, '-vn', '-ac', '1', '-ar', '16000', '-b:a', '32k', mp3]);
      const cf = await chamar({ acao: 'confere', ref: vref, falado: v.nomeNaBiblioteca, audio: (await fs.readFile(mp3)).toString('base64') }, FN4);
      if (!cf.j || !cf.j.ok) throw new Error('conferencia reprovou: ' + cf.t.slice(0, 300));
      await sobe(ini.j.up, await fs.readFile(v.arquivo), 'video/mp4');
      const fim = await chamar({ acao: 'fim', ref: vref, duracao: v.duracao }, FN4);
      await fs.rm(tmp, { recursive: true, force: true });
      return res.status(200).json({ ok: true, duracao: v.duracao, texto: cf.j.texto, fim: fim.j });
    } catch (e) {
      console.error('vespera', vref, e);
      await fs.rm(tmp, { recursive: true, force: true }).catch(() => {});
      return res.status(500).json({ erro: String(e && e.message || e).slice(0, 300) });
    }
  }
  const ref = String((req.body && req.body.ref) || '');
  if (!/^NO[0-9A-F]{10}$/.test(ref)) return res.status(400).json({ erro: 'ref' });
  try {
    const ini = await chamar({ acao: 'render_ini', ref });
    if (ini.status !== 200 || !ini.j) return res.status(200).json({ erro: 'ini', status: ini.status, t: ini.t.slice(0, 200) });
    if (ini.j.ja) return res.status(200).json({ ja: true });
    const { dados, up } = ini.j;
    const { nomes, get, bin } = await preparo();
    Object.assign(dados, await vozDoNome(ref, dados.nome));
    if (!dados.vozNome && !achaNome(dados.nome, nomes)) throw new Error('sem a voz do nome da criança: não monta vídeo sem o nome falado');
    const tmp = '/tmp/r_' + ref;
    await fs.mkdir(tmp, { recursive: true });
    const v = await renderVideo2({ dados, nomes, get, ffmpeg: bin, tmp });
    const cf = await confereVideo({ arquivo: v.arquivo, id: ref, dados, falado: v.nomeNaBiblioteca, bin, tmp });
    if (/amiguinh/i.test(cf.texto || '')) throw new Error('o vídeo falou "amiguinho" no lugar do nome');
    const pdfs = await gerarPdfs({ dados, get });
    await sobe(up.video, await fs.readFile(v.arquivo), 'video/mp4');
    await sobe(up.carta, Buffer.from(pdfs.carta), 'application/pdf');
    await sobe(up.cert, Buffer.from(pdfs.cert), 'application/pdf');
    const fim = await chamar({ acao: 'render_fim', ref });
    // planos do teste de preço com mais de uma criança: garante os vales e o e-mail com os links (a função só age nesses pedidos)
    await chamar({ acao: 'vales', ref }, FN + '-planos').catch(() => {});
    // pós-venda: libera o vídeo extra de quem indicou (se este pedido veio de indicação) e agenda os e-mails de indicação e de reação
    await chamar({ acao: 'posvenda', ref }, FN + '-planos').catch(() => {});
    // quem indicou ganha o Vídeo da Véspera: dispara a montagem dele em outra chamada (não espera terminar)
    if (/^NO[0-9A-F]{10}$/.test(String(dados.ind || ''))) {
      const host = req.headers['x-forwarded-host'] || req.headers.host;
      const ac = new AbortController(); setTimeout(() => ac.abort(), 2500);
      await fetch('https://' + host + '/api/render', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ vespera: dados.ind }), signal: ac.signal }).catch(() => {});
    }
    // compra pelo servidor para o pixel próprio do Noel (a função noel segue mandando para o pixel antigo)
    await chamar({ ref }, FN + '-capi').catch(() => {});
    await fs.rm(tmp, { recursive: true, force: true });
    return res.status(200).json({ ok: true, seg: Math.round((Date.now() - t0) / 1000), duracao: v.duracao, nomeNaBiblioteca: v.nomeNaBiblioteca, fim: fim.j });
  } catch (e) {
    console.error('render', ref, e);
    let dbg = {};
    try { dbg = { cwd: process.cwd(), ls: await fs.readdir(process.cwd()), dir: import.meta.dirname, lsDir: await fs.readdir(path.join(import.meta.dirname, '..')) }; } catch { /* */ }
    return res.status(500).json({ erro: String(e && e.message || e).slice(0, 300), dbg });
  }
}
