// area-zx v2 (15/12 00h45Z): + importar {url,path} (chave; só do site da área) para guardar arquivos no bucket privado.
// area-zx v1 (15/12/2026, Othon 14/12 21h35Z–15/12 00h24Z): Área ZX única em minhaleitura.com/area, para todos os produtos.
// - O que ela comprou (qualquer produto pago com o e-mail), 1 presente liberado (Calendário Lunar 2027) e loja de clientes a R$ 9,90.
// - Login: 1º acesso pelo link do e-mail/tela pós-Pix (?r=REF de pedido pago) já entra. Depois: A/B pelo e-mail
//   braço A = sem senha (código de 6 números no e-mail) · braço B = cria senha no 1º acesso e entra com e-mail + senha.
// - Teste da área em si: metade das clientes (grupo "area", pelo hash do e-mail) recebe convite; a outra metade fica como hoje.
// Ações (POST JSON): grupo {r} · entrar {r} · codigo {email} · codigo_ok {email, codigo} · senha_entrar {email, senha}
//   senha_criar {t, senha} · area {t} · comprar {t, produto, nome?, nasc?} · status {t, ref} · ev {t?, ev, alvo, ap}
//   convidar / varrer / subir (x-n3w-key = helper_tokens n3w_cron_key)
const env = (k: string) => Deno.env.get(k) ?? "";
const SB = env("SUPABASE_URL"), SK = env("SUPABASE_SERVICE_ROLE_KEY"), MP = env("TAROT_MP_ACCESS_TOKEN");
const GRAPH = "https://graph.facebook.com/" + (env("META_GRAPH_VERSION") || "v23.0");
const SITE = env("AREA_SITE") || "https://minhaleitura-area.vercel.app";
const PRECO = 9.9;
const PUB = SB + "/storage/v1/object/public/zx-area-pub/";
const SIGNOS = ["Áries", "Touro", "Gêmeos", "Câncer", "Leão", "Virgem", "Libra", "Escorpião", "Sagitário", "Capricórnio", "Aquário", "Peixes"];
const LOJA: Record<string, { nome: string; de: number; sub: string; capa: string; pede: string[] }> = {
  agenda: { nome: "Agenda da Bruxa 2027", de: 37, sub: "Feita com o seu nome e o seu signo", capa: PUB + "capas/agenda.jpg", pede: ["nome", "nasc"] },
  calendario: { nome: "Calendário das Bruxas 2027", de: 37, sub: "Luas, sabás e rituais do ano", capa: PUB + "capas/calendario.jpg", pede: ["nome", "nasc"] },
  planilha: { nome: "Planilha Financeira 2027", de: 27, sub: "Contas do mês, metas e a sobra do ano", capa: PUB + "capas/planilha.jpg", pede: [] },
};
const PRESENTE = { id: "lunar", nome: "Calendário Lunar 2027", sub: "Todas as luas do ano, com o que fazer em cada uma", capa: PUB + "capas/lunar.jpg", link: SITE + "/area/lua/" };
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
const sha = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), (b) => b.toString(16).padStart(2, "0")).join("");
const hex = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => x.toString(16).padStart(2, "0")).join("").toUpperCase();
const txt = (v: unknown, n = 80) => String(v ?? "").replace(/[<>{}\\]/g, "").trim().slice(0, n);
const esc = (s: string) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] as string));
const limpaEmail = (e: unknown) => { const s = String(e || "").trim().toLowerCase(); return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(s) && s.length < 120 ? s : ""; };
const refOk = (r: string) => /^[A-Z]{2}[0-9A-F]{10}$/.test(r);
const dataOk = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && +s.slice(0, 4) > 1920 && +s.slice(0, 4) < 2015 && !isNaN(Date.parse(s));
function signoIdx(d: string) { const m = +d.slice(5, 7), dd = +d.slice(8, 10); const lim = [20, 19, 20, 20, 20, 20, 22, 22, 22, 22, 21, 21], ini = [9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8]; return dd > lim[m - 1] ? (ini[m - 1] + 1) % 12 : ini[m - 1]; }
const ip = (req: Request) => (req.headers.get("x-forwarded-for") || "").split(",")[0].trim().slice(0, 60);
const bg = (p: Promise<unknown>) => { const q = p.catch((e) => console.error("bg", e)); try { (globalThis as any).EdgeRuntime?.waitUntil(q); } catch { /* */ } };
const teste = (o: any) => (o?.rastreio?.utm?.utm_source || "") === "teste-interno" || o?.status === "teste" || !!o?.rastreio?.teste;
// grupos pelo e-mail (estável, sem tabela): área sim/não e jeito de entrar A/B
async function grupos(email: string) { const h = await sha("zx-area-1412|" + email); return { area: parseInt(h[0], 16) % 2 === 0, braco: parseInt(h[1], 16) % 2 === 0 ? "A" : "B" }; }
async function chave(req: Request) { const k = (await db("helper_tokens?nome=eq.n3w_cron_key&select=token")).data?.[0]?.token; return !!k && req.headers.get("x-n3w-key") === k; }

// compras pagas de qualquer produto com esse e-mail
function item(o: any): { id: string; nome: string; link: string; marca: string; capa?: string } | null {
  const f = String(o.funil || ""), r = o.dados?.extra?.parent || o.ref;
  const MODOS = new Set(["mao", "casal", "lua", "alma", "mapa"]);
  if (f === "cartas") return { id: "eg-" + r, nome: "Sua leitura de Tarô", marca: "Estrela Guia", link: "https://estrela-guia-tarot.vercel.app/?r=" + r, capa: PUB + "capas/tarot.jpg" };
  if (f.startsWith("f3x-")) { const m = f.slice(4); return { id: "eg-" + r, nome: m === "casal" ? "Sua leitura do casal" : m === "alma" ? "Sua alma gêmea" : "Sua leitura da mão", marca: "Estrela Guia", link: "https://estrela-guia-3x.vercel.app/" + (MODOS.has(m) ? m : "mao") + "?r=" + r, capa: PUB + "capas/tarot.jpg" }; }
  if (f === "chair") return { id: "mv-" + o.ref, nome: "Seu plano de Tai Chi na cadeira", marca: "Movimento Leve", link: "https://movimento-leve.vercel.app/plano/?ref=" + o.ref };
  if (f === "calendario") return { id: "calendario", nome: "Calendário das Bruxas 2027", marca: "Estrela Guia", link: "https://n3w-calendario.vercel.app/calendario/meu/?ref=" + o.ref, capa: LOJA.calendario.capa };
  if (f === "agenda-bruxa") return { id: "agenda", nome: "Agenda da Bruxa 2027", marca: "Agenda da Bruxa", link: "https://agenda-da-bruxa.vercel.app/minha-agenda/?ref=" + o.ref, capa: LOJA.agenda.capa };
  return null;
}
async function compras(email: string) {
  const e = encodeURIComponent(email);
  const [d1, d2, d3] = await Promise.all([
    db(`direto_pedidos?email=eq.${e}&status=in.(pago,teste)&select=ref,funil,dados,pago_em,status,rastreio&order=pago_em.desc&limit=40`),
    db(`oferta_pedidos?email=eq.${e}&status=in.(pago,cal_pago)&select=ref,funil,dados,pago_em,status,rastreio&order=pago_em.desc&limit=40`),
    db(`zx_area_pedidos?email=eq.${e}&pago_em=not.is.null&select=ref,produto,entrega_ref,pago_em&order=pago_em.desc`)]);
  const vistos = new Set<string>(), itens: any[] = [];
  for (const o of [...(d1.data || []), ...(d2.data || [])]) {
    if (o.status === "teste" && !teste(o)) continue;
    const it = item(o); if (!it || vistos.has(it.id)) continue; vistos.add(it.id);
    itens.push({ ...it, quando: o.pago_em });
  }
  for (const z of d3.data || []) if (z.produto === "planilha" && !vistos.has("planilha")) { vistos.add("planilha"); itens.push({ id: "planilha", nome: LOJA.planilha.nome, marca: "Área ZX", link: SITE + "/area/?baixar=planilha", capa: LOJA.planilha.capa, quando: z.pago_em }); }
  return { itens, tem: vistos };
}
async function pagoPorRef(r: string) {
  if (!refOk(r)) return null;
  for (const t of ["direto_pedidos", "oferta_pedidos"]) {
    const o = (await db(`${t}?ref=eq.${r}&select=email,ref,status,rastreio,funil`)).data?.[0];
    if (o?.email && ["pago", "cal_pago", "teste"].includes(o.status)) return { email: String(o.email).toLowerCase(), teste: teste(o) };
  }
  return null;
}
async function conta(email: string, extra: any = {}) {
  const c = (await db(`zx_area_contas?email=eq.${encodeURIComponent(email)}&select=*`)).data?.[0];
  if (c) return c;
  const g = await grupos(email);
  const ins = await db("zx_area_contas?on_conflict=email", { method: "POST", prefer: "resolution=ignore-duplicates,return=representation", body: { email, braco: g.braco, dados: extra } });
  return ins.data?.[0] || (await db(`zx_area_contas?email=eq.${encodeURIComponent(email)}&select=*`)).data?.[0];
}
async function sessao(email: string, como: string) {
  const t = hex(24);
  await db("zx_area_sessoes", { method: "POST", prefer: "return=minimal", body: { token: await sha(t), email, como, expira: new Date(Date.now() + 90 * 86400e3).toISOString() } });
  const agora = new Date().toISOString(); const c = await conta(email);
  await db(`zx_area_contas?email=eq.${encodeURIComponent(email)}`, { method: "PATCH", prefer: "return=minimal", body: { ultimo_acesso: agora, primeiro_acesso: c?.primeiro_acesso || agora, acessos: (c?.acessos || 0) + 1 } });
  await db("zx_area_eventos", { method: "POST", prefer: "return=minimal", body: { email, braco: c?.braco, ev: "entrou", alvo: como } });
  return t;
}
async function quem(t: unknown) {
  const s = String(t || ""); if (!/^[0-9A-F]{48}$/.test(s)) return null;
  const r = (await db(`zx_area_sessoes?token=eq.${await sha(s)}&expira=gt.${new Date().toISOString()}&select=email`)).data?.[0];
  return r?.email || null;
}
async function enviar(to: string, assunto: string, html: string, idem: string) {
  const key = env("RESEND_API_KEY"); if (!key || !to) return { ok: false, erro: "sem chave" };
  const dom = env("DIRETO_EMAIL_DOMAIN") || "minhaleitura.com"; const resp = env("DIRETO_REPLY_TO");
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json", "Idempotency-Key": idem },
    body: JSON.stringify({ from: `Minha Leitura <area@${dom}>`, ...(resp ? { reply_to: resp } : {}), to: [to], subject: assunto, html, tags: [{ name: "tipo", value: "area-zx" }] }) });
  return { ok: r.ok, erro: r.ok ? "" : r.status + " " + (await r.text()).slice(0, 200) };
}
const caixa = (corpo: string) => `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#22203a;line-height:1.55;font-size:16px">${corpo}<p style="font-size:12px;color:#8a879c;margin-top:28px">Minha Leitura · área das clientes. Se não foi você, pode ignorar este e-mail.</p></div>`;
const botao = (href: string, t: string) => `<p style="text-align:center;margin:24px 0"><a href="${href}" style="background:#7b3fe4;color:#fff;padding:14px 26px;border-radius:12px;text-decoration:none;font-weight:bold;display:inline-block">${t}</a></p>`;

// ---------- ações ----------
async function grupo(b: any) {
  const p = await pagoPorRef(String(b.r || "")); if (!p) return out(200, { area: false });
  const g = await grupos(p.email);
  const forca = b.forca === "1" && p.teste;
  return out(200, { area: g.area || forca, link: SITE + "/area/?r=" + String(b.r) + "&de=pospix" });
}
async function entrar(b: any) {
  const r = String(b.r || ""); const p = await pagoPorRef(r); if (!p) return out(404, { erro: "link", msg: "Este link não abriu. Digite o seu e-mail para entrar." });
  await conta(p.email, { origem_ref: r });
  const t = await sessao(p.email, "link-" + txt(b.de, 20));
  const c = await conta(p.email);
  return out(200, { t, precisa_senha: c.braco === "B" && !c.senha_hash });
}
async function codigo(b: any, req: Request) {
  const email = limpaEmail(b.email); if (!email) return out(400, { erro: "email", msg: "Confira o e-mail digitado." });
  const c = (await db(`zx_area_contas?email=eq.${encodeURIComponent(email)}&select=braco,senha_hash`)).data?.[0];
  if (c?.braco === "B" && c.senha_hash && !b.esqueci) return out(200, { modo: "senha" });
  const desde = new Date(Date.now() - 3600e3).toISOString();
  const rec = (await db(`zx_area_codigos?email=eq.${encodeURIComponent(email)}&criado_em=gt.${desde}&select=id`)).data || [];
  if (rec.length >= 5) return out(429, { erro: "limite", msg: "Muitos códigos pedidos. Tente de novo em uma hora." });
  const { itens } = await compras(email);
  const ok = { modo: "codigo", msg: "Se houver uma compra com esse e-mail, o código chega em até 2 minutos. Olhe também Promoções e Spam." };
  if (!itens.length) return out(200, ok);
  const cod = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
  await db("zx_area_codigos", { method: "POST", prefer: "return=minimal", body: { email, cod_hash: await sha(email + "|" + cod), expira: new Date(Date.now() + 20 * 60e3).toISOString(), ip: ip(req) } });
  await enviar(email, `Seu código de acesso: ${cod}`, caixa(`<p>Olá! Use este código para entrar na sua área:</p><p style="font-size:34px;font-weight:bold;letter-spacing:6px;text-align:center;margin:20px 0">${cod}</p><p>Ele vale por 20 minutos.</p>`), "area-cod-" + email + "-" + cod);
  return out(200, ok);
}
async function codigoOk(b: any) {
  const email = limpaEmail(b.email), cod = String(b.codigo || "").replace(/\D/g, "");
  if (!email || cod.length !== 6) return out(400, { erro: "codigo", msg: "Digite os 6 números do e-mail." });
  const l = (await db(`zx_area_codigos?email=eq.${encodeURIComponent(email)}&usado_em=is.null&expira=gt.${new Date().toISOString()}&select=*&order=criado_em.desc&limit=3`)).data || [];
  const h = await sha(email + "|" + cod);
  const v = l.find((x: any) => x.cod_hash === h && x.tentativas < 6);
  if (!v) { for (const x of l) await db(`zx_area_codigos?id=eq.${x.id}`, { method: "PATCH", prefer: "return=minimal", body: { tentativas: (x.tentativas || 0) + 1 } }); return out(400, { erro: "codigo", msg: "Código errado ou vencido. Confira ou peça outro." }); }
  await db(`zx_area_codigos?id=eq.${v.id}`, { method: "PATCH", prefer: "return=minimal", body: { usado_em: new Date().toISOString() } });
  const c = await conta(email);
  const t = await sessao(email, "codigo");
  return out(200, { t, precisa_senha: c.braco === "B" && !c.senha_hash });
}
async function hashSenha(senha: string, sal: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: new TextEncoder().encode(sal), iterations: 120000, hash: "SHA-256" }, k, 256);
  return Array.from(new Uint8Array(bits), (x) => x.toString(16).padStart(2, "0")).join("");
}
async function senhaCriar(b: any) {
  const email = await quem(b.t); if (!email) return out(401, { erro: "sessao" });
  const senha = String(b.senha || ""); if (senha.length < 6 || senha.length > 80) return out(400, { erro: "senha", msg: "Use pelo menos 6 letras ou números." });
  const sal = hex(12);
  await db(`zx_area_contas?email=eq.${encodeURIComponent(email)}`, { method: "PATCH", prefer: "return=minimal", body: { senha_hash: await hashSenha(senha, sal), senha_sal: sal } });
  await db("zx_area_eventos", { method: "POST", prefer: "return=minimal", body: { email, braco: "B", ev: "senha-criada" } });
  return out(200, { ok: true });
}
async function senhaEntrar(b: any) {
  const email = limpaEmail(b.email), senha = String(b.senha || "");
  const c = email ? (await db(`zx_area_contas?email=eq.${encodeURIComponent(email)}&select=*`)).data?.[0] : null;
  const falhas = Number(c?.dados?.falhas || 0), ultima = Date.parse(c?.dados?.falha_em || 0);
  if (falhas >= 8 && Date.now() - ultima < 15 * 60e3) return out(429, { erro: "limite", msg: "Muitas tentativas. Entre pelo código no e-mail." });
  if (!c?.senha_hash || (await hashSenha(senha, c.senha_sal)) !== c.senha_hash) {
    if (c) await db(`zx_area_contas?email=eq.${encodeURIComponent(email)}`, { method: "PATCH", prefer: "return=minimal", body: { dados: { ...(c.dados || {}), falhas: falhas + 1, falha_em: new Date().toISOString() } } });
    return out(400, { erro: "senha", msg: "E-mail ou senha não conferem." });
  }
  if (falhas) await db(`zx_area_contas?email=eq.${encodeURIComponent(email)}`, { method: "PATCH", prefer: "return=minimal", body: { dados: { ...(c.dados || {}), falhas: 0 } } });
  return out(200, { t: await sessao(email, "senha") });
}
async function assinar(path: string, dias = 7) {
  const r = await fetch(`${SB}/storage/v1/object/sign/zx-area/${path}`, { method: "POST", headers: { apikey: SK, Authorization: "Bearer " + SK, "Content-Type": "application/json" }, body: JSON.stringify({ expiresIn: dias * 86400 }) });
  const j = await r.json().catch(() => ({})); return j.signedURL ? SB + "/storage/v1" + j.signedURL : null;
}
async function area(b: any) {
  const email = await quem(b.t); if (!email) return out(401, { erro: "sessao" });
  const c = await conta(email);
  const { itens, tem } = await compras(email);
  const pend = (await db(`zx_area_pedidos?email=eq.${encodeURIComponent(email)}&pago_em=is.null&pix_em=gt.${new Date(Date.now() - 25 * 60e3).toISOString()}&select=ref,produto`)).data || [];
  const loja = Object.entries(LOJA).map(([id, p]) => ({ id, nome: p.nome, sub: p.sub, capa: p.capa, de: p.de, por: PRECO, pede: p.pede, tem: tem.has(id), pix_aberto: pend.find((x: any) => x.produto === id)?.ref || null }));
  // nome/nascimento que já temos (para não perguntar de novo)
  const eg = (await db(`direto_pedidos?email=eq.${encodeURIComponent(email)}&status=eq.pago&select=dados&order=pago_em.desc&limit=1`)).data?.[0]?.dados?.quiz || {};
  const planilha = tem.has("planilha") && b.baixar === "planilha" ? await assinar("planilha-financeira-2027.xlsx", 1) : null;
  return out(200, { email, braco: c.braco, precisa_senha: c.braco === "B" && !c.senha_hash, instalou: !!c.instalou_em, compras: itens, presente: PRESENTE, loja, conhecido: { nasc: eg.nasc || "", signo: eg.signo || "" }, planilha });
}
async function comprar(b: any, req: Request) {
  if (!MP) return out(503, { erro: "indisponivel" });
  const email = await quem(b.t); if (!email) return out(401, { erro: "sessao" });
  const id = String(b.produto || ""); const P = LOJA[id]; if (!P) return out(400, { erro: "produto" });
  const nome = txt(b.nome, 30), nasc = txt(b.nasc, 10);
  if (P.pede.includes("nome") && nome.length < 2) return out(400, { erro: "nome", msg: "Digite o seu nome como quer que apareça." });
  if (P.pede.includes("nasc") && !dataOk(nasc)) return out(400, { erro: "nasc", msg: "Confira a data de nascimento." });
  const { tem } = await compras(email); if (tem.has(id)) return out(200, { ja: true });
  const ex = (await db(`zx_area_pedidos?email=eq.${encodeURIComponent(email)}&produto=eq.${id}&pago_em=is.null&select=*&order=criado_em.desc&limit=1`)).data?.[0];
  if (ex?.qr && ex.pix_em && Date.now() - Date.parse(ex.pix_em) < 25 * 60e3 && ex.dados?.nome === nome && ex.dados?.nasc === nasc) return out(200, { ref: ex.ref, qr: ex.qr, qr64: ex.qr_b64, valor: PRECO });
  const ref = "ZA" + hex(5);
  const tst = (await db(`direto_pedidos?email=eq.${encodeURIComponent(email)}&status=eq.teste&select=ref&limit=1`)).data?.length > 0 || /@minhaleitura\.com$/.test(email);
  const rastreio = { teste: tst, ip: ip(req), ua: txt(req.headers.get("user-agent"), 300), fbp: txt(b.fbp, 120), fbc: txt(b.fbc, 300), url: txt(b.url, 300) };
  const r = await mp("/v1/orders", { method: "POST", headers: { "X-Idempotency-Key": crypto.randomUUID() },
    body: JSON.stringify({ type: "online", processing_mode: "automatic", external_reference: ref, total_amount: PRECO.toFixed(2), payer: { email: "pix-" + ref.toLowerCase() + "@minhaleitura.com" },
      transactions: { payments: [{ amount: PRECO.toFixed(2), payment_method: { id: "pix", type: "bank_transfer" } }] } }) });
  if (!r.ok) { console.error("mp", r.status, JSON.stringify(r.body).slice(0, 300)); return out(502, { erro: "pix", msg: "Não consegui gerar o Pix agora. Tente de novo." }); }
  const pm = r.body.transactions?.payments?.[0]?.payment_method || {};
  await db("zx_area_pedidos", { method: "POST", prefer: "return=minimal", body: { ref, email, produto: id, valor: PRECO, status: tst ? "teste" : "aguardando", gateway_id: String(r.body.id), qr: pm.qr_code, qr_b64: pm.qr_code_base64, pix_em: new Date().toISOString(), rastreio, dados: { nome, nasc } } });
  await db("zx_area_eventos", { method: "POST", prefer: "return=minimal", body: { email, ev: "pix", alvo: id } });
  return out(200, { ref, qr: pm.qr_code, qr64: pm.qr_code_base64, valor: PRECO });
}
async function entrega(o: any) {
  const d = o.dados || {}, agora = new Date().toISOString();
  if (o.produto === "agenda" || o.produto === "calendario") {
    const ag = o.produto === "agenda", ref = (ag ? "AB" : "CM") + hex(5), si = signoIdx(d.nasc);
    const dados = ag ? { nome: d.nome, nasc: d.nasc, signo: si, email: o.email, plano: "1", origem: "area-zx", area_ref: o.ref } : { nome: d.nome, nasc: d.nasc, signo: SIGNOS[si], email: o.email, plano: "2", origem: "area-zx", area_ref: o.ref };
    await db("oferta_pedidos", { method: "POST", prefer: "return=minimal", body: { ref, funil: ag ? "agenda-bruxa" : "calendario", dados, valor: PRECO, status: "pago", email: o.email, pago_em: agora, rastreio: { origem: "area-zx", teste: teste(o), utm: { utm_source: "area-zx" } } } });
    return ref;
  }
  return o.produto;
}
async function capi(o: any) {
  const pixel = env("TAROT_PIXEL_ID"), token = env("TAROT_CAPI_TOKEN") || env("META_CAPI_TOKEN");
  if (!pixel || !token || teste(o)) return;
  const rs = o.rastreio || {};
  const ud: any = { external_id: [await sha(o.ref)], em: [await sha(o.email)] };
  if (rs.ip) ud.client_ip_address = rs.ip; if (rs.ua) ud.client_user_agent = rs.ua; if (rs.fbp) ud.fbp = rs.fbp; if (rs.fbc) ud.fbc = rs.fbc;
  const ev = { event_name: "Purchase", event_time: Math.floor(Date.now() / 1000), event_id: "area-zx-" + o.ref, action_source: "website", event_source_url: rs.url || SITE + "/area/", user_data: ud,
    custom_data: { value: Number(o.valor), currency: "BRL", content_name: "area-zx-" + o.produto, content_ids: ["area-zx-" + o.produto], order_id: o.ref } };
  try { await fetch(`${GRAPH}/${pixel}/events?access_token=${encodeURIComponent(token)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ data: [ev] }) }); } catch (e) { console.error("capi", e); }
}
async function confere(o: any, forcar = false) {
  if (o.pago_em) return true;
  if (!forcar) {
    if (!o.gateway_id) return false;
    const r = await mp("/v1/orders/" + encodeURIComponent(o.gateway_id)); if (!r.ok) return false;
    const od = r.body || {}, t = od.transactions?.payments?.[0] || {};
    const pago = od.status === "processed" || t.status === "processed" || od.status_detail === "accredited" || t.status_detail === "accredited";
    if (!(pago && od.external_reference === o.ref && Number(od.total_amount) >= Number(o.valor) - 0.01)) return false;
  }
  const agora = new Date().toISOString();
  const up = await db(`zx_area_pedidos?ref=eq.${o.ref}&pago_em=is.null`, { method: "PATCH", prefer: "return=representation", body: { status: teste(o) ? "teste" : "pago", pago_em: agora } });
  if (!up.data?.length) return true;
  const eref = await entrega(o);
  await db(`zx_area_pedidos?ref=eq.${o.ref}`, { method: "PATCH", prefer: "return=minimal", body: { entrega_ref: eref } });
  await db("zx_area_eventos", { method: "POST", prefer: "return=minimal", body: { email: o.email, ev: "pago", alvo: o.produto } });
  if (!teste(o)) {
    await db("vendas", { method: "POST", prefer: "resolution=ignore-duplicates,return=minimal", body: { id: `mp:${o.ref}`, plataforma: "mercadopago", transacao: o.ref, evento: "pago", status: "aprovada",
      produto_id: "AREA-ZX-" + o.produto.toUpperCase(), produto: LOJA[o.produto]?.nome + " · Área ZX", projeto: "area-zx",
      valor_bruto: o.valor, liquido: +(Number(o.valor) * 0.99).toFixed(2), moeda: "BRL", meio: "pix", pais: "BR", data_venda: agora, verificado: true, origem: "direto",
      raw: { customer: { email: o.email }, link: { sources: { src: "area-zx" } }, produto: o.produto, entrega_ref: eref } } });
    await capi(o);
  }
  bg(enviar(o.email, `Liberado na sua área: ${LOJA[o.produto]?.nome}`, caixa(`<p>Olá! O seu Pix caiu e o <b>${esc(LOJA[o.produto]?.nome || "")}</b> já está liberado na sua área.</p>${botao(SITE + "/area/", "Abrir minha área")}<p>Garantia de 7 dias: se não fizer sentido para você, responda este e-mail.</p>`), "area-pago-" + o.ref));
  return true;
}
async function status(b: any) {
  const email = await quem(b.t); if (!email) return out(401, { erro: "sessao" });
  const ref = String(b.ref || ""); if (!/^ZA[0-9A-F]{10}$/.test(ref)) return out(400, { erro: "ref" });
  const o = (await db(`zx_area_pedidos?ref=eq.${ref}&email=eq.${encodeURIComponent(email)}&select=*`)).data?.[0]; if (!o) return out(404, { erro: "pedido" });
  return out(200, { pago: await confere(o) });
}
async function ev(b: any) {
  const email = b.t ? await quem(b.t) : null;
  const e = txt(b.ev, 30); if (!/^[a-z0-9-]{2,30}$/.test(e)) return out(400, { erro: "ev" });
  const ap = txt(b.ap, 10), alvo = txt(b.alvo, 60) || null;
  let braco = null; if (email) braco = (await db(`zx_area_contas?email=eq.${encodeURIComponent(email)}&select=braco`)).data?.[0]?.braco || null;
  await db("zx_area_eventos", { method: "POST", prefer: "return=minimal", body: { email, braco, ev: e, alvo, aparelho: ap || null } });
  if (email && e === "instalou") await db(`zx_area_contas?email=eq.${encodeURIComponent(email)}&instalou_em=is.null`, { method: "PATCH", prefer: "return=minimal", body: { instalou_em: new Date().toISOString(), aparelho: ap || null } });
  return out(200, { ok: true });
}
// e-mail de acesso às compradoras da Estrela Guia do grupo "área" (cron). Liga em cartas_config area_zx_convite = on.
async function convidar(req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const liga = (await db("cartas_config?chave=eq.area_zx_convite&select=valor")).data?.[0]?.valor;
  if (liga !== "on") return out(200, { desligado: true });
  const desde = new Date(Date.now() - 6 * 3600e3).toISOString(), ate = new Date(Date.now() - 3 * 60e3).toISOString();
  const l = (await db(`direto_pedidos?funil=eq.cartas&status=eq.pago&pago_em=gt.${desde}&pago_em=lt.${ate}&select=ref,email,rastreio,status&order=pago_em.asc&limit=80`)).data || [];
  let n = 0;
  for (const o of l) {
    const email = limpaEmail(o.email); if (!email || teste(o)) continue;
    const g = await grupos(email); if (!g.area) continue;
    const c = await conta(email, { origem_ref: o.ref });
    if (c?.dados?.convite_em) continue;
    const link = SITE + "/area/?r=" + o.ref + "&de=email";
    const r = await enviar(email, "Sua área está pronta (leitura + 1 presente)", caixa(`<p>Oi! ✨</p><p>A sua <b>leitura de Tarô</b> já está guardada na sua área, junto com um presente: o <b>Calendário Lunar 2027</b>.</p>${botao(link, "Entrar na minha área")}<p>Lá dentro tem um botão para colocar a sua área como <b>ícone no celular</b>, igual a um aplicativo.</p><p style="color:#6b6880;font-size:14px">Guarde este e-mail: este link sempre leva você para a sua área.</p>`), "area-convite-" + email);
    await db(`zx_area_contas?email=eq.${encodeURIComponent(email)}`, { method: "PATCH", prefer: "return=minimal", body: { dados: { ...(c?.dados || {}), convite_em: new Date().toISOString(), convite_ok: r.ok, convite_ref: o.ref } } });
    await db("zx_area_eventos", { method: "POST", prefer: "return=minimal", body: { email, braco: c?.braco, ev: "convite", alvo: r.ok ? "ok" : "erro" } });
    n++;
  }
  return out(200, { olhados: l.length, convites: n });
}
async function varrer(req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const desde = new Date(Date.now() - 48 * 3600e3).toISOString();
  const l = (await db(`zx_area_pedidos?pago_em=is.null&pix_em=gt.${desde}&select=*&limit=200`)).data || [];
  let pagos = 0; for (const o of l) if (await confere(o)) pagos++;
  return out(200, { conferidos: l.length, pagos });
}
async function simular(b: any, req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const o = (await db(`zx_area_pedidos?ref=eq.${String(b.ref || "")}&select=*`)).data?.[0];
  if (!o || !teste(o)) return out(400, { erro: "só pedido de teste" });
  return out(200, { pago: await confere(o, true) });
}
async function importar(b: any, req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const url = String(b.url || ""), path = String(b.path || "");
  if (!/^https:\/\/minhaleitura-area[a-z0-9-]*\.vercel\.app\//.test(url) || !/^[a-z0-9._\/-]{3,80}$/.test(path)) return out(400, { erro: "url/path" });
  const r0 = await fetch(url); if (!r0.ok) return out(502, { erro: "baixar", s: r0.status });
  const ct = path.endsWith(".xlsx") ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" : path.endsWith(".pdf") ? "application/pdf" : "application/octet-stream";
  const r = await fetch(`${SB}/storage/v1/object/zx-area/${path}`, { method: "POST", headers: { apikey: SK, Authorization: "Bearer " + SK, "Content-Type": ct, "x-upsert": "true" }, body: await r0.arrayBuffer() });
  return out(r.ok ? 200 : 500, { ok: r.ok });
}
async function subir(req: Request) {
  if (!(await chave(req))) return out(401, { erro: "nao" });
  const path = String(req.headers.get("x-path") || ""); if (!/^(pub\/)?[a-z0-9._\/-]{3,80}$/.test(path)) return out(400, { erro: "path" });
  const pub = path.startsWith("pub/"); const bucket = pub ? "zx-area-pub" : "zx-area"; const p = pub ? path.slice(4) : path;
  const ct = p.endsWith(".xlsx") ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" : p.endsWith(".pdf") ? "application/pdf" : p.endsWith(".png") ? "image/png" : p.endsWith(".jpg") ? "image/jpeg" : "application/octet-stream";
  const r = await fetch(`${SB}/storage/v1/object/${bucket}/${p}`, { method: "POST", headers: { apikey: SK, Authorization: "Bearer " + SK, "Content-Type": ct, "x-upsert": "true", "cache-control": "max-age=300" }, body: req.body });
  return out(r.ok ? 200 : 500, { ok: r.ok, path: `${bucket}/${p}` });
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const u = new URL(req.url);
  try {
    if (u.searchParams.get("acao") === "subir") return await subir(req);
    let b: any = {}; try { const t = await req.text(); b = t ? JSON.parse(t) : {}; } catch { b = {}; }
    switch (b.acao) {
      case "grupo": return await grupo(b);
      case "entrar": return await entrar(b);
      case "codigo": return await codigo(b, req);
      case "codigo_ok": return await codigoOk(b);
      case "senha_criar": return await senhaCriar(b);
      case "senha_entrar": return await senhaEntrar(b);
      case "area": return await area(b);
      case "comprar": return await comprar(b, req);
      case "status": return await status(b);
      case "ev": return await ev(b);
      case "convidar": return await convidar(req);
      case "varrer": return await varrer(req);
      case "simular": return await simular(b, req);
      case "importar": return await importar(b, req);
    }
    return out(400, { erro: "acao" });
  } catch (e) { console.error(e); return out(500, { erro: "falha" }); }
});
