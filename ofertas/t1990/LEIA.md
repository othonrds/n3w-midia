# Teste rápido R$ 19,90 (10 ofertas, anúncio → checkout direto)
- site/: gerado por src/build.py (python3 build.py dentro de src). Uma página de checkout por oferta (/<k>/) e a entrega (/<k>/meu/?ref=).
- fn/index.ts: edge fn Supabase `t1990` (Pix Mercado Pago, desconto de saída 50%, e-mails de Pix não pago 10 min/3 h/22 h, CAPI Pixel de Testes 1226670590022207).
- Ofertas: md Mapa do Dinheiro, an Anjo da Guarda, bi Bíblia Etíope, tk Fé que Fica, ho Ho'oponopono, ca Calendário das Bruxas, ag Agenda da Bruxa, vp Vida Passada, nm Número Mestre, dc Decreto 2027.
- PDFs novos (tk, ho, dc): src/pdfs.py + pdf.js (Playwright); ficam no bucket privado teste-1990. Criativos no bucket público teste-1990-pub/cri/<k>-a|b.jpg.
