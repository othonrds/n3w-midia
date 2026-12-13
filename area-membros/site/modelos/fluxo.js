// Protótipo da Área da Estrela Guia (front-end só, sem servidor).
// Cada modelo define window.MODELO.render() e usa estas funções.
window.AREA = {
  nome: 'Maria',
  email: 'maria@email.com',
  leitura: { id: 'leitura', nome: 'Sua leitura de Tarô + Mão', sub: 'Comprada hoje', aberto: true },
  diario: [
    { id: 'tarot-dia', nome: 'Tarô do dia', sub: 'Uma carta nova todo dia para o seu signo', aberto: true, icone: '☾' },
    { id: 'perguntas', nome: 'Pergunte às cartas', sub: '3 perguntas por dia à Madame Estela', aberto: false, icone: '✦' },
  ],
  bonus: [
    { id: 'agenda', nome: 'Agenda da Bruxa 2027', sub: 'Personalizada com o seu signo', capa: 'img/agenda.jpg', preco: 'Vendida por R$ 37' },
    { id: 'calendario', nome: 'Calendário das Bruxas 2027', sub: 'Luas, sabás e rituais do ano', capa: 'img/calendario.jpg', preco: 'Vendido por R$ 37' },
    { id: 'tarot', nome: 'Tarô sem Complicação', sub: 'Aprenda a ler as cartas', capa: 'img/tarot.jpg' },
    { id: 'botica', nome: 'Botica da Bruxa Brasileira', sub: 'Ervas, banhos e defumações', capa: 'img/botica.jpg' },
    { id: 'roda', nome: 'Roda do Ano do Sul', sub: 'Os 8 sabás no Hemisfério Sul', capa: 'img/roda.jpg' },
    { id: 'fechamento', nome: 'Fechamento Mágico 2026', sub: 'Ritual para encerrar o ano', capa: 'img/fechamento.jpg' },
    { id: 'virada', nome: 'Ritual da Virada 2027', sub: 'Passo a passo da noite de 31/12', capa: 'img/virada.jpg' },
    { id: 'lunar', nome: 'Calendário Lunar 2027', sub: 'Todas as fases da Lua do ano', capa: 'img/lunar.jpg' },
  ],
  livre: false,
};
(function () {
  const $ = (s) => document.querySelector(s);
  function mostra(id) { document.querySelectorAll('[data-tela]').forEach((e) => (e.hidden = e.dataset.tela !== id)); window.scrollTo(0, 0); }
  window.AREA.entrar = function (ev) {
    if (ev) ev.preventDefault();
    const s = $('#senha');
    if (s && s.value.length < 4) { s.focus(); s.style.outline = '2px solid #ff8a7a'; return; }
    const b = $('#btnEntrar'); if (b) { b.disabled = true; b.textContent = 'Criando o seu acesso…'; }
    setTimeout(() => { mostra('area'); window.MODELO.render(); setTimeout(() => window.AREA.oferta(), 700); }, 900);
  };
  window.AREA.oferta = function (item) {
    if (window.AREA.livre) return;
    const p = $('#pop'); p.hidden = false; requestAnimationFrame(() => p.classList.add('on'));
    const t = $('#popItem'); if (t) t.textContent = item ? 'Para abrir "' + item + '", libere a área completa.' : '';
    document.body.style.overflow = 'hidden';
  };
  window.AREA.fecha = function () { const p = $('#pop'); p.classList.remove('on'); setTimeout(() => (p.hidden = true), 250); document.body.style.overflow = ''; };
  window.AREA.compra = function () {
    const b = $('#btnLiberar'); b.textContent = 'Na versão final, aqui gera o Pix de R$ 199';
    setTimeout(() => { window.AREA.livre = true; window.AREA.fecha(); window.MODELO.render(); }, 1600);
  };
  window.AREA.abre = function (id) {
    const all = [window.AREA.leitura, ...window.AREA.diario, ...window.AREA.bonus];
    const it = all.find((x) => x.id === id);
    if (!it) return;
    if (!window.AREA.livre && !it.aberto) return window.AREA.oferta(it.nome);
    const toast = $('#toast'); if (toast) { toast.textContent = 'Abrindo: ' + it.nome; toast.hidden = false; setTimeout(() => (toast.hidden = true), 1500); }
  };
  document.addEventListener('DOMContentLoaded', () => { mostra('login'); });
})();
