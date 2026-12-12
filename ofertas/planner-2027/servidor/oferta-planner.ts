// oferta-planner v4: cartão (Mercado Pago Checkout Pro até 12x e Stripe Checkout), acao info (valor da parcela 12x do MP), plano único 47 na página. v3: bônus = guia para imprimir. v2: subir aceita bucket planner-midia (público, imagens/vídeos). v1 (11/12/2026, Central N3w): Planner Ano Bom 2027 (modelo Daily Routine Club).
// Servidor próprio para não mexer no `oferta` (outros funis). Tabela planner_pedidos, arquivos no bucket privado `planner`.
// Planos (preço só aqui): 1 = Planner 2027 em 1 estilo com o nome dela · 2 = Completo: 6 estilos + kit para imprimir.
// Ações (POST JSON): iniciar {nome, email, estilo, plano, utm, fbp, fbc, url} → {ref, valor}
//                    pix {ref, plano?} → {qr, qr64, valor} · status {ref} → {pago, arquivos?}
//                    varrer (cron, x-n3w-key) · simular {ref} (teste, x-n3w-key) · subir {path} (x-n3w-key → URL assinada de upload)
const env = (k: string) => Deno.env.get(k) ?? "";
const SB = env("SUPABASE_URL"), SK = env("SUPABASE_SERVICE_ROLE_KEY");
const MP = env("TAROT_MP_ACCESS_TOKEN");
const GRAPH = "https://graph.facebook.com/" + (env("META_GRAPH_VERSION") || "v23.0");
const SITE = env("PLANNER_SITE") || "https://anobom-planner.vercel.app";
const PLANOS: Record<string, number> = { "1": 27, "2": 47 };
const NOMEP: Record<string, string> = { "1": "Planner Ano Bom 2027", "2": "Planner Ano Bom 2027 · Completo" };
const ESTILOS = ["rosa", "classico", "lavanda", "vinho", "salvia", "grafite"];
const NOME_ESTILO: Record<string, string> = { rosa: "Rosa", classico: "Clássico", lavanda: "Lavanda", vinho: "Vinho", salvia: "Sálvia", grafite: "Grafite" };
const STRIPE = env("STRIPE_SECRET_KEY");
const FN_URL = SB + "/functions/v1/oferta-planner";
const KIT: [string, string][] = [["kit/guia-imprimir.pdf", "Guia para imprimir e encadernar"]]; // bônus do plano 2

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const out = (c: number, o: unknown) => new Response(JSON.stringify(o), { status: c, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
async function db(path: string, init: { method?: string; body?: unknown; prefer?: string } = {}) {
  const r = await fetch(SB + "/rest/v1/" + path, { method: init.method || "GET", headers: { apikey: SK, Authorization: "Bearer " + SK, "Content-Type": "application/json", ...(init.prefer ? { Prefer: init.prefer } : {}) }, body: init.body ? JSON.stringify(init.body) : undefined });
  const t = await r.text(); let data: any = null; try { data = t ? JSON.parse(t) : null; } catch { data = t; }
  if (!r.ok) console.error("db", path.split("?")[0], r.status, t.slice(0, 300));
  return { ok: r.ok, data };
}
async function st(path: string, body: unknown) {
  const r = await fetch(SB + "/storage/v1/" + path, { method: "POST", headers: { apikey: SK, Authorization: "Bearer " + SK, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  let j: any = null; try { j = await r.json(); } catch { /* */ }
  return { ok: r.ok, status: r.status, j };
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
const REF_OK = (r: string) => /^PL[0-9A-F]{10}$/.test(r);
const esc = (s: string) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const ler = async (ref: string) => (await db(`planner_pedidos?ref=eq.${ref}&select=*`)).data?.[0];
const chave = async (req: Request) => { const k = (await db("helper_tokens?nome=eq.n3w_cron_key&select=token")).data?.[0]?.token; return !!k && req.headers.get("x-n3w-key") === k; };

async function iniciar(b: any, req: Request) {
  const nome = txt(b.nome, 40), email = limpaEmail(b.email);
  const estilo = ESTILOS.includes(String(b.estilo)) ? String(b.estilo) : "rosa";
  const plano = PLANOS[String(b.plano)] ? String(b.plano) : "2";
  if (!nome) return out(400, { erro: "Digite o nome que vai na capa." });
  if (!email) return out(400, { erro: "Digite um e-mail válido: é para onde mandamos o seu planner." });
  const utm = Object.fromEntries(Object.entries(b.utm || {}).map(([k, v]) => [k, txt(v, 120)]));
  const ref = "PL" + rnd(5).toUpperCase();
  const rastreio = { utm, fbp: txt(b.fbp, 120), fbc: txt(b.fbc, 300), url: txt(b.url, 300), ip: req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "", ua: txt(req.headers.get("user-agent"), 300), teste: utm.utm_source === "teste-interno" };
  const ins = await db("planner_pedidos", { method: "POST", prefer: "return=minimal", body: { ref, nome, email, estilo, plano, valor: PLANOS[plano], status: "novo", rastreio } });
  if (!ins.ok) return out(500, { erro: "Falha ao salvar. Tente de novo." });
  return out(200, { ref, valor: PLANOS[plano] });
}

async function pix(b: any) {
  if (!MP) return out(503, { erro: "indisponivel" });
  const ref = String(b.ref || ""); if (!REF_OK(ref)) return out(400, { erro: "ref" });
  const o = await ler(ref); if (!o) return out(404, { erro: "pedido" });
  if (o.status === "pago") return out(200, { pago: true });
  const plano = PLANOS[String(b.plano || o.plano)] ? String(b.plano || o.plano) : "2";
  const estilo = ESTILOS.includes(String(b.estilo)) ? String(b.estilo) : o.estilo;
  const valor = PLANOS[plano];
  if (o.qr && o.pix_em && Math.abs(Number(o.valor) - valor) < 0.01 && Date.now() - new Date(o.pix_em).getTime() < 25 * 60e3) return out(200, { qr: o.qr, qr64: o.qr_b64, valor });
  const r = await mp("/v1/orders", { method: "POST", headers: { "X-Idempotency-Key": crypto.randomUUID() },
    body: JSON.stringify({ type: "online", processing_mode: "automatic", external_reference: ref, total_amount: valor.toFixed(2), payer: { email: o.email },
      transactions: { payments: [{ amount: valor.toFixed(2), payment_method: { id: "pix", type: "bank_transfer" } }] } }) });
  if (!r.ok) { console.error("mp order", r.status, JSON.stringify(r.body).slice(0, 400)); return out(502, { erro: "Não consegui gerar o Pix agora. Tente de novo em instantes." }); }
  const pm = r.body.transactions?.payments?.[0]?.payment_method || {};
  await db(`planner_pedidos?ref=eq.${ref}`, { method: "PATCH", prefer: "return=minimal", body: { plano, estilo, valor, gateway_id: String(r.body.id), qr: pm.qr_code, qr_b64: pm.qr_code_base64, status: "aguardando", pix_em: new Date().toISOString() } });
  return out(200, { qr: pm.qr_code, qr64: pm.qr_code_base64, valor });
}
async function stripe(path: string, form?: Record<string, string>) {
  const r = await fetch("https://api.stripe.com/v1" + path, { method: form ? "POST" : "GET", headers: { Authorization: "Bearer " + STRIPE, ...(form ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) }, body: form ? new URLSearchParams(form).toString() : undefined });
  let body: any = null; try { body = await r.json(); } catch { /* */ }
  return { ok: r.ok, status: r.status, body };
}
let INFO: any = null, INFO_EM = 0;
async function info() {
  if (INFO && INFO.parcela && Date.now() - INFO_EM < 3600e3) return out(200, INFO);
  const valor = PLANOS["2"];
  let p12: number | null = null;
  let r: any = null, parcelas = 1, op: number[][] = [];
  for (const q of [`payment_method_id=master&payment_type_id=credit_card`, `payment_method_id=visa`]) {
    r = await mp(`/v1/payment_methods/installments?amount=${valor}&${q}`);
    const pc = Array.isArray(r.body) ? (r.body[0]?.payer_costs || []) : [];
    if (!pc.length) continue;
    const best = pc.reduce((m: any, c: any) => (c.installments > m.installments ? c : m), pc[0]);
    parcelas = best.installments; p12 = Number(best.installment_amount);
    op = pc.map((c: any) => [c.installments, Number(c.installment_amount)]).sort((x: number[], y: number[]) => x[0] - y[0]);
    break;
  }
  let st: any = null;
  if (STRIPE) { const a = await stripe("/account"); st = a.ok ? { pais: a.body?.country, moeda: a.body?.default_currency, cobra: a.body?.charges_enabled } : { erro: a.status }; }
  INFO = { valor, parcelas, parcela: p12, opcoes: op, mp_ok: r?.ok, stripe: st }; INFO_EM = Date.now();
  return out(200, INFO);
}
async function salvaRastreio(o: any, extra: Record<string, unknown>) {
  await db(`planner_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { rastreio: { ...(o.rastreio || {}), ...extra } } });
}
async function cartao(b: any) {
  const ref = String(b.ref || ""); if (!REF_OK(ref)) return out(400, { erro: "ref" });
  const o = await ler(ref); if (!o) return out(404, { erro: "pedido" });
  if (o.status === "pago") return out(200, { pago: true });
  const plano = PLANOS[String(b.plano || o.plano)] ? String(b.plano || o.plano) : "2";
  const estilo = ESTILOS.includes(String(b.estilo)) ? String(b.estilo) : o.estilo;
  const valor = PLANOS[plano];
  const volta = SITE + "/planner/entrega/?ref=" + ref;
  await db(`planner_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { plano, estilo, valor, status: "aguardando", pix_em: o.pix_em || new Date().toISOString() } });
  if (b.via === "stripe") {
    if (!STRIPE) return out(503, { erro: "Cartão indisponível agora. Use o Pix." });
    const f: Record<string, string> = { mode: "payment", "line_items[0][quantity]": "1", "line_items[0][price_data][currency]": "brl", "line_items[0][price_data][unit_amount]": String(Math.round(valor * 100)),
      "line_items[0][price_data][product_data][name]": NOMEP[plano], client_reference_id: ref, customer_email: o.email, success_url: volta + "&via=stripe", cancel_url: SITE + "/planner/?voltou=1",
      "payment_method_types[0]": "card", "metadata[ref]": ref, "metadata[produto]": "planner-2027", locale: "pt-BR" };
    if (b.parcelado) f["payment_method_options[card][installments][enabled]"] = "true";
    let r = await stripe("/checkout/sessions", f);
    if (!r.ok && b.parcelado) { delete f["payment_method_options[card][installments][enabled]"]; r = await stripe("/checkout/sessions", f); }
    if (!r.ok) { console.error("stripe", r.status, JSON.stringify(r.body).slice(0, 300)); return out(502, { erro: "Não consegui abrir o cartão agora. Use o Pix." }); }
    await salvaRastreio(o, { stripe_sid: r.body.id });
    return out(200, { url: r.body.url });
  }
  const pref = { items: [{ id: "planner-2027", title: NOMEP[plano], quantity: 1, unit_price: valor, currency_id: "BRL" }], external_reference: ref, payer: { email: o.email },
    payment_methods: { installments: 12, excluded_payment_types: [{ id: "ticket" }] }, back_urls: { success: volta + "&via=mp", pending: volta + "&via=mp", failure: SITE + "/planner/?voltou=1" }, auto_return: "approved",
    statement_descriptor: "ANOBOM PLANNER", metadata: { ref } };
  const r = await mp("/checkout/preferences", { method: "POST", headers: { "X-Idempotency-Key": crypto.randomUUID() }, body: JSON.stringify(pref) });
  if (!r.ok) { console.error("mp pref", r.status, JSON.stringify(r.body).slice(0, 300)); return out(502, { erro: "Não consegui abrir o cartão agora. Use o Pix." }); }
  await salvaRastreio(o, { mp_pref: r.body.id });
  return out(200, { url: r.body.init_point });
}
async function confereCartao(o: any) {
  const rs = o.rastreio || {};
  if (rs.stripe_sid && STRIPE) {
    const r = await stripe("/checkout/sessions/" + encodeURIComponent(rs.stripe_sid));
    if (r.ok && r.body?.payment_status === "paid" && r.body?.client_reference_id === o.ref && Number(r.body?.amount_total) >= Math.round(Number(o.valor) * 100) - 1) return "stripe";
  }
  if (rs.mp_pref) {
    const r = await mp(`/v1/payments/search?external_reference=${encodeURIComponent(o.ref)}&sort=date_created&criteria=desc`);
    const p = (r.body?.results || []).find((x: any) => x.status === "approved" && x.external_reference === o.ref && Number(x.transaction_amount) >= Number(o.valor) - 0.01);
    if (p) return "cartao-mp";
  }
  return "";
}

async function conferePago(o: any) {
  const c = await confereCartao(o); if (c) { o.meio = c; return true; }
  if (!o.gateway_id) return false;
  const r = await mp("/v1/orders/" + encodeURIComponent(o.gateway_id)); if (!r.ok) return false;
  const od = r.body || {}, p = od.transactions?.payments?.[0] || {};
  const pago = od.status === "processed" || p.status === "processed" || od.status_detail === "accredited" || p.status_detail === "accredited";
  return pago && od.external_reference === o.ref && Number(od.total_amount) >= Number(o.valor) - 0.01;
}
async function enviar(to: string, assunto: string, html: string, idem: string) {
  const key = env("RESEND_API_KEY"); if (!key || !to) return { ok: false, erro: "sem chave/destino" };
  const dom = env("DIRETO_EMAIL_DOMAIN") || "minhaleitura.com"; const resp = env("DIRETO_REPLY_TO");
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json", "Idempotency-Key": idem },
    body: JSON.stringify({ from: `Ano Bom Planner <planner@${dom}>`, ...(resp ? { reply_to: resp } : {}), to: [to], subject: assunto, html }) });
  return { ok: r.ok, erro: r.ok ? "" : r.status + " " + (await r.text()).slice(0, 200) };
}
async function emailEntrega(o: any) {
  const link = SITE + "/planner/entrega/?ref=" + encodeURIComponent(o.ref);
  const corpo = `<div style="font-family:Georgia,serif;max-width:540px;margin:auto;color:#4A2E35;line-height:1.6">
<p>Olá, ${esc(o.nome)}!</p><p>Seu pagamento de R$ ${Number(o.valor).toFixed(2).replace(".", ",")} foi confirmado. O seu <b>Planner 2027</b> com o seu nome na capa está pronto para baixar:</p>
<p style="text-align:center;margin:26px 0"><a href="${link}" style="background:#D9889B;color:#fff;padding:14px 26px;border-radius:30px;text-decoration:none;font-weight:bold">Baixar meu planner</a></p>
<p>Use no tablet (GoodNotes, Noteful, Samsung Notes, Xodo) ou imprima em A4. Guarde este e-mail: o link funciona de novo sempre que precisar.</p>
<p>Garantia de 7 dias: se não for para você, responda este e-mail e devolvemos o valor.</p>
<p style="font-size:12px;color:#999;margin-top:26px">Pedido ${o.ref} · Ano Bom Planner</p></div>`;
  const r = await enviar(o.email, "Seu Planner 2027 está pronto", corpo, "planner-" + o.ref);
  if (!r.ok) await db(`planner_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { erro: "email " + r.erro } });
}
async function confirma(o: any) {
  const up = await db(`planner_pedidos?id=eq.${o.id}&status=eq.aguardando`, { method: "PATCH", prefer: "return=representation", body: { status: "pago", pago_em: new Date().toISOString() } });
  if (!up.ok || !up.data?.length) return;
  const u = o.rastreio?.utm || {};
  const dois = o.plano === "2";
  if (!o.rastreio?.teste) await db("vendas", { method: "POST", prefer: "resolution=ignore-duplicates,return=minimal", body: { id: (o.meio === "stripe" ? "stripe:" : "mp:") + o.ref, plataforma: o.meio === "stripe" ? "stripe" : "mercadopago", transacao: o.ref, evento: "pago", status: "aprovada", produto_id: "OF-PLANNER" + (dois ? "-2" : ""), produto: NOMEP[o.plano] || NOMEP["2"], projeto: "oferta-planner",
    valor_bruto: o.valor, liquido: +(Number(o.valor) * (o.meio === "stripe" ? 0.95 : o.meio === "cartao-mp" ? 0.95 : 0.99)).toFixed(2), moeda: "BRL", meio: o.meio === "stripe" || o.meio === "cartao-mp" ? "cartao" : "pix", pais: "BR", data_venda: new Date().toISOString(), verificado: true, origem: "oferta",
    raw: { customer: { email: o.email }, link: { sources: { src: "planner", utm_source: u.utm_source || null, utm_content: u.utm_content || null, utm_campaign: u.utm_campaign || null, utm_term: u.utm_term || null } } } } });
  await emailEntrega(o);
  const pixel = env("PLANNER_PIXEL_ID"), token = env("PLANNER_CAPI_TOKEN") || env("META_CAPI_TOKEN");
  if (pixel && token && !o.rastreio?.teste) {
    const rs = o.rastreio || {};
    const ud: any = { external_id: [await sha(o.ref)] }; if (o.email) ud.em = [await sha(o.email)];
    if (rs.ip) ud.client_ip_address = rs.ip; if (rs.ua) ud.client_user_agent = rs.ua; if (rs.fbp) ud.fbp = rs.fbp; if (rs.fbc) ud.fbc = rs.fbc;
    const ev = { event_name: "Purchase", event_time: Math.floor(Date.now() / 1000), event_id: "planner-" + o.ref, action_source: "website", event_source_url: rs.url || (SITE + "/planner/"), user_data: ud,
      custom_data: { value: Number(o.valor), currency: "BRL", content_name: "planner-2027", content_ids: ["planner-2027"], order_id: o.ref } };
    const r = await fetch(`${GRAPH}/${pixel}/events?access_token=${encodeURIComponent(token)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ data: [ev] }) });
    await db(`planner_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { capi_ok: r.ok, ...(r.ok ? {} : { erro: "capi " + r.status }) } });
  }
}
async function assinar(path: string) {
  const r = await st("object/sign/planner/" + path, { expiresIn: 3600 * 6 });
  return r.ok && r.j?.signedURL ? SB + "/storage/v1" + r.j.signedURL : null;
}
async function status(b: any) {
  const ref = String(b.ref || ""); if (!REF_OK(ref)) return out(400, { erro: "ref" });
  let o = await ler(ref); if (!o) return out(404, { erro: "pedido" });
  if (o.status === "aguardando" && await conferePago(o)) { await confirma(o); o = await ler(ref); }
  const base = { ref, status: o.status, nome: o.nome, estilo: o.estilo, plano: o.plano, valor: Number(o.valor) };
  if (o.status !== "pago") return out(200, { ...base, pago: false });
  const estilos = o.plano === "2" ? [o.estilo, ...ESTILOS.filter((e) => e !== o.estilo)] : [o.estilo];
  const arquivos: any[] = [];
  for (const e of estilos) { const u = await assinar(`v1/planner-${e}.pdf`); if (u) arquivos.push({ tipo: "planner", estilo: e, nome: "Planner 2027 · " + NOME_ESTILO[e], url: u }); }
  if (o.plano === "2") for (const [k, n] of KIT) { const u = await assinar(k); if (u) arquivos.push({ tipo: "kit", nome: n, url: u }); }
  if (!o.baixou_em) await db(`planner_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { baixou_em: new Date().toISOString() } });
  return out(200, { ...base, pago: true, arquivos });
}
async function varrer(req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const desde = new Date(Date.now() - 3 * 3600e3).toISOString();
  const os = (await db(`planner_pedidos?status=eq.aguardando&pix_em=gt.${desde}&select=*&limit=60`)).data || [];
  let n = 0; for (const o of os) if (await conferePago(o)) { await confirma(o); n++; }
  return out(200, { conferidos: os.length, pagos: n });
}
async function simular(b: any, req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const o = await ler(String(b.ref || "")); if (!o || !o.rastreio?.teste) return out(400, { erro: "só pedido de teste" });
  await db(`planner_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { status: "aguardando" } });
  await confirma({ ...o, status: "aguardando" });
  return out(200, { ok: true });
}
async function subir(b: any, req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const path = String(b.path || ""); if (!/^[a-z0-9/_.-]{3,120}$/.test(path)) return out(400, { erro: "path" });
  const bk = b.bucket === "planner-midia" ? "planner-midia" : "planner";
  const r = await st(`object/upload/sign/${bk}/` + path, {});
  if (!r.ok) { // já existe: apaga só esse objeto e tenta de novo (upsert)
    await fetch(SB + `/storage/v1/object/${bk}/` + path, { method: "DELETE", headers: { apikey: SK, Authorization: "Bearer " + SK } });
    const r2 = await st(`object/upload/sign/${bk}/` + path, {});
    return out(r2.ok ? 200 : 500, { url: r2.j?.url ? SB + "/storage/v1" + r2.j.url : null, j: r2.ok ? undefined : r2.j });
  }
  return out(200, { url: SB + "/storage/v1" + r.j.url });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  let b: any = {}; try { const t = await req.text(); b = t ? JSON.parse(t) : {}; } catch { b = {}; }
  try {
    if (b.acao === "iniciar") return await iniciar(b, req);
    if (b.acao === "pix") return await pix(b);
    if (b.acao === "status") return await status(b);
    if (b.acao === "info") return await info();
    if (b.acao === "cartao") return await cartao(b);
    if (b.acao === "varrer") return await varrer(req);
    if (b.acao === "simular") return await simular(b, req);
    if (b.acao === "subir") return await subir(b, req);
    if (b.acao === "saude") { const r = await mp("/users/me"); return out(200, { mp: r.ok ? "ok" : r.status, resend: !!env("RESEND_API_KEY"), pixel: !!env("PLANNER_PIXEL_ID") }); }
    return out(400, { erro: "acao" });
  } catch (e) { console.error(e); return out(500, { erro: "Falha inesperada." }); }
});
