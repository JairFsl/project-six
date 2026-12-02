import { PROF } from '../config/constants.js';

const COR_NORMAL = '#3a1450';
const COR_SELECIONADO = '#ff3d8b';

// Botões de texto das telas de menu (pause, escolha, resultado). O selecionado fica rosa; passar o
// mouse seleciona e clicar/tocar escolhe. `itens`: [{ x, y, texto }]; `aoEscolher(i)` é chamado ao
// confirmar. Devolve { textos, sel, selecionar(i), mover(d), confirmar() }; o teclado fica com cada cena.
export function criarBotoes(cena, itens, estilo, aoEscolher) {
  const menu = {
    sel: 0,
    textos: [],
    selecionar(i) {
      menu.sel = i;
      menu.textos.forEach((txt, k) => txt.setBackgroundColor(k === i ? COR_SELECIONADO : COR_NORMAL));
    },
    mover(d) {
      menu.selecionar((menu.sel + d + menu.textos.length) % menu.textos.length);
    },
    confirmar() {
      aoEscolher(menu.sel);
    },
  };
  menu.textos = itens.map((item, i) => {
    const txt = cena.add
      .text(item.x, item.y, item.texto, { ...estilo, backgroundColor: COR_NORMAL })
      .setOrigin(0.5)
      .setDepth(PROF.texto)
      .setInteractive({ useHandCursor: true });
    txt.on('pointerover', () => menu.selecionar(i));
    txt.on('pointerdown', () => {
      menu.selecionar(i);
      aoEscolher(i);
    });
    return txt;
  });
  menu.selecionar(0);
  return menu;
}
