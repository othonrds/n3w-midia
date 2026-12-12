// deusas-desc v1 (12/12/2026): só gera o Pix do DESCONTO DE SAÍDA da Mandala das Deusas (Othon 12/12 13h40: padrão em todos os produtos).
// 50% sobre a opção que a pessoa estava vendo: 1 mapa R$ 13,50 · 2 mapas R$ 23,50 · 3 mapas R$ 28,50.
// Usa o mesmo pedido (oferta_pedidos funil 'deusas', ref DS...) e grava dados.desconto=true, dados.desc_em.
// status / entrega / e-mail / vendas / CAPI continuam na fn `deusas` (ela confere o Pix pelo valor do pedido).
const env = (k: string) => Deno.env.get(k) ?? "";
const SB = env("SUPABASE_URL"), SK = env("SUPABASE_SERVICE_ROLE_KEY"), MP = env("TAROT_MP_ACCESS_TOKEN");
const FUNIL = "deusas";
const PRECOS: Record<number, number> = { 1: 13.5, 2: 23.5, 3: 28.5 };
const MAPAS: Record<string, string> = { id: "Mapa da Identidade", amor: "Mapa do Amor", din: "Mapa do Dinheiro e Carreira" };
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
const txt = (v: unknown, n = 60) => String(v ?? "").replace(/[<>{}\\]/g, "").trim().slice(0, n);
const limpaEmail = (e: unknown) => { const s = String(e || "").trim().toLowerCase(); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length < 200 ? s : ""; };
const REF_OK = (r: string) => /^DS[0-9A-F]{10}$/.test(r);

async function pix(b: any) {
  if (!MP) return out(503, { erro: "indisponivel" });
  const ref = String(b.ref || ""); if (!REF_OK(ref)) return out(400, { erro: "ref" });
  const o = (await db(`oferta_pedidos?ref=eq.${ref}&funil=eq.${FUNIL}&select=*`)).data?.[0];
  if (!o) return out(404, { erro: "pedido" });
  const email = limpaEmail(b.email) || o.email;
  if (!email) return out(400, { erro: "Digite um e-mail válido: é para onde mandamos o seu mapa." });
  if (o.status === "pago") return out(200, { pago: true });
  const mapas = Array.from(new Set((Array.isArray(b.mapas) ? b.mapas : []).map(String).filter((m: string) => MAPAS[m]))).slice(0, 3);
  if (!mapas.length) return out(400, { erro: "Escolha um mapa." });
  const valor = PRECOS[mapas.length];
  const presente = Date.now() - new Date(o.criado_em).getTime() < 30 * 60e3 || !!o.dados?.presente;
  const mesmo = JSON.stringify(mapas.slice().sort()) === JSON.stringify((o.dados?.mapas || []).slice().sort());
  if (o.qr && o.pix_em && mesmo && Math.abs(Number(o.valor) - valor) < 0.01 && Date.now() - new Date(o.pix_em).getTime() < 25 * 60e3) return out(200, { qr: o.qr, qr64: o.qr_b64, valor });
  const r = await mp("/v1/orders", { method: "POST", headers: { "X-Idempotency-Key": crypto.randomUUID() },
    body: JSON.stringify({ type: "online", processing_mode: "automatic", external_reference: ref, total_amount: valor.toFixed(2), payer: { email },
      transactions: { payments: [{ amount: valor.toFixed(2), payment_method: { id: "pix", type: "bank_transfer" } }] } }) });
  if (!r.ok) { console.error("mp order", r.status, JSON.stringify(r.body).slice(0, 400)); return out(502, { erro: "Não consegui gerar o Pix agora. Tente de novo em instantes." }); }
  const pm = r.body.transactions?.payments?.[0]?.payment_method || {};
  const desc_em = txt(b.desc_em, 40) || new Date().toISOString();
  await db(`oferta_pedidos?ref=eq.${ref}&funil=eq.${FUNIL}`, { method: "PATCH", prefer: "return=minimal", body: { email, valor, dados: { ...(o.dados || {}), mapas, presente, desconto: true, desc_em }, gateway_id: String(r.body.id), qr: pm.qr_code, qr_b64: pm.qr_code_base64, status: "aguardando", pix_em: new Date().toISOString() } });
  return out(200, { qr: pm.qr_code, qr64: pm.qr_code_base64, valor });
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  try {
    const b = await req.json().catch(() => ({}));
    if (b.acao === "pix") return await pix(b);
    return out(400, { erro: "acao" });
  } catch (e) { console.error(e); return out(500, { erro: "Falha inesperada." }); }
});
