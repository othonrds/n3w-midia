// deusas v1 (12/12/2026, Central N3w): servidor do funil "Mandala das Deusas" (modelo Deusa Equilibrada).
// Teste grátis de 84 frases (14 temas x 6 deusas) → e-mail → diagnóstico grátis → mapas pagos (Identidade, Amor, Dinheiro) R$ 27 / 2 por R$ 47 / 3 por R$ 57.
// Entrada direta (página /deusas/mapa-do-amor/): compra primeiro, faz o teste depois; o mapa é gerado quando as respostas chegam.
// Tabela oferta_pedidos (funil='deusas', ref DS...). Pix Mercado Pago (mesma conta das ofertas). Venda paga → vendas + CAPI se DEUSAS_PIXEL_ID.
// Ações (POST JSON): iniciar {dados:{nome,email,resp[84]}, utm, fbp, fbc, url} · direto {email, mapa, utm...} · respostas {ref, nome, resp[84]}
//   pix {ref, email, mapas[]} · status {ref} · varrer (cron) · simular (teste) · importar (imagens, chave) · saude
const env = (k: string) => Deno.env.get(k) ?? "";
const SB = env("SUPABASE_URL"), SK = env("SUPABASE_SERVICE_ROLE_KEY");
const MP = env("TAROT_MP_ACCESS_TOKEN");
const OPENAI = env("OPENAI_API_KEY");
const GRAPH = "https://graph.facebook.com/" + (env("META_GRAPH_VERSION") || "v23.0");
const SITE = env("DEUSAS_SITE") || "https://n3w-ofertas.vercel.app";
const MARCA = "Mandala das Deusas";
const FUNIL = "deusas";
const PRECOS: Record<number, number> = { 1: 27, 2: 47, 3: 57 };
const MAPAS: Record<string, string> = { id: "Mapa da Identidade", amor: "Mapa do Amor", din: "Mapa do Dinheiro e Carreira" };
const ORDEM = ["AT", "AF", "PE", "AR", "DE", "HE"];
const NOMES: Record<string, string> = { AT: "Atena", AF: "Afrodite", PE: "Perséfone", AR: "Ártemis", DE: "Deméter", HE: "Hera" };
// mesma ordem de dados.js (14 temas x 6 frases): deusa de cada frase e área do tema
const TEMAS: [string, string[]][] = [
  ["id", ["AR", "AF", "AT", "PE", "HE", "DE"]], ["id", ["AR", "AF", "AT", "PE", "DE", "HE"]], ["id", ["DE", "HE", "AT", "PE", "AR", "AF"]],
  ["id", ["DE", "AF", "AT", "AR", "HE", "PE"]], ["id", ["AT", "AR", "PE", "DE", "AF", "HE"]], ["amor", ["HE", "AF", "AT", "AR", "DE", "PE"]],
  ["amor", ["HE", "AF", "DE", "AR", "AT", "PE"]], ["amor", ["AF", "HE", "PE", "AR", "DE", "AT"]], ["id", ["DE", "HE", "AR", "AT", "AF", "PE"]],
  ["din", ["AT", "AR", "AF", "PE", "DE", "HE"]], ["id", ["AF", "HE", "DE", "AT", "PE", "AR"]], ["id", ["AR", "PE", "DE", "AT", "AF", "HE"]],
  ["din", ["AT", "AR", "DE", "AF", "HE", "PE"]], ["din", ["AT", "AR", "PE", "DE", "HE", "AF"]]];
const PONTOS = [3, 2, 0, -1]; // muito bem, em parte, pouca relação, não me representa → cada deusa vai de -14 a 42

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, x-n3w-key", "Access-Control-Allow-Methods": "POST, OPTIONS" };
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
const REF_OK = (r: string) => /^DS[0-9A-F]{10}$/.test(r);
const esc = (s: string) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// deno-lint-ignore no-explicit-any
const bg = (p: Promise<unknown>) => { const q = p.catch((e) => console.error("bg", e)); try { (globalThis as any).EdgeRuntime?.waitUntil(q); } catch { /* */ } };
const lerPedido = async (ref: string) => (await db(`oferta_pedidos?ref=eq.${ref}&funil=eq.${FUNIL}&select=*`)).data?.[0];
const chaveOk = async (req: Request) => { const k = (await db("helper_tokens?nome=eq.n3w_cron_key&select=token")).data?.[0]?.token; return !!k && req.headers.get("x-n3w-key") === k; };

// ---------- cálculo da mandala ----------
function calcula(resp: unknown) {
  if (!Array.isArray(resp) || resp.length !== 84) return null;
  const r = resp.map((x) => Number(x)); if (r.some((x) => !(x >= 0 && x <= 3 && Number.isInteger(x)))) return null;
  const sc: Record<string, number> = Object.fromEntries(ORDEM.map((k) => [k, 0]));
  const porArea: Record<string, Record<string, number[]>> = { id: {}, amor: {}, din: {} };
  TEMAS.forEach(([area, deusas], ti) => deusas.forEach((d, qi) => {
    const p = PONTOS[r[ti * 6 + qi]]; sc[d] += p; (porArea[area][d] ||= []).push(p);
  }));
  const ord = ORDEM.slice().sort((a, b) => sc[b] - sc[a]);
  const dom = ord[0], esq = ord[5];
  const media = ORDEM.reduce((s, k) => s + sc[k], 0) / 6;
  const dif = sc[dom] - sc[esq];
  // nível: rodas com todas baixas (média < 14) ou distância grande entre a mais forte e a mais fraca pesam mais
  const nivel = media < 14 || dif >= 24 ? "Alto" : dif >= 13 ? "Moderado" : "Leve";
  // área onde o desequilíbrio mais pesa: maior distância média por frase entre a dominante e a esquecida
  const peso: Record<string, number> = {};
  for (const a of ["id", "amor", "din"]) {
    const m = (k: string) => { const v = porArea[a][k] || []; return v.length ? v.reduce((s, x) => s + x, 0) / v.length : 0; };
    peso[a] = +(m(dom) - m(esq)).toFixed(2);
  }
  const area = (["id", "amor", "din"] as const).slice().sort((a, b) => peso[b] - peso[a])[0];
  return { sc, ord, dom, esq, media: +media.toFixed(1), dif, nivel, area, peso };
}

// ---------- texto dos mapas (pago) ----------
const REGRAS = `Regras: português do Brasil, tom acolhedor, direto e simples, segunda pessoa (você), frases curtas. Arquétipos são uma ferramenta de autoconhecimento inspirada na psicologia de Jung e na leitura das deusas gregas como imagens do feminino; fale em tendências ("costuma", "tende", "pode"), nunca em certezas ou destino. Não preveja acontecimentos, datas, volta de ex, dinheiro garantido. Não dê conselho médico, psicológico clínico, jurídico ou financeiro. Não use travessão. Sem emojis.`;
async function llm(prompt: string, max = 2400): Promise<any> {
  for (let k = 0; k < 2; k++) {
    try {
      const r = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { Authorization: "Bearer " + OPENAI, "Content-Type": "application/json" },
        body: JSON.stringify({ model: "gpt-4.1-mini", temperature: 0.8, max_tokens: max, response_format: { type: "json_object" }, messages: [{ role: "system", content: "Você escreve os mapas da Mandala das Deusas. " + REGRAS }, { role: "user", content: prompt }] }) });
      const j = await r.json(); return JSON.parse(j.choices[0].message.content);
    } catch (e) { console.error("llm", e); }
  }
  return null;
}
const roda = (c: any) => c.ord.map((k: string) => `${NOMES[k]} ${c.sc[k]}`).join(", ");
const SECOES: Record<string, [string, string][]> = {
  id: [["quem", "Quem você é: a sua combinação das 6 deusas"], ["porque", "Por que você age como age"], ["trava", "O que está te travando hoje"], ["areas", "As áreas da vida que pedem atenção"], ["proposito", "O seu propósito e o que recarrega a sua energia"], ["passos", "Primeiros passos para reequilibrar (7 práticas, em <ul>)"]],
  amor: [["padrao", "O padrão que se repete no seu amor"], ["como", "Como você ama e o que precisa para se sentir amada"], ["parceiro", "O tipo de parceiro que conversa com a sua mandala"], ["sinais", "Sinais verdes e sinais de alerta (duas listas <ul>)"], ["esquecida", "O que a sua deusa esquecida pede no amor"], ["passos", "Passos práticos para amar de olhos abertos (7 itens, em <ul>)"]],
  din: [["perfil", "A sua personalidade com dinheiro"], ["talentos", "Seus talentos e os trabalhos que combinam com você"], ["travas", "As travas que não te deixam prosperar"], ["esquecida", "O que a sua deusa esquecida pede na carreira"], ["rotina", "Como organizar rotina e energia a seu favor"], ["passos", "Plano dos próximos 30 dias (7 itens, em <ul>)"]],
};
async function geraMapa(m: string, nome: string, c: any) {
  const campos = SECOES[m].map(([k, t]) => `"${k}":"${t}"`).join(",\n");
  const j = await llm(`${MAPAS[m]} personalizado. Nome: ${nome || "ela"}. Pontuação de cada deusa (de -14 a 42): ${roda(c)}. Deusa dominante: ${NOMES[c.dom]}. Deusa esquecida: ${NOMES[c.esq]}. Nível de desequilíbrio: ${c.nivel}.
Escreva para ESTA combinação (cite as deusas pelos nomes e use a pontuação), nada genérico. Devolva JSON com estes campos, cada um com 2 a 4 parágrafos curtos em HTML simples (<p>, <ul><li>, <b>):
{${campos}}`);
  if (!j) return null;
  return { id: m, titulo: MAPAS[m], secoes: SECOES[m].map(([k, t]) => ({ t: t.replace(/ \(.*\)$/, ""), h: String(j[k] || "") })) };
}
async function geraCompleto(o: any) {
  const d = o.dados || {}; if (!d.calc || !(d.mapas || []).length) return null;
  const mapas = [];
  for (const m of d.mapas) { const x = await geraMapa(m, d.nome, d.calc); if (x) mapas.push(x); }
  if (mapas.length !== d.mapas.length) return null;
  return { mapas, presente: !!d.presente, gerado_em: new Date().toISOString() };
}

// ---------- ações ----------
function rastreio(b: any, req: Request) {
  const utm = Object.fromEntries(Object.entries(b.utm || {}).map(([k, v]) => [k, txt(v, 120)]));
  return { utm, fbp: txt(b.fbp, 120), fbc: txt(b.fbc, 300), url: txt(b.url, 300), ip: req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "", ua: txt(req.headers.get("user-agent"), 300), teste: utm.utm_source === "teste-interno" };
}
const previaDe = (c: any) => ({ sc: c.sc, ord: c.ord, dom: c.dom, esq: c.esq, media: c.media, nivel: c.nivel, area: c.area });
async function iniciar(b: any, req: Request) {
  const x = b.dados || {}; const email = limpaEmail(x.email); const nome = txt(x.nome, 40);
  const c = calcula(x.resp); if (!c) return out(400, { erro: "Respostas incompletas. Volte e confira os temas." });
  if (!nome || !email) return out(400, { erro: "Confira o seu nome e o seu e-mail." });
  const ref = "DS" + rnd(5).toUpperCase();
  const dados = { nome, email, resp: x.resp.map(Number), calc: c, mapas: [] };
  const ins = await db("oferta_pedidos", { method: "POST", prefer: "return=minimal", body: { ref, funil: FUNIL, dados, previa: previaDe(c), valor: 27, status: "previa", email, rastreio: rastreio(b, req) } });
  if (!ins.ok) return out(500, { erro: "Falha ao salvar. Tente de novo." });
  bg(emailGratis(ref, nome, email, c));
  return out(200, { ref, previa: previaDe(c), criado: Date.now() });
}
async function direto(b: any, req: Request) {
  const m = MAPAS[b.mapa] ? String(b.mapa) : "amor";
  const ref = "DS" + rnd(5).toUpperCase();
  const ins = await db("oferta_pedidos", { method: "POST", prefer: "return=minimal", body: { ref, funil: FUNIL, dados: { direto: true, mapa_inicial: m, mapas: [] }, previa: null, valor: 27, status: "previa", email: limpaEmail(b.email) || null, rastreio: rastreio(b, req) } });
  if (!ins.ok) return out(500, { erro: "Falha ao salvar. Tente de novo." });
  return out(200, { ref, criado: Date.now() });
}
async function respostas(b: any) {
  const ref = String(b.ref || ""); if (!REF_OK(ref)) return out(400, { erro: "ref" });
  const o = await lerPedido(ref); if (!o) return out(404, { erro: "pedido" });
  const c = calcula(b.resp); if (!c) return out(400, { erro: "Respostas incompletas." });
  const nome = txt(b.nome, 40) || o.dados?.nome || "";
  const dados = { ...(o.dados || {}), nome, resp: b.resp.map(Number), calc: c };
  await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { dados, previa: previaDe(c) } });
  if (o.status === "pago" && !o.completo) bg(entregar({ ...o, dados }));
  return out(200, { ref, previa: previaDe(c), pago: o.status === "pago" });
}
async function pix(b: any) {
  if (!MP) return out(503, { erro: "indisponivel" });
  const ref = String(b.ref || ""); if (!REF_OK(ref)) return out(400, { erro: "ref" });
  const o = await lerPedido(ref); if (!o) return out(404, { erro: "pedido" });
  const email = limpaEmail(b.email) || o.email;
  if (!email) return out(400, { erro: "Digite um e-mail válido: é para onde mandamos o seu mapa." });
  if (o.status === "pago") return out(200, { pago: true });
  const mapas = Array.from(new Set((Array.isArray(b.mapas) ? b.mapas : []).map(String).filter((m: string) => MAPAS[m]))).slice(0, 3);
  if (!mapas.length) return out(400, { erro: "Escolha um mapa." });
  const valor = PRECOS[mapas.length];
  // presente (fichas das 6 deusas) vale para Pix pedido em até 30 min do resultado / da entrada
  const presente = Date.now() - new Date(o.criado_em).getTime() < 30 * 60e3 || !!o.dados?.presente;
  const mesmo = JSON.stringify(mapas.slice().sort()) === JSON.stringify((o.dados?.mapas || []).slice().sort());
  if (o.qr && o.pix_em && mesmo && Math.abs(Number(o.valor) - valor) < 0.01 && Date.now() - new Date(o.pix_em).getTime() < 25 * 60e3) return out(200, { qr: o.qr, qr64: o.qr_b64, valor });
  const r = await mp("/v1/orders", { method: "POST", headers: { "X-Idempotency-Key": crypto.randomUUID() },
    body: JSON.stringify({ type: "online", processing_mode: "automatic", external_reference: ref, total_amount: valor.toFixed(2), payer: { email },
      transactions: { payments: [{ amount: valor.toFixed(2), payment_method: { id: "pix", type: "bank_transfer" } }] } }) });
  if (!r.ok) { console.error("mp order", r.status, JSON.stringify(r.body).slice(0, 400)); return out(502, { erro: "Não consegui gerar o Pix agora. Tente de novo em instantes." }); }
  const pm = r.body.transactions?.payments?.[0]?.payment_method || {};
  await db(`oferta_pedidos?ref=eq.${ref}`, { method: "PATCH", prefer: "return=minimal", body: { email, valor, dados: { ...(o.dados || {}), mapas, presente }, gateway_id: String(r.body.id), qr: pm.qr_code, qr_b64: pm.qr_code_base64, status: "aguardando", pix_em: new Date().toISOString() } });
  return out(200, { qr: pm.qr_code, qr64: pm.qr_code_base64, valor });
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
    body: JSON.stringify({ from: `${MARCA} <deusas@${dom}>`, ...(resp ? { reply_to: resp } : {}), to: [to], subject: assunto, html }) });
  return { ok: r.ok, erro: r.ok ? "" : r.status + " " + (await r.text()).slice(0, 200) };
}
const casca = (corpo: string, ref: string) => `<div style="font-family:Arial,sans-serif;max-width:540px;margin:auto;color:#2a1a24;line-height:1.55">${corpo}
<p style="font-size:12px;color:#888;margin-top:28px">Pedido ${ref}. ${MARCA} · conteúdo de autoconhecimento inspirado nos arquétipos femininos; não é diagnóstico e não substitui acompanhamento profissional.</p></div>`;
const botao = (link: string, t: string) => `<p style="text-align:center;margin:24px 0"><a href="${link}" style="background:#c9a24a;color:#2a1420;padding:13px 24px;border-radius:30px;text-decoration:none;font-weight:bold">${t}</a></p>`;
async function emailGratis(ref: string, nome: string, email: string, c: any) {
  const link = SITE + "/deusas/?r=" + encodeURIComponent(ref);
  const corpo = `<p>Olá, ${esc(nome)}!</p><p>Aqui está o resultado do seu teste da Mandala das Deusas.</p>
<p><b>Sua deusa dominante:</b> ${NOMES[c.dom]} (${c.sc[c.dom]} pontos)<br><b>Sua deusa esquecida:</b> ${NOMES[c.esq]} (${c.sc[c.esq]} pontos)<br><b>Nível de desequilíbrio:</b> ${c.nivel}</p>
<p>A sua mandala completa, com a pontuação das 6 deusas e o que essa combinação mostra, fica salva neste link:</p>${botao(link, "Ver o meu resultado")}`;
  const r = await enviar(email, "Seu resultado: " + NOMES[c.dom] + " no comando", casca(corpo, ref), "deusas-gratis-" + ref);
  if (!r.ok) await db(`oferta_pedidos?ref=eq.${ref}`, { method: "PATCH", prefer: "return=minimal", body: { erro: "email gratis " + r.erro } });
}
async function entregar(o: any) {
  // gera os mapas uma vez só (trava em dados.gerando_em)
  if (o.completo || !o.dados?.calc) return;
  const trava = new Date().toISOString();
  const up = await db(`oferta_pedidos?id=eq.${o.id}&completo=is.null&or=(dados->>gerando_em.is.null,dados->>gerando_em.lt.${new Date(Date.now() - 5 * 60e3).toISOString()})`, { method: "PATCH", prefer: "return=representation", body: { dados: { ...o.dados, gerando_em: trava } } });
  if (!up.ok || !up.data?.length) return;
  const c = await geraCompleto(o);
  if (!c) { await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { erro: "geracao falhou" } }); return; }
  await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { completo: c } });
}
async function confirma(o: any) {
  const up = await db(`oferta_pedidos?id=eq.${o.id}&status=eq.aguardando`, { method: "PATCH", prefer: "return=representation", body: { status: "pago", pago_em: new Date().toISOString() } });
  if (!up.ok || !up.data?.length) return;
  o = { ...o, status: "pago" };
  const mapas: string[] = o.dados?.mapas || [];
  const u = o.rastreio?.utm || {};
  await db("vendas", { method: "POST", prefer: "resolution=ignore-duplicates,return=minimal", body: { id: "mp:" + o.ref, plataforma: "mercadopago", transacao: o.ref, evento: "pago", status: "aprovada", produto_id: "DS-" + mapas.length, produto: MARCA + " · " + mapas.map((m) => MAPAS[m]).join(" + "), projeto: "oferta-deusas",
    valor_bruto: o.valor, liquido: +(Number(o.valor) * 0.99).toFixed(2), moeda: "BRL", meio: "pix", pais: "BR", data_venda: new Date().toISOString(), verificado: true, origem: "oferta",
    raw: { customer: { email: o.email }, link: { sources: { src: FUNIL, utm_source: u.utm_source || null, utm_content: u.utm_content || null, utm_campaign: u.utm_campaign || null, utm_term: u.utm_term || null } } } } });
  const link = SITE + "/deusas/mapa/?ref=" + encodeURIComponent(o.ref);
  const falta = !o.dados?.calc;
  const corpo = `<p>Olá${o.dados?.nome ? ", " + esc(o.dados.nome) : ""}!</p><p>Seu pagamento de R$ ${Number(o.valor).toFixed(2).replace(".", ",")} foi confirmado: ${mapas.map((m) => MAPAS[m]).join(", ")}${o.dados?.presente ? " + as fichas das 6 deusas (presente)" : ""}.</p>
<p>${falta ? "Falta só um passo: faça o teste da Mandala das Deusas (cerca de 7 minutos). Assim que você terminar, o seu mapa é escrito para a sua combinação." : "O seu mapa está sendo escrito para a sua combinação e fica pronto em poucos minutos."}</p>${botao(falta ? SITE + "/deusas/?ref=" + encodeURIComponent(o.ref) : link, falta ? "Fazer o teste agora" : "Abrir o meu mapa")}
<p>Guarde este e-mail: o link abre de novo em qualquer celular ou computador. Garantia de 7 dias: se não fizer sentido para você, responda este e-mail e devolvemos o valor.</p>`;
  const r = await enviar(o.email, `${MARCA}: pagamento confirmado`, casca(corpo, o.ref), "deusas-" + o.ref);
  if (!r.ok) await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { erro: "email " + r.erro } });
  if (!falta) bg(entregar(o));
  const pixel = env("DEUSAS_PIXEL_ID"), token = env("DEUSAS_CAPI_TOKEN") || env("META_CAPI_TOKEN");
  if (pixel && token && !o.rastreio?.teste) {
    const rs = o.rastreio || {};
    const ud: any = { external_id: [await sha(o.ref)] }; if (o.email) ud.em = [await sha(o.email)];
    if (rs.ip) ud.client_ip_address = rs.ip; if (rs.ua) ud.client_user_agent = rs.ua; if (rs.fbp) ud.fbp = rs.fbp; if (rs.fbc) ud.fbc = rs.fbc;
    const ev = { event_name: "Purchase", event_time: Math.floor(Date.now() / 1000), event_id: "deusas-" + o.ref, action_source: "website", event_source_url: rs.url || (SITE + "/deusas/"), user_data: ud,
      custom_data: { value: Number(o.valor), currency: "BRL", content_name: "deusas", content_ids: mapas.map((m) => "deusas-" + m), order_id: o.ref } };
    const rr = await fetch(`${GRAPH}/${pixel}/events?access_token=${encodeURIComponent(token)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ data: [ev] }) });
    await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { capi_ok: rr.ok, ...(rr.ok ? {} : { erro: "capi " + rr.status }) } });
  }
}
async function status(b: any) {
  const ref = String(b.ref || ""); if (!REF_OK(ref)) return out(400, { erro: "ref" });
  let o = await lerPedido(ref); if (!o) return out(404, { erro: "pedido" });
  if (o.status === "aguardando" && await conferePago(o)) { await confirma(o); o = await lerPedido(ref); }
  const d = o.dados || {};
  const base: any = { ref, status: o.status, pago: o.status === "pago", nome: d.nome || "", previa: o.previa, mapas: d.mapas || [], direto: !!d.direto, mapa_inicial: d.mapa_inicial || "", criado: new Date(o.criado_em).getTime(), presente: !!d.presente, tem_teste: !!d.calc };
  if (o.status !== "pago") return out(200, base);
  if (!o.completo && d.calc) bg(entregar(o));
  return out(200, { ...base, completo: o.completo || null });
}
async function varrer(req: Request) {
  if (!await chaveOk(req)) return out(401, { erro: "nao" });
  const desde = new Date(Date.now() - 3 * 3600e3).toISOString();
  const os = (await db(`oferta_pedidos?funil=eq.${FUNIL}&status=eq.aguardando&pix_em=gt.${desde}&select=*&limit=60`)).data || [];
  let n = 0; for (const o of os) if (await conferePago(o)) { await confirma(o); n++; }
  return out(200, { conferidos: os.length, pagos: n });
}
async function simular(b: any, req: Request) {
  if (!await chaveOk(req)) return out(401, { erro: "nao" });
  const o = await lerPedido(String(b.ref || "")); if (!o || !o.rastreio?.teste) return out(400, { erro: "só pedido de teste" });
  await db(`oferta_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { status: "aguardando" } });
  await confirma({ ...o, status: "aguardando" });
  await db(`vendas?id=eq.mp:${o.ref}`, { method: "DELETE", prefer: "return=minimal" }); // venda de teste não conta
  return out(200, { ok: true });
}
// copia imagens geradas (Higgsfield) para o bucket público deusas-pub
async function importar(b: any, req: Request) {
  if (!await chaveOk(req)) return out(401, { erro: "nao" });
  const res: any[] = [];
  for (const it of (b.itens || []).slice(0, 20)) {
    const u = String(it.url || ""), nome = String(it.nome || "").replace(/[^a-zA-Z0-9_./-]/g, "");
    if (!/^https:\/\/d8j0ntlcm91z4\.cloudfront\.net\//.test(u) || !nome) { res.push({ nome, ok: false }); continue; }
    const g = await fetch(u); if (!g.ok) { res.push({ nome, ok: false, st: g.status }); continue; }
    const bytes = new Uint8Array(await g.arrayBuffer());
    const p = await fetch(`${SB}/storage/v1/object/deusas-pub/${nome}`, { method: "POST", headers: { apikey: SK, Authorization: "Bearer " + SK, "Content-Type": g.headers.get("content-type") || "image/png", "x-upsert": "true" }, body: bytes });
    res.push({ nome, ok: p.ok, bytes: bytes.length });
  }
  return out(200, { res });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  let b: any = {}; try { const t = await req.text(); b = t ? JSON.parse(t) : {}; } catch { b = {}; }
  try {
    switch (b.acao) {
      case "iniciar": return await iniciar(b, req);
      case "direto": return await direto(b, req);
      case "respostas": return await respostas(b);
      case "pix": return await pix(b);
      case "status": return await status(b);
      case "varrer": return await varrer(req);
      case "simular": return await simular(b, req);
      case "importar": return await importar(b, req);
      case "saude": { const r = await mp("/users/me"); return out(200, { mp: r.ok ? "ok" : r.status, openai: !!OPENAI, resend: !!env("RESEND_API_KEY"), pixel: !!env("DEUSAS_PIXEL_ID") }); }
    }
    return out(400, { erro: "acao" });
  } catch (e) { console.error(e); return out(500, { erro: "Falha inesperada." }); }
});
