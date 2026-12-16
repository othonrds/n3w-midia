// N3w Meta — conector MCP próprio para a Meta Marketing API (substitui o Windsor).
// Roda como Cloudflare Worker. Protocolo: MCP Streamable HTTP (JSON-RPC 2.0, sem estado).
//
// Segredos (wrangler secret put …  ou painel Cloudflare > Worker > Settings > Variables):
//   META_TOKEN     token de System User (não expira) com ads_management, ads_read, business_management
//   CONNECTOR_KEY  chave longa aleatória; a URL do conector fica  https://<worker>/mcp/<CONNECTOR_KEY>
// Variáveis (wrangler.toml):
//   GRAPH_VERSION  versão fixada da Graph API (trocar só aqui quando a Meta lançar nova)
//   AD_ACCOUNT_ID  conta padrão (sem "act_")
//   PAGE_ID        página padrão dos anúncios
//
// REGRA INQUEBRÁVEL: nada é ativado e nenhum orçamento sobe sem autorização humana.
// Tudo nasce PAUSADO. Ativar ou aumentar orçamento exige o campo `autorizacao_humana`
// com a frase de autorização do Othon, que fica registrada no log da resposta.

const SERVER_INFO = { name: "n3w-meta", version: "0.6.2" };
const PROTOCOL_VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];

// ---------------------------------------------------------------- Graph API

class MetaError extends Error {
  constructor(status, body) {
    const e = (body && body.error) || {};
    super(e.error_user_msg || e.message || `HTTP ${status}`);
    this.status = status;
    this.code = e.code;
    this.subcode = e.error_subcode;
    this.title = e.error_user_title;
    this.fbtrace = e.fbtrace_id;
    this.transient = e.is_transient;
  }
  toJSON() {
    return { erro: this.message, titulo: this.title, code: this.code, subcode: this.subcode, http: this.status, fbtrace_id: this.fbtrace };
  }
}

// Códigos de limite/erro temporário da Meta que valem nova tentativa.
const RETRY_CODES = new Set([1, 2, 4, 17, 32, 341, 613, 80000, 80003, 80004, 80014]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function usageFrom(headers) {
  const out = {};
  for (const h of ["x-business-use-case-usage", "x-ad-account-usage", "x-app-usage"]) {
    const v = headers.get(h);
    if (v) { try { out[h] = JSON.parse(v); } catch { out[h] = v; } }
  }
  return out;
}

function encodeParams(params) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params || {})) {
    if (v === undefined || v === null) continue;
    p.set(k, typeof v === "object" ? JSON.stringify(v) : String(v));
  }
  return p;
}

// Token da Página (cache curto): necessário para moderar comentários de posts de anúncio
// (conta do Instagram "criada pela Página", sem Instagram vinculado). Nunca é exposto.
const _pageTok = {};
async function tokenDaPagina(env, pageId) {
  const id = pageId || env.PAGE_ID; const c = _pageTok[id];
  if (c && c.exp > Date.now()) return c.t;
  const r = await graph(env, "GET", id, { fields: "access_token" });
  if (!r.access_token) throw new Error("sem token da Página " + id);
  _pageTok[id] = { t: r.access_token, exp: Date.now() + 30 * 60 * 1000 };
  return r.access_token;
}
// Tenta com o token do sistema; se a Meta exigir token da Página (#10/#190/#200), repete com ele.
async function graphComoPagina(env, method, path, params, pageId) {
  try { return await graph(env, method, path, params); }
  catch (e) {
    if (![10, 190, 200].includes(e.code)) throw e;
    return graph(env, method, path, params, { token: await tokenDaPagina(env, pageId) });
  }
}

async function graph(env, method, path, params = {}, ctx = {}) {
  const base = `https://graph.facebook.com/${env.GRAPH_VERSION}/${path.replace(/^\//, "")}`;
  const body = encodeParams(params);
  const headers = { Authorization: `Bearer ${ctx.token || env.META_TOKEN}` };
  let url = base, init = { method, headers };
  if (method === "GET") url = `${base}?${body}`;
  else { init.body = body; headers["Content-Type"] = "application/x-www-form-urlencoded"; }

  let last;
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, init);
    ctx.usage = usageFrom(res.headers);
    let json;
    try { json = await res.json(); } catch { json = {}; }
    if (res.ok && !json.error) return json;
    last = new MetaError(res.status, json);
    const retry = res.status >= 500 || RETRY_CODES.has(last.code) || last.transient;
    // Escritas só repetem em erro de limite (não duplicar criação após 5xx ambíguo).
    if (!retry || (method !== "GET" && !RETRY_CODES.has(last.code))) break;
    await sleep(Math.min(8000, 800 * 2 ** attempt) + Math.random() * 300);
  }
  throw last;
}

async function graphAll(env, path, params, limit = 200) {
  const out = [];
  let after;
  while (out.length < limit) {
    const r = await graph(env, "GET", path, { ...params, limit: Math.min(100, limit - out.length), after });
    out.push(...(r.data || []));
    after = r.paging && r.paging.cursors && r.paging.next ? r.paging.cursors.after : null;
    if (!after) break;
  }
  return out;
}

const act = (env, a) => `act_${String(a || env.AD_ACCOUNT_ID).replace(/^act_/, "")}`;

// ---------------------------------------------------------------- Regras de segurança

function exigeAutorizacao(args, oque) {
  const a = (args.autorizacao_humana || "").trim();
  if (a.length < 3) {
    throw new Error(`Bloqueado: ${oque} exige autorização humana. Peça ao Othon e repita a chamada com "autorizacao_humana" contendo a frase exata dele.`);
  }
  return a;
}


// ---------------------------------------------------------------- Trava de aumento de orçamento (02/12/2026)
// Incidente: C1 tarô 138 -> 898 sem ordem do Othon. Regras:
//  - objeto que nunca gastou (montagem de CBO nova): livre (só exige autorizacao_humana, como antes);
//  - aumento acima de 20% (+0,5% de folga para arredondamento) ou 2º aumento no mesmo dia de Brasília:
//    recusado, salvo aumento_brusco_confirmado com frase que cite o valor novo ou o nome/id do objeto.
//  - se a consulta de histórico falhar, NÃO trava a operação: segue e anota.
const LIMITE_AUMENTO = 1.205;

async function nivelDe(env, id) {
  try { const r = await graph(env, "GET", id, { metadata: 1, fields: "id" }); return (r.metadata && r.metadata.type) || ""; } catch { return ""; }
}


// ---------------------------------------------------------------- ATRIBUIÇÃO 1 DIA (regra fixa do Othon, 08/12/2026 20:28 BRT)
// Todo conjunto NOVO nasce com janela de 1 dia após o clique. Conjuntos criados antes do corte são legado e não são tocados.
const ATRIB_1D = [{ event_type: "CLICK_THROUGH", window_days: 1 }];
const ATRIB_CORTE = Date.parse("2026-12-08T23:28:00Z");
function atribuicaoOk(spec) {
  const l = Array.isArray(spec) ? spec : [];
  const clicks = l.filter((x) => x && x.event_type === "CLICK_THROUGH");
  return clicks.length > 0 && clicks.every((x) => Number(x.window_days) === 1);
}
function descAtrib(spec) {
  return (Array.isArray(spec) && spec.length ? spec.map((x) => `${x.event_type} ${x.window_days}d`).join(" + ") : "padrão da Meta (7 dias)");
}
async function gravarAtrib1d(env, adsetIds) {
  const out = [];
  for (const id of adsetIds) {
    try {
      for (let t = 0; ; t++) {
        try { await graph(env, "POST", id, { attribution_spec: ATRIB_1D }); break; }
        catch (e) { if (t < 2 && e instanceof MetaError && e.code === 613) { await new Promise((r) => setTimeout(r, 31000)); continue; } throw e; }
      }
      const g = await graph(env, "GET", id, { fields: "attribution_spec" });
      out.push({ conjunto: id, ok: atribuicaoOk(g.attribution_spec), atribuicao: descAtrib(g.attribution_spec) });
    } catch (e) { out.push({ conjunto: id, ok: false, erro: e instanceof MetaError ? e.toJSON() : String(e.message) }); }
  }
  return out;
}
// Fecha na falha: descobre o tipo testando campos (a v26 não devolve metadata.type). Se nada der certo, lança erro e a trava recusa.
async function conjuntosDe(env, id) {
  const F = "id,name,created_time,attribution_spec";
  try { const c = await graph(env, "GET", id, { fields: F + ",campaign_id" }); if (c && c.campaign_id) return [c]; } catch {}
  try { const ad = await graph(env, "GET", id, { fields: "adset_id" }); if (ad && ad.adset_id) return [await graph(env, "GET", ad.adset_id, { fields: F })]; } catch {}
  try { const c = await graph(env, "GET", id, { fields: "objective" }); if (c && c.objective) return graphAll(env, `${id}/adsets`, { fields: F }, 500); } catch {}
  throw new Error("não consegui identificar o objeto nem ler a atribuição (tente de novo em 1 min)");
}
// Trava: recusa ativar objeto que tenha conjunto novo (criado após o corte) com atribuição diferente de 1 dia de clique.
async function travaAtribuicao(env, ids) {
  const ruins = [];
  for (const id of ids) {
    let cs = [];
    try { cs = await conjuntosDe(env, id); } catch (e) { ruins.push({ objeto: id, erro: "não consegui ler a atribuição: " + String(e.message) }); continue; }
    for (const c of cs) {
      if (Date.parse(c.created_time) >= ATRIB_CORTE && !atribuicaoOk(c.attribution_spec)) ruins.push({ objeto: id, conjunto: c.id, nome: c.name, atribuicao: descAtrib(c.attribution_spec) });
    }
  }
  return ruins;
}

// ---------------------------------------------------------------- REGRAS INQUEBRÁVEIS (Othon 15/12/2026)
// Todo conjunto: otimiza para COMPRA (OFFSITE_CONVERSIONS + PURCHASE, nunca conversa), pixel de um produto da tabela
// regras_produto (Supabase), página do MESMO produto do pixel e, na Jacira, só os chips liberados. Atribuição 1 dia e
// sem Audience Network já têm travas próprias. Fonte: RPC regras_produto_ler (cache 5 min); banco fora = cópia abaixo.
const REGRAS_RESERVA = [
  { produto: "EG", nome: "Estrela Guia", pixel_id: "1825115638683940", destino: "site", dominios: ["estrela-guia-tarot.vercel.app", "estrela-guia-3x.vercel.app"], chips: [] },
  { produto: "MOV", nome: "Movimento Leve", pixel_id: "1158352466957348", destino: "site", dominios: ["movimento-leve.vercel.app"], chips: [] },
  { produto: "NOEL", nome: "Recadinho do Noel", pixel_id: "29253398734329096", destino: "site", dominios: ["recadinho-noel.vercel.app"], chips: [] },
  { produto: "JAC", nome: "Jacira (tarô no WhatsApp)", pixel_id: "1425307709487344", destino: "whatsapp", dominios: ["api.whatsapp.com", "wa.me"], chips: ["5531976151361"] },
  { produto: "TESTE", nome: "Pixel de Testes", pixel_id: "1226670590022207", destino: "site", dominios: ["oferta-do-dia-2027.vercel.app"], chips: [] },
];
let _regras = null;
async function regrasProduto(env) {
  if (_regras && _regras.exp > Date.now()) return _regras.v;
  let v = null;
  if (env.SUPABASE_URL && env.SUPABASE_ANON) {
    try {
      const r = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/regras_produto_ler`, { method: "POST", headers: { apikey: env.SUPABASE_ANON, Authorization: `Bearer ${env.SUPABASE_ANON}`, "Content-Type": "application/json" }, body: "{}", signal: AbortSignal.timeout(5000) });
      if (r.ok) { const j = await r.json(); if (Array.isArray(j) && j.length) v = j; }
    } catch {}
  }
  if (!v) v = REGRAS_RESERVA;
  _regras = { v, exp: Date.now() + 5 * 60 * 1000 };
  return v;
}
const soDigitos = (x) => String(x || "").replace(/\D/g, "");
const dominioDe = (u) => { try { return new URL(u).hostname.toLowerCase(); } catch { return ""; } };
function linksDoCriativo(c) {
  const s = (c && c.object_story_spec) || {};
  const l = [s.link_data && s.link_data.link, s.link_data && s.link_data.call_to_action && s.link_data.call_to_action.value && s.link_data.call_to_action.value.link,
    s.video_data && s.video_data.call_to_action && s.video_data.call_to_action.value && s.video_data.call_to_action.value.link,
    ...(((c && c.asset_feed_spec && c.asset_feed_spec.link_urls) || []).map((x) => x.website_url))];
  return [...new Set(l.filter(Boolean).map(String))];
}
// Confere um conjunto (otimização, pixel, destino/chip) e, se vierem, os links dos anúncios. Devolve lista de problemas.
function problemasConjunto(c, regras, links = []) {
  const p = [];
  const po = c.promoted_object || {};
  if ((c.optimization_goal || "OFFSITE_CONVERSIONS") !== "OFFSITE_CONVERSIONS" || (po.custom_event_type || "PURCHASE") !== "PURCHASE")
    p.push(`otimiza para ${c.optimization_goal === "CONVERSATIONS" ? "CONVERSA" : c.optimization_goal || "?"}${po.custom_event_type && po.custom_event_type !== "PURCHASE" ? "/" + po.custom_event_type : ""}, não para COMPRA`);
  const regra = regras.find((r) => String(r.pixel_id) === String(po.pixel_id || ""));
  if (!po.pixel_id) p.push("sem pixel");
  else if (!regra) p.push(`pixel ${po.pixel_id} não é o pixel de nenhum produto (${regras.map((r) => r.nome + " " + r.pixel_id).join(", ")})`);
  if (regra) {
    if (regra.destino === "whatsapp") {
      const n = soDigitos(po.whatsapp_phone_number);
      if (n && !(regra.chips || []).includes(n)) p.push(`chip ${n} não liberado (liberados: ${(regra.chips || []).join(", ") || "nenhum"})`);
    } else if (c.destination_type === "WHATSAPP") p.push(`manda para o WhatsApp com o pixel do ${regra.nome}`);
    const ok = new Set((regra.dominios || []).map((d) => String(d).toLowerCase()));
    const fora = [...new Set(links.map(dominioDe).filter(Boolean))].filter((d) => !ok.has(d));
    if (fora.length) {
      const dono = regras.find((r) => fora.some((d) => (r.dominios || []).includes(d)));
      p.push(`página ${fora.join(", ")}${dono ? " (é do " + dono.nome + ")" : ""} com o pixel do ${regra.nome}`);
    }
  }
  return p;
}
const ERRO_REGRAS = "Recusado pela TRAVA DAS REGRAS INQUEBRÁVEIS (Othon 15/12): todo conjunto otimiza para COMPRA, com o pixel do produto, a página do mesmo produto e, na Jacira, só o chip liberado (tabela regras_produto). Nada foi gravado/ativado. Detalhe: ";
const CAMPOS_REGRA = "id,name,campaign_id,status,optimization_goal,promoted_object,destination_type";
// Conjuntos que vão entregar ao ativar o objeto (conjunto, anúncio ou campanha → seus conjuntos ACTIVE) + links dos anúncios.
async function travaRegras(env, ids) {
  const regras = await regrasProduto(env);
  const ruins = [];
  for (const id of ids) {
    try {
      let cs = null, soAnuncio = null;
      try { const c = await graph(env, "GET", id, { fields: CAMPOS_REGRA }); if (c && c.campaign_id) cs = [c]; } catch {}
      if (!cs) { try { const ad = await graph(env, "GET", id, { fields: "adset_id,creative{object_story_spec,asset_feed_spec}" }); if (ad && ad.adset_id) { cs = [await graph(env, "GET", ad.adset_id, { fields: CAMPOS_REGRA })]; soAnuncio = ad; } } catch {} }
      if (!cs) { const todos = await graphAll(env, `${id}/adsets`, { fields: CAMPOS_REGRA }, 500); cs = todos.filter((c) => c.status === "ACTIVE"); }
      for (const c of cs) {
        let links = [];
        if (soAnuncio) links = linksDoCriativo(soAnuncio.creative);
        else { try { const ads = await graphAll(env, `${c.id}/ads`, { fields: "id,status,creative{object_story_spec,asset_feed_spec}" }, 100); for (const a of ads) if (a.status !== "DELETED" && a.status !== "ARCHIVED") links.push(...linksDoCriativo(a.creative)); } catch {} }
        const p = problemasConjunto(c, regras, links);
        if (p.length) ruins.push({ objeto: id, conjunto: c.id, nome: c.name, problemas: p });
      }
    } catch (e) { ruins.push({ objeto: id, erro: "não consegui conferir as regras: " + String(e.message) }); }
  }
  return ruins;
}

// ---------------------------------------------------------------- SEM AUDIENCE NETWORK (regra fixa do Othon, 12/12/2026 20h BRT)
// Nunca usar Audience Network. Conjunto sem publisher_platforms = posicionamento automático (Advantage+), que INCLUI AN.
// Por isso todo targeting gravado por este conector sai com posicionamento manual; pedido com AN é recusado.
const PLATAFORMAS_PADRAO = ["facebook", "instagram"];
function targetingSemAN(t) {
  const tg = { ...(t || {}) };
  const pp = Array.isArray(tg.publisher_platforms) ? tg.publisher_platforms : null;
  if (pp && pp.includes("audience_network")) throw new Error("Recusado pela TRAVA SEM AUDIENCE NETWORK (regra do Othon 12/12): publisher_platforms não pode ter audience_network. Use facebook/instagram (WhatsApp só se o Othon pedir). Nada foi gravado.");
  if (tg.audience_network_positions) throw new Error("Recusado pela TRAVA SEM AUDIENCE NETWORK: retire audience_network_positions. Nada foi gravado.");
  if (!pp || !pp.length) tg.publisher_platforms = [...PLATAFORMAS_PADRAO];
  return tg;
}
function temAN(t) {
  const pp = t && Array.isArray(t.publisher_platforms) ? t.publisher_platforms : null;
  return !pp || !pp.length || pp.includes("audience_network");
}
function descPosic(t) {
  const pp = t && Array.isArray(t.publisher_platforms) ? t.publisher_platforms : null;
  return pp && pp.length ? pp.join("+") : "automático (Advantage+, inclui Audience Network)";
}
// Depois de criar/copiar: lê o targeting gravado e, se estiver automático ou com AN, regrava com FB+IG (mantendo o resto).
async function corrigirPosicionamentos(env, adsetIds) {
  const out = [];
  for (const id of adsetIds) {
    try {
      const g = await graph(env, "GET", id, { fields: "targeting" });
      if (!temAN(g.targeting)) { out.push({ conjunto: id, ok: true, posicionamento: descPosic(g.targeting) }); continue; }
      const t = { ...g.targeting };
      delete t.audience_network_positions;
      t.publisher_platforms = Array.isArray(t.publisher_platforms) ? t.publisher_platforms.filter((x) => x !== "audience_network") : [];
      if (!t.publisher_platforms.length) t.publisher_platforms = [...PLATAFORMAS_PADRAO];
      await graph(env, "POST", id, { targeting: t });
      const v = await graph(env, "GET", id, { fields: "targeting" });
      out.push({ conjunto: id, ok: !temAN(v.targeting), corrigido_de: descPosic(g.targeting), posicionamento: descPosic(v.targeting) });
    } catch (e) { out.push({ conjunto: id, ok: false, erro: e instanceof MetaError ? e.toJSON() : String(e.message) }); }
  }
  return out;
}
// Trava do ativar: recusa se algum conjunto que vai entregar estiver com AN ou posicionamento automático.
// Conjunto ou anúncio: confere o próprio conjunto. Campanha: confere os conjuntos dela que estão ACTIVE.
async function travaAN(env, ids) {
  const ruins = [];
  for (const id of ids) {
    try {
      let cs = null;
      try { const c = await graph(env, "GET", id, { fields: "id,name,campaign_id,targeting" }); if (c && c.campaign_id) cs = [c]; } catch {}
      if (!cs) { try { const ad = await graph(env, "GET", id, { fields: "adset_id" }); if (ad && ad.adset_id) cs = [await graph(env, "GET", ad.adset_id, { fields: "id,name,targeting" })]; } catch {} }
      if (!cs) { const todos = await graphAll(env, `${id}/adsets`, { fields: "id,name,status,targeting" }, 500); cs = todos.filter((c) => c.status === "ACTIVE"); }
      for (const c of cs) if (temAN(c.targeting)) ruins.push({ objeto: id, conjunto: c.id, nome: c.name, posicionamento: descPosic(c.targeting) });
    } catch (e) { ruins.push({ objeto: id, erro: "não consegui ler os posicionamentos: " + String(e.message) }); }
  }
  return ruins;
}

function inicioDiaBrasilia() {
  const agora = Date.now(), off = 3 * 3600 * 1000;
  const d = new Date(agora - off); d.setUTCHours(0, 0, 0, 0);
  return Math.floor((d.getTime() + off) / 1000);
}

function confirmacaoValida(a, atual, novo) {
  const f = String(a.aumento_brusco_confirmado || "").trim();
  if (f.length < 8) return false;
  const low = f.toLowerCase(), nome = String(atual.name || "").toLowerCase();
  const valor = novo / 100, vs = [String(valor), String(valor).replace(".", ","), String(Math.round(valor))];
  return f.includes(String(a.id)) || (nome && low.includes(nome.slice(0, 20))) || vs.some((v) => v.length >= 2 && f.includes(v));
}

async function travaAumento(env, a, atual, de, novo) {
  // objeto que nunca gastou: livre
  let gasto = null;
  try { const r = await graph(env, "GET", `${a.id}/insights`, { date_preset: "maximum", fields: "spend" }); gasto = Number((r.data && r.data[0] && r.data[0].spend) || 0); }
  catch (e) { gasto = null; }
  if (gasto === 0) return { nota: "objeto sem gasto (montagem): trava não se aplica" };
  const confirmado = confirmacaoValida(a, atual, novo);
  if (de && novo > de * LIMITE_AUMENTO && !confirmado) return { bloqueio: `aumento de ${(((novo / de) - 1) * 100).toFixed(0)}% (de ${de / 100} para ${novo / 100}) passa do limite de 20%.` };
  // 2º aumento no mesmo dia de Brasília (histórico oficial da Meta)
  if (atual.account_id) {
    try {
      const ev = await graph(env, "GET", `act_${atual.account_id}/activities`, { oid: a.id, since: inicioDiaBrasilia(), fields: "event_type,extra_data", limit: 50 });
      const subidas = (ev.data || []).filter((x) => /budget/.test(x.event_type || "")).filter((x) => {
        try { const d = JSON.parse(x.extra_data || "{}"); return Number(d.new_value && d.new_value.new_value) > Number(d.old_value && d.old_value.old_value); } catch { return false; }
      }).length;
      if (subidas >= 1 && !confirmado) return { bloqueio: `este objeto já teve ${subidas} aumento(s) hoje (dia de Brasília).` };
    } catch (e) { return { nota: "histórico do dia indisponível; aumento dentro de 20% liberado" + (confirmado ? " (confirmado)" : "") }; }
  }
  if (gasto === null) return { nota: "gasto não lido; aumento dentro de 20% liberado" + (confirmado ? " (confirmado)" : "") };
  return { nota: confirmado ? "aumento brusco confirmado pelo Othon" : "aumento dentro de 20%, 1º do dia" };
}

async function auditar(env, linha) {
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON) return { aviso: "auditoria não configurada" };
  try {
    const r = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/conector_registrar_orcamento`, {
      method: "POST", headers: { apikey: env.SUPABASE_ANON, Authorization: `Bearer ${env.SUPABASE_ANON}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p: linha }),
    });
    if (!r.ok) return { aviso: `auditoria falhou (HTTP ${r.status})` };
    return { registro: await r.json() };
  } catch (e) { return { aviso: "auditoria falhou: " + String(e.message || e) }; }
}

// ---------------------------------------------------------------- Ferramentas

const S = (props, required = []) => ({ type: "object", properties: props, required });
const str = (d) => ({ type: "string", description: d });
const num = (d) => ({ type: "number", description: d });
const AUT = str("Frase exata de autorização do Othon (obrigatória para ativar ou aumentar orçamento).");
const CONTA = str("ID da conta (opcional; padrão = conta configurada)");

const CAMPOS_CAMPANHA = "id,name,status,effective_status,objective,daily_budget,lifetime_budget,bid_strategy,buying_type,created_time";
const CAMPOS_CONJUNTO = "id,name,status,effective_status,campaign_id,daily_budget,optimization_goal,billing_event,bid_amount,promoted_object,targeting,created_time";
const CAMPOS_ANUNCIO = "id,name,status,effective_status,adset_id,campaign_id,creative{id,name,video_id,object_story_spec,thumbnail_url},created_time";

const TOOLS = [
  {
    name: "conta_info",
    description: "Dados da conta de anúncios (nome, moeda, fuso, gasto, status) e versão da API em uso.",
    inputSchema: S({ conta: CONTA }),
    run: async (env, a) => ({
      graph_version: env.GRAPH_VERSION,
      conta: await graph(env, "GET", act(env, a.conta), { fields: "id,name,currency,timezone_name,account_status,amount_spent,spend_cap,disable_reason" }),
    }),
  },
  {
    name: "listar_campanhas",
    description: "Lista campanhas. Filtro opcional por status efetivo (ACTIVE, PAUSED…) e por trecho do nome.",
    inputSchema: S({ conta: CONTA, status: { type: "array", items: { type: "string" } }, nome_contem: str("trecho do nome"), limite: num("máx. 200") }),
    run: async (env, a) => {
      const filtering = [];
      if (a.status && a.status.length) filtering.push({ field: "effective_status", operator: "IN", value: a.status });
      if (a.nome_contem) filtering.push({ field: "name", operator: "CONTAIN", value: a.nome_contem });
      return graphAll(env, `${act(env, a.conta)}/campaigns`, { fields: CAMPOS_CAMPANHA, filtering: filtering.length ? filtering : undefined }, a.limite || 200);
    },
  },
  {
    name: "listar_conjuntos",
    description: "Lista conjuntos de anúncios da conta ou de uma campanha.",
    inputSchema: S({ conta: CONTA, campanha_id: str("opcional"), status: { type: "array", items: { type: "string" } }, limite: num("máx. 200") }),
    run: async (env, a) => {
      const path = a.campanha_id ? `${a.campanha_id}/adsets` : `${act(env, a.conta)}/adsets`;
      const filtering = a.status && a.status.length ? [{ field: "effective_status", operator: "IN", value: a.status }] : undefined;
      return graphAll(env, path, { fields: CAMPOS_CONJUNTO, filtering }, a.limite || 200);
    },
  },
  {
    name: "listar_anuncios",
    description: "Lista anúncios da conta, de uma campanha ou de um conjunto (com criativo).",
    inputSchema: S({ conta: CONTA, campanha_id: str("opcional"), conjunto_id: str("opcional"), status: { type: "array", items: { type: "string" } }, limite: num("máx. 200") }),
    run: async (env, a) => {
      const path = a.conjunto_id ? `${a.conjunto_id}/ads` : a.campanha_id ? `${a.campanha_id}/ads` : `${act(env, a.conta)}/ads`;
      const filtering = a.status && a.status.length ? [{ field: "effective_status", operator: "IN", value: a.status }] : undefined;
      return graphAll(env, path, { fields: CAMPOS_ANUNCIO, filtering }, a.limite || 200);
    },
  },
  {
    name: "insights",
    description: "Métricas (gasto, CPM, CTR, CPC, compras, checkout, ROAS…). Nível account|campaign|adset|ad. Use periodo (today, yesterday, last_7d, last_30d, maximum…) ou desde/ate (AAAA-MM-DD).",
    inputSchema: S({
      conta: CONTA, objeto_id: str("opcional: id de campanha/conjunto/anúncio; padrão = conta"),
      nivel: { type: "string", enum: ["account", "campaign", "adset", "ad"] },
      periodo: str("date_preset"), desde: str("AAAA-MM-DD"), ate: str("AAAA-MM-DD"),
      por_dia: { type: "boolean" }, campos: str("lista separada por vírgula (opcional)"), quebras: str("breakdowns, ex.: age,gender | publisher_platform,platform_position | hourly_stats_aggregated_by_advertiser_time_zone (por hora)"),
      filtro_status: { type: "array", items: { type: "string" }, description: "ex.: [\"ACTIVE\"] filtra pelo status efetivo do nível" },
    }),
    run: async (env, a) => {
      const nivel = a.nivel || "campaign";
      const fields = a.campos || "campaign_id,campaign_name,adset_id,adset_name,ad_id,ad_name,spend,impressions,reach,frequency,cpm,clicks,inline_link_clicks,inline_link_click_ctr,cost_per_inline_link_click,actions,action_values,cost_per_action_type,purchase_roas";
      const p = { level: nivel, fields, breakdowns: a.quebras };
      if (a.desde) p.time_range = { since: a.desde, until: a.ate || a.desde }; else p.date_preset = a.periodo || "today";
      if (a.por_dia) p.time_increment = 1;
      if (a.filtro_status && a.filtro_status.length) p.filtering = [{ field: `${nivel === "account" ? "campaign" : nivel}.effective_status`, operator: "IN", value: a.filtro_status }];
      const rows = await graphAll(env, `${a.objeto_id || act(env, a.conta)}/insights`, p, 500);
      return rows.map(resumoLinha);
    },
  },
  {
    name: "criar_campanha",
    description: "Cria campanha SEMPRE PAUSADA. Orçamento diário em reais (CBO) opcional.",
    inputSchema: S({
      conta: CONTA, nome: str("nome"), objetivo: str("ex.: OUTCOME_SALES (padrão), OUTCOME_LEADS, OUTCOME_TRAFFIC"),
      orcamento_diario_reais: num("CBO; omita para orçamento no conjunto"), estrategia_lance: str("padrão LOWEST_COST_WITHOUT_CAP"),
      categorias_especiais: { type: "array", items: { type: "string" } },
    }, ["nome"]),
    run: async (env, a) => graph(env, "POST", `${act(env, a.conta)}/campaigns`, {
      name: a.nome, objective: a.objetivo || "OUTCOME_SALES", status: "PAUSED",
      special_ad_categories: a.categorias_especiais || [],
      daily_budget: a.orcamento_diario_reais ? Math.round(a.orcamento_diario_reais * 100) : undefined,
      bid_strategy: a.orcamento_diario_reais ? (a.estrategia_lance || "LOWEST_COST_WITHOUT_CAP") : undefined,
      is_adset_budget_sharing_enabled: a.orcamento_diario_reais ? undefined : false,
    }),
  },
  {
    name: "criar_conjunto",
    description: "Cria conjunto SEMPRE PAUSADO. Programação de horário (programacao) exige orçamento VITALÍCIO no conjunto (orcamento_total_reais + fim) e campanha SEM orçamento (não CBO). Para Advantage+ com público sugerido: advantage_plus=true e publicos_sugeridos=[ids]. targeting_json permite passar o targeting completo da Meta. Posicionamento: sempre manual facebook+instagram (Audience Network é recusado, regra 12/12).",
    inputSchema: S({
      conta: CONTA, campanha_id: str("campanha"), nome: str("nome"),
      pixel_id: str("OBRIGATÓRIO: pixel do produto (regras_produto). EG 1825115638683940 · Movimento 1158352466957348 · Noel 29253398734329096 · Jacira 1425307709487344 · Testes 1226670590022207"), evento: str("só PURCHASE (regra inquebrável)"),
      otimizacao: str("só OFFSITE_CONVERSIONS (compra). Conversa/CONVERSATIONS é RECUSADO (regra 15/12)"), orcamento_diario_reais: num("só se a campanha não for CBO"),
      paises: { type: "array", items: { type: "string" }, description: "padrão [\"BR\"]" },
      idade_min: num("padrão 18"), idade_max: num("padrão 65"),
      advantage_plus: { type: "boolean", description: "público Advantage+ (padrão true)" },
      publicos_sugeridos: { type: "array", items: { type: "string" }, description: "IDs de públicos personalizados/semelhantes" },
      targeting_json: { type: "object", description: "targeting completo (substitui os campos acima)" },
      inicio: str("ISO opcional"),
      orcamento_total_reais: num("orçamento VITALÍCIO em reais (obrigatório para programação de horário; exige fim)"),
      fim: str("ISO, fim do conjunto (obrigatório com orçamento vitalício)"),
      lance_reais: num("teto de lance (bid cap) ou custo-alvo (cost cap) em reais — obrigatório quando a campanha usa LOWEST_COST_WITH_BID_CAP ou COST_CAP"),
      roas_minimo: num("ROAS mínimo (ex.: 1.2) — obrigatório quando a campanha usa LOWEST_COST_WITH_MIN_ROAS"),
      programacao: { type: "array", items: { type: "object" }, description: "horários de veiculação no fuso da conta, ex.: [{\"de\":10,\"ate\":17},{\"de\":0,\"ate\":2}] (horas cheias; dias opcional 0=dom..6=sáb). Só com orçamento vitalício" },
      estrategia_lance: str("estratégia de lance do conjunto quando ele tem orçamento próprio (padrão LOWEST_COST_WITHOUT_CAP; COST_CAP, LOWEST_COST_WITH_BID_CAP, LOWEST_COST_WITH_MIN_ROAS)"),
      destino: str("opcional: WHATSAPP (só Jacira, com pixel da Jacira e otimização de COMPRA)"),
      pagina_id: str("opcional: página no promoted_object (obrigatória com destino WHATSAPP)"),
      whatsapp: str("opcional: número do WhatsApp no promoted_object, só dígitos com DDI (ex.: 554888168343)"),
      atribuicao_dias: num("REGRA FIXA (08/12): sempre 1 dia após o clique. Omita (padrão 1). Qualquer outro valor é recusado."),
    }, ["campanha_id", "nome"]),
    run: async (env, a) => {
      if (a.atribuicao_dias != null && Number(a.atribuicao_dias) !== 1) throw new Error("Recusado: regra fixa do Othon (08/12) — todo conjunto novo nasce com atribuição de 1 dia após o clique. Omita atribuicao_dias.");
      {
        const pr = problemasConjunto({ optimization_goal: a.otimizacao || "OFFSITE_CONVERSIONS", destination_type: a.destino, promoted_object: { pixel_id: a.pixel_id, custom_event_type: a.evento || "PURCHASE", whatsapp_phone_number: a.whatsapp } }, await regrasProduto(env));
        if (pr.length) throw new Error(ERRO_REGRAS + pr.join("; "));
      }
      const adv = a.advantage_plus !== false;
      // v26+: targeting_automation.advantage_audience precisa ser explícito (erro ADS_TARGETING__REQUIRE_EXPLICIT_ADVANTAGE_AUDIENCE_FLAG).
      const tj = a.targeting_json && (a.targeting_json.targeting_automation || {}).advantage_audience == null
        ? { ...a.targeting_json, targeting_automation: { ...(a.targeting_json.targeting_automation || {}), advantage_audience: adv ? 1 : 0 } }
        : a.targeting_json;
      const targeting0 = tj || {
        geo_locations: { countries: a.paises || ["BR"] },
        age_min: a.idade_min || 18, age_max: a.idade_max || 65,
        custom_audiences: a.publicos_sugeridos && a.publicos_sugeridos.length ? a.publicos_sugeridos.map((id) => ({ id })) : undefined,
        targeting_automation: { advantage_audience: adv ? 1 : 0 },
        // Com Advantage+ ligado, públicos entram como SUGESTÃO; sem isto a Meta recusa (erro 100/1359202).
        targeting_relaxation_types: adv ? { lookalike: 1, custom_audience: 1 } : undefined,
      };
      const targeting = targetingSemAN(targeting0);
      const criado = await graph(env, "POST", `${act(env, a.conta)}/adsets`, {
        campaign_id: a.campanha_id, name: a.nome, status: "PAUSED",
        optimization_goal: a.otimizacao || "OFFSITE_CONVERSIONS", billing_event: "IMPRESSIONS",
        promoted_object: (a.pixel_id || a.pagina_id || a.whatsapp) ? {
          ...(a.pixel_id ? { pixel_id: a.pixel_id, custom_event_type: a.evento || "PURCHASE" } : {}),
          ...(a.pagina_id ? { page_id: a.pagina_id } : {}),
          ...(a.whatsapp ? { whatsapp_phone_number: String(a.whatsapp).replace(/\D/g, "") } : {}),
        } : undefined,
        destination_type: a.destino || undefined,
        attribution_spec: ATRIB_1D,
        daily_budget: a.orcamento_diario_reais && !a.orcamento_total_reais ? Math.round(a.orcamento_diario_reais * 100) : undefined,
        lifetime_budget: a.orcamento_total_reais ? Math.round(a.orcamento_total_reais * 100) : undefined,
        end_time: a.fim,
        bid_amount: a.lance_reais ? Math.round(a.lance_reais * 100) : undefined,
        bid_constraints: a.roas_minimo ? { roas_average_floor: Math.round(a.roas_minimo * 10000) } : undefined,
        // Conjunto com orçamento próprio (diário ou vitalício) precisa declarar a estratégia de lance,
        // senão a Meta devolve o erro 2490487 ("falta estratégia de lance"). Em campanha CBO o orçamento é da campanha e isto fica de fora.
        bid_strategy: (a.orcamento_diario_reais || a.orcamento_total_reais)
          ? (a.estrategia_lance || (a.roas_minimo ? "LOWEST_COST_WITH_MIN_ROAS" : a.lance_reais ? "LOWEST_COST_WITH_BID_CAP" : "LOWEST_COST_WITHOUT_CAP"))
          : undefined,
        pacing_type: a.programacao && a.programacao.length ? ["day_parting"] : undefined,
        adset_schedule: programacaoMeta(a.programacao),
        targeting, start_time: a.inicio,
      });
      try {
        const g = await graph(env, "GET", criado.id, { fields: "attribution_spec" });
        criado.atribuicao = descAtrib(g.attribution_spec);
        if (!atribuicaoOk(g.attribution_spec)) { const fix = await gravarAtrib1d(env, [criado.id]); criado.atribuicao_corrigida = fix; }
      } catch (e) { criado.atribuicao_aviso = "não consegui conferir a atribuição: " + String(e.message); }
      criado.posicionamentos = await corrigirPosicionamentos(env, [criado.id]);
      return criado;
    },
  },
  {
    name: "duplicar_campanha",
    description: "Duplica uma campanha (cópia PAUSADA). deep_copy=true copia conjuntos e anúncios. Regra 08/12: os conjuntos copiados recebem atribuição de 1 dia após o clique e são conferidos por GET (campo atribuicao_1d). Se algum falhar (ok=false), NÃO use a cópia: crie o conjunto do zero com criar_conjunto.",
    inputSchema: S({ campanha_id: str("origem"), deep_copy: { type: "boolean" }, sufixo_nome: str("opcional") }, ["campanha_id"]),
    run: async (env, a) => {
      if (a.deep_copy) {
        const regras = await regrasProduto(env);
        const cs = await graphAll(env, `${a.campanha_id}/adsets`, { fields: CAMPOS_REGRA }, 500);
        const ruins = cs.map((c) => ({ conjunto: c.id, nome: c.name, problemas: problemasConjunto(c, regras) })).filter((x) => x.problemas.length);
        if (ruins.length) throw new Error(ERRO_REGRAS + "conjuntos da ORIGEM fora da regra (a cópia herda pixel e otimização): " + JSON.stringify(ruins.slice(0, 20)));
      }
      const r = await graph(env, "POST", `${a.campanha_id}/copies`, {
        deep_copy: !!a.deep_copy, status_option: "PAUSED",
        rename_options: a.sufixo_nome ? { rename_suffix: a.sufixo_nome } : undefined,
      });
      const nova = r.copied_campaign_id;
      if (nova) { try { const cs = await graphAll(env, `${nova}/adsets`, { fields: "id" }, 500); r.atribuicao_1d = await gravarAtrib1d(env, cs.map((c) => c.id)); r.posicionamentos = await corrigirPosicionamentos(env, cs.map((c) => c.id)); } catch (e) { r.atribuicao_1d = [{ ok: false, erro: String(e.message) }]; } }
      return r;
    },
  },
  {
    name: "duplicar_conjunto",
    description: "Duplica um conjunto (cópia PAUSADA), opcionalmente para outra campanha. Se deep_copy falhar por criativo antigo, use deep_copy=false e crie o anúncio depois. Regra 08/12: a cópia recebe atribuição de 1 dia após o clique, conferida por GET (atribuicao_1d). Se ok=false, NÃO use a cópia: crie do zero com criar_conjunto.",
    inputSchema: S({ conjunto_id: str("origem"), campanha_destino_id: str("opcional"), deep_copy: { type: "boolean" }, sufixo_nome: str("opcional") }, ["conjunto_id"]),
    run: async (env, a) => {
      { const ruins = await travaRegras(env, [a.conjunto_id]); if (ruins.length) throw new Error(ERRO_REGRAS + "a ORIGEM está fora da regra (a cópia herda pixel e otimização): " + JSON.stringify(ruins)); }
      const r = await graph(env, "POST", `${a.conjunto_id}/copies`, {
        campaign_id: a.campanha_destino_id, deep_copy: !!a.deep_copy, status_option: "PAUSED",
        rename_options: a.sufixo_nome ? { rename_suffix: a.sufixo_nome } : undefined,
      });
      if (r.copied_adset_id) r.atribuicao_1d = await gravarAtrib1d(env, [r.copied_adset_id]);
      if (r.copied_adset_id) r.posicionamentos = await corrigirPosicionamentos(env, [r.copied_adset_id]);
      return r;
    },
  },
  {
    name: "subir_video",
    description: "Sobe um vídeo na biblioteca da conta a partir de uma URL pública (ex.: GitHub raw, bucket R2). Retorna video_id.",
    inputSchema: S({ conta: CONTA, url: str("URL pública do .mp4"), nome: str("título") }, ["url"]),
    run: async (env, a) => graph(env, "POST", `${act(env, a.conta)}/advideos`, { file_url: a.url, name: a.nome }),
  },
  {
    name: "status_video",
    description: "Verifica se o vídeo já foi processado (pronto para anúncio) e retorna miniaturas.",
    inputSchema: S({ video_id: str("id") }, ["video_id"]),
    run: async (env, a) => graph(env, "GET", a.video_id, { fields: "id,title,status,length,picture,thumbnails{uri,is_preferred}" }),
  },
  {
    name: "subir_imagem",
    description: "Sobe imagem por URL pública. Retorna image_hash.",
    inputSchema: S({ conta: CONTA, url: str("URL pública") }, ["url"]),
    run: async (env, a) => {
      const r = await fetch(a.url);
      if (!r.ok) throw new Error(`Não consegui baixar a imagem (${r.status})`);
      const b64 = arrayBufferToBase64(await r.arrayBuffer());
      return graph(env, "POST", `${act(env, a.conta)}/adimages`, { bytes: b64 });
    },
  },
  {
    name: "criar_criativo",
    description: "Cria criativo de vídeo, imagem ou CARROSSEL de imagens (cartoes) (object_story_spec) com CTA livre (inclui SEE_DETAILS, LEARN_MORE, SHOP_NOW…). Com post_id (id do post já publicado, formato PAGINA_POST, ex.: effective_object_story_id de um anúncio de outra conta) cria um criativo que REUSA o mesmo post, guardando curtidas e comentários; aí texto/link/mídia não são usados.",
    inputSchema: S({
      conta: CONTA, nome: str("nome"), post_id: str("opcional: reusar post existente (PAGINA_POST); ignora os demais campos"), pagina_id: str("padrão = página configurada"),
      video_id: str("para vídeo"), miniatura_url: str("obrigatória com vídeo; use status_video"), image_hash: str("para imagem; vários separados por vírgula = carrossel (títulos por cartão em titulo separados por ||)"),
      texto: str("texto principal"), titulo: str("headline"), descricao: str("opcional"),
      link: str("URL de destino"), cta: str("padrão SEE_DETAILS"), url_tags: str("UTMs opcionais"),
      cartoes: { type: "array", items: { type: "object", properties: { image_hash: { type: "string" }, titulo: { type: "string" }, descricao: { type: "string" } }, required: ["image_hash"] }, description: "opcional: CARROSSEL de imagens (2–10 cartões, na ordem). Cada cartão usa o mesmo link e CTA; titulo/descricao por cartão (padrão = titulo/descricao do criativo). Com cartoes, image_hash é ignorado." },
    }, ["nome"]),
    run: async (env, a) => {
      // 15/12/2026 (Othon): reusar o mesmo post engajado em conjunto novo de outra conta (mesmo id de post = mesmas curtidas/comentários).
      if (a.post_id) {
        if (!/^\d+_\d+$/.test(String(a.post_id))) throw new Error("post_id deve ser PAGINA_POST (ex.: 1507403325779696_122115784815549961).");
        return graph(env, "POST", `${act(env, a.conta)}/adcreatives`, { name: a.nome, object_story_id: String(a.post_id), url_tags: a.url_tags });
      }
      if (!a.texto || !a.link) throw new Error("texto e link são obrigatórios (ou passe post_id para reusar um post).");
      const page_id = a.pagina_id || env.PAGE_ID;
      const call_to_action = { type: a.cta || "SEE_DETAILS", value: { link: a.link } };
      // Regra do Othon (07/10): anúncios só com a Página do Facebook; sem conta do Instagram vinculada.
      const spec = { page_id };
      // 16/12/2026: clientes com esquema antigo (sem "cartoes") descartam o campo. Atalho: image_hash "h1,h2,h3" = carrossel;
      // titulo "T1 || T2 || T3" = título de cada cartão (o 1º também é o título geral). Mesmo resultado de cartoes.
      if (!(Array.isArray(a.cartoes) && a.cartoes.length) && !a.video_id && typeof a.image_hash === "string" && a.image_hash.includes(",")) {
        const hs = a.image_hash.split(",").map((h) => h.trim()).filter(Boolean);
        const ts = String(a.titulo || "").split("||").map((t) => t.trim());
        a = { ...a, titulo: ts[0] || undefined, cartoes: hs.map((h, i) => ({ image_hash: h, titulo: ts[i] || ts[0] || undefined })) };
      }
      if (a.video_id) spec.video_data = { video_id: a.video_id, image_url: a.miniatura_url, message: a.texto, title: a.titulo, link_description: a.descricao, call_to_action };
      else if (Array.isArray(a.cartoes) && a.cartoes.length) {
        // 16/12/2026 (Othon): carrossel (ex.: Jacira oferta + print de depoimento). Ordem fixa, sem cartão final automático.
        if (a.cartoes.length < 2 || a.cartoes.length > 10) throw new Error("carrossel precisa de 2 a 10 cartões");
        const child_attachments = a.cartoes.map((c) => ({ image_hash: c.image_hash, link: a.link, name: c.titulo || a.titulo, description: c.descricao || a.descricao, call_to_action }));
        spec.link_data = { link: a.link, message: a.texto, child_attachments, multi_share_optimized: false, multi_share_end_card: false, call_to_action };
      }
      else spec.link_data = { image_hash: a.image_hash, link: a.link, message: a.texto, name: a.titulo, description: a.descricao, call_to_action };
      return graph(env, "POST", `${act(env, a.conta)}/adcreatives`, { name: a.nome, object_story_spec: spec, url_tags: a.url_tags });
    },
  },
  {
    name: "criar_anuncio",
    description: "Cria anúncio SEMPRE PAUSADO num conjunto, usando um criativo existente.",
    inputSchema: S({ conta: CONTA, conjunto_id: str("conjunto"), criativo_id: str("criativo"), nome: str("nome") }, ["conjunto_id", "criativo_id", "nome"]),
    run: async (env, a) => {
      const c = await graph(env, "GET", a.conjunto_id, { fields: CAMPOS_REGRA });
      const cr = await graph(env, "GET", a.criativo_id, { fields: "object_story_spec,asset_feed_spec" });
      const pr = problemasConjunto(c, await regrasProduto(env), linksDoCriativo(cr));
      if (pr.length) throw new Error(ERRO_REGRAS + pr.join("; "));
      return graph(env, "POST", `${act(env, a.conta)}/ads`, { adset_id: a.conjunto_id, name: a.nome, status: "PAUSED", creative: { creative_id: a.criativo_id } });
    },
  },
  {
    name: "pausar",
    description: "Pausa campanha, conjunto ou anúncio (pausar é livre; registre no painel como ação).",
    inputSchema: S({ id: str("id do objeto") }, ["id"]),
    run: async (env, a) => graph(env, "POST", a.id, { status: "PAUSED" }),
  },
  {
    name: "ativar",
    description: "ATIVA campanha/conjunto/anúncio. Bloqueado sem autorizacao_humana (regra inquebrável). TRAVA (15/12): recusa conjunto que não otimiza para COMPRA, sem o pixel de um produto, com página de outro produto ou chip não liberado (regras_produto). TRAVA (12/12): recusa se algum conjunto que vai entregar tiver Audience Network ou posicionamento automático. TRAVA (08/12): recusa se algum conjunto criado após 08/12 20:28 BRT não tiver atribuição de 1 dia após o clique.",
    inputSchema: S({ ids: { type: "array", items: { type: "string" } }, autorizacao_humana: AUT }, ["ids", "autorizacao_humana"]),
    run: async (env, a) => {
      const aut = exigeAutorizacao(a, "ativar");
      const ruins = await travaAtribuicao(env, a.ids);
      const comAN = await travaAN(env, a.ids);
      const foraRegra = await travaRegras(env, a.ids);
      if (foraRegra.length) throw new Error(ERRO_REGRAS + JSON.stringify(foraRegra));
      if (comAN.length) throw new Error("Recusado pela TRAVA SEM AUDIENCE NETWORK (regra 12/12): conjunto com Audience Network ou posicionamento automático. Nada foi ativado. Corrija com editar_conjunto (publisher_platforms facebook+instagram) e tente de novo. Detalhe: " + JSON.stringify(comAN));
      if (ruins.length) throw new Error("Recusado pela TRAVA DE ATRIBUIÇÃO (regra 08/12): conjunto novo sem janela de 1 dia após o clique. Nada foi ativado. Recrie o conjunto com criar_conjunto (nasce com 1 dia). Detalhe: " + JSON.stringify(ruins));
      const out = [];
      for (const id of a.ids) {
        try { out.push({ id, ok: await graph(env, "POST", id, { status: "ACTIVE" }) }); }
        catch (e) { out.push({ id, erro: e instanceof MetaError ? e.toJSON() : String(e.message) }); }
      }
      return { autorizacao_registrada: aut, resultado: out };
    },
  },
  {
    name: "alterar_orcamento",
    description: "Altera orçamento diário de campanha CBO ou conjunto. ATENÇÃO: o valor vai na MOEDA DA CONTA (conta gringa = DÓLAR, apesar do nome do campo). Reduzir é livre. AUMENTAR exige autorizacao_humana. TRAVA (02/12): em objeto que já gastou, aumento acima de 20% ou 2º aumento no mesmo dia é RECUSADO, a menos que venha aumento_brusco_confirmado com a frase do Othon citando o valor novo ou o nome/id do objeto. Toda mudança fica registrada em orcamento_auditoria.",
    inputSchema: S({ id: str("campanha ou conjunto"), orcamento_diario_reais: num("novo valor diário NA MOEDA DA CONTA (gringa = dólar)"), autorizacao_humana: AUT, aumento_brusco_confirmado: str("Só para aumento acima de 20% ou 2º aumento no dia: frase exata do Othon que cite o valor novo ou o nome/id deste objeto.") }, ["id", "orcamento_diario_reais"]),
    run: async (env, a) => {
      const atual = await graph(env, "GET", a.id, { fields: "daily_budget,name,account_id,effective_status" });
      const novo = Math.round(a.orcamento_diario_reais * 100);
      const de = atual.daily_budget ? Number(atual.daily_budget) : 0;
      const nivel = /campaign/i.test(String(await nivelDe(env, a.id))) ? "campanha" : "conjunto";
      const base = { objeto_id: a.id, objeto_nome: atual.name, nivel, de: de / 100, para: novo / 100, variacao_pct: de ? +((novo / de - 1) * 100).toFixed(1) : null, ferramenta: "conector:alterar_orcamento", frase: a.autorizacao_humana || null };
      if (!de || novo > de) {
        let aut;
        try { aut = exigeAutorizacao(a, "aumentar orçamento"); }
        catch (e) { await auditar(env, { ...base, status: "RECUSADO", nota: "sem autorizacao_humana" }); throw e; }
        const trava = await travaAumento(env, a, atual, de, novo);
        if (trava.bloqueio) {
          await auditar(env, { ...base, status: "RECUSADO", nota: trava.bloqueio });
          throw new Error(`Bloqueado pela trava de aumento: ${trava.bloqueio} Para seguir, o Othon precisa confirmar este aumento específico; repita com "aumento_brusco_confirmado" contendo a frase dele com o valor novo (${novo / 100}) ou o nome/id do objeto.`);
        }
        const r = await graph(env, "POST", a.id, { daily_budget: novo });
        const log = await auditar(env, { ...base, status: "ACEITO", nota: trava.nota });
        return { nome: atual.name, de: de / 100, para: novo / 100, moeda: "da conta", autorizacao_registrada: aut, trava: trava.nota, auditoria: log, ...r };
      }
      const r = await graph(env, "POST", a.id, { daily_budget: novo });
      const log = await auditar(env, { ...base, status: "ACEITO", nota: "redução" });
      return { nome: atual.name, de: de / 100, para: novo / 100, moeda: "da conta", autorizacao_registrada: null, auditoria: log, ...r };
    },
  },
  {
    name: "alterar_lance",
    description: "Altera o teto de lance (bid cap) ou custo-alvo (cost cap), em reais, de conjuntos. Passe conjunto_ids ou campanha_ids (aplica em todos os conjuntos das campanhas). Reduzir é livre; AUMENTAR exige autorizacao_humana. Usa a API em lote da Meta (50 por chamada), então serve para estruturas 1-100-1.",
    inputSchema: S({
      campanha_ids: { type: "array", items: { type: "string" }, description: "aplica em todos os conjuntos destas campanhas" },
      conjunto_ids: { type: "array", items: { type: "string" } },
      lance_reais: num("novo lance em reais"),
      autorizacao_humana: AUT,
    }, ["lance_reais"]),
    run: async (env, a) => {
      const novo = Math.round(a.lance_reais * 100);
      let alvos = [];
      for (const c of a.campanha_ids || []) alvos.push(...await graphAll(env, `${c}/adsets`, { fields: "id,bid_amount" }, 1000));
      if ((a.conjunto_ids || []).length) {
        for (let i = 0; i < a.conjunto_ids.length; i += 50) {
          // GET /?ids= (root request) dá erro na v26+ e em todas as versões desde 27/10/2026: leitura via batch API.
          const lote = a.conjunto_ids.slice(i, i + 50);
          const r = await graph(env, "POST", "", { batch: JSON.stringify(lote.map((id) => ({ method: "GET", relative_url: `${id}?fields=id,bid_amount` }))) }).catch(() => null);
          lote.forEach((id, j) => {
            let body = null; try { body = r && r[j] && r[j].code === 200 ? JSON.parse(r[j].body) : null; } catch {}
            alvos.push(body && body.id ? body : { id, bid_amount: null });
          });
        }
      }
      if (!alvos.length) throw new Error("Nenhum conjunto encontrado.");
      let aut = null;
      if (alvos.some((x) => !x.bid_amount || novo > Number(x.bid_amount))) aut = exigeAutorizacao(a, "aumentar lance");
      const out = [];
      for (let i = 0; i < alvos.length; i += 50) {
        const lote = alvos.slice(i, i + 50);
        const batch = lote.map((x) => ({ method: "POST", relative_url: x.id, body: `bid_amount=${novo}` }));
        const r = await graph(env, "POST", "", { batch: JSON.stringify(batch) });
        (Array.isArray(r) ? r : []).forEach((resp, j) => {
          let body = {}; try { body = JSON.parse(resp && resp.body || "{}"); } catch {}
          out.push({ id: lote[j].id, de_reais: lote[j].bid_amount ? Number(lote[j].bid_amount) / 100 : null, ok: resp && resp.code === 200, erro: body.error ? body.error.message : undefined });
        });
      }
      return { para_reais: novo / 100, total: out.length, ok: out.filter((x) => x.ok).length, falhas: out.filter((x) => !x.ok), autorizacao_registrada: aut };
    },
  },
  {
    name: "renomear",
    description: "Renomeia campanha, conjunto ou anúncio.",
    inputSchema: S({ id: str("id"), nome: str("novo nome") }, ["id", "nome"]),
    run: async (env, a) => graph(env, "POST", a.id, { name: a.nome }),
  },
  {
    name: "trocar_criativo",
    description: "Troca o criativo de um anúncio existente.",
    inputSchema: S({ anuncio_id: str("anúncio"), criativo_id: str("novo criativo") }, ["anuncio_id", "criativo_id"]),
    run: async (env, a) => graph(env, "POST", a.anuncio_id, { creative: { creative_id: a.criativo_id } }),
  },
  {
    name: "editar_conjunto",
    description: "Edita targeting / Advantage+ / públicos de um conjunto (não altera status nem orçamento). Sem publisher_platforms grava facebook+instagram; audience_network é RECUSADO (regra 12/12).",
    inputSchema: S({ conjunto_id: str("conjunto"), targeting_json: { type: "object", description: "targeting completo novo" } }, ["conjunto_id", "targeting_json"]),
    // Compatibilidade: sessões que ainda não enxergam "alterar_lance" podem passar lance_reais (+ campanha_ids / conjunto_ids
    // + autorizacao_humana) por aqui com targeting_json vazio ({}); aí só o lance muda, o targeting fica intacto.
    run: async (env, a) => {
      const arr = (v) => (typeof v === "string" ? (v.trim().startsWith("[") ? JSON.parse(v) : v.split(",").map((x) => x.trim()).filter(Boolean)) : v);
      a = { ...a, campanha_ids: arr(a.campanha_ids), conjunto_ids: arr(a.conjunto_ids), lance_reais: a.lance_reais != null ? Number(a.lance_reais) : null };
      if (a.lance_reais != null) {
        const ids = a.conjunto_ids || (a.campanha_ids ? [] : [a.conjunto_id]);
        return TOOL_MAP.alterar_lance.run(env, { ...a, conjunto_ids: ids });
      }
      return graph(env, "POST", a.conjunto_id, { targeting: targetingSemAN(a.targeting_json) });
    },
  },
  {
    name: "listar_publicos",
    description: "Lista públicos personalizados e semelhantes (tamanho estimado e status de entrega).",
    inputSchema: S({ conta: CONTA }),
    run: async (env, a) => graphAll(env, `${act(env, a.conta)}/customaudiences`, {
      fields: "id,name,subtype,approximate_count_lower_bound,approximate_count_upper_bound,delivery_status,operation_status,lookalike_spec,time_created",
    }, 200),
  },
  {
    name: "criar_semelhante",
    description: "Cria público semelhante (lookalike) a partir de um público de origem. Faixa em % (ex.: 1 a 3). Desde 01/09/2026 a Meta cria o semelhante SEM país: o local de entrega vem do conjunto (paises em criar_conjunto).",
    inputSchema: S({ conta: CONTA, origem_id: str("público de origem"), nome: str("nome"), pais: str("IGNORADO pela Meta desde 01/09/2026 — defina o país no conjunto"), de_pct: num("início, ex.: 0"), ate_pct: num("fim, ex.: 3") }, ["origem_id", "nome"]),
    run: async (env, a) => graph(env, "POST", `${act(env, a.conta)}/customaudiences`, {
      name: a.nome, subtype: "LOOKALIKE", origin_audience_id: a.origem_id,
      // country/location_spec foram descontinuados (changelog Marketing API v26.0, todas as versões a partir de 01/09/2026): a Meta ignora e devolve aviso.
      lookalike_spec: { type: "similarity", starting_ratio: (a.de_pct || 0) / 100, ratio: (a.ate_pct || 1) / 100 },
    }),
  },
  {
    name: "criar_regra",
    description: "Cria uma REGRA AUTOMATIZADA da Meta (stop loss que roda dentro da Meta a cada 30 min). Nasce DESLIGADA (DISABLED); para nascer ligada, passe ligada=true com autorizacao_humana. Valores de dinheiro em REAIS (o conector converte para centavos). filtros: [{campo, operador, valor}] no formato da Meta (ex.: {campo:'spent', operador:'GREATER_THAN', valor:70} em reais; {campo:'offsite_conversion.fb_pixel_purchase', operador:'LESS_THAN', valor:1}; {campo:'campaign.name', operador:'CONTAIN', valor:'[TST]'}; {campo:'time_preset', operador:'EQUAL', valor:'TODAY'}). acao: PAUSE | UNPAUSE | CHANGE_BUDGET (com orcamento_reais = novo orçamento diário absoluto) | NOTIFICATION.",
    inputSchema: S({
      conta: CONTA, nome: str("nome da regra"),
      nivel: { type: "string", enum: ["CAMPAIGN", "ADSET", "AD"], description: "padrão CAMPAIGN" },
      filtros: { type: "array", items: { type: "object" }, description: "[{campo, operador, valor}]" },
      acao: { type: "string", enum: ["PAUSE", "UNPAUSE", "CHANGE_BUDGET", "NOTIFICATION"] },
      orcamento_reais: num("só para CHANGE_BUDGET: novo orçamento diário em reais"),
      frequencia: { type: "string", enum: ["SEMI_HOURLY", "HOURLY", "DAILY"], description: "padrão SEMI_HOURLY" },
      ligada: { type: "boolean", description: "padrão false (DISABLED)" },
      autorizacao_humana: AUT,
    }, ["nome", "filtros", "acao"]),
    run: async (env, a) => {
      if (a.ligada) exigeAutorizacao(a, "criar regra já ligada");
      const DINHEIRO = new Set(["spent", "daily_budget", "lifetime_budget", "cost_per_purchase_fb", "cpa", "cpc", "cpm"]);
      const filters = [{ field: "entity_type", value: a.nivel || "CAMPAIGN", operator: "EQUAL" }];
      for (const f of a.filtros || []) {
        const v = DINHEIRO.has(f.campo) && typeof f.valor === "number" ? Math.round(f.valor * 100) : f.valor;
        filters.push({ field: f.campo, value: v, operator: f.operador });
      }
      if (!filters.some((f) => f.field === "time_preset")) filters.push({ field: "time_preset", value: "TODAY", operator: "EQUAL" });
      const execution_spec = { execution_type: a.acao };
      if (a.acao === "CHANGE_BUDGET") {
        if (!a.orcamento_reais) throw new Error("CHANGE_BUDGET exige orcamento_reais");
        execution_spec.execution_options = [{ field: "change_spec", operator: "EQUAL", value: { amount: Math.round(a.orcamento_reais * 100), unit: "ABSOLUTE", target_field: "daily_budget" } }];
      }
      return graph(env, "POST", `${act(env, a.conta)}/adrules_library`, {
        name: a.nome,
        evaluation_spec: { evaluation_type: "SCHEDULE", filters },
        execution_spec,
        schedule_spec: { schedule_type: a.frequencia || "SEMI_HOURLY" },
        status: a.ligada ? "ENABLED" : "DISABLED",
      });
    },
  },
  {
    name: "ligar_regra",
    description: "Liga (ENABLED) ou desliga (DISABLED) uma regra automatizada. Ligar exige autorizacao_humana; desligar é livre.",
    inputSchema: S({ id: str("id da regra"), ligada: { type: "boolean" }, autorizacao_humana: AUT }, ["id", "ligada"]),
    run: async (env, a) => {
      if (a.ligada) exigeAutorizacao(a, "ligar regra");
      return graph(env, "POST", a.id, { status: a.ligada ? "ENABLED" : "DISABLED" });
    },
  },
  {
    name: "consultar",
    description: "Leitura livre na Graph API (somente GET) para qualquer objeto/campo não coberto acima.",
    inputSchema: S({ caminho: str("ex.: 123456/insights ou act_X/adrules_library"), parametros: { type: "object" } }, ["caminho"]),
    run: async (env, a) => graph(env, "GET", a.caminho, a.parametros || {}),
  },
  // ------------------------------------------------------------ Instagram orgânico (substitui o Windsor na postagem)
  // Permissões do token: instagram_basic, instagram_content_publish, instagram_manage_comments.
  // A conta do Instagram precisa estar ligada a uma Página do portfólio do System User.
  {
    name: "ig_contas",
    description: "Lista as contas do Instagram que o conector pode publicar (ligadas às Páginas do portfólio) e a cota de posts das últimas 24 h.",
    inputSchema: S({}),
    run: async (env) => {
      const r = await graph(env, "GET", "me/accounts", { fields: "id,name,instagram_business_account{id,username,followers_count}", limit: 100 });
      const out = [];
      for (const p of r.data || []) {
        const ig = p.instagram_business_account;
        if (!ig) continue;
        let cota = null;
        try { const c = await graph(env, "GET", `${ig.id}/content_publishing_limit`, { fields: "config,quota_usage" }); cota = c.data && c.data[0]; } catch (e) { cota = { erro: e.message }; }
        out.push({ ig_id: ig.id, usuario: ig.username, seguidores: ig.followers_count, pagina: { id: p.id, nome: p.name }, cota_24h: cota });
      }
      return out;
    },
  },
  {
    name: "ig_publicar",
    description: "Publica no Instagram: tipo IMAGEM, CARROSSEL (2–10 itens), REELS ou STORY. Mídia por URL pública https (use midia_importar para hospedar). Vídeo: se a Meta ainda estiver processando, devolve container_id e status — chame ig_publicar_container depois.",
    inputSchema: S({
      ig_id: str("ID da conta do Instagram (ver ig_contas)"),
      tipo: { type: "string", enum: ["IMAGEM", "CARROSSEL", "REELS", "STORY"] },
      urls: { type: "array", items: { type: "string" }, description: "URLs https das mídias (1 para IMAGEM/REELS/STORY; 2–10 para CARROSSEL). .mp4/.mov = vídeo" },
      legenda: str("texto do post (não vale para STORY)"),
      capa_url: str("opcional: capa do REELS"),
      no_feed: { type: "boolean", description: "REELS também no feed (padrão true)" },
    }, ["ig_id", "tipo", "urls"]),
    run: async (env, a) => {
      const urls = a.urls || [];
      const ehVideo = (u) => /\.(mp4|mov|m4v)(\?|$)/i.test(u);
      if (!urls.length) throw new Error("informe urls");
      let containerId;
      if (a.tipo === "CARROSSEL") {
        if (urls.length < 2 || urls.length > 10) throw new Error("carrossel precisa de 2 a 10 mídias");
        const filhos = [];
        for (const u of urls) {
          const c = await graph(env, "POST", `${a.ig_id}/media`, ehVideo(u) ? { media_type: "VIDEO", video_url: u, is_carousel_item: true } : { image_url: u, is_carousel_item: true });
          filhos.push(c.id);
        }
        for (const f of filhos) { const st = await esperarContainer(env, f, 20000); if (st !== "FINISHED") return { pendente: true, filhos, aviso: `item ${f} ainda ${st}; tente de novo em 1 min` }; }
        containerId = (await graph(env, "POST", `${a.ig_id}/media`, { media_type: "CAROUSEL", children: filhos.join(","), caption: a.legenda })).id;
      } else if (a.tipo === "REELS") {
        containerId = (await graph(env, "POST", `${a.ig_id}/media`, { media_type: "REELS", video_url: urls[0], caption: a.legenda, cover_url: a.capa_url, share_to_feed: a.no_feed !== false })).id;
      } else if (a.tipo === "STORY") {
        containerId = (await graph(env, "POST", `${a.ig_id}/media`, ehVideo(urls[0]) ? { media_type: "STORIES", video_url: urls[0] } : { media_type: "STORIES", image_url: urls[0] })).id;
      } else {
        containerId = (await graph(env, "POST", `${a.ig_id}/media`, { image_url: urls[0], caption: a.legenda })).id;
      }
      const st = await esperarContainer(env, containerId, 25000);
      if (st !== "FINISHED") return { publicado: false, container_id: containerId, status: st, proximo: "chame ig_publicar_container com este container_id em 1–2 min" };
      return publicarContainer(env, a.ig_id, containerId);
    },
  },
  {
    name: "ig_publicar_container",
    description: "Publica um container já criado (vídeo/reels que estava processando). Confere o status antes.",
    inputSchema: S({ ig_id: str("conta do Instagram"), container_id: str("devolvido por ig_publicar") }, ["ig_id", "container_id"]),
    run: async (env, a) => {
      const st = await esperarContainer(env, a.container_id, 25000);
      if (st !== "FINISHED") return { publicado: false, container_id: a.container_id, status: st };
      return publicarContainer(env, a.ig_id, a.container_id);
    },
  },
  {
    name: "ig_posts",
    description: "Lista os posts recentes de uma conta do Instagram com curtidas, comentários e link.",
    inputSchema: S({ ig_id: str("conta do Instagram"), limite: num("padrão 12") }, ["ig_id"]),
    run: async (env, a) => graphAll(env, `${a.ig_id}/media`, { fields: "id,caption,media_type,media_product_type,permalink,timestamp,like_count,comments_count" }, a.limite || 12),
  },
  {
    name: "ig_comentarios",
    description: "Lista comentários de um post do Instagram (com respostas).",
    inputSchema: S({ media_id: str("id do post") }, ["media_id"]),
    run: async (env, a) => graphAll(env, `${a.media_id}/comments`, { fields: "id,text,username,timestamp,hidden,like_count,replies{id,text,username,timestamp}" }, 200),
  },
  {
    name: "ig_responder",
    description: "Responde a um comentário do Instagram.",
    inputSchema: S({ comentario_id: str("id do comentário"), texto: str("resposta"), pagina_id: str("opcional: Página dona do anúncio (padrão PAGE_ID)") }, ["comentario_id", "texto"]),
    run: async (env, a) => graphComoPagina(env, "POST", `${a.comentario_id}/replies`, { message: a.texto }, a.pagina_id),
  },
  {
    name: "ig_ocultar",
    description: "Oculta (ou volta a mostrar) um comentário do Instagram. Não apaga.",
    inputSchema: S({ comentario_id: str("id do comentário"), ocultar: { type: "boolean", description: "padrão true" }, pagina_id: str("opcional: Página dona do anúncio (padrão PAGE_ID)") }, ["comentario_id"]),
    run: async (env, a) => graphComoPagina(env, "POST", a.comentario_id, { hide: a.ocultar !== false }, a.pagina_id),
  },
  // ------------------------------------------------------------ Mídia (bucket R2 "n3w-midia")
  // Organização: <projeto>/criativos/<CRIATIVO>/arquivo · <projeto>/testes/<AAAA-MM-DD>_<T##>/teste.json|metricas-<hora>.json|resultado.json
  //              privado/<projeto>/... (fotos de clientes: nunca públicas)
  {
    name: "midia_importar",
    description: "Copia um arquivo de uma URL https para o bucket de mídia. caminho no padrão <projeto>/criativos/<CRIATIVO>/<arquivo> (ou privado/<projeto>/... para fotos de clientes, que nunca ficam públicas). Retorna o link público (serve para subir_video/subir_imagem).",
    inputSchema: S({ url: str("https://..."), caminho: str("ex.: fotosadv/criativos/V02-H1/video.mp4") }, ["url", "caminho"]),
    run: async (env, a) => {
      const key = chaveValida(a.caminho);
      if (!/^https:\/\//.test(a.url || "")) throw new Error("URL precisa ser https");
      const r = await fetch(a.url);
      if (!r.ok) throw new Error(`Não consegui baixar (${r.status})`);
      const tipo = r.headers.get("content-type") || tipoPorExtensao(key);
      const len = Number(r.headers.get("content-length") || 0);
      const body = len ? r.body : await r.arrayBuffer();
      const obj = await bucket(env).put(key, body, { httpMetadata: { contentType: tipo }, customMetadata: { origem: a.url.slice(0, 500), em: new Date().toISOString() } });
      return { ok: true, caminho: key, bytes: obj.size, tipo, link: linkPublico(env, key) };
    },
  },
  {
    name: "midia_salvar_json",
    description: "Grava um JSON no bucket (ficha do teste, snapshot de métricas, resultado). Ex.: fotosadv/testes/2026-10-07_T02/metricas-16h.json",
    inputSchema: S({ caminho: str("termina em .json"), dados: { type: "object" } }, ["caminho", "dados"]),
    run: async (env, a) => {
      const key = chaveValida(a.caminho);
      if (!key.endsWith(".json")) throw new Error("caminho precisa terminar em .json");
      const txt = JSON.stringify(a.dados, null, 1);
      await bucket(env).put(key, txt, { httpMetadata: { contentType: "application/json; charset=utf-8" } });
      return { ok: true, caminho: key, bytes: txt.length, link: linkPublico(env, key) };
    },
  },
  {
    name: "midia_listar",
    description: "Lista arquivos do bucket por prefixo (ex.: fotosadv/criativos/ ou fotosadv/testes/2026-10-07). Com pastas=true mostra só as subpastas.",
    inputSchema: S({ prefixo: str("opcional"), pastas: { type: "boolean" }, limite: num("máx. 1000") }),
    run: async (env, a) => {
      const l = await bucket(env).list({ prefix: a.prefixo || "", limit: Math.min(a.limite || 500, 1000), delimiter: a.pastas ? "/" : undefined });
      return { pastas: l.delimitedPrefixes || [], arquivos: l.objects.map((o) => ({ caminho: o.key, bytes: o.size, em: o.uploaded, link: linkPublico(env, o.key) })), truncado: l.truncated };
    },
  },
  {
    name: "midia_ler",
    description: "Lê um arquivo de texto/JSON pequeno do bucket (até 200 KB).",
    inputSchema: S({ caminho: str("caminho") }, ["caminho"]),
    run: async (env, a) => {
      const o = await bucket(env).get(chaveValida(a.caminho));
      if (!o) throw new Error("não encontrado");
      if (o.size > 200000) throw new Error("arquivo grande demais para ler aqui; use o link");
      const t = await o.text();
      try { return JSON.parse(t); } catch { return t; }
    },
  },
];


// Espera o container do Instagram ficar pronto (vídeo leva segundos a minutos).
async function esperarContainer(env, id, maxMs) {
  const t0 = Date.now();
  let st = "IN_PROGRESS";
  while (Date.now() - t0 < maxMs) {
    const r = await graph(env, "GET", id, { fields: "status_code" });
    st = r.status_code || "FINISHED";
    if (st === "FINISHED" || st === "ERROR" || st === "EXPIRED") return st;
    await sleep(3000);
  }
  return st;
}
async function publicarContainer(env, igId, containerId) {
  const p = await graph(env, "POST", `${igId}/media_publish`, { creation_id: containerId });
  let link = null;
  try { link = (await graph(env, "GET", p.id, { fields: "permalink" })).permalink; } catch {}
  return { publicado: true, media_id: p.id, link };
}

function bucket(env) {
  if (!env.MIDIA) throw new Error("Bucket de mídia não ligado ao Worker (binding MIDIA → n3w-midia).");
  return env.MIDIA;
}
function chaveValida(k) {
  k = String(k || "").trim().replace(/^\/+/, "");
  if (!k || k.includes("..") || k.length > 400 || !/^[A-Za-z0-9._\-\/]+$/.test(k)) throw new Error("caminho inválido (use letras, números, . _ - /)");
  return k;
}
const PRIVADO = (k) => k.startsWith("privado/");
function linkPublico(env, k) { return PRIVADO(k) ? null : `${(env.PUBLIC_BASE || "").replace(/\/$/, "")}/m/${k}`; }
function tipoPorExtensao(k) {
  const e = k.split(".").pop().toLowerCase();
  return { mp4: "video/mp4", mov: "video/quicktime", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", json: "application/json", txt: "text/plain; charset=utf-8", srt: "text/plain; charset=utf-8", mp3: "audio/mpeg" }[e] || "application/octet-stream";
}

function programacaoMeta(prog) {
  if (!prog || !prog.length) return undefined;
  return prog.map((b) => ({
    start_minute: Math.round(Number(b.de) * 60),
    end_minute: Math.round(Number(b.ate) * 60),
    days: Array.isArray(b.dias) && b.dias.length ? b.dias : [0, 1, 2, 3, 4, 5, 6],
  }));
}
function resumoLinha(r) {
  const pick = (arr, types) => {
    if (!arr) return 0;
    for (const t of types) { const f = arr.find((x) => x.action_type === t); if (f) return Number(f.value); }
    return 0;
  };
  const compras = pick(r.actions, ["omni_purchase", "purchase", "offsite_conversion.fb_pixel_purchase"]);
  const receita = pick(r.action_values, ["omni_purchase", "purchase", "offsite_conversion.fb_pixel_purchase"]);
  const checkout = pick(r.actions, ["omni_initiated_checkout", "initiate_checkout", "offsite_conversion.fb_pixel_initiate_checkout"]);
  const gasto = Number(r.spend || 0);
  const out = {};
  for (const k of ["date_start", "date_stop", "campaign_id", "campaign_name", "adset_id", "adset_name", "ad_id", "ad_name", "age", "gender", "country", "region", "publisher_platform", "platform_position", "device_platform", "impression_device", "hourly_stats_aggregated_by_advertiser_time_zone"]) if (r[k] !== undefined) out[k] = r[k];
  Object.assign(out, {
    gasto, impressoes: Number(r.impressions || 0), alcance: Number(r.reach || 0), frequencia: Number(r.frequency || 0),
    cpm: Number(r.cpm || 0), cliques_link: Number(r.inline_link_clicks || 0), ctr_link: Number(r.inline_link_click_ctr || 0),
    cpc_link: Number(r.cost_per_inline_link_click || 0), checkout, compras, receita,
    cpa: compras ? +(gasto / compras).toFixed(2) : null, roas: gasto ? +(receita / gasto).toFixed(2) : null,
  });
  return out;
}

function arrayBufferToBase64(buf) {
  let s = ""; const b = new Uint8Array(buf);
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
  return btoa(s);
}


// ---------------------------------------------------------------- ORDEM FECHADA (02/12/2026, Othon 12h05)
// Toda escrita que muda dinheiro ou estado de objeto existente precisa de ordem_id de uma ordem aberta em
// ordens_meta (Supabase) que mande EXATAMENTE aquilo (mesmo id, mesma ação, mesmo valor e "de" = valor atual na Meta).
// Ordem é criada só pela sessão principal ou por rotina em código (ordem_criar); agente nunca cria a própria.
// Modo (automacao_config.ordem_fechada.modo): "registrar" = executa e registra se bateria; "bloquear" = recusa o que não bate
// (pausar e reduzir sem ordem seguem permitidos; com ordem divergente, não). Cada chamada fica em conector_chamadas.
const ORDEM_TOOLS = new Set(["alterar_orcamento", "ativar", "pausar", "alterar_lance", "editar_conjunto", "ligar_regra", "criar_regra"]);
const LIVRE_LOG = new Set(["criar_campanha", "criar_conjunto", "criar_criativo", "criar_anuncio", "criar_semelhante", "duplicar_campanha", "duplicar_conjunto", "renomear", "trocar_criativo"]);
let ultimoModo = null;

async function sbRpc(env, fn, p) {
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON) return null;
  try {
    const r = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: "POST", headers: { apikey: env.SUPABASE_ANON, Authorization: `Bearer ${env.SUPABASE_ANON}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p }), signal: AbortSignal.timeout(6000),
    });
    if (!r.ok) return null;
    return await r.json();
  } catch { return null; }
}

function resumirArgs(a) {
  const c = { ...a }; delete c.targeting_json; delete c.ordem_id;
  let t = JSON.stringify(c); if (t.length > 2000) t = t.slice(0, 2000);
  try { return JSON.parse(t); } catch { return { texto: t }; }
}

async function itensDaChamada(env, nome, a) {
  const lista = (v) => (Array.isArray(v) ? v : typeof v === "string" ? v.split(",").map((x) => x.trim()).filter(Boolean) : []);
  if (LIVRE_LOG.has(nome) || (nome === "editar_conjunto" && a.lance_reais == null) || (nome === "criar_regra" && !a.ligada)) return { livre: true, itens: [] };
  if (nome === "alterar_orcamento") {
    let de = null;
    try { const at = await graph(env, "GET", a.id, { fields: "daily_budget" }); de = at.daily_budget ? Number(at.daily_budget) / 100 : null; } catch {}
    const para = Math.round(Number(a.orcamento_diario_reais) * 100) / 100;
    return { itens: [{ objeto_id: String(a.id), acao: "orcamento", de, para }], so_reduz: de != null && para <= de };
  }
  if (nome === "ativar") return { itens: lista(a.ids).map((id) => ({ objeto_id: String(id), acao: "ativar" })) };
  if (nome === "pausar") return { itens: [{ objeto_id: String(a.id), acao: "pausar" }], so_reduz: true };
  if (nome === "alterar_lance" || nome === "editar_conjunto") {
    const ids = [...lista(a.conjunto_ids), ...lista(a.campanha_ids)];
    if (!ids.length && a.conjunto_id) ids.push(a.conjunto_id);
    return { itens: ids.map((id) => ({ objeto_id: String(id), acao: "lance", para: Number(a.lance_reais) })) };
  }
  if (nome === "ligar_regra") return { itens: [{ objeto_id: String(a.id), acao: a.ligada ? "ligar_regra" : "desligar_regra" }], so_reduz: !a.ligada };
  if (nome === "criar_regra") return { itens: [{ objeto_id: "0", acao: "ligar_regra" }] };
  return { livre: true, itens: [] };
}

async function checarOrdem(env, nome, a, quem) {
  if (!ORDEM_TOOLS.has(nome) && !LIVRE_LOG.has(nome)) return { seguir: true };
  let info;
  try { info = await itensDaChamada(env, nome, a); } catch { info = { itens: [] }; }
  const chk = await sbRpc(env, "conector_ordem_checar", {
    ferramenta: nome, chave: quem, ordem_id: a.ordem_id || null, itens: info.itens, livre: !!info.livre, so_reduz: !!info.so_reduz, args: resumirArgs(a),
  });
  if (chk && chk.modo) ultimoModo = chk.modo;
  if (!chk) {
    // Supabase fora: no modo bloquear só passa o que não gasta (pausar/reduzir) e o que é livre.
    if (ultimoModo === "bloquear" && !info.livre && !info.so_reduz) return { seguir: false, erro: "Bloqueado pela ORDEM FECHADA: não foi possível conferir a ordem (banco indisponível). Só pausar/reduzir seguem liberados. Tente de novo em 1 min." };
    return { seguir: true, chk: null };
  }
  if (chk.permitido === false) {
    return { seguir: false, chk, erro: `Bloqueado pela ORDEM FECHADA (${chk.veredito}). ${chk.detalhe || ""} Só dá para executar exatamente o que está numa ordem aberta (tabela ordens_meta): mesmo id, mesma ação, mesmo valor. Peça a ordem à sessão principal com o valor calculado; agente nunca cria a própria ordem. Não tente outro caminho.` };
  }
  return { seguir: true, chk };
}

// ---------------------------------------------------------------- MCP (JSON-RPC)

for (const t of TOOLS) {
  if (!ORDEM_TOOLS.has(t.name)) continue;
  t.inputSchema.properties.ordem_id = str("ORDEM FECHADA: id da ordem aberta (ordens_meta) que manda exatamente esta ação/valor. Sem ordem certa a chamada é registrada como fora de ordem (e recusada no modo bloquear).");
  t.description += " ORDEM FECHADA (02/12): passe ordem_id da ordem que manda exatamente isto; agente nunca inventa valor nem amplia a ordem.";
}
const TOOL_MAP = Object.fromEntries(TOOLS.map((t) => [t.name, t]));

async function handleRpc(env, msg, quem = "?") {
  const { id, method, params } = msg;
  const ok = (result) => ({ jsonrpc: "2.0", id, result });
  const fail = (code, message) => ({ jsonrpc: "2.0", id, error: { code, message } });

  switch (method) {
    case "initialize": {
      const v = PROTOCOL_VERSIONS.includes(params && params.protocolVersion) ? params.protocolVersion : PROTOCOL_VERSIONS[0];
      return ok({
        protocolVersion: v, serverInfo: SERVER_INFO, capabilities: { tools: { listChanged: false } },
        instructions: "Conector Meta Ads da N3w. ORDEM FECHADA: orçamento, ativar, pausar, lance e regras só com ordem_id de uma ordem exata (ordens_meta); nada fora dela. Tudo é criado PAUSADO. Ativar e aumentar orçamento exigem autorizacao_humana com a frase do Othon. Valores em reais. Identidade dos anúncios: só a Página do Facebook, nunca vincular conta do Instagram.",
      });
    }
    case "ping": return ok({});
    case "tools/list":
      return ok({ tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) });
    case "tools/call": {
      const t = TOOL_MAP[params && params.name];
      if (!t) return fail(-32602, `Ferramenta desconhecida: ${params && params.name}`);
      const ctx = {};
      const args = (params && params.arguments) || {};
      const ord = await checarOrdem(env, t.name, args, quem);
      if (!ord.seguir) {
        if (ord.chk && ord.chk.chamada_id) await sbRpc(env, "conector_chamada_fim", { chamada_id: ord.chk.chamada_id, executado: false, resultado: "recusado pela ordem fechada" });
        return ok({ isError: true, content: [{ type: "text", text: JSON.stringify({ erro: ord.erro, ordem_fechada: ord.chk || null }, null, 1) }] });
      }
      const fim = (executado, resultado) => (ord.chk && ord.chk.chamada_id ? sbRpc(env, "conector_chamada_fim", { chamada_id: ord.chk.chamada_id, executado, resultado: String(resultado).slice(0, 1500), usados: ord.chk.usados || [] }) : null);
      try {
        const run_args = { ...args }; delete run_args.ordem_id;
        const data = await t.run(env, run_args, ctx);
        await fim(true, JSON.stringify(data).slice(0, 600));
        const extra = ord.chk && !["livre"].includes(ord.chk.veredito) ? { ordem_fechada: { veredito: ord.chk.veredito, modo: ord.chk.modo, detalhe: ord.chk.detalhe } } : {};
        return ok({ content: [{ type: "text", text: JSON.stringify(Object.keys(extra).length ? { ...(typeof data === "object" && data ? data : { resultado: data }), ...extra } : data, null, 1) }] });
      } catch (e) {
        const info = e instanceof MetaError ? e.toJSON() : { erro: String(e.message || e) };
        await fim(false, JSON.stringify(info).slice(0, 600));
        return ok({ isError: true, content: [{ type: "text", text: JSON.stringify(info, null, 1) }] });
      }
    }
    default:
      if (method && method.startsWith("notifications/")) return null;
      return fail(-32601, `Método não suportado: ${method}`);
  }
}

function safeEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "POST, GET, OPTIONS, DELETE" };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });

    if (url.pathname === "/" || url.pathname === "/saude") {
      return Response.json({ ok: true, servidor: SERVER_INFO, graph_version: env.GRAPH_VERSION, token_configurado: !!env.META_TOKEN, chave_configurada: !!env.CONNECTOR_KEY, chave2_configurada: !!env.CONNECTOR_KEY_2, midia_ligada: !!env.MIDIA }, { headers: CORS });
    }

    // Arquivos públicos do bucket (para a Meta/Instagram buscarem). privado/ nunca é servido.
    if (url.pathname.startsWith("/m/") && (request.method === "GET" || request.method === "HEAD")) {
      const key = decodeURIComponent(url.pathname.slice(3));
      if (!env.MIDIA || PRIVADO(key) || key.includes("..")) return new Response("not found", { status: 404 });
      const obj = await env.MIDIA.get(key, { range: request.headers });
      if (!obj) return new Response("not found", { status: 404 });
      const h = new Headers(CORS); obj.writeHttpMetadata(h); h.set("etag", obj.httpEtag); h.set("accept-ranges", "bytes"); h.set("cache-control", "public, max-age=86400");
      let status = 200;
      if (obj.range && request.headers.get("range")) { const r = obj.range; const off = r.offset || 0; const len = r.length ?? obj.size - off; h.set("content-range", `bytes ${off}-${off + len - 1}/${obj.size}`); h.set("content-length", String(len)); status = 206; }
      return new Response(request.method === "HEAD" ? null : obj.body, { status, headers: h });
    }

    const m = url.pathname.match(/^\/mcp(?:\/([^/]+))?\/?$/);
    if (!m) return new Response("not found", { status: 404 });
    const bearer = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    // Uma chave por conta Claude: CONNECTOR_KEY (conta 1) e CONNECTOR_KEY_2 (conta 2). Revogar uma = apagar o secret.
    const chaves = [env.CONNECTOR_KEY, env.CONNECTOR_KEY_2].filter(Boolean);
    const quem = env.CONNECTOR_KEY && (safeEqual(m[1] || "", env.CONNECTOR_KEY) || safeEqual(bearer, env.CONNECTOR_KEY)) ? "conta1"
      : env.CONNECTOR_KEY_2 && (safeEqual(m[1] || "", env.CONNECTOR_KEY_2) || safeEqual(bearer, env.CONNECTOR_KEY_2)) ? "conta2" : null;
    if (!chaves.length || !quem) {
      return new Response("unauthorized", { status: 401, headers: CORS });
    }
    if (request.method === "GET") return new Response("method not allowed", { status: 405, headers: { ...CORS, Allow: "POST" } });
    if (request.method === "DELETE") return new Response(null, { status: 204, headers: CORS });
    if (request.method !== "POST") return new Response("method not allowed", { status: 405, headers: CORS });
    if (!env.META_TOKEN) return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32000, message: "META_TOKEN não configurado no Worker" } }, { headers: CORS });

    let body;
    try { body = await request.json(); } catch { return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "JSON inválido" } }, { status: 400, headers: CORS }); }

    const batch = Array.isArray(body);
    const results = (await Promise.all((batch ? body : [body]).map((msg) => handleRpc(env, msg, quem)))).filter(Boolean);
    if (!results.length) return new Response(null, { status: 202, headers: CORS });
    return Response.json(batch ? results : results[0], { headers: { ...CORS, "Content-Type": "application/json" } });
  },
};

export { TOOLS, handleRpc, resumoLinha };
