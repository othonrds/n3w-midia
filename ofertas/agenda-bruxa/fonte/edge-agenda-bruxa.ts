// agenda-bruxa v1 (11/12/2026, Central N3w): servidor próprio do funil Agenda da Bruxa 2027 (separado da `oferta` para não pisar em outros threads).
// Pedidos em oferta_pedidos com funil='agenda-bruxa', ref AB + 10 hex, status ab_previa / ab_aguardando / pago (o varrer da `oferta` só olha 'aguardando').
// Ações (POST JSON): iniciar {dados:{nome,email,nasc}, utm, fbp, fbc, url} → {ref, signo, planos}
//   pix {ref, email, plano} → {qr, qr64, valor} · status {ref} → {pago, nome, signo, slug, nasc, arquivos, ano?}
//   varrer / simular / subir (x-n3w-key = helper_tokens n3w_cron_key)
import * as A from "npm:astronomy-engine@2.1.19";
const env = (k: string) => Deno.env.get(k) ?? "";
const SB = env("SUPABASE_URL"), SK = env("SUPABASE_SERVICE_ROLE_KEY"), MP = env("TAROT_MP_ACCESS_TOKEN"), OPENAI = env("OPENAI_API_KEY");
const GRAPH = "https://graph.facebook.com/" + (env("META_GRAPH_VERSION") || "v23.0");
const SITE = env("AGENDA_SITE") || "https://agenda-da-bruxa.vercel.app";
const FUNIL = "agenda-bruxa";
const PLANOS: Record<string, number> = { "1": 27, "2": 37 };
const NOME: Record<string, string> = { "1": "Agenda da Bruxa 2027 · Kit", "2": "Agenda da Bruxa 2027 · Kit + Seu Ano 2027" };
const SIGNOS = ["Áries", "Touro", "Gêmeos", "Câncer", "Leão", "Virgem", "Libra", "Escorpião", "Sagitário", "Capricórnio", "Aquário", "Peixes"];
const SLUG = ["aries", "touro", "gemeos", "cancer", "leao", "virgem", "libra", "escorpiao", "sagitario", "capricornio", "aquario", "peixes"];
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
const REF_OK = (r: string) => /^AB[0-9A-F]{10}$/.test(r);
const esc = (s: string) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const bg = (p: Promise<unknown>) => { const q = p.catch((e) => console.error("bg", e)); try { (globalThis as any).EdgeRuntime?.waitUntil(q); } catch { /* */ } };
const ler = async (ref: string) => (await db(`oferta_pedidos?ref=eq.${ref}&funil=eq.${FUNIL}&select=*`)).data?.[0];
const dataOk = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && +s.slice(0, 4) > 1920 && +s.slice(0, 4) < 2015 && !isNaN(Date.parse(s));
function signoDe(data: string) {
  const [y, m, d] = data.split("-").map(Number);
  const lon = A.SunPosition(new Date(Date.UTC(y, m - 1, d, 15, 0))).elon;
  return Math.floor((((lon % 360) + 360) % 360) / 30);
}
async function chave(req: Request) {
  const k = (await db("helper_tokens?nome=eq.n3w_cron_key&select=token")).data?.[0]?.token;
  return !!k && req.headers.get("x-n3w-key") === k;
}

async function iniciar(b: any, req: Request) {
  const x = b.dados || {};
  const nome = txt(x.nome, 40), email = limpaEmail(x.email), nasc = txt(x.nasc, 10);
  if (!nome || !dataOk(nasc)) return out(400, { erro: "Confira seu nome e a data de nascimento." });
  const sig = signoDe(nasc);
  const utm = Object.fromEntries(Object.entries(b.utm || {}).map(([k, v]) => [k, txt(v, 120)]));
  const ref = "AB" + rnd(5).toUpperCase();
  const rastreio = { utm, fbp: txt(b.fbp, 120), fbc: txt(b.fbc, 300), url: txt(b.url, 300), ip: req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "", ua: txt(req.headers.get("user-agent"), 300), teste: utm.utm_source === "teste-interno" };
  const dados = { nome, nasc, signo: sig, email };
  const ins = await db("oferta_pedidos", { method: "POST", prefer: "return=minimal", body: { ref, funil: FUNIL, dados, previa: { signo: SIGNOS[sig] }, valor: PLANOS["1"], status: "ab_previa", email: email || null, rastreio } });
  if (!ins.ok) return out(500, { erro: "Falha ao salvar. Tente de novo." });
  return out(200, { ref, signo: SIGNOS[sig], slug: SLUG[sig], planos: PLANOS });
}

async function pix(b: any) {
  if (!MP) return out(503, { erro: "indisponivel" });
  const ref = String(b.ref || ""); if (!REF_OK(ref)) return out(400, { erro: "ref" });
  const o = await ler(ref); if (!o) return out(404, { erro: "pedido" });
  const email = limpaEmail(b.email) || o.email;
  if (!email) return out(400, { erro: "Digite um e-mail válido: é para onde mandamos a sua agenda." });
  if (o.status === "pago") return out(200, { pago: true });
  const plano = PLANOS[String(b.plano || "1")] ? String(b.plano || "1") : "1";
  const valor = PLANOS[plano];
  if (o.qr && o.pix_em && Math.abs(Number(o.valor) - valor) < 0.01 && o.email === email && Date.now() - new Date(o.pix_em).getTime() < 25 * 60e3) return out(200, { qr: o.qr, qr64: o.qr_b64, valor });
  const r = await mp("/v1/orders", { method: "POST", headers: { "X-Idempotency-Key": crypto.randomUUID() },
    body: JSON.stringify({ type: "online", processing_mode: "automatic", external_reference: ref, total_amount: valor.toFixed(2), payer: { email },
      transactions: { payments: [{ amount: valor.toFixed(2), payment_method: { id: "pix", type: "bank_transfer" } }] } }) });
  if (!r.ok) { console.error("mp order", r.status, JSON.stringify(r.body).slice(0, 400)); return out(502, { erro: "Não consegui gerar o Pix agora. Tente de novo em instantes." }); }
  const pm = r.body.transactions?.payments?.[0]?.payment_method || {};
  await db(`oferta_pedidos?ref=eq.${ref}`, { method: "PATCH", prefer: "return=minimal", body: { email, valor, dados: { ...(o.dados || {}), email, plano }, gateway_id: String(r.body.id), qr: pm.qr_code, qr_b64: pm.qr_code_base64, status: "ab_aguardando", pix_em: new Date().toISOString() } });
  return out(200, { qr: pm.qr_code, qr64: pm.qr_code_base64, valor });
}
async function conferePago(o: any) {
  if (!o.gateway_id) return false;
  const r = await mp("/v1/orders/" + encodeURIComponent(o.gateway_id)); if (!r.ok) return false;
  const od = r.body || {}, p = od.transactions?.payments?.[0] || {};
  const pago = od.status === "processed" || p.status === "processed" || od.status_detail === "accredited" || p.status_detail === "accredited";
  return pago && od.external_reference === o.ref && Number(od.total_amount) >= Number(o.valor) - 0.01;
}

const REGRAS = `Português do Brasil, tom acolhedor e simples, segunda pessoa (você). Astrologia mostra TENDÊNCIAS: use "costuma", "tende", "pode". NUNCA preveja morte, doença, gravidez, traição, valores de dinheiro, nem acontecimentos certos. Sem conselho médico, jurídico ou financeiro. Sem travessão. Sem emojis.`;
async function anoPessoal(d: any) {
  if (!OPENAI) return null;
  const sig = SIGNOS[d.signo];
  const prompt = `Leitura "Seu Ano 2027" para ${d.nome}, nascida em ${d.nasc}, Sol em ${sig}. Fatos do céu de 2027: Júpiter em Leão até o fim de julho e depois em Virgem; Saturno em Áries o ano todo; eclipses em 06/02 (solar anular em Aquário), 20/02 (lunar em Virgem), 18/07 (lunar em Capricórnio), 02/08 (solar total em Leão), 17/08 (lunar em Aquário); Mercúrio retrógrado de 09/02 a 03/03, 10/06 a 04/07 e 07/10 a 28/10. Use casas solares a partir de ${sig}.
Devolva JSON {"abertura":"1 parágrafo","trimestres":[{"t":"Janeiro a março","h":"2 parágrafos"},{"t":"Abril a junho","h":"..."},{"t":"Julho a setembro","h":"..."},{"t":"Outubro a dezembro","h":"..."}],"amor":"1 parágrafo","dinheiro":"1 parágrafo sobre a relação com trabalho e dinheiro, sem valores","espiritualidade":"1 parágrafo","rituais":["5 rituais simples ligados aos momentos do ano dela"]}`;
  for (let k = 0; k < 2; k++) {
    try {
      const r = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { Authorization: "Bearer " + OPENAI, "Content-Type": "application/json" },
        body: JSON.stringify({ model: "gpt-4.1-mini", temperature: 0.8, max_tokens: 2600, response_format: { type: "json_object" }, messages: [{ role: "system", content: "Você é a astróloga da Agenda da Bruxa. " + REGRAS }, { role: "user", content: prompt }] }) });
      const j = await r.json(); return JSON.parse(j.choices[0].message.content);
    } catch (e) { console.error("llm", e); }
  }
  return null;
}
async function enviar(to: string, assunto: string, html: string, idem: string) {
  const key = env("RESEND_API_KEY"); if (!key || !to) return { ok: false, erro: "sem chave/destino" };
  const dom = env("DIRETO_EMAIL_DOMAIN") || "minhaleitura.com"; const resp = env("DIRETO_REPLY_TO");
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json", "Idempotency-Key": idem },
    body: JSON.stringify({ from: `Agenda da Bruxa <agenda@${dom}>`, ...(resp ? { reply_to: resp } : {}), to: [to], subject: assunto, html }) });
  return { ok: r.ok, erro: r.ok ? "" : r.status + " " + (await r.text()).slice(0, 200) };
}
async function confirma(o: any) {
  const up = await db(`oferta_pedidos?id=eq.${o.id}&status=eq.ab_aguardando`, { method: "PATCH", prefer: "return=representation", body: { status: "pago", pago_em: new Date().toISOString() } });
  if (!up.ok || !up.data?.length) return;
  const plano = o.dados?.plano === "2" ? "2" : "1";
  const u = o.rastreio?.utm || {};
  await db("vendas", { method: "POST", prefer: "resolution=ignore-duplicates,return=minimal", body: { id: "mp:" + o.ref, plataforma: "mercadopago", transacao: o.ref, evento: "pago", status: "aprovada", produto_id: "OF-AGENDA-BRUXA" + (plano === "2" ? "-2" : ""), produto: NOME[plano], projeto: "oferta-" + FUNIL,
    valor_bruto: o.valor, liquido: +(Number(o.valor) * 0.99).toFixed(2), moeda: "BRL", meio: "pix", pais: "BR", data_venda: new Date().toISOString(), verificado: true, origem: "oferta",
    raw: { customer: { email: o.email }, link: { sources: { src: FUNIL, utm_source: u.utm_source || null, utm_content: u.utm_content || null, utm_campaign: u.utm_campaign || null, utm_term: u.utm_term || null } } } } });
  const link = SITE + "/minha-agenda/?ref=" + encodeURIComponent(o.ref);
  const nome = esc(o.dados?.nome || "");
  const corpo = `<div style="font-family:Arial,sans-serif;max-width:540px;margin:auto;color:#222;line-height:1.55"><p>Olá${nome ? ", " + nome : ""}!</p><p>Seu pagamento de R$ ${Number(o.valor).toFixed(2).replace(".", ",")} foi confirmado. A sua <b>Agenda da Bruxa 2027</b>, personalizada com o seu nome e o seu signo, está pronta${plano === "2" ? ", junto com a leitura Seu Ano 2027" : ""}:</p>
<p style="text-align:center;margin:26px 0"><a href="${link}" style="background:#23855a;color:#fff;padding:14px 26px;border-radius:10px;text-decoration:none;font-weight:bold">Baixar minha agenda</a></p>
<p>Guarde este e-mail: o link abre de novo em qualquer celular ou computador. Garantia de 7 dias: se não fizer sentido para você, responda este e-mail e devolvemos o valor.</p>
<p style="font-size:12px;color:#888;margin-top:28px">Pedido ${o.ref}. Agenda da Bruxa · produto digital (nada é enviado pelo correio). Astrologia mostra tendências, não certezas.</p></div>`;
  const r = await enviar(o.email, "Sua Agenda da Bruxa 2027 está pronta", corpo, "agenda-" + o.ref);
  if (!r.ok) await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { erro: "email " + r.erro } });
  if (plano === "2") bg((async () => { const a = await anoPessoal(o.dados); if (a) await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { completo: { ano: a } } }); })());
  const pixel = env("TAROT_PIXEL_ID"), token = env("TAROT_CAPI_TOKEN") || env("META_CAPI_TOKEN");
  if (pixel && token && !o.rastreio?.teste) {
    const rs = o.rastreio || {};
    const ud: any = { external_id: [await sha(o.ref)] }; if (o.email) ud.em = [await sha(o.email)];
    if (rs.ip) ud.client_ip_address = rs.ip; if (rs.ua) ud.client_user_agent = rs.ua; if (rs.fbp) ud.fbp = rs.fbp; if (rs.fbc) ud.fbc = rs.fbc;
    const ev = { event_name: "Purchase", event_time: Math.floor(Date.now() / 1000), event_id: "agenda-" + o.ref, action_source: "website", event_source_url: rs.url || SITE + "/", user_data: ud,
      custom_data: { value: Number(o.valor), currency: "BRL", content_name: FUNIL, content_ids: [FUNIL], order_id: o.ref } };
    const rr = await fetch(`${GRAPH}/${pixel}/events?access_token=${encodeURIComponent(token)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ data: [ev] }) });
    await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { capi_ok: rr.ok, ...(rr.ok ? {} : { erro: "capi " + rr.status }) } });
  }
}
async function assinar(path: string) {
  const r = await fetch(`${SB}/storage/v1/object/sign/agenda-bruxa/${path}`, { method: "POST", headers: { apikey: SK, Authorization: "Bearer " + SK, "Content-Type": "application/json" }, body: JSON.stringify({ expiresIn: 7 * 86400 }) });
  const j = await r.json().catch(() => ({})); return j.signedURL ? SB + "/storage/v1" + j.signedURL : null;
}
async function status(b: any) {
  const ref = String(b.ref || ""); if (!REF_OK(ref)) return out(400, { erro: "ref" });
  let o = await ler(ref); if (!o) return out(404, { erro: "pedido" });
  if (o.status === "ab_aguardando" && await conferePago(o)) { await confirma(o); o = await ler(ref); }
  const d = o.dados || {};
  const base: any = { ref, status: o.status, nome: d.nome || "", signo: SIGNOS[d.signo] ?? "", slug: SLUG[d.signo] ?? "", nasc: d.nasc || "", plano: d.plano || "1", valor: Number(o.valor) };
  if (o.status !== "pago") return out(200, { ...base, pago: false });
  if (d.plano === "2" && !o.completo?.ano) { const a = await anoPessoal(d); if (a) { await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { completo: { ano: a } } }); o.completo = { ano: a }; } }
  const arquivos = { agenda: await assinar(`agenda-${SLUG[d.signo]}.pdf`), tarot: await assinar("tarot.pdf"), ervas: await assinar("ervas.pdf") };
  return out(200, { ...base, pago: true, arquivos, ano: o.completo?.ano || null });
}
async function varrer(req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const desde = new Date(Date.now() - 3 * 3600e3).toISOString();
  const os = (await db(`oferta_pedidos?funil=eq.${FUNIL}&status=eq.ab_aguardando&pix_em=gt.${desde}&select=*&limit=60`)).data || [];
  let n = 0; for (const o of os) if (await conferePago(o)) { await confirma(o); n++; }
  return out(200, { conferidos: os.length, pagos: n });
}
async function simular(b: any, req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const o = await ler(String(b.ref || "")); if (!o || !o.rastreio?.teste) return out(400, { erro: "só pedido de teste" });
  const plano = String(b.plano || o.dados?.plano || "1");
  await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { status: "ab_aguardando", valor: PLANOS[plano] || 27, dados: { ...o.dados, plano } } });
  await confirma({ ...o, status: "ab_aguardando", valor: PLANOS[plano] || 27, dados: { ...o.dados, plano } });
  await db(`vendas?id=eq.mp:${o.ref}`, { method: "DELETE", prefer: "return=minimal" });
  return out(200, { ok: true });
}
// upload de arquivos do produto para o Storage (só com a chave do cron)
async function subir(req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const path = String(req.headers.get("x-path") || ""); if (!/^(pub\/)?[a-z0-9._\/-]{3,80}$/.test(path)) return out(400, { erro: "path" });
  const pub = path.startsWith("pub/"); const bucket = pub ? "agenda-bruxa-pub" : "agenda-bruxa"; const p = pub ? path.slice(4) : path;
  const ct = p.endsWith(".pdf") ? "application/pdf" : p.endsWith(".json") ? "application/json" : p.endsWith(".png") ? "image/png" : p.endsWith(".jpg") ? "image/jpeg" : p.endsWith(".mp4") ? "video/mp4" : p.endsWith(".ttf") ? "font/ttf" : "application/octet-stream";
  const r = await fetch(`${SB}/storage/v1/object/${bucket}/${p}`, { method: "POST", headers: { apikey: SK, Authorization: "Bearer " + SK, "Content-Type": ct, "x-upsert": "true", "cache-control": "max-age=300" }, body: req.body });
  return out(r.ok ? 200 : 500, { ok: r.ok, path: `${bucket}/${p}`, msg: r.ok ? "" : (await r.text()).slice(0, 200) });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const u = new URL(req.url);
  try {
    if (u.searchParams.get("acao") === "subir") return await subir(req);
    let b: any = {}; try { const t = await req.text(); b = t ? JSON.parse(t) : {}; } catch { b = {}; }
    if (b.acao === "iniciar") return await iniciar(b, req);
    if (b.acao === "pix") return await pix(b);
    if (b.acao === "status") return await status(b);
    if (b.acao === "varrer") return await varrer(req);
    if (b.acao === "simular") return await simular(b, req);
    if (b.acao === "saude") { const r = await mp("/users/me"); return out(200, { mp: r.ok ? "ok" : r.status, openai: !!OPENAI, resend: !!env("RESEND_API_KEY"), pixel: !!env("TAROT_PIXEL_ID") }); }
    return out(400, { erro: "acao" });
  } catch (e) { console.error(e); return out(500, { erro: "Falha inesperada." }); }
});
