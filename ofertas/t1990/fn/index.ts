// t1990 v1 (15/12/2026, Central N3w): checkout único das 10 ofertas do teste rápido a R$ 19,90 (anúncio → checkout direto).
// oferta_pedidos funil 't1990-<k>', ref T9 + 10 hex, status t9_iniciado / t9_aguardando / pago. Pixel de Testes 1226670590022207.
// Ações (POST JSON): pix {k, dados:{nome,email,nasc?}, desconto?, ref?, utm, fbp, fbc, url} · status {ref} · acesso {ref} (mapa) · pedido {ref} (dados p/ desconto)
//   cron (x-n3w-key): confere Pix das últimas 3 h + e-mails de Pix não pago (10 min / 3 h / 22 h, 50% por 48 h) · simular {ref} · subir (?acao=subir, x-path, x-bucket) · saude
// GET ?sair=REF → descadastra dos lembretes.
const env = (k: string) => Deno.env.get(k) ?? "";
const SB = env("SUPABASE_URL"), SK = env("SUPABASE_SERVICE_ROLE_KEY"), MP = env("TAROT_MP_ACCESS_TOKEN");
const GRAPH = "https://graph.facebook.com/" + (env("META_GRAPH_VERSION") || "v23.0");
const SITE = env("T1990_SITE") || "https://oferta-do-dia-2027.vercel.app";
const PIXEL = "1226670590022207", VALOR = 19.9, VALOR_DESC = 9.95, BUCKET = "teste-1990";
type Of = { nome: string; nasc?: boolean; arq?: { b: string; p: string; n: string }[]; pag?: boolean; de: string };
const OF: Record<string, Of> = {
  md: { nome: "Mapa do Dinheiro 2027", nasc: true, pag: true, de: "Mapa do Dinheiro" },
  an: { nome: "Teste do Anjo da Guarda", nasc: true, pag: true, de: "Seu Anjo da Guarda" },
  bi: { nome: "Bíblia Etíope Completa", arq: [{ b: "biblia-etiope", p: "biblia-etiope-completa.pdf", n: "Bíblia Etíope Completa (PDF)" }], de: "Bíblia Etíope" },
  tk: { nome: "Fé que Fica · 30 respostas", arq: [{ b: BUCKET, p: "fe-que-fica.pdf", n: "Fé que Fica · 30 respostas (PDF)" }], de: "Fé que Fica" },
  ho: { nome: "Ho'oponopono 21 Dias", arq: [{ b: BUCKET, p: "hooponopono-21-dias.pdf", n: "Ho'oponopono 21 Dias (PDF)" }], de: "Ho'oponopono 21 Dias" },
  ca: { nome: "Calendário das Bruxas 2027", nasc: true, pag: true, de: "Calendário das Bruxas" },
  ag: { nome: "Agenda da Bruxa 2027", nasc: true, de: "Agenda da Bruxa" },
  vp: { nome: "Quem Você Foi na Vida Passada", nasc: true, pag: true, de: "Vida Passada" },
  nm: { nome: "Seu Número Mestre 2027", nasc: true, pag: true, de: "Número Mestre 2027" },
  dc: { nome: "Decreto 2027 · Kit da Manifestação", arq: [{ b: BUCKET, p: "decreto-2027-kit.pdf", n: "Kit Decreto 2027 pra imprimir (PDF)" }], de: "Decreto 2027" },
  kn: { nome: "Mega Kit de Natal pra imprimir", arq: [{ b: BUCKET, p: "mega-kit-natal.pdf", n: "Mega Kit de Natal pra imprimir (PDF, 32 páginas)" }], de: "Mega Kit de Natal" },
  cm: { nome: "Calendário de Mesa 2027 + Kit da Virada", arq: [{ b: BUCKET, p: "calendario-mesa-2027-kit-virada.pdf", n: "Calendário de Mesa 2027 (12 modelos) + Kit da Virada (PDF)" }], de: "Calendário de Mesa 2027" },
};
const SIGNOS: [string, number, number][] = [["capricornio", 1, 19], ["aquario", 2, 18], ["peixes", 3, 20], ["aries", 4, 19], ["touro", 5, 20], ["gemeos", 6, 20], ["cancer", 7, 22], ["leao", 8, 22], ["virgem", 9, 22], ["libra", 10, 22], ["escorpiao", 11, 21], ["sagitario", 12, 21], ["capricornio", 12, 31]];
const signoDe = (nasc: string) => { const [, m, d] = nasc.split("-").map(Number); for (const [s, mm, dd] of SIGNOS) if (m < mm || (m === mm && d <= dd)) return s; return "capricornio"; };
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, x-n3w-key, x-path, x-bucket", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
const out = (c: number, o: unknown) => new Response(JSON.stringify(o), { status: c, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
async function db(path: string, init: { method?: string; body?: unknown; prefer?: string } = {}) {
  const r = await fetch(SB + "/rest/v1/" + path, { method: init.method || "GET", headers: { apikey: SK, Authorization: "Bearer " + SK, "Content-Type": "application/json", ...(init.prefer ? { Prefer: init.prefer } : {}) }, body: init.body ? JSON.stringify(init.body) : undefined });
  const t = await r.text(); let data: any = null; try { data = t ? JSON.parse(t) : null; } catch { data = t; }
  if (!r.ok) console.error("db", path.split("?")[0], r.status, t.slice(0, 300));
  return { ok: r.ok, data };
}
async function mp(path: string, init: RequestInit = {}) {
  const r = await fetch("https://api.mercadopago.com" + path, { ...init, headers: { Authorization: "Bearer " + MP, "Content-Type": "application/json", accept: "application/json", ...(init.headers || {}) } });
  let body: any = null; try { body = await r.json(); } catch { /* */ }
  return { ok: r.ok, status: r.status, body };
}
const rnd = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => x.toString(16).padStart(2, "0")).join("");
const sha = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), (b) => b.toString(16).padStart(2, "0")).join("");
const txt = (v: unknown, n = 60) => String(v ?? "").replace(/[<>{}\\]/g, "").trim().slice(0, n);
const limpaEmail = (e: unknown) => { const s = String(e || "").trim().toLowerCase(); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length < 200 ? s : ""; };
const REF_OK = (r: string) => /^T9[0-9A-F]{10}$/.test(r);
const esc = (s: string) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const brl = (v: number) => "R$ " + Number(v).toFixed(2).replace(".", ",");
const kDe = (o: any) => String(o.funil || "").replace("t1990-", "");
const ler = async (ref: string) => (await db(`oferta_pedidos?ref=eq.${ref}&funil=like.t1990-*&select=*`)).data?.[0];
async function chave(req: Request) {
  const k = (await db("helper_tokens?nome=eq.n3w_cron_key&select=token")).data?.[0]?.token;
  return !!k && req.headers.get("x-n3w-key") === k;
}
function nascOk(s: unknown) {
  const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m) return "";
  const a = +m[1], me = +m[2], d = +m[3]; if (a < 1910 || a > 2020 || me < 1 || me > 12 || d < 1 || d > 31) return "";
  return m[0];
}
async function pix(b: any, req: Request) {
  if (!MP) return out(503, { erro: "indisponivel" });
  let ref = String(b.ref || ""); let o = REF_OK(ref) ? await ler(ref) : null;
  const k = o ? kDe(o) : String(b.k || ""); const of = OF[k]; if (!of) return out(400, { erro: "oferta" });
  const x = b.dados || {};
  const nome = txt(x.nome, 60) || o?.dados?.nome || "", email = limpaEmail(x.email) || o?.email || "", nasc = nascOk(x.nasc) || o?.dados?.nasc || "";
  if (nome.length < 2) return out(400, { erro: "Digite o seu nome." });
  if (!email) return out(400, { erro: "Digite um e-mail válido: é para onde mandamos o seu pedido." });
  if (of.nasc && !nasc) return out(400, { erro: "Digite a sua data de nascimento." });
  const desc = b.desconto === true, V = desc ? VALOR_DESC : VALOR;
  if (o?.status === "pago") return out(200, { ref, pago: true });
  if (o && o.qr && o.email === email && Number(o.valor) === V && Date.now() - new Date(o.pix_em).getTime() < 25 * 60e3) return out(200, { ref, qr: o.qr, qr64: o.qr_b64, valor: V });
  if (!o) {
    ref = "T9" + rnd(5).toUpperCase();
    const utm = Object.fromEntries(Object.entries(b.utm || {}).map(([kk, v]) => [kk, txt(v, 120)]));
    const rastreio = { utm, fbp: txt(b.fbp, 120), fbc: txt(b.fbc, 300), url: txt(b.url, 300), ip: req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "", ua: txt(req.headers.get("user-agent"), 300), teste: utm.utm_source === "teste-interno" };
    const ins = await db("oferta_pedidos", { method: "POST", prefer: "return=representation", body: { ref, funil: "t1990-" + k, dados: { nome, email, nasc }, valor: V, status: "t9_iniciado", email, rastreio } });
    if (!ins.ok) return out(500, { erro: "Falha ao salvar. Tente de novo." });
    o = ins.data[0];
  }
  const r = await mp("/v1/orders", { method: "POST", headers: { "X-Idempotency-Key": crypto.randomUUID() },
    body: JSON.stringify({ type: "online", processing_mode: "automatic", external_reference: ref, total_amount: V.toFixed(2), payer: { email, first_name: nome.split(" ")[0] },
      transactions: { payments: [{ amount: V.toFixed(2), payment_method: { id: "pix", type: "bank_transfer" } }] } }) });
  if (!r.ok) { console.error("mp order", r.status, JSON.stringify(r.body).slice(0, 400)); return out(502, { erro: "Não consegui gerar o Pix agora. Tente de novo em instantes." }); }
  const pm = r.body.transactions?.payments?.[0]?.payment_method || {};
  await db(`oferta_pedidos?ref=eq.${ref}`, { method: "PATCH", prefer: "return=minimal", body: { email, valor: V, dados: { ...(o.dados || {}), nome, email, nasc, ...(desc ? { desconto: 50, desc_em: o.dados?.desc_em || new Date().toISOString() } : {}) }, gateway_id: String(r.body.id), qr: pm.qr_code, qr_b64: pm.qr_code_base64, status: "t9_aguardando", pix_em: new Date().toISOString() } });
  return out(200, { ref, qr: pm.qr_code, qr64: pm.qr_code_base64, valor: V });
}
async function conferePago(o: any) {
  const s = await mp(`/v1/payments/search?external_reference=${encodeURIComponent(o.ref)}&status=approved&limit=5`);
  if (s.ok && (s.body?.results || []).some((x: any) => x.external_reference === o.ref && Number(x.transaction_amount) >= Number(o.valor) - 0.01)) return true;
  if (!o.gateway_id) return false;
  const r = await mp("/v1/orders/" + encodeURIComponent(o.gateway_id)); if (!r.ok) return false;
  const od = r.body || {}, p = od.transactions?.payments?.[0] || {};
  const pago = od.status === "processed" || p.status === "processed" || od.status_detail === "accredited" || p.status_detail === "accredited";
  return pago && od.external_reference === o.ref && Number(od.total_amount) >= Number(o.valor) - 0.01;
}
async function enviar(to: string, de: string, assunto: string, html: string, idem: string, tag: string) {
  const key = env("RESEND_API_KEY"); if (!key || !to) return { ok: false, erro: "sem chave/destino" };
  const dom = env("DIRETO_EMAIL_DOMAIN") || "minhaleitura.com"; const resp = env("DIRETO_REPLY_TO");
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json", "Idempotency-Key": idem },
    body: JSON.stringify({ from: `${de} <pedido@${dom}>`, ...(resp ? { reply_to: resp } : {}), to: [to], subject: assunto, html, tags: [{ name: "fluxo", value: tag }] }) });
  return { ok: r.ok, erro: r.ok ? "" : r.status + " " + (await r.text()).slice(0, 200) };
}
const caixa = (corpo: string) => `<div style="font-family:Arial,sans-serif;max-width:540px;margin:auto;color:#222;line-height:1.55">${corpo}</div>`;
const botao = (href: string, t: string) => `<p style="text-align:center;margin:26px 0"><a href="${href}" style="background:#16794c;color:#fff;padding:14px 26px;border-radius:10px;text-decoration:none;font-weight:bold">${t}</a></p>`;
async function confirma(o: any) {
  const up = await db(`oferta_pedidos?id=eq.${o.id}&status=eq.t9_aguardando`, { method: "PATCH", prefer: "return=representation", body: { status: "pago", pago_em: new Date().toISOString() } });
  if (!up.ok || !up.data?.length) return;
  const k = kDe(o), of = OF[k], u = o.rastreio?.utm || {};
  if (!o.rastreio?.teste) await db("vendas", { method: "POST", prefer: "resolution=ignore-duplicates,return=minimal", body: { id: "mp:" + o.ref, plataforma: "mercadopago", transacao: o.ref, evento: "pago", status: "aprovada", produto_id: "OF-T1990-" + k.toUpperCase(), produto: of.nome, projeto: "oferta-t1990",
    valor_bruto: o.valor, liquido: +(Number(o.valor) * 0.99).toFixed(2), moeda: "BRL", meio: "pix", pais: "BR", data_venda: new Date().toISOString(), verificado: true, origem: "oferta",
    raw: { customer: { email: o.email }, link: { sources: { src: "t1990-" + k, utm_source: u.utm_source || null, utm_content: u.utm_content || null, utm_campaign: u.utm_campaign || null, utm_term: u.utm_term || null } } } } });
  const link = `${SITE}/${k}/meu/?ref=${encodeURIComponent(o.ref)}`;
  const nome = esc((o.dados?.nome || "").split(" ")[0]);
  const corpo = caixa(`<p>Olá${nome ? ", " + nome : ""}!</p><p>Seu pagamento de ${brl(o.valor)} foi confirmado. O seu <b>${esc(of.nome)}</b> está pronto:</p>${botao(link, "Abrir meu pedido")}
<p>Guarde este e-mail: o link abre de novo em qualquer celular ou computador. Garantia de 7 dias: se não gostar, responda este e-mail e devolvemos o valor.</p><p style="font-size:12px;color:#888;margin-top:28px">Pedido ${o.ref}. Produto digital, nada é enviado pelo correio.</p>`);
  const r = await enviar(o.email, of.de, `Seu ${of.nome} está pronto`, corpo, "t1990-" + o.ref, "t1990-entrega");
  if (!r.ok) await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { erro: "email " + r.erro } });
  const token = env("TAROT_CAPI_TOKEN") || env("META_CAPI_TOKEN");
  if (token && !o.rastreio?.teste) {
    const rs = o.rastreio || {};
    const ud: any = { external_id: [await sha(o.ref)] }; if (o.email) ud.em = [await sha(o.email)];
    if (rs.ip) ud.client_ip_address = rs.ip; if (rs.ua) ud.client_user_agent = rs.ua; if (rs.fbp) ud.fbp = rs.fbp; if (rs.fbc) ud.fbc = rs.fbc;
    const ev = { event_name: "Purchase", event_time: Math.floor(Date.now() / 1000), event_id: "t1990-" + o.ref, action_source: "website", event_source_url: rs.url || SITE + "/" + k + "/", user_data: ud,
      custom_data: { value: Number(o.valor), currency: "BRL", content_name: "t1990-" + k, content_ids: ["t1990-" + k], order_id: o.ref } };
    const rr = await fetch(`${GRAPH}/${PIXEL}/events?access_token=${encodeURIComponent(token)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ data: [ev] }) });
    const tt = rr.ok ? "" : (await rr.text()).slice(0, 200);
    await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { capi_ok: rr.ok, ...(rr.ok ? {} : { erro: "capi " + rr.status + " " + tt }) } });
  }
}
async function assinar(b: string, path: string) {
  const r = await fetch(`${SB}/storage/v1/object/sign/${b}/${path}`, { method: "POST", headers: { apikey: SK, Authorization: "Bearer " + SK, "Content-Type": "application/json" }, body: JSON.stringify({ expiresIn: 7 * 86400 }) });
  const j = await r.json().catch(() => ({})); return j.signedURL ? SB + "/storage/v1" + j.signedURL : null;
}
async function status(b: any) {
  const ref = String(b.ref || ""); if (!REF_OK(ref)) return out(400, { erro: "ref" });
  let o = await ler(ref); if (!o) return out(404, { erro: "pedido" });
  if (o.status === "t9_aguardando" && await conferePago(o)) { await confirma(o); o = await ler(ref); }
  const k = kDe(o), of = OF[k], nasc = o.dados?.nasc || "";
  const base: any = { ref, k, status: o.status, nome: (o.dados?.nome || "").split(" ")[0], nomeCompleto: o.dados?.nome || "", valor: Number(o.valor), email: o.email };
  if (o.status !== "pago") return out(200, { ...base, pago: false });
  const res: any = { ...base, pago: true, plano: 2 };
  if (nasc) { const [a, m, d] = nasc.split("-").map(Number); Object.assign(res, { nasc, signo: signoDe(nasc), a, m, d }); }
  const arqs = [...(of.arq || [])];
  if (k === "ag") { const s = signoDe(nasc || "2000-01-01"); arqs.push({ b: "agenda-bruxa", p: `agenda-${s}.pdf`, n: "Agenda da Bruxa 2027 do seu signo (PDF)" }, { b: "agenda-bruxa", p: "tarot.pdf", n: "Bônus: Tarô (PDF)" }, { b: "agenda-bruxa", p: "ervas.pdf", n: "Bônus: Ervas (PDF)" }); }
  res.arquivos = []; for (const a of arqs) res.arquivos.push({ n: a.n, url: await assinar(a.b, a.p) });
  return out(200, res);
}
async function pedido(b: any) {
  const ref = String(b.ref || ""); if (!REF_OK(ref)) return out(400, { erro: "ref" });
  const o = await ler(ref); if (!o) return out(404, { erro: "pedido" });
  return out(200, { ref, k: kDe(o), status: o.status, nome: o.dados?.nome || "", email: o.email, nasc: o.dados?.nasc || "", desconto: !!o.dados?.c1 });
}
const E = [
  { n: 1, min: 10, ass: ["Seu pedido ficou pendente", "Separei 50% de desconto pra você"] },
  { n: 2, min: 180, ass: ["Ainda dá tempo (50% off)", "Seu pedido continua guardado"] },
  { n: 3, min: 22 * 60, ass: ["Últimas horas com 50% off", "O desconto acaba hoje"] },
];
async function cron(req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const agora = Date.now(); let pagos = 0, env_ = 0;
  const desde3 = new Date(agora - 3 * 3600e3).toISOString();
  const abertos = (await db(`oferta_pedidos?funil=like.t1990-*&status=eq.t9_aguardando&pix_em=gt.${desde3}&select=*&limit=80`)).data || [];
  for (const o of abertos) if (await conferePago(o)) { await confirma(o); pagos++; }
  const desde48 = new Date(agora - 47 * 3600e3).toISOString();
  const lista = (await db(`oferta_pedidos?funil=like.t1990-*&status=eq.t9_aguardando&pix_em=gt.${desde48}&select=*&limit=200`)).data || [];
  for (const o of lista) {
    const d = o.dados || {}; if (d.sair || o.rastreio?.teste && !d.teste_email) continue;
    const idade = (agora - new Date(o.pix_em).getTime()) / 60e3;
    const passo = [...E].reverse().find((e) => idade >= e.min && !d["c" + e.n]); if (!passo) continue;
    if (passo.n > 1 && !d["c" + (passo.n - 1)]) continue;
    const ja = (await db(`oferta_pedidos?email=eq.${encodeURIComponent(o.email)}&funil=eq.${o.funil}&status=eq.pago&select=id&limit=1`)).data || [];
    if (ja.length) { await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { dados: { ...d, sair: "ja_pagou" } } }); continue; }
    if (await conferePago(o)) { await confirma(o); pagos++; continue; }
    const k = kDe(o), of = OF[k], v = (o.id % 2) as 0 | 1;
    const link = `${SITE}/${k}/?r=${o.ref}&utm_source=email&utm_medium=email-cadencia&utm_content=t9e${passo.n}${"ab"[v]}`;
    const nome = esc((d.nome || "").split(" ")[0]);
    const fim = new Date(new Date(d.c1 || new Date().toISOString()).getTime() + 48 * 3600e3);
    const corpo = caixa(`<p>Olá${nome ? ", " + nome : ""}!</p><p>O seu pedido de <b>${esc(of.nome)}</b> ficou guardado, mas o Pix não foi pago.</p>
<p>Pra você não ficar sem, liberei <b>50% de desconto</b>: de ${brl(VALOR)} por <b>${brl(VALOR_DESC)}</b>, válido até ${fim.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}.</p>
${botao(link, "Pagar com 50% de desconto")}<p>É só tocar no botão: o Pix novo já sai com o desconto e o pedido chega no seu e-mail assim que o pagamento cair.</p>
<p style="font-size:12px;color:#888;margin-top:28px">Pedido ${o.ref}. Não quer mais lembretes? <a href="${SB}/functions/v1/t1990?sair=${o.ref}" style="color:#888">Clique aqui</a>.</p>`);
    const r = await enviar(o.email, of.de, passo.ass[v], corpo, `t1990-${o.ref}-c${passo.n}`, "t1990-pix");
    await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { dados: { ...d, ["c" + passo.n]: new Date().toISOString(), ["c" + passo.n + "v"]: "ab"[v], ...(passo.n === 1 ? { desconto: 50, desc_em: new Date().toISOString() } : {}), ...(r.ok ? {} : { c_erro: r.erro }) } } });
    if (r.ok) env_++;
  }
  return out(200, { conferidos: abertos.length, pagos, emails: env_ });
}
async function simular(b: any, req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const o = await ler(String(b.ref || "")); if (!o || !o.rastreio?.teste) return out(400, { erro: "só pedido de teste" });
  await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { status: "t9_aguardando" } });
  await confirma({ ...o, status: "t9_aguardando" });
  return out(200, { ok: true });
}
async function subir(req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const p = String(req.headers.get("x-path") || ""); if (!/^[a-z0-9._\/-]{3,80}$/.test(p)) return out(400, { erro: "path" });
  const bk = req.headers.get("x-bucket") === "pub" ? BUCKET + "-pub" : BUCKET;
  const ct = p.endsWith(".pdf") ? "application/pdf" : p.endsWith(".jpg") ? "image/jpeg" : p.endsWith(".png") ? "image/png" : "application/octet-stream";
  const r = await fetch(`${SB}/storage/v1/object/${bk}/${p}`, { method: "POST", headers: { apikey: SK, Authorization: "Bearer " + SK, "Content-Type": ct, "x-upsert": "true" }, body: req.body });
  return out(r.ok ? 200 : 500, { ok: r.ok, msg: r.ok ? "" : (await r.text()).slice(0, 200) });
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const u = new URL(req.url);
  try {
    const sair = u.searchParams.get("sair");
    if (sair && REF_OK(sair)) { const o = await ler(sair); if (o) await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { dados: { ...(o.dados || {}), sair: new Date().toISOString() } } });
      return new Response("<meta charset=utf-8><p style='font-family:Arial;padding:30px'>Pronto. Você não vai receber mais lembretes deste pedido.</p>", { headers: { "Content-Type": "text/html; charset=utf-8" } }); }
    if (u.searchParams.get("acao") === "subir") return await subir(req);
    let b: any = {}; try { const t = await req.text(); b = t ? JSON.parse(t) : {}; } catch { b = {}; }
    if (b.acao === "pix") return await pix(b, req);
    if (b.acao === "status" || b.acao === "acesso") return await status(b);
    if (b.acao === "pedido") return await pedido(b);
    if (b.acao === "cron") return await cron(req);
    if (b.acao === "simular") return await simular(b, req);
    if (b.acao === "saude") { const r = await mp("/users/me"); return out(200, { mp: r.ok ? "ok" : r.status, resend: !!env("RESEND_API_KEY"), capi: !!(env("TAROT_CAPI_TOKEN") || env("META_CAPI_TOKEN")) }); }
    return out(400, { erro: "acao" });
  } catch (e) { console.error(e); return out(500, { erro: "Falha inesperada." }); }
});
