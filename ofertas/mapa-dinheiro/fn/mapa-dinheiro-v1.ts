// mapa-dinheiro v1 (13/12/2026, Othon 13/12 21h35Z "vamos modelar esse previsao 2027? e otimizar?"): Mapa do Dinheiro 2027 (quiz signo → dia → década → ano → 5 perguntas → nome → revelação → Pix).
// Clone da fn dividas v5: Pix único Mercado Pago, desconto de saída (saida:true → 50%, dados.dg='saida'), desconto da cadência (desc_ref, 48 h do cad1, dg='email').
// Planos: 1 = Mapa do Dinheiro 2027 R$ 37 (padrão) · 2 = Mapa Completo 2027 R$ 67. direto_pedidos funil 'mapa-dinheiro', ref MD…, vendas MD-MAPA / MD-COMPLETO.
// O mapa é calculado no navegador (site/motor.js + tema-dinheiro.js) com dados.nasc; acesso devolve nome, nasc, plano, fonte e meta.
// Ações: pix {email,nome,nasc{d,m,a},plano,saida,utm,fbp,fbc,url,versao,quiz} -> {ref,qr,qr64,valor} · status {ref} · acesso {ref}
const env = (k: string) => Deno.env.get(k) ?? "";
const SB = env("SUPABASE_URL"), SK = env("SUPABASE_SERVICE_ROLE_KEY"), MP = env("TAROT_MP_ACCESS_TOKEN");
const GRAPH = "https://graph.facebook.com/" + (env("META_GRAPH_VERSION") || "v23.0");
const FUNIL = "mapa-dinheiro";
const PLANOS: Record<string, { v: number; n: string; id: string }> = {
  "1": { v: 37, n: "Mapa do Dinheiro 2027", id: "MD-MAPA" },
  "2": { v: 67, n: "Mapa Completo 2027", id: "MD-COMPLETO" },
};
const SITE = "https://mapadodinheiro2027.vercel.app";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, authorization", "Access-Control-Allow-Methods": "POST, OPTIONS" };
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
const sha = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), (b) => b.toString(16).padStart(2, "0")).join("");
const hex = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => x.toString(16).padStart(2, "0")).join("").toUpperCase();
const txt = (v: unknown, n = 80) => String(v ?? "").replace(/[<>{}\\]/g, "").trim().slice(0, n);
const esc = (s: string) => String(s || "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c] as string));
function limpaQuiz(q: any) {
  const o: Record<string, unknown> = {};
  if (!q || typeof q !== "object") return o;
  for (const [k, v] of Object.entries(q).slice(0, 50)) {
    const kk = txt(k, 20); if (!kk || kk === "email") continue;
    if (Array.isArray(v)) o[kk] = v.slice(0, 10).map((x) => txt(x, 60));
    else if (typeof v === "number") o[kk] = v;
    else o[kk] = txt(v, 60);
  }
  return o;
}
async function pedido(ref: string) {
  if (!/^MD[0-9A-F]{10}$/.test(ref)) return null;
  return (await db(`direto_pedidos?ref=eq.${ref}&funil=eq.${FUNIL}&select=*`)).data?.[0] || null;
}
const teste = (o: any) => (o?.rastreio?.utm?.utm_source || "") === "teste-interno";
const patch = (o: any, body: unknown) => db(`direto_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body });
const planoDe = (o: any) => (o?.dados?.plano === "2" ? "2" : "1");
const links = (o: any) => ({ acesso: SITE + "/mapa/?ref=" + o.ref });
function nascDe(b: any) { const d = Math.trunc(+b?.d), m = Math.trunc(+b?.m), a = Math.trunc(+b?.a); return d >= 1 && d <= 31 && m >= 1 && m <= 12 && a >= 1920 && a <= 2015 ? { d, m, a } : null; }

async function pix(b: any, req: Request) {
  let ori: any = null;
  if (b.desc_ref) { // cadência de e-mails: desconto de 50% por 48 h a partir do 1º e-mail
    ori = await pedido(String(b.desc_ref));
    const c1 = Date.parse(ori?.dados?.cad1 || "");
    if (!ori || !c1 || Date.now() > c1 + 48 * 3600e3) return out(410, { erro: "expirou", msg: "Este desconto expirou." });
    if (ori.status === "pago") return out(200, { pago: true });
  }
  const mail = String(ori ? ori.email : b.email || "").trim().toLowerCase().slice(0, 120);
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(mail)) return out(400, { erro: "email", msg: "Confira o seu e-mail: o acesso chega nele." });
  const nome = ori ? txt(ori.dados?.nome, 60) : txt(b.nome, 60), plano = ori ? planoDe(ori) : PLANOS[String(b.plano)] ? String(b.plano) : "1";
  const dg = ori ? "email" : b.saida === true ? "saida" : "";
  const valor = dg ? Math.round(PLANOS[plano].v * 50) / 100 : PLANOS[plano].v;
  const utm = ori ? { ...(ori.rastreio?.utm || {}), utm_medium: "email-cadencia" } : Object.fromEntries(Object.entries(b.utm || {}).map(([k, v]) => [txt(k, 30), txt(v, 120)]));
  const rastreio = { ip: (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || null, ua: req.headers.get("user-agent"), fbp: txt(b.fbp, 120) || null, fbc: txt(b.fbc, 200) || null, url: txt(b.url, 300), utm };
  const nasc = ori ? ori.dados?.nasc : nascDe(b.nasc);
  if (!nasc) return out(400, { erro: "nasc", msg: "Faltou a sua data de nascimento. Volte e responda de novo." });
  const ref = "MD" + hex(5);
  const ins = await db("direto_pedidos", { method: "POST", prefer: "return=representation", body: { ref, funil: FUNIL, status: utm.utm_source === "teste-interno" ? "teste" : "aguardando", valor, email: mail, rastreio, dados: { nome, nasc, plano, versao: ori ? ori.dados?.versao || "quiz-v1" : txt(b.versao, 20) || "quiz-v1", quiz: ori ? ori.dados?.quiz || {} : limpaQuiz(b.quiz), ...(dg ? { dg, desconto: 50 } : {}), ...(ori ? { desc_de: ori.ref } : {}) } } });
  if (!ins.ok || !ins.data?.[0]) return out(500, { erro: "salvar" });
  const o = ins.data[0];
  const r = await mp("/v1/orders", { method: "POST", headers: { "X-Idempotency-Key": crypto.randomUUID() },
    body: JSON.stringify({ type: "online", processing_mode: "automatic", external_reference: ref, total_amount: valor.toFixed(2), payer: { email: "pix-" + ref.toLowerCase() + "@minhaleitura.com" },
      transactions: { payments: [{ amount: valor.toFixed(2), payment_method: { id: "pix", type: "bank_transfer" } }] } }) });
  if (!r.ok) { console.error("mp", r.status, JSON.stringify(r.body).slice(0, 300)); return out(502, { erro: "pix", msg: "Não consegui gerar o Pix agora. Tente de novo." }); }
  const pm = r.body.transactions?.payments?.[0]?.payment_method || {};
  await patch(o, { gateway_id: String(r.body.id), qr: pm.qr_code, qr_b64: pm.qr_code_base64, pix_em: new Date().toISOString() });
  return out(200, { ref, qr: pm.qr_code, qr64: pm.qr_code_base64, valor });
}
async function capi(o: any) {
  const u = o.rastreio?.utm || {};
  const pixel = env("MAPA_PIXEL_ID") || "1825115638683940", token = env("MAPA_CAPI_TOKEN") || env("META_CAPI_TOKEN");
  if (!pixel || !token || u.utm_source === "teste-interno") return;
  const rs = o.rastreio || {};
  const ud: any = { external_id: [await sha(o.ref)] };
  if (o.email) ud.em = [await sha(String(o.email).trim().toLowerCase())];
  if (rs.ip) ud.client_ip_address = rs.ip; if (rs.ua) ud.client_user_agent = rs.ua; if (rs.fbp) ud.fbp = rs.fbp; if (rs.fbc) ud.fbc = rs.fbc;
  const ev = { event_name: "Purchase", event_time: Math.floor(Date.now() / 1000), event_id: `direto-${o.ref}`, action_source: "website", event_source_url: rs.url || "", user_data: ud,
    custom_data: { value: Number(o.valor), currency: "BRL", content_name: "mapa-dinheiro", order_id: o.ref } };
  try { const r = await fetch(`${GRAPH}/${pixel}/events?access_token=${encodeURIComponent(token)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ data: [ev] }) }); if (r.ok) await patch(o, { capi_ok: true }); } catch (e) { console.error("capi", e); }
}
async function envia(o: any) {
  const key = env("RESEND_API_KEY"); if (!key || !o.email || /@example\.com$/.test(o.email)) return false;
  const l = links(o), nome = esc(o.dados?.nome || ""), comp = planoDe(o) === "2";
  const html = `<div style="font-family:Arial,sans-serif;font-size:16px;color:#1d1b26;max-width:520px">
<p>Olá${nome ? ", " + nome : ""}! Seu pagamento foi confirmado.</p><p>O seu <b>${comp ? "Mapa Completo 2027" : "Mapa do Dinheiro 2027"}</b> está pronto, com os seus meses de virada e os dias fortes de cada mês:</p>
<p><a href="${l.acesso}" style="background:#1f8a4c;color:#fff;padding:13px 18px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block">Abrir o meu mapa</a></p>
<p>Guarde este e-mail: o link é o seu acesso o ano inteiro. No mapa tem um botão para salvar em PDF.</p>
<p style="font-size:13px;color:#6b7684">Previsão astrológica e numerológica para reflexão; não é recomendação financeira.<br>Garantia de 7 dias: se não gostar, responda este e-mail pedindo o reembolso.<br>Pedido ${o.ref} · Mapa do Dinheiro 2027</p></div>`;
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "Mapa do Dinheiro <mapa@minhaleitura.com>", to: [o.email], subject: "Seu Mapa do Dinheiro 2027 chegou", html }) });
    if (!r.ok) console.error("resend", r.status, (await r.text()).slice(0, 200));
    return r.ok;
  } catch (e) { console.error("resend", e); return false; }
}
async function entregar(o: any) {
  if (o.completo?.entregue_em) return;
  const ok = await envia(o);
  await patch(o, { completo: { entregue_em: new Date().toISOString(), email_ok: ok } });
}
async function confere(o: any) {
  if (o.status === "pago") return true;
  if (!o.gateway_id) return false;
  const r = await mp("/v1/orders/" + encodeURIComponent(o.gateway_id)); if (!r.ok) return false;
  const od = r.body || {}, t = od.transactions?.payments?.[0] || {};
  const pago = od.status === "processed" || t.status === "processed" || od.status_detail === "accredited" || t.status_detail === "accredited";
  if (!(pago && od.external_reference === o.ref && Number(od.total_amount) >= Number(o.valor) - 0.01)) return false;
  const up = await db(`direto_pedidos?id=eq.${o.id}&status=neq.pago`, { method: "PATCH", prefer: "return=representation", body: { status: "pago", pago_em: new Date().toISOString() } });
  if (!up.data?.length) return true;
  Object.assign(o, up.data[0]);
  const u = o.rastreio?.utm || {}, pl = PLANOS[planoDe(o)];
  if (!teste(o)) await db("vendas", { method: "POST", prefer: "resolution=ignore-duplicates,return=minimal", body: { id: `mp:${o.ref}`, plataforma: "mercadopago", transacao: o.ref, evento: "pago", status: "aprovada",
    produto_id: pl.id, produto: pl.n, projeto: "funil-direto",
    valor_bruto: o.valor, liquido: +(Number(o.valor) * 0.99).toFixed(2), moeda: "BRL", meio: "pix", pais: "BR", data_venda: new Date().toISOString(), verificado: true, origem: "direto",
    raw: { link: { sources: { src: FUNIL, utm_source: u.utm_source || null, utm_content: u.utm_content || null, utm_campaign: u.utm_campaign || null, utm_term: u.utm_term || null } } } } });
  await capi(o);
  await entregar(o);
  return true;
}
async function status(b: any) {
  let o = await pedido(String(b.ref || "")); if (!o) return out(404, { erro: "pedido" });
  if (o.status !== "pago") { await confere(o); o = await pedido(o.ref); }
  if (o.status !== "pago") return out(200, { pago: false });
  if (!o.completo?.entregue_em) { await entregar(o); }
  return out(200, { pago: true, valor: o.valor, links: links(o), email: o.email });
}
async function acesso(b: any) {
  let o = await pedido(String(b.ref || "")); if (!o) return out(404, { erro: "pedido" });
  if (o.status !== "pago") { await confere(o); o = await pedido(o.ref); }
  if (o.status !== "pago") return out(200, { pago: false });
  const n = o.dados?.nasc || {}, q = o.dados?.quiz || {};
  return out(200, { pago: true, plano: planoDe(o), nome: o.dados?.nome || "", d: n.d, m: n.m, a: n.a, fonte: q.fonte || "", meta: q.meta || "" });
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  let b: any = {}; try { const t = await req.text(); b = t ? JSON.parse(t) : {}; } catch { b = {}; }
  try {
    if (b.acao === "pix") return await pix(b, req);
    if (b.acao === "status") return await status(b);
    if (b.acao === "acesso") return await acesso(b);
    return out(400, { erro: "acao" });
  } catch (e) { console.error(e); return out(500, { erro: "falha" }); }
});
