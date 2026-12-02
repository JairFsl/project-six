import { t } from '../i18n/idioma.js';

const BOTOES = [
  { acao: 'esquerda', rotulo: '◀', grupo: 0 },
  { acao: 'direita', rotulo: '▶', grupo: 0 },
  { acao: 'tiro', chave: 'hud.tiro', grupo: 1 },
  { acao: 'pulo', rotulo: '▲', grupo: 1 },
];

// Cria os botões de toque como elementos da página, presos no rodapé (◀ ▶ à esquerda, TIRO e ▲ à
// direita): abaixo do jogo com o celular em pé e por cima dos cantos com ele deitado. Escrevem no
// estado `registry 'toque'`, aceitam vários dedos e deslizar de um botão para outro. Devolve
// `mostrar(sim)`, que a HUD usa para exibi-los só durante a fase (e só em aparelhos de toque).
export function criarBotoesToque(game) {
  const estado = game.registry.get('toque') ?? {};
  for (const b of BOTOES) estado[b.acao] = false;
  game.registry.set('toque', estado);

  const raiz = document.getElementById('toque');
  raiz.innerHTML = '';
  const grupos = [document.createElement('div'), document.createElement('div')];
  grupos.forEach((g) => {
    g.className = 'grupo';
    raiz.appendChild(g);
  });

  const dedos = new Map();
  const atualizar = () => {
    const ativas = new Set(dedos.values());
    for (const b of BOTOES) {
      estado[b.acao] = ativas.has(b.acao);
      b.el.classList.toggle('apertado', estado[b.acao]);
    }
  };
  const acaoEm = (x, y) => document.elementFromPoint(x, y)?.closest?.('[data-acao]')?.dataset.acao ?? null;

  for (const b of BOTOES) {
    const el = document.createElement('button');
    el.type = 'button';
    el.dataset.acao = b.acao;
    el.textContent = b.rotulo ?? t(b.chave);
    if (b.rotulo) el.classList.add('seta');
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try {
        el.setPointerCapture(e.pointerId);
      } catch {}
      dedos.set(e.pointerId, b.acao);
      atualizar();
    });
    el.addEventListener('pointermove', (e) => {
      if (!dedos.has(e.pointerId)) return;
      dedos.set(e.pointerId, acaoEm(e.clientX, e.clientY));
      atualizar();
    });
    const soltar = (e) => {
      if (dedos.delete(e.pointerId)) atualizar();
    };
    el.addEventListener('pointerup', soltar);
    el.addEventListener('pointercancel', soltar);
    el.addEventListener('lostpointercapture', soltar);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    b.el = el;
    grupos[b.grupo].appendChild(el);
  }

  const marcarToque = () => document.body.classList.add('tem-toque');
  if (window.matchMedia('(pointer: coarse)').matches || game.device.input.touch) marcarToque();
  window.addEventListener('touchstart', marcarToque, { once: true, passive: true });

  game.events.on('idioma:mudou', () => {
    for (const b of BOTOES) if (b.chave) b.el.textContent = t(b.chave);
  });

  return {
    mostrar(sim) {
      document.body.classList.toggle('jogando', sim);
      if (!sim) {
        dedos.clear();
        atualizar();
      }
    },
  };
}
