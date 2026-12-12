// calendario v1 (11/12/2026, Central N3w): servidor do Calendário das Bruxas 2027 (Estrela Guia), separado da `oferta`.
// Pedidos em oferta_pedidos com funil='calendario', ref "CM"+10 hex. Pix Mercado Pago (mesma conta), CAPI Purchase no pixel EG (event_id calendario-<ref>).
// Ações (POST JSON): pix {ref?, plano 1|2|3, dados{nome,nasc,email}, utm, fbp, fbc, url} → {ref, qr, qr64, valor}
//                    status {ref} → {pago, nome, nasc, signo, plano, valor} · varrer (cron, x-n3w-key) · simular (teste interno) · saude
// Status próprio "cal_aguardando" para o varrer da `oferta` (que não filtra funil) não pegar estes pedidos.
// Preço só aqui: 1 = Básica R$ 17 · 2 = Completa R$ 37 · 3 = Completa na oferta de saída R$ 29.
const env = (k: string) => Deno.env.get(k) ?? "";
const SB = env("SUPABASE_URL"), SK = env("SUPABASE_SERVICE_ROLE_KEY");
const MP = env("TAROT_MP_ACCESS_TOKEN");
const GRAPH = "https://graph.facebook.com/" + (env("META_GRAPH_VERSION") || "v23.0");
const SITE = env("CALENDARIO_SITE") || "https://n3w-calendario.vercel.app";
const PLANOS: Record<string, number> = { "1": 17, "2": 37, "3": 29 };
const NOME: Record<string, string> = { "1": "Calendário das Bruxas 2027 · Básica", "2": "Calendário das Bruxas 2027 · Completa", "3": "Calendário das Bruxas 2027 · Completa (oferta)" };
const SIG = ["Áries", "Touro", "Gêmeos", "Câncer", "Leão", "Virgem", "Libra", "Escorpião", "Sagitário", "Capricórnio", "Aquário", "Peixes"];
const signoDe = (d: string) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return ""; const m = +d.slice(5, 7), dd = +d.slice(8, 10); const lim = [20, 19, 20, 20, 20, 20, 22, 22, 22, 22, 21, 21], ini = [9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8]; return dd > lim[m - 1] ? SIG[(ini[m - 1] + 1) % 12] : SIG[ini[m - 1]]; };
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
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
const REF_OK = (r: string) => /^CM[0-9A-F]{10}$/.test(r);
const esc = (s: string) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const lerPedido = async (ref: string) => (await db(`oferta_pedidos?ref=eq.${ref}&funil=eq.calendario&select=*`)).data?.[0];
const planoDe = (o: any) => (["1", "2", "3"].includes(o?.dados?.plano) ? o.dados.plano : "1");

async function pix(b: any, req: Request) {
  if (!MP) return out(503, { erro: "indisponivel" });
  const x = b.dados || {};
  const nome = txt(x.nome, 30), nasc = txt(x.nasc, 10), email = limpaEmail(x.email);
  if (nome.length < 2 || !signoDe(nasc) || !email) return out(400, { erro: "Confira o seu nome, a data de nascimento e o e-mail." });
  const plano = PLANOS[String(b.plano)] ? String(b.plano) : "2";
  const valor = PLANOS[plano];
  let ref = String(b.ref || ""); let o = REF_OK(ref) ? await lerPedido(ref) : null;
  if (o?.status === "pago") return out(200, { ref, pago: true });
  const dados = { nome, nasc, signo: signoDe(nasc), plano, email };
  if (!o) {
    const utm = Object.fromEntries(Object.entries(b.utm || {}).map(([k, v]) => [k, txt(v, 120)]));
    ref = "CM" + rnd(5).toUpperCase();
    const rastreio = { utm, fbp: txt(b.fbp, 120), fbc: txt(b.fbc, 300), url: txt(b.url, 300), ip: req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "", ua: txt(req.headers.get("user-agent"), 300), teste: utm.utm_source === "teste-interno" };
    const ins = await db("oferta_pedidos", { method: "POST", prefer: "return=representation", body: { ref, funil: "calendario", dados, valor, status: "previa", email, rastreio } });
    if (!ins.ok) return out(500, { erro: "Falha ao salvar. Tente de novo." });
    o = ins.data?.[0];
  } else if (o.qr && o.pix_em && Math.abs(Number(o.valor) - valor) < 0.01 && o.dados?.nome === nome && Date.now() - new Date(o.pix_em).getTime() < 25 * 60e3) {
    return out(200, { ref, qr: o.qr, qr64: o.qr_b64, valor });
  }
  const r = await mp("/v1/orders", { method: "POST", headers: { "X-Idempotency-Key": crypto.randomUUID() },
    body: JSON.stringify({ type: "online", processing_mode: "automatic", external_reference: ref, total_amount: valor.toFixed(2), payer: { email },
      transactions: { payments: [{ amount: valor.toFixed(2), payment_method: { id: "pix", type: "bank_transfer" } }] } }) });
  if (!r.ok) { console.error("mp order", r.status, JSON.stringify(r.body).slice(0, 400)); return out(502, { erro: "Não consegui gerar o Pix agora. Tente de novo em instantes." }); }
  const pm = r.body.transactions?.payments?.[0]?.payment_method || {};
  await db(`oferta_pedidos?ref=eq.${ref}&funil=eq.calendario`, { method: "PATCH", prefer: "return=minimal", body: { email, valor, dados, gateway_id: String(r.body.id), qr: pm.qr_code, qr_b64: pm.qr_code_base64, status: "cal_aguardando", pix_em: new Date().toISOString() } });
  return out(200, { ref, qr: pm.qr_code, qr64: pm.qr_code_base64, valor });
}
async function conferePago(o: any) {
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
    body: JSON.stringify({ from: `Estrela Guia <calendario@${dom}>`, ...(resp ? { reply_to: resp } : {}), to: [to], subject: assunto, html }) });
  return { ok: r.ok, erro: r.ok ? "" : r.status + " " + (await r.text()).slice(0, 200) };
}
async function emailEntrega(o: any) {
  const link = SITE + "/calendario/meu/?ref=" + encodeURIComponent(o.ref);
  const nome = esc(o.dados?.nome || ""); const comp = planoDe(o) !== "1";
  const corpo = `<div style="font-family:Arial,sans-serif;max-width:540px;margin:auto;color:#222;line-height:1.55"><p>Olá, ${nome}!</p>
<p>Seu pagamento de R$ ${Number(o.valor).toFixed(2).replace(".", ",")} foi confirmado. O seu Calendário das Bruxas 2027, feito para ${esc(o.dados?.signo || "")}, está pronto${comp ? ", com os 5 bônus" : ""}:</p>
<p style="text-align:center;margin:26px 0"><a href="${link}" style="background:#21a65a;color:#fff;padding:14px 26px;border-radius:999px;text-decoration:none;font-weight:bold">Abrir o meu calendário</a></p>
<p>Na página, toque em <b>Baixar PDF / Imprimir</b> e escolha “Salvar como PDF” para guardar, ou mande direto para a impressora (A4).</p>
<p>Guarde este e-mail: o link abre de novo em qualquer celular ou computador. Garantia de 7 dias: se não fizer sentido para você, responda este e-mail e devolvemos o valor.</p>
<p style="font-size:12px;color:#888;margin-top:28px">Pedido ${o.ref}. Estrela Guia · conteúdo de autoconhecimento e entretenimento; astrologia mostra tendências, não certezas.</p></div>`;
  const r = await enviar(o.email, "Seu Calendário das Bruxas 2027 está pronto ✨", corpo, "calendario-" + o.ref);
  if (!r.ok) await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { erro: "email " + r.erro } });
}
async function confirma(o: any) {
  const up = await db(`oferta_pedidos?id=eq.${o.id}&status=eq.cal_aguardando`, { method: "PATCH", prefer: "return=representation", body: { status: "pago", pago_em: new Date().toISOString() } });
  if (!up.ok || !up.data?.length) return;
  const u = o.rastreio?.utm || {}; const pl = planoDe(o);
  await db("vendas", { method: "POST", prefer: "resolution=ignore-duplicates,return=minimal", body: { id: "mp:" + o.ref, plataforma: "mercadopago", transacao: o.ref, evento: "pago", status: "aprovada", produto_id: "OF-CALENDARIO-" + pl, produto: NOME[pl], projeto: "oferta-calendario",
    valor_bruto: o.valor, liquido: +(Number(o.valor) * 0.99).toFixed(2), moeda: "BRL", meio: "pix", pais: "BR", data_venda: new Date().toISOString(), verificado: true, origem: "oferta",
    raw: { customer: { email: o.email }, link: { sources: { src: "calendario", utm_source: u.utm_source || null, utm_content: u.utm_content || null, utm_campaign: u.utm_campaign || null, utm_term: u.utm_term || null } } } } });
  await emailEntrega(o);
  const pixel = env("TAROT_PIXEL_ID"), token = env("TAROT_CAPI_TOKEN") || env("META_CAPI_TOKEN");
  if (pixel && token && !o.rastreio?.teste) {
    const rs = o.rastreio || {};
    const ud: any = { external_id: [await sha(o.ref)] }; if (o.email) ud.em = [await sha(o.email)];
    if (rs.ip) ud.client_ip_address = rs.ip; if (rs.ua) ud.client_user_agent = rs.ua; if (rs.fbp) ud.fbp = rs.fbp; if (rs.fbc) ud.fbc = rs.fbc;
    const ev = { event_name: "Purchase", event_time: Math.floor(Date.now() / 1000), event_id: "calendario-" + o.ref, action_source: "website", event_source_url: rs.url || (SITE + "/calendario/"), user_data: ud,
      custom_data: { value: Number(o.valor), currency: "BRL", content_name: "oferta-calendario", content_ids: ["oferta-calendario"], order_id: o.ref } };
    const r = await fetch(`${GRAPH}/${pixel}/events?access_token=${encodeURIComponent(token)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ data: [ev] }) });
    await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { capi_ok: r.ok, ...(r.ok ? {} : { erro: "capi " + r.status }) } });
  }
}
async function status(b: any) {
  const ref = String(b.ref || ""); if (!REF_OK(ref)) return out(400, { erro: "ref" });
  let o = await lerPedido(ref); if (!o) return out(404, { erro: "pedido" });
  if (o.status === "cal_aguardando" && await conferePago(o)) { await confirma(o); o = await lerPedido(ref); }
  if (o.status !== "pago") return out(200, { ref, pago: false });
  return out(200, { ref, pago: true, nome: o.dados?.nome || "", nasc: o.dados?.nasc || "", signo: o.dados?.signo || "", plano: planoDe(o) === "1" ? "1" : "2", valor: Number(o.valor) });
}
async function chave(req: Request) { const k = (await db("helper_tokens?nome=eq.n3w_cron_key&select=token")).data?.[0]?.token; return !!k && req.headers.get("x-n3w-key") === k; }
async function varrer(req: Request) {
  if (!await chave(req)) return out(401, { erro: "nao" });
  const desde = new Date(Date.now() - 3 * 3600e3).toISOString();
  const os = (await db(`oferta_pedidos?funil=eq.calendario&status=eq.cal_aguardando&pix_em=gt.${desde}&select=*&limit=60`)).data || [];
  let n = 0; for (const o of os) if (await conferePago(o)) { await confirma(o); n++; }
  return out(200, { conferidos: os.length, pagos: n });
}
async function simular(b: any, req: Request) {
  if (!await chave(req)) return out(401, { erro: "nao" });
  const o = await lerPedido(String(b.ref || "")); if (!o || !o.rastreio?.teste) return out(400, { erro: "só pedido de teste" });
  await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { status: "cal_aguardando" } });
  await confirma({ ...o, status: "cal_aguardando" });
  await db(`vendas?id=eq.mp:${o.ref}`, { method: "DELETE", prefer: "return=minimal" });
  return out(200, { ok: true });
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  let b: any = {}; try { const t = await req.text(); b = t ? JSON.parse(t) : {}; } catch { b = {}; }
  try {
    if (b.acao === "pix") return await pix(b, req);
    if (b.acao === "status") return await status(b);
    if (b.acao === "varrer") return await varrer(req);
    if (b.acao === "simular") return await simular(b, req);
    if (b.acao === "saude") { const r = await mp("/users/me"); return out(200, { mp: r.ok ? "ok" : r.status, resend: !!env("RESEND_API_KEY"), pixel: !!env("TAROT_PIXEL_ID") }); }
    return out(400, { erro: "acao" });
  } catch (e) { console.error(e); return out(500, { erro: "Falha inesperada." }); }
});
