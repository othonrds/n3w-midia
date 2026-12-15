// natal v2 (15/12/2026: versão católica "advento" no A/B, indicação com plano 4 e bônus Kit Ano Novo). v1, Central N3w): servidor do Kit Noite Feliz (6 materiais de Natal em família para imprimir), modelado do Combo Advento e Natal.
// Pedidos em oferta_pedidos com funil='natal', ref "NF"+10 hex, status próprio "nf_aguardando". Pix Mercado Pago (mesma conta das ofertas), CAPI Purchase (pixel em NATAL_PIXEL_ID, senão o Pixel de Testes 1226670590022207).
// Ações (POST JSON): pix {ref?, plano 2|3, dados{nome,email}, utm, fbp, fbc, url} → {ref, qr, qr64, valor} · status {ref} → {pago, nome, valor}
//                    varrer (cron, x-n3w-key) · simular (só pedido de teste, x-n3w-key) · reenviar {refs} (x-n3w-key) · saude
// Preço só aqui: 2 = Kit completo R$ 39,90 · 3 = Kit completo no desconto de saída R$ 19,90 (50%) · 4 = indicada por quem já comprou R$ 24,90 (dados.ind = ref paga).
// Indicação: ind {ref} → {ok}. Pedido pago com dados.ind (e-mail diferente) libera dados.bonus_an no pedido de quem indicou + e-mail "Sua indicação deu certo".
const env = (k: string) => Deno.env.get(k) ?? "";
const SB = env("SUPABASE_URL"), SK = env("SUPABASE_SERVICE_ROLE_KEY");
const MP = env("TAROT_MP_ACCESS_TOKEN");
const GRAPH = "https://graph.facebook.com/" + (env("META_GRAPH_VERSION") || "v23.0");
const SITE = env("NATAL_SITE") || "https://kit-noite-feliz.vercel.app";
const PLANOS: Record<string, number> = { "2": 39.9, "3": 19.9, "4": 24.9 };
const NOME: Record<string, string> = { "2": "Kit Noite Feliz · 6 materiais", "3": "Kit Noite Feliz · 6 materiais (desconto)", "4": "Kit Noite Feliz · 6 materiais (indicação)" };
const MARCA = (o: any) => (o?.dados?.versao === "advento" ? "Kit Advento e Natal" : "Kit Noite Feliz");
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
const REF_OK = (r: string) => /^NF[0-9A-F]{10}$/.test(r);
const esc = (s: string) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const brl = (v: number) => "R$ " + Number(v).toFixed(2).replace(".", ",");
const lerPedido = async (ref: string) => (await db(`oferta_pedidos?ref=eq.${ref}&funil=eq.natal&select=*`)).data?.[0];
const planoDe = (o: any) => (["2", "3", "4"].includes(o?.dados?.plano) ? o.dados.plano : "2");
async function indValida(ref: unknown, email = "") {
  const r = String(ref || ""); if (!REF_OK(r)) return null;
  const o = await lerPedido(r); if (!o || o.status !== "pago" || Number(o.valor) <= 0) return null;
  if (email && o.email === email) return null; return o;
}

async function pix(b: any, req: Request) {
  if (!MP) return out(503, { erro: "indisponivel" });
  const x = b.dados || {};
  const nome = txt(x.nome, 30), email = limpaEmail(x.email);
  if (nome.length < 2 || !email) return out(400, { erro: "Confira o seu nome e o e-mail." });
  let plano = PLANOS[String(b.plano)] ? String(b.plano) : "2";
  const ind = x.ind ? await indValida(x.ind, email) : null;
  if (plano === "4" && !ind) plano = "2";
  const valor = PLANOS[plano];
  let ref = String(b.ref || ""); let o = REF_OK(ref) ? await lerPedido(ref) : null;
  if (o?.status === "pago") return out(200, { ref, pago: true });
  const dados: any = { ...(o?.dados || {}), nome, plano, email };
  if (["familia", "advento"].includes(x.versao)) dados.versao = x.versao;
  if (ind) dados.ind = ind.ref;
  if (plano === "3") dados.desc_em = dados.desc_em || new Date().toISOString();
  if (!o) {
    const utm = Object.fromEntries(Object.entries(b.utm || {}).map(([k, v]) => [k, txt(v, 120)]));
    ref = "NF" + rnd(5).toUpperCase();
    const rastreio = { utm, fbp: txt(b.fbp, 120), fbc: txt(b.fbc, 300), url: txt(b.url, 300), ip: req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "", ua: txt(req.headers.get("user-agent"), 300), teste: utm.utm_source === "teste-interno" };
    const ins = await db("oferta_pedidos", { method: "POST", prefer: "return=representation", body: { ref, funil: "natal", dados, valor, status: "previa", email, rastreio } });
    if (!ins.ok) return out(500, { erro: "Falha ao salvar. Tente de novo." });
    o = ins.data?.[0];
  } else if (o.qr && o.pix_em && Math.abs(Number(o.valor) - valor) < 0.01 && o.dados?.nome === nome && o.email === email && Date.now() - new Date(o.pix_em).getTime() < 25 * 60e3) {
    return out(200, { ref, qr: o.qr, qr64: o.qr_b64, valor });
  }
  const r = await mp("/v1/orders", { method: "POST", headers: { "X-Idempotency-Key": crypto.randomUUID() },
    body: JSON.stringify({ type: "online", processing_mode: "automatic", external_reference: ref, total_amount: valor.toFixed(2), payer: { email },
      transactions: { payments: [{ amount: valor.toFixed(2), payment_method: { id: "pix", type: "bank_transfer" } }] } }) });
  if (!r.ok) { console.error("mp order", r.status, JSON.stringify(r.body).slice(0, 400)); return out(502, { erro: "Não consegui gerar o Pix agora. Tente de novo em instantes." }); }
  const pm = r.body.transactions?.payments?.[0]?.payment_method || {};
  await db(`oferta_pedidos?ref=eq.${ref}&funil=eq.natal`, { method: "PATCH", prefer: "return=minimal", body: { email, valor, dados, gateway_id: String(r.body.id), qr: pm.qr_code, qr_b64: pm.qr_code_base64, status: "nf_aguardando", pix_em: new Date().toISOString() } });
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
    body: JSON.stringify({ from: `Kit Noite Feliz <natal@${dom}>`, ...(resp ? { reply_to: resp } : {}), to: [to], subject: assunto, html, tags: [{ name: "funil", value: "natal" }] }) });
  return { ok: r.ok, erro: r.ok ? "" : r.status + " " + (await r.text()).slice(0, 200) };
}
const corpoEntrega = (o: any, intro: string) => {
  const link = SITE + "/kit/?ref=" + encodeURIComponent(o.ref);
  return `<div style="font-family:Arial,sans-serif;max-width:540px;margin:auto;color:#222;line-height:1.55"><p>Olá, ${esc(o.dados?.nome || "")}!</p>
${intro}
<p>Os 6 materiais do seu ${MARCA(o)} estão prontos para imprimir:</p>
<ol style="padding-left:20px"><li>${o.dados?.versao === "advento" ? "Caminho do Advento até o Natal" : "Caminho até o Natal"} (contagem regressiva com figurinhas)</li><li>Livro de Atividades de Natal</li><li>Jogos de Natal em Família (bingo, memória e caça ao tesouro)</li><li>A História do Natal para colorir</li><li>Novena de Natal em Família</li><li>Cartinha ao Papai Noel e Certificado</li></ol>
<p style="text-align:center;margin:26px 0"><a href="${link}" style="background:#b3122e;color:#fff;padding:14px 26px;border-radius:999px;text-decoration:none;font-weight:bold">Abrir o meu kit</a></p>
<p>Na página, toque em <b>Imprimir / Salvar PDF</b> em cada material. Funciona em qualquer impressora (A4) e você pode imprimir quantas vezes quiser.</p>
<p>Guarde este e-mail: o link abre de novo quando você quiser. Garantia de 7 dias: se não gostar, responda este e-mail e devolvemos o valor.</p>
<p style="font-size:12px;color:#888;margin-top:28px">Pedido ${o.ref}. ${MARCA(o)} · materiais digitais para uso da sua família.</p></div>`;
};
async function emailEntrega(o: any) {
  const corpo = corpoEntrega(o, `<p>Seu pagamento de ${brl(Number(o.valor))} foi confirmado. 🎄</p>`);
  const r = await enviar(o.email, `Seu ${MARCA(o)} chegou 🎄 (6 materiais para imprimir)`, corpo, "natal-" + o.ref);
  if (!r.ok) await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { erro: "email " + r.erro } });
}
async function confirma(o: any) {
  const up = await db(`oferta_pedidos?id=eq.${o.id}&status=eq.nf_aguardando`, { method: "PATCH", prefer: "return=representation", body: { status: "pago", pago_em: new Date().toISOString() } });
  if (!up.ok || !up.data?.length) return;
  const u = o.rastreio?.utm || {}; const pl = planoDe(o);
  await db("vendas", { method: "POST", prefer: "resolution=ignore-duplicates,return=minimal", body: { id: "mp:" + o.ref, plataforma: "mercadopago", transacao: o.ref, evento: "pago", status: "aprovada", produto_id: "OF-NATAL-" + pl, produto: NOME[pl], projeto: "oferta-natal",
    valor_bruto: o.valor, liquido: +(Number(o.valor) * 0.99).toFixed(2), moeda: "BRL", meio: "pix", pais: "BR", data_venda: new Date().toISOString(), verificado: true, origem: "oferta",
    raw: { customer: { email: o.email }, link: { sources: { src: "natal", utm_source: u.utm_source || null, utm_content: u.utm_content || null, utm_campaign: u.utm_campaign || null, utm_term: u.utm_term || null } } } } });
  await emailEntrega(o);
  await bonusIndicacao(o);
  const pixel = env("NATAL_PIXEL_ID") || "1226670590022207", token = env("NATAL_CAPI_TOKEN") || env("TAROT_CAPI_TOKEN") || env("META_CAPI_TOKEN");
  if (pixel && token && !o.rastreio?.teste) {
    const rs = o.rastreio || {};
    const ud: any = { external_id: [await sha(o.ref)] }; if (o.email) ud.em = [await sha(o.email)];
    if (rs.ip) ud.client_ip_address = rs.ip; if (rs.ua) ud.client_user_agent = rs.ua; if (rs.fbp) ud.fbp = rs.fbp; if (rs.fbc) ud.fbc = rs.fbc;
    const ev = { event_name: "Purchase", event_time: Math.floor(Date.now() / 1000), event_id: "natal-" + o.ref, action_source: "website", event_source_url: rs.url || (SITE + "/"), user_data: ud,
      custom_data: { value: Number(o.valor), currency: "BRL", content_name: "oferta-natal", content_ids: ["oferta-natal"], order_id: o.ref } };
    const r = await fetch(`${GRAPH}/${pixel}/events?access_token=${encodeURIComponent(token)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ data: [ev] }) });
    await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { capi_ok: r.ok, ...(r.ok ? {} : { erro: "capi " + r.status }) } });
  }
}
async function bonusIndicacao(o: any) {
  if (!o.dados?.ind || Number(o.valor) <= 0) return;
  const q = await indValida(o.dados.ind, o.email); if (!q || q.dados?.bonus_an) return;
  const up = await db(`oferta_pedidos?id=eq.${q.id}`, { method: "PATCH", prefer: "return=minimal", body: { dados: { ...(q.dados || {}), bonus_an: new Date().toISOString(), bonus_por: o.ref } } });
  if (!up.ok) return;
  const link = SITE + "/kit/?ref=" + encodeURIComponent(q.ref) + "#anonovo";
  await enviar(q.email, "Sua indicação deu certo 🎁 Seu Kit Ano Novo em Família chegou", `<div style="font-family:Arial,sans-serif;max-width:540px;margin:auto;color:#222;line-height:1.55"><p>Olá, ${esc(q.dados?.nome || "")}!</p>
<p>Uma pessoa que você indicou acabou de pegar o kit. Obrigada! 🎉</p>
<p>Como prometido, o seu <b>Kit Ano Novo em Família</b> já está liberado, junto com o seu kit de Natal: retrospectiva da família, cartinha para o eu de 2027, cápsula do tempo, os 12 desejos da virada e o diploma de 2026.</p>
<p style="text-align:center;margin:26px 0"><a href="${link}" style="background:#1f5a32;color:#fff;padding:14px 26px;border-radius:999px;text-decoration:none;font-weight:bold">Abrir o Kit Ano Novo</a></p>
<p style="font-size:12px;color:#888;margin-top:28px">Pedido ${q.ref}. ${MARCA(q)} · materiais digitais para uso da sua família.</p></div>`, "natal-bonus-" + q.ref);
}
async function ind(b: any) { const o = await indValida(b.ref); return out(200, { ok: !!o, versao: o?.dados?.versao || "familia" }); }
async function status(b: any) {
  const ref = String(b.ref || ""); if (!REF_OK(ref)) return out(400, { erro: "ref" });
  let o = await lerPedido(ref); if (!o) return out(404, { erro: "pedido" });
  if (o.status === "nf_aguardando" && await conferePago(o)) { await confirma(o); o = await lerPedido(ref); }
  if (o.status !== "pago") return out(200, { ref, pago: false });
  return out(200, { ref, pago: true, nome: o.dados?.nome || "", valor: Number(o.valor), versao: o.dados?.versao || "familia", bonus: !!o.dados?.bonus_an });
}
async function chave(req: Request) { const k = (await db("helper_tokens?nome=eq.n3w_cron_key&select=token")).data?.[0]?.token; return !!k && req.headers.get("x-n3w-key") === k; }
async function varrer(req: Request) {
  if (!await chave(req)) return out(401, { erro: "nao" });
  const desde = new Date(Date.now() - 3 * 3600e3).toISOString();
  const os = (await db(`oferta_pedidos?funil=eq.natal&status=eq.nf_aguardando&pix_em=gt.${desde}&select=*&limit=60`)).data || [];
  let n = 0; for (const o of os) if (await conferePago(o)) { await confirma(o); n++; }
  return out(200, { conferidos: os.length, pagos: n });
}
async function reenviar(b: any, req: Request) {
  if (!await chave(req)) return out(401, { erro: "nao" });
  const refs = (Array.isArray(b.refs) ? b.refs : []).map(String).filter(REF_OK).slice(0, 20);
  const res: any[] = [];
  for (const ref of refs) {
    const o = await lerPedido(ref);
    if (!o || o.status !== "pago" || !o.email) { res.push({ ref, ok: false, erro: "não pago" }); continue; }
    if (o.dados?.reenvio_em) { res.push({ ref, ok: false, erro: "já reenviado" }); continue; }
    const r = await enviar(o.email, "Seu Kit Noite Feliz: link de acesso 🎄", corpoEntrega(o, "<p>Aqui está de novo o link do seu kit.</p>"), "natal-reenvio-" + o.ref);
    if (r.ok) await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { dados: { ...(o.dados || {}), reenvio_em: new Date().toISOString() } } });
    res.push({ ref, ok: r.ok, erro: r.erro });
  }
  return out(200, { res });
}
async function simular(b: any, req: Request) {
  if (!await chave(req)) return out(401, { erro: "nao" });
  const o = await lerPedido(String(b.ref || "")); if (!o || !o.rastreio?.teste) return out(400, { erro: "só pedido de teste" });
  await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { status: "nf_aguardando" } });
  await confirma({ ...o, status: "nf_aguardando" });
  await db(`vendas?id=eq.mp:${o.ref}`, { method: "DELETE", prefer: "return=minimal" });
  return out(200, { ok: true });
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  let b: any = {}; try { const t = await req.text(); b = t ? JSON.parse(t) : {}; } catch { b = {}; }
  try {
    if (b.acao === "pix") return await pix(b, req);
    if (b.acao === "status") return await status(b);
    if (b.acao === "ind") return await ind(b);
    if (b.acao === "varrer") return await varrer(req);
    if (b.acao === "simular") return await simular(b, req);
    if (b.acao === "reenviar") return await reenviar(b, req);
    if (b.acao === "saude") { const r = await mp("/users/me"); return out(200, { mp: r.ok ? "ok" : r.status, resend: !!env("RESEND_API_KEY"), pixel: env("NATAL_PIXEL_ID") || "1226670590022207" }); }
    return out(400, { erro: "acao" });
  } catch (e) { console.error(e); return out(500, { erro: "Falha inesperada." }); }
});
