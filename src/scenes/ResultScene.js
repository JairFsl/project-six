import Phaser from 'phaser';
import { LARGURA, ALTURA, FONTE, PROF } from '../config/constants.js';
import { FASES } from '../config/levels.js';

// Tela por cima da fase: vitória (aluguel recebido) ou derrota.
export default class ResultScene extends Phaser.Scene {
  constructor() {
    super('Result');
  }

  create(dados) {
    this.dados = dados;
    const estilo = (tam, cor) => ({ fontFamily: FONTE, fontSize: `${tam}px`, color: cor, align: 'center', lineSpacing: 6 });

    this.add.rectangle(0, 0, LARGURA, ALTURA, 0x1a0d33, 0.78).setOrigin(0);

    let opcoes;
    if (dados.venceu) {
      this.add.text(LARGURA / 2, 46, 'ALUGUEL RECEBIDO!', { ...estilo(20, '#ffe066'), fontStyle: 'bold', stroke: '#ff3d8b', strokeThickness: 4 }).setOrigin(0.5);
      const total = dados.aluguel + dados.dinheiro;
      const linhas = [
        ['ALUGUEL DO 101', `R$ ${dados.aluguel.toLocaleString('pt-BR')}`],
        ['DINHEIRO NA RUA', `R$ ${dados.dinheiro.toLocaleString('pt-BR')}`],
        ['TEMPO', `${dados.tempo}s`],
        ['TOTAL', `R$ ${total.toLocaleString('pt-BR')}`],
      ];
      linhas.forEach(([rotulo, valor], i) => {
        const y = 84 + i * 16 + (i === 3 ? 6 : 0);
        const cor = i === 3 ? '#ffe066' : '#ffd1e3';
        this.add.text(150, y, rotulo, estilo(10, cor)).setOrigin(0, 0.5);
        this.add.text(330, y, valor, estilo(10, cor)).setOrigin(1, 0.5);
      });
      this.add.rectangle(240, 84 + 2 * 16 + 11, 180, 1, 0xffd1e3, 0.5);
      const temProxima = dados.fase + 1 < FASES.length;
      opcoes = [
        temProxima
          ? { texto: 'PRÓXIMA FASE', acao: () => this.irPara('Level', { fase: dados.fase + 1 }) }
          : { texto: 'PRÓXIMA FASE: EM BREVE', acao: null },
        { texto: 'JOGAR DE NOVO', acao: () => this.irPara('Level', { fase: dados.fase }) },
        { texto: 'MENU', acao: () => this.irPara('Menu') },
      ];
    } else {
      this.add.text(LARGURA / 2, 60, 'O INQUILINO\nVENCEU...', { ...estilo(20, '#ff7ab0'), fontStyle: 'bold', stroke: '#2b1654', strokeThickness: 4 }).setOrigin(0.5);
      this.add.text(LARGURA / 2, 108, 'E O ALUGUEL CONTINUA ATRASADO.', estilo(10, '#ffd1e3')).setOrigin(0.5);
      opcoes = [
        {
          texto: dados.naArena ? 'TENTAR DE NOVO (CHEFE)' : 'TENTAR DE NOVO',
          acao: () => this.irPara('Level', { fase: dados.fase, naArena: dados.naArena }),
        },
        { texto: 'RECOMEÇAR A FASE', acao: () => this.irPara('Level', { fase: dados.fase }) },
        { texto: 'MENU', acao: () => this.irPara('Menu') },
      ];
    }

    // botões (toque/clique) + teclado (↑ ↓ e Enter)
    this.botoes = opcoes.map((o, i) => {
      const t = this.add
        .text(LARGURA / 2, 168 + i * 24, o.texto, { ...estilo(10, o.acao ? '#ffffff' : '#9a7aa8'), backgroundColor: '#3a1450', padding: { x: 8, y: 6 } })
        .setOrigin(0.5)
        .setDepth(PROF.texto);
      if (o.acao) {
        t.setInteractive({ useHandCursor: true });
        t.on('pointerdown', o.acao);
        t.on('pointerover', () => this.selecionar(i));
      }
      return { t, o };
    });
    this.sel = this.botoes.findIndex((b) => b.o.acao);
    this.selecionar(this.sel);

    const teclado = this.input.keyboard;
    teclado.on('keydown-UP', () => this.mover(-1));
    teclado.on('keydown-DOWN', () => this.mover(1));
    teclado.on('keydown-ENTER', () => this.botoes[this.sel].o.acao?.());
    teclado.on('keydown-SPACE', () => this.botoes[this.sel].o.acao?.());
  }

  mover(d) {
    let i = this.sel;
    do {
      i = (i + d + this.botoes.length) % this.botoes.length;
    } while (!this.botoes[i].o.acao);
    this.selecionar(i);
  }

  selecionar(i) {
    this.sel = i;
    this.botoes.forEach((b, k) => b.o.acao && b.t.setBackgroundColor(k === i ? '#ff3d8b' : '#3a1450'));
  }

  irPara(cena, dados = {}) {
    this.scene.stop('UI');
    this.scene.stop('Level');
    this.scene.start(cena, dados);
  }
}
