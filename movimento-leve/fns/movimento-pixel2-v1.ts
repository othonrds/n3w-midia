// movimento-pixel2 v1 (15/12/2026, Othon "1 produto = 1 pixel"): manda a compra (Purchase) do Movimento Leve também para o pixel
// PRÓPRIO do produto (1158352466957348), com o MESMO event_id (direto-REF) do navegador e do pixel da Estrela Guia.
// A fn `movimento` (ao vivo) segue mandando para o pixel EG; esta só acrescenta o segundo pixel, sem mexer nela.
// Chamada pelo quiz e pela página /plano logo depois do pagamento confirmado: POST {ref}. Só pedido pago, uma vez por pedido (completo.pixel_ml).
// POST {acao:"confere"} -> {ok} diz se o token enxerga o pixel novo.
const env = (k: string) => Deno.env.get(k) ?? "";
const SB = env("SUPABASE_URL"), SK = env("SUPABASE_SERVICE_ROLE_KEY");
const GRAPH = "https://graph.facebook.com/" + (env("META_GRAPH_VERSION") || "v23.0");
const PIXEL = "1158352466957348", DESDE = Date.parse("2026-12-15T01:50:00Z");
const TOKEN = () => env("TAROT_CAPI_TOKEN") || env("META_CAPI_TOKEN");
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, authorization", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const out = (c: number, o: unknown) => new Response(JSON.stringify(o), { status: c, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
async function db(path: string, init: { method?: string; body?: unknown; prefer?: string } = {}) {
  const r = await fetch(SB + "/rest/v1/" + path, { method: init.method || "GET", headers: { apikey: SK, Authorization: "Bearer " + SK, "Content-Type": "application/json", ...(init.prefer ? { Prefer: init.prefer } : {}) }, body: init.body ? JSON.stringify(init.body) : undefined });
  const t = await r.text(); let data: any = null; try { data = t ? JSON.parse(t) : null; } catch { data = t; }
  if (!r.ok) console.error("db", path.split("?")[0], r.status, t.slice(0, 300));
  return { ok: r.ok, data };
}
const sha = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), (b) => b.toString(16).padStart(2, "0")).join("");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return out(405, { erro: "metodo" });
  let b: any = {}; try { b = await req.json(); } catch { /* */ }
  const token = TOKEN(); if (!token) return out(200, { ok: false, motivo: "sem-token" });
  if (b.acao === "confere") {
    const r = await fetch(`${GRAPH}/${PIXEL}?fields=id&access_token=${encodeURIComponent(token)}`);
    if (!r.ok) console.error("confere", r.status, (await r.text()).slice(0, 300));
    return out(200, { ok: r.ok });
  }
  const ref = String(b.ref || "").toUpperCase();
  if (!/^ML[0-9A-F]{10}$/.test(ref)) return out(200, { ok: false, motivo: "ref" });
  const q = await db(`direto_pedidos?ref=eq.${ref}&funil=eq.chair&select=id,ref,email,valor,status,pago_em,completo,rastreio&limit=1`);
  const o = q.data?.[0];
  if (!o || o.status !== "pago" || !o.pago_em) return out(200, { ok: false, motivo: "nao-pago" });
  if ((o.rastreio?.utm?.utm_source || "") === "teste-interno") return out(200, { ok: false, motivo: "teste" });
  if (Date.parse(o.pago_em) < DESDE) return out(200, { ok: false, motivo: "antigo" });
  if (o.completo?.pixel_ml) return out(200, { ok: true, ja: true });
  // reserva: só um pedido concorrente passa
  const res = await db(`direto_pedidos?id=eq.${o.id}&completo->>pixel_ml=is.null`, { method: "PATCH", prefer: "return=representation", body: { completo: { ...(o.completo || {}), pixel_ml: new Date().toISOString() } } });
  if (!res.data?.length) return out(200, { ok: true, ja: true });
  const rs = o.rastreio || {};
  const ud: any = { external_id: [await sha(o.ref)] };
  if (o.email) ud.em = [await sha(String(o.email).trim().toLowerCase())];
  if (rs.ip) ud.client_ip_address = rs.ip; if (rs.ua) ud.client_user_agent = rs.ua; if (rs.fbp) ud.fbp = rs.fbp; if (rs.fbc) ud.fbc = rs.fbc;
  const ev = { event_name: "Purchase", event_time: Math.floor(Date.parse(o.pago_em) / 1000), event_id: `direto-${o.ref}`, action_source: "website", event_source_url: rs.url || "", user_data: ud,
    custom_data: { value: Number(o.valor), currency: "BRL", content_name: "movimento", order_id: o.ref } };
  let ok = false;
  try {
    const r = await fetch(`${GRAPH}/${PIXEL}/events?access_token=${encodeURIComponent(token)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ data: [ev] }) });
    ok = r.ok; if (!r.ok) console.error("capi2", r.status, (await r.text()).slice(0, 300));
  } catch (e) { console.error("capi2", e); }
  if (!ok) { // solta a reserva para tentar de novo na próxima abertura do plano
    const c = { ...(res.data[0].completo || {}) }; delete c.pixel_ml;
    await db(`direto_pedidos?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { completo: c } });
  }
  return out(200, { ok });
});
