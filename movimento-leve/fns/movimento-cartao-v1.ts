// movimento-cartao v1 (13/12/2026, Othon aprovou cartão ao lado do Pix): pagamento no CARTÃO do Movimento Leve via Mercado Pago Checkout Pro (até 3x).
// Ações: cartao {email,nome,plano,desc,desc_em,quiz,utm,fbp,fbc,url} -> {ref,url,valor}: pedido em direto_pedidos funil 'chair' (dados.meio 'cartao', dados.mp_pref) + preferência MP external_reference=ref.
//        status {ref} -> {pago,valor}: procura pagamento aprovado por external_reference. Webhook MP (notification_url ?ref=) faz o mesmo.
// Ao pagar: status pago, vendas (meio cartao, líquido = net_received_amount), CAPI Purchase (event_id direto-REF) e e-mail de entrega (cópias da fn movimento v1).
// Pix continua nas fns movimento/movimento-desc; a /plano/ (fn movimento) só lê o pedido já pago.
const env = (k: string) => Deno.env.get(k) ?? "";
const SB = env("SUPABASE_URL"), SK = env("SUPABASE_SERVICE_ROLE_KEY"), MP = env("TAROT_MP_ACCESS_TOKEN");
const GRAPH = "https://graph.facebook.com/" + (env("META_GRAPH_VERSION") || "v23.0");
const FUNIL = "chair";
const PLANOS: Record<string, { v: number; n: string; id: string }> = {
  "1": { v: 37, n: "Movimento Leve · Plano de 4 semanas", id: "ML-PLANO4" },
  "2": { v: 97, n: "Movimento Leve · Plano de 12 semanas", id: "ML-PLANO12" },
};
const SITE = "https://movimento-leve.vercel.app";
const FN = env("SUPABASE_URL") + "/functions/v1/movimento-cartao";
const PDF_EBOOK = SITE + "/e/d5443566fdc2c8d358cc385b/", PDF_CART = SITE + "/e/d5443566fdc2c8d358cc385b/cartoes/";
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
  if (!/^ML[0-9A-F]{10}$/.test(ref)) return null;
  return (await db(`direto_pedidos?ref=eq.${ref}&funil=eq.${FUNIL}&select=*`)).data?.[0] || null;
}
const teste = (o: any) => (o?.rastreio?.utm?.utm_source || "") === "teste-interno";
const patch = (o: any, body: unknown) => db(`direto_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body });
const planoDe = (o: any) => (o?.dados?.plano === "2" ? "2" : "1");
const links = (o: any) => ({ plano: SITE + "/plano/?ref=" + o.ref, ebook: PDF_EBOOK, cartoes: PDF_CART });

async function cartao(b: any, req: Request) {
  const mail = String(b.email || "").trim().toLowerCase().slice(0, 120);
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(mail)) return out(400, { erro: "email", msg: "Confira o seu e-mail: o plano chega nele." });
  const nome = txt(b.nome, 60), desc = !!b.desc;
  const plano = desc ? "1" : (PLANOS[String(b.plano)] ? String(b.plano) : "1");
  const valor = desc ? 18.5 : PLANOS[plano].v;
  const utm = Object.fromEntries(Object.entries(b.utm || {}).map(([k, v]) => [txt(k, 30), txt(v, 120)]));
  const rastreio = { ip: (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || null, ua: req.headers.get("user-agent"), fbp: txt(b.fbp, 120) || null, fbc: txt(b.fbc, 200) || null, url: txt(b.url, 300), utm };
  const ref = "ML" + hex(5);
  const dados: any = { nome, plano, meio: "cartao", quiz: limpaQuiz(b.quiz), versao: desc ? "quiz-v1-desc-cartao" : "quiz-v1-cartao" };
  if (desc) { dados.desconto = true; dados.desc_em = txt(b.desc_em, 40) || new Date().toISOString(); }
  const ins = await db("direto_pedidos", { method: "POST", prefer: "return=representation", body: { ref, funil: FUNIL, status: utm.utm_source === "teste-interno" ? "teste" : "aguardando", valor, email: mail, rastreio, dados } });
  if (!ins.ok || !ins.data?.[0]) return out(500, { erro: "salvar" });
  const o = ins.data[0];
  const volta = SITE + "/quiz/?cartao=" + ref;
  const r = await mp("/checkout/preferences", { method: "POST", body: JSON.stringify({
    items: [{ id: PLANOS[plano].id, title: PLANOS[plano].n + (desc ? " (50% off)" : ""), quantity: 1, unit_price: valor, currency_id: "BRL" }],
    payer: { email: mail }, external_reference: ref, notification_url: FN + "?ref=" + ref,
    back_urls: { success: volta, pending: volta, failure: volta + "&f=1" }, auto_return: "approved", statement_descriptor: "MOVIMENTOLEVE",
    payment_methods: { excluded_payment_types: [{ id: "ticket" }, { id: "bank_transfer" }, { id: "atm" }], installments: 3 } }) });
  if (!r.ok || !r.body?.init_point) { console.error("mp pref", r.status, JSON.stringify(r.body).slice(0, 300)); return out(502, { erro: "cartao", msg: "Não consegui abrir o pagamento no cartão agora. Tente o Pix." }); }
  await patch(o, { dados: { ...dados, mp_pref: String(r.body.id) } });
  return out(200, { ref, url: r.body.init_point, valor });
}

async function capi(o: any) {
  const u = o.rastreio?.utm || {};
  const pixel = env("TAROT_PIXEL_ID"), token = env("TAROT_CAPI_TOKEN") || env("META_CAPI_TOKEN");
  if (!pixel || !token || u.utm_source === "teste-interno") return;
  const rs = o.rastreio || {};
  const ud: any = { external_id: [await sha(o.ref)] };
  if (o.email) ud.em = [await sha(String(o.email).trim().toLowerCase())];
  if (rs.ip) ud.client_ip_address = rs.ip; if (rs.ua) ud.client_user_agent = rs.ua; if (rs.fbp) ud.fbp = rs.fbp; if (rs.fbc) ud.fbc = rs.fbc;
  const ev = { event_name: "Purchase", event_time: Math.floor(Date.now() / 1000), event_id: `direto-${o.ref}`, action_source: "website", event_source_url: rs.url || "", user_data: ud,
    custom_data: { value: Number(o.valor), currency: "BRL", content_name: "movimento", order_id: o.ref } };
  try { const r = await fetch(`${GRAPH}/${pixel}/events?access_token=${encodeURIComponent(token)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ data: [ev] }) }); if (r.ok) await patch(o, { capi_ok: true }); } catch (e) { console.error("capi", e); }
}
async function envia(o: any) {
  const key = env("RESEND_API_KEY"); if (!key || !o.email || /@example\.com$/.test(o.email)) return false;
  const l = links(o), nome = esc(o.dados?.nome || ""), doze = planoDe(o) === "2";
  const html = `<div style="font-family:Arial,sans-serif;font-size:16px;color:#22303f;max-width:520px">
<p>Olá${nome ? ", " + nome : ""}! Seu pagamento foi confirmado.</p><p>Aqui está o seu <b>plano de ${doze ? "12" : "4"} semanas de Tai Chi na cadeira</b>, montado com as suas respostas:</p>
<p><a href="${l.plano}" style="background:#f8c31b;color:#1d1d1d;padding:13px 18px;border-radius:4px;text-decoration:none;font-weight:bold;display:inline-block">Abrir o meu plano</a></p>
<p><a href="${l.ebook}" style="color:#14244d;font-weight:bold">Guia com os 12 movimentos</a> · <a href="${l.cartoes}" style="color:#14244d;font-weight:bold">Cartões de Bolso (presente)</a></p>
<p>Comece pelo Dia 1, com 7 minutos. Faça sempre no seu ritmo.</p>
<p style="font-size:13px;color:#6b7684">Conteúdo educativo, não substitui orientação médica. Pare qualquer movimento que cause dor.<br>Garantia de 7 dias: se não gostar, responda este e-mail pedindo o reembolso.<br>Pedido ${o.ref} · Movimento Leve</p></div>`;
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "Movimento Leve <guia@minhaleitura.com>", to: [o.email], subject: "Seu plano de Tai Chi na cadeira está pronto", html }) });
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
  if (o.dados?.meio !== "cartao") return false;
  const r = await mp("/v1/payments/search?sort=date_created&criteria=desc&external_reference=" + encodeURIComponent(o.ref)); if (!r.ok) return false;
  const p = (r.body?.results || []).find((x: any) => x.status === "approved" && x.external_reference === o.ref && Number(x.transaction_amount) >= Number(o.valor) - 0.01);
  if (!p) return false;
  const up = await db(`direto_pedidos?id=eq.${o.id}&status=neq.pago`, { method: "PATCH", prefer: "return=representation", body: { status: "pago", pago_em: new Date().toISOString(), gateway_id: "pay:" + p.id } });
  if (!up.data?.length) return true;
  Object.assign(o, up.data[0]);
  const u = o.rastreio?.utm || {}, pl = PLANOS[planoDe(o)];
  const liq = Number(p.transaction_details?.net_received_amount) || Number(o.valor) * 0.95;
  if (!teste(o)) await db("vendas", { method: "POST", prefer: "resolution=ignore-duplicates,return=minimal", body: { id: `mp:${o.ref}`, plataforma: "mercadopago", transacao: o.ref, evento: "pago", status: "aprovada",
    produto_id: pl.id, produto: pl.n, projeto: "funil-direto", valor_bruto: o.valor, liquido: +liq.toFixed(2), moeda: "BRL", meio: "cartao", pais: "BR", data_venda: new Date().toISOString(), verificado: true, origem: "direto",
    raw: { parcelas: p.installments || 1, link: { sources: { src: FUNIL, utm_source: u.utm_source || null, utm_content: u.utm_content || null, utm_campaign: u.utm_campaign || null, utm_term: u.utm_term || null } } } } });
  await capi(o);
  await entregar(o);
  return true;
}
async function status(b: any) {
  let o = await pedido(String(b.ref || "")); if (!o) return out(404, { erro: "pedido" });
  if (o.status !== "pago") { await confere(o); o = await pedido(o.ref); }
  if (o.status !== "pago") return out(200, { pago: false });
  return out(200, { pago: true, valor: o.valor });
}
async function webhook(req: Request, b: any) {
  const u = new URL(req.url);
  let ref = u.searchParams.get("ref") || "";
  const id = b?.data?.id || u.searchParams.get("data.id") || u.searchParams.get("id");
  const tipo = b?.type || b?.topic || u.searchParams.get("type") || u.searchParams.get("topic");
  if (id && tipo === "payment") { const p = await mp("/v1/payments/" + encodeURIComponent(String(id))); if (p.ok && p.body?.external_reference) ref = String(p.body.external_reference); }
  const o = ref ? await pedido(ref) : null;
  if (o) await confere(o);
  return out(200, { ok: true });
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  let b: any = {}; try { const t = await req.text(); b = t ? JSON.parse(t) : {}; } catch { b = {}; }
  try {
    if (b.acao === "cartao") return await cartao(b, req);
    if (b.acao === "status") return await status(b);
    return await webhook(req, b);
  } catch (e) { console.error(e); return out(500, { erro: "falha" }); }
});
