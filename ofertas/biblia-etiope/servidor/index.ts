// biblia-etiope v5 (13/12/2026: + cartão via Mercado Pago Checkout Pro: cartao {dados,desconto,ref} → {url}; status be_cartao; pago por cartão achado por external_reference)
// v4 (12/12/2026: + desconto de saída 50%, pix {desconto:true} → R$ 33,50)
// v3 (12/12/2026, Central N3w): servidor do funil Bíblia Etíope Completa (checkout direto com Pix, R$ 67).
// Pedidos em oferta_pedidos com funil='biblia-etiope', ref BE + 10 hex, status be_aguardando / pago.
// Ações (POST JSON): pix {dados:{nome,email,zap}, utm, fbp, fbc, url} → {ref, qr, qr64, valor}
//   status {ref} → {pago, nome, arquivos?} · varrer / simular / subir / traduzir / limpar (x-n3w-key = helper_tokens n3w_cron_key)
const env = (k: string) => Deno.env.get(k) ?? "";
const SB = env("SUPABASE_URL"), SK = env("SUPABASE_SERVICE_ROLE_KEY"), MP = env("TAROT_MP_ACCESS_TOKEN"), OPENAI = env("OPENAI_API_KEY");
const GRAPH = "https://graph.facebook.com/" + (env("META_GRAPH_VERSION") || "v23.0");
const SITE = env("BIBLIA_SITE") || "https://bibliaetiopecompleta.vercel.app";
const FUNIL = "biblia-etiope", VALOR = 67, VALOR_DESC = 33.5, PRODUTO = "Bíblia Etíope Completa em Português", BUCKET = "biblia-etiope";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, x-n3w-key, x-path", "Access-Control-Allow-Methods": "POST, OPTIONS" };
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
const REF_OK = (r: string) => /^BE[0-9A-F]{10}$/.test(r);
const esc = (s: string) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const ler = async (ref: string) => (await db(`oferta_pedidos?ref=eq.${ref}&funil=eq.${FUNIL}&select=*`)).data?.[0];
async function chave(req: Request) {
  const k = (await db("helper_tokens?nome=eq.n3w_cron_key&select=token")).data?.[0]?.token;
  return !!k && req.headers.get("x-n3w-key") === k;
}

async function pix(b: any, req: Request) {
  if (!MP) return out(503, { erro: "indisponivel" });
  const x = b.dados || {};
  const nome = txt(x.nome, 60), email = limpaEmail(x.email), zap = String(x.zap || "").replace(/\D/g, "").slice(0, 13);
  if (nome.length < 2) return out(400, { erro: "Digite o seu nome." });
  if (!email) return out(400, { erro: "Digite um e-mail válido: é para onde mandamos o seu livro." });
  const desc = b.desconto === true, V = desc ? VALOR_DESC : VALOR;
  let ref = String(b.ref || ""); let o = REF_OK(ref) ? await ler(ref) : null;
  if (o?.status === "pago") return out(200, { ref, pago: true });
  if (o && o.qr && o.email === email && Number(o.valor) === V && Date.now() - new Date(o.pix_em).getTime() < 25 * 60e3) return out(200, { ref, qr: o.qr, qr64: o.qr_b64, valor: V });
  if (!o) {
    ref = "BE" + rnd(5).toUpperCase();
    const utm = Object.fromEntries(Object.entries(b.utm || {}).map(([k, v]) => [k, txt(v, 120)]));
    const rastreio = { utm, fbp: txt(b.fbp, 120), fbc: txt(b.fbc, 300), url: txt(b.url, 300), ip: req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "", ua: txt(req.headers.get("user-agent"), 300), teste: utm.utm_source === "teste-interno" };
    const ins = await db("oferta_pedidos", { method: "POST", prefer: "return=representation", body: { ref, funil: FUNIL, dados: { nome, email, zap }, valor: V, status: "be_iniciado", email, rastreio } });
    if (!ins.ok) return out(500, { erro: "Falha ao salvar. Tente de novo." });
    o = ins.data[0];
  }
  const r = await mp("/v1/orders", { method: "POST", headers: { "X-Idempotency-Key": crypto.randomUUID() },
    body: JSON.stringify({ type: "online", processing_mode: "automatic", external_reference: ref, total_amount: V.toFixed(2), payer: { email, first_name: nome.split(" ")[0] },
      transactions: { payments: [{ amount: V.toFixed(2), payment_method: { id: "pix", type: "bank_transfer" } }] } }) });
  if (!r.ok) { console.error("mp order", r.status, JSON.stringify(r.body).slice(0, 400)); return out(502, { erro: "Não consegui gerar o Pix agora. Tente de novo em instantes." }); }
  const pm = r.body.transactions?.payments?.[0]?.payment_method || {};
  await db(`oferta_pedidos?ref=eq.${ref}`, { method: "PATCH", prefer: "return=minimal", body: { email, valor: V, dados: { ...(o.dados || {}), nome, email, zap, ...(desc ? { desconto: 50, desc_em: new Date().toISOString() } : {}) }, gateway_id: String(r.body.id), qr: pm.qr_code, qr_b64: pm.qr_code_base64, status: "be_aguardando", pix_em: new Date().toISOString() } });
  return out(200, { ref, qr: pm.qr_code, qr64: pm.qr_code_base64, valor: V });
}
// cartão: Mercado Pago Checkout Pro (a pessoa digita cartão/CPF na página do Mercado Pago, não na nossa)
async function cartao(b: any, req: Request) {
  if (!MP) return out(503, { erro: "indisponivel" });
  const x = b.dados || {};
  const nome = txt(x.nome, 60), email = limpaEmail(x.email), zap = String(x.zap || "").replace(/\D/g, "").slice(0, 13);
  if (nome.length < 2) return out(400, { erro: "Digite o seu nome." });
  if (!email) return out(400, { erro: "Digite um e-mail válido: é para onde mandamos o seu livro." });
  const desc = b.desconto === true, V = desc ? VALOR_DESC : VALOR;
  let ref = String(b.ref || ""); let o = REF_OK(ref) ? await ler(ref) : null;
  if (o?.status === "pago") return out(200, { ref, pago: true });
  if (o && Number(o.valor) !== V && o.status === "be_aguardando") o = null; // Pix aberto com outro valor: pedido novo
  if (!o) {
    ref = "BE" + rnd(5).toUpperCase();
    const utm = Object.fromEntries(Object.entries(b.utm || {}).map(([k, v]) => [k, txt(v, 120)]));
    const rastreio = { utm, fbp: txt(b.fbp, 120), fbc: txt(b.fbc, 300), url: txt(b.url, 300), ip: req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "", ua: txt(req.headers.get("user-agent"), 300), teste: utm.utm_source === "teste-interno" };
    const ins = await db("oferta_pedidos", { method: "POST", prefer: "return=representation", body: { ref, funil: FUNIL, dados: { nome, email, zap }, valor: V, status: "be_cartao", email, rastreio } });
    if (!ins.ok) return out(500, { erro: "Falha ao salvar. Tente de novo." });
    o = ins.data[0];
  }
  const volta = SITE + "/meu-livro/?ref=" + ref;
  const r = await mp("/checkout/preferences", { method: "POST", body: JSON.stringify({
    items: [{ id: FUNIL, title: PRODUTO + " (PDF)", quantity: 1, unit_price: V, currency_id: "BRL" }],
    payer: { email, name: nome.split(" ")[0] }, external_reference: ref, statement_descriptor: "BIBLIA ETIOPE",
    back_urls: { success: volta, pending: volta, failure: SITE + "/?cartao=falhou" }, auto_return: "approved",
    payment_methods: { excluded_payment_types: [{ id: "ticket" }], installments: 12 } }) });
  if (!r.ok || !r.body?.init_point) { console.error("mp pref", r.status, JSON.stringify(r.body).slice(0, 400)); return out(502, { erro: "Não consegui abrir o pagamento com cartão agora. Tente o Pix ou tente de novo." }); }
  const novo = o.status === "be_cartao" || o.status === "be_iniciado";
  await db(`oferta_pedidos?ref=eq.${ref}`, { method: "PATCH", prefer: "return=minimal", body: { email, valor: V, ...(novo ? { status: "be_cartao" } : {}), dados: { ...(o.dados || {}), nome, email, zap, cartao_pref: r.body.id, cartao_em: new Date().toISOString(), ...(desc ? { desconto: 50, desc_em: new Date().toISOString() } : {}) } } });
  return out(200, { ref, url: r.body.init_point, valor: V });
}
async function pagoPorRef(o: any) {
  const r = await mp(`/v1/payments/search?external_reference=${encodeURIComponent(o.ref)}&status=approved&limit=5`); if (!r.ok) return false;
  const p = (r.body?.results || []).find((x: any) => x.external_reference === o.ref && Number(x.transaction_amount) >= Number(o.valor) - 0.01);
  if (!p) return false;
  o.meio_pago = p.payment_type_id === "credit_card" ? "cartao" : p.payment_type_id === "debit_card" ? "debito" : p.payment_method_id === "pix" ? "pix" : String(p.payment_type_id || "mp");
  return true;
}
async function conferePago(o: any) {
  if (await pagoPorRef(o)) return true;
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
    body: JSON.stringify({ from: `Bíblia Etíope <biblia@${dom}>`, ...(resp ? { reply_to: resp } : {}), to: [to], subject: assunto, html }) });
  return { ok: r.ok, erro: r.ok ? "" : r.status + " " + (await r.text()).slice(0, 200) };
}
async function confirma(o: any) {
  const up = await db(`oferta_pedidos?id=eq.${o.id}&status=in.(be_aguardando,be_cartao)`, { method: "PATCH", prefer: "return=representation", body: { status: "pago", pago_em: new Date().toISOString() } });
  if (!up.ok || !up.data?.length) return;
  const u = o.rastreio?.utm || {};
  await db("vendas", { method: "POST", prefer: "resolution=ignore-duplicates,return=minimal", body: { id: "mp:" + o.ref, plataforma: "mercadopago", transacao: o.ref, evento: "pago", status: "aprovada", produto_id: "OF-BIBLIA-ETIOPE", produto: PRODUTO, projeto: "oferta-" + FUNIL,
    valor_bruto: o.valor, liquido: +(Number(o.valor) * (o.meio_pago === "cartao" ? 0.95 : 0.99)).toFixed(2), moeda: "BRL", meio: o.meio_pago || "pix", pais: "BR", data_venda: new Date().toISOString(), verificado: true, origem: "oferta",
    raw: { customer: { email: o.email }, link: { sources: { src: FUNIL, utm_source: u.utm_source || null, utm_content: u.utm_content || null, utm_campaign: u.utm_campaign || null, utm_term: u.utm_term || null } } } } });
  const link = SITE + "/meu-livro/?ref=" + encodeURIComponent(o.ref);
  const nome = esc((o.dados?.nome || "").split(" ")[0]);
  const corpo = `<div style="font-family:Arial,sans-serif;max-width:540px;margin:auto;color:#222;line-height:1.55"><p>Olá${nome ? ", " + nome : ""}!</p><p>Seu pagamento de R$ ${Number(o.valor).toFixed(2).replace(".", ",")} foi confirmado. A sua <b>${PRODUTO}</b> está pronta para baixar:</p>
<p style="text-align:center;margin:26px 0"><a href="${link}" style="background:#1f6b55;color:#fff;padding:14px 26px;border-radius:10px;text-decoration:none;font-weight:bold">Baixar meu livro</a></p>
<p>Guarde este e-mail: o link abre de novo em qualquer celular ou computador. Garantia de 7 dias: se não gostar, responda este e-mail e devolvemos o valor.</p>
<p style="font-size:12px;color:#888;margin-top:28px">Pedido ${o.ref}. Produto digital (PDF), nada é enviado pelo correio.</p></div>`;
  const r = await enviar(o.email, "Sua Bíblia Etíope Completa está pronta", corpo, "biblia-" + o.ref);
  if (!r.ok) await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { erro: "email " + r.erro } });
  const pixel = env("TAROT_PIXEL_ID"), token = env("TAROT_CAPI_TOKEN") || env("META_CAPI_TOKEN");
  if (pixel && token && !o.rastreio?.teste) {
    const rs = o.rastreio || {};
    const ud: any = { external_id: [await sha(o.ref)] }; if (o.email) ud.em = [await sha(o.email)];
    if (o.dados?.zap) ud.ph = [await sha(o.dados.zap.length <= 11 ? "55" + o.dados.zap : o.dados.zap)];
    if (rs.ip) ud.client_ip_address = rs.ip; if (rs.ua) ud.client_user_agent = rs.ua; if (rs.fbp) ud.fbp = rs.fbp; if (rs.fbc) ud.fbc = rs.fbc;
    const ev = { event_name: "Purchase", event_time: Math.floor(Date.now() / 1000), event_id: "biblia-" + o.ref, action_source: "website", event_source_url: rs.url || SITE + "/", user_data: ud,
      custom_data: { value: Number(o.valor), currency: "BRL", content_name: FUNIL, content_ids: [FUNIL], order_id: o.ref } };
    const rr = await fetch(`${GRAPH}/${pixel}/events?access_token=${encodeURIComponent(token)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ data: [ev] }) });
    await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { capi_ok: rr.ok, ...(rr.ok ? {} : { erro: "capi " + rr.status }) } });
  }
}
async function assinar(path: string) {
  const r = await fetch(`${SB}/storage/v1/object/sign/${BUCKET}/${path}`, { method: "POST", headers: { apikey: SK, Authorization: "Bearer " + SK, "Content-Type": "application/json" }, body: JSON.stringify({ expiresIn: 7 * 86400 }) });
  const j = await r.json().catch(() => ({})); return j.signedURL ? SB + "/storage/v1" + j.signedURL : null;
}
async function status(b: any) {
  const ref = String(b.ref || ""); if (!REF_OK(ref)) return out(400, { erro: "ref" });
  let o = await ler(ref); if (!o) return out(404, { erro: "pedido" });
  if ((o.status === "be_aguardando" || o.status === "be_cartao") && await conferePago(o)) { await confirma(o); o = await ler(ref); }
  const base = { ref, status: o.status, nome: (o.dados?.nome || "").split(" ")[0], valor: Number(o.valor) };
  if (o.status !== "pago") return out(200, { ...base, pago: false });
  return out(200, { ...base, pago: true, arquivos: { biblia: await assinar("biblia-etiope-completa.pdf") } });
}
async function varrer(req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const desde = new Date(Date.now() - 3 * 3600e3).toISOString();
  const os = (await db(`oferta_pedidos?funil=eq.${FUNIL}&status=in.(be_aguardando,be_cartao)&or=(pix_em.gt.${desde},criado_em.gt.${desde})&select=*&limit=60`)).data || [];
  let n = 0; for (const o of os) if (await conferePago(o)) { await confirma(o); n++; }
  return out(200, { conferidos: os.length, pagos: n });
}
async function simular(b: any, req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const o = await ler(String(b.ref || "")); if (!o || !o.rastreio?.teste) return out(400, { erro: "só pedido de teste" });
  await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { status: "be_aguardando" } });
  await confirma({ ...o, status: "be_aguardando" });
  await db(`vendas?id=eq.mp:${o.ref}`, { method: "DELETE", prefer: "return=minimal" });
  return out(200, { ok: true });
}
async function subir(req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const p = String(req.headers.get("x-path") || ""); if (!/^[a-z0-9._\/-]{3,80}$/.test(p)) return out(400, { erro: "path" });
  const ct = p.endsWith(".pdf") ? "application/pdf" : p.endsWith(".json") ? "application/json" : "application/octet-stream";
  const r = await fetch(`${SB}/storage/v1/object/${BUCKET}/${p}`, { method: "POST", headers: { apikey: SK, Authorization: "Bearer " + SK, "Content-Type": ct, "x-upsert": "true" }, body: req.body });
  return out(r.ok ? 200 : 500, { ok: r.ok, msg: r.ok ? "" : (await r.text()).slice(0, 200) });
}
// tradução dos livros extras (inglês domínio público → português), só com a chave
async function traduzir(b: any, req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const vs: string[] = (b.versos || []).map((s: unknown) => String(s).slice(0, 4000)).slice(0, 120);
  const sys = `Você traduz textos bíblicos antigos do inglês para o português do Brasil, no estilo das Bíblias protestantes clássicas (Almeida): linguagem reverente, clara e fluente, sem arcaísmos difíceis, "Senhor", "Deus", "Altíssimo". Use os nomes próprios na forma usual em português (Enoque, Matusalém, Noé, Tobias, Rafael, Uriel, Miguel, Gabriel, Moisés, Judas Macabeu, Esdras, Nabucodonosor, Assuero, Mardoqueu etc.). Não acrescente nem omita nada, não comente. Livro: ${txt(b.livro, 40)}, capítulo ${Number(b.cap) || 0}. Devolva JSON {"v":[...]} com exatamente ${vs.length} strings, uma por versículo, na mesma ordem.`;
  for (let k = 0; k < 3; k++) {
    try {
      const r = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { Authorization: "Bearer " + OPENAI, "Content-Type": "application/json" },
        body: JSON.stringify({ model: "gpt-4.1-mini", temperature: 0.2, response_format: { type: "json_object" }, messages: [{ role: "system", content: sys }, { role: "user", content: JSON.stringify({ v: vs }) }] }) });
      const j = await r.json(); const v = JSON.parse(j.choices[0].message.content).v;
      if (Array.isArray(v) && v.length === vs.length) return out(200, { v, uso: j.usage });
      console.error("traduzir tamanho", v?.length, vs.length);
    } catch (e) { console.error("traduzir", e); }
  }
  return out(502, { erro: "falhou" });
}

// limpeza: tira notas de estudioso misturadas no texto (fonte sacred-texts), só com a chave
async function limpar(b: any, req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const it: any[] = (b.itens || []).slice(0, 40).map((x: any) => ({ en: String(x.en || "").slice(0, 3000), pt: String(x.pt || "").slice(0, 3000) }));
  const sys = `Cada item tem um versículo de um livro antigo (Jubileus ou Enoque) em inglês (en), vindo de uma edição de estudo que às vezes mistura no texto NOTAS DO EDITOR: explicações de nomes ("i.e.", "Heb.", "="), comparações com outros autores, rabinos, manuscritos, referências em algarismos romanos, comentários sobre leituras. E a tradução em português (pt). Devolva o pt SÓ com o texto do próprio livro, removendo qualquer nota do editor, sem mudar o resto. Se não houver nota, devolva o pt igual. JSON {"v":[...]} com ${it.length} strings na mesma ordem.`;
  for (let k = 0; k < 3; k++) {
    try {
      const r = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { Authorization: "Bearer " + OPENAI, "Content-Type": "application/json" },
        body: JSON.stringify({ model: "gpt-4.1-mini", temperature: 0, response_format: { type: "json_object" }, messages: [{ role: "system", content: sys }, { role: "user", content: JSON.stringify({ itens: it }) }] }) });
      const j = await r.json(); const v = JSON.parse(j.choices[0].message.content).v;
      if (Array.isArray(v) && v.length === it.length) return out(200, { v });
    } catch (e) { console.error("limpar", e); }
  }
  return out(502, { erro: "falhou" });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const u = new URL(req.url);
  try {
    if (u.searchParams.get("acao") === "subir") return await subir(req);
    let b: any = {}; try { const t = await req.text(); b = t ? JSON.parse(t) : {}; } catch { b = {}; }
    if (b.acao === "pix") return await pix(b, req);
    if (b.acao === "cartao") return await cartao(b, req);
    if (b.acao === "status") return await status(b);
    if (b.acao === "varrer") return await varrer(req);
    if (b.acao === "simular") return await simular(b, req);
    if (b.acao === "traduzir") return await traduzir(b, req);
    if (b.acao === "limpar") return await limpar(b, req);
    if (b.acao === "saude") { const r = await mp("/users/me"); return out(200, { mp: r.ok ? "ok" : r.status, openai: !!OPENAI, resend: !!env("RESEND_API_KEY"), pixel: !!env("TAROT_PIXEL_ID"), stripe: !!env("STRIPE_SECRET_KEY") }); }
    return out(400, { erro: "acao" });
  } catch (e) { console.error(e); return out(500, { erro: "Falha inesperada." }); }
});
