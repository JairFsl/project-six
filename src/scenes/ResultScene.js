import Phaser from 'phaser';
import { LARGURA, ALTURA, FONTE, TEXTO, PROF } from '../config/constants.js';
import { t, formatarDinheiro } from '../i18n/idioma.js';

// Tela por cima da fase: "CONTINUA..." (venceu a última fase que existe) ou derrota.
// Entre uma fase e outra não há tela: a próxima fase começa sozinha (LevelScene.irParaProximaFase).
export default class ResultScene extends Phaser.Scene {
  constructor() {
    super('Result');
  }

  create(dados) {
    this.dados = dados;
    const estilo = (tam, cor) => ({ fontFamily: FONTE, fontSize: `${tam}px`, color: cor, align: 'center', lineSpacing: 8 });

    this.add.rectangle(0, 0, LARGURA, ALTURA, 0x1a0d33, 0.78).setOrigin(0);

    let opcoes;
    if (dados.continua) {
      this.add.text(LARGURA / 2, 80, t('resultado.continua'), { ...estilo(TEXTO.medio, '#ffe066'), fontStyle: 'bold', stroke: '#ff3d8b', strokeThickness: 5 }).setOrigin(0.5);
      this.add.text(LARGURA / 2, 128, t('resultado.devendo'), estilo(TEXTO.pequeno, '#ffd1e3')).setOrigin(0.5);
      this.add.text(LARGURA / 2, 160, `${t('resultado.total')}: ${formatarDinheiro(dados.dinheiro)}`, estilo(TEXTO.pequeno, '#8be38b')).setOrigin(0.5);
      opcoes = [
        // jogar de novo = jogo novo, da fase 1 e sem dinheiro
        { texto: t('resultado.jogarDeNovo'), acao: () => this.jogoNovo() },
        { texto: t('resultado.menu'), acao: () => this.irPara('Menu') },
      ];
    } else {
      this.add.text(LARGURA / 2, 80, t('resultado.perdeu'), { ...estilo(TEXTO.medio, '#ff7ab0'), fontStyle: 'bold', stroke: '#2b1654', strokeThickness: 5 }).setOrigin(0.5);
      this.add.text(LARGURA / 2, 144, t('resultado.atrasado'), estilo(TEXTO.pequeno, '#ffd1e3')).setOrigin(0.5);
      opcoes = [
        // morrer (no caminho ou no chefe) sempre recomeça a fase inteira
        { texto: t('resultado.tentar'), acao: () => this.irPara('Level', { fase: dados.fase }) },
        { texto: t('resultado.menu'), acao: () => this.irPara('Menu') },
      ];
    }

    // botões (toque/clique) + teclado (↑ ↓ e Enter)
    this.botoes = opcoes.map((o, i) => {
      const t = this.add
        .text(LARGURA / 2, 224 + i * 32, o.texto, { ...estilo(TEXTO.pequeno, o.acao ? '#ffffff' : '#9a7aa8'), backgroundColor: '#3a1450', padding: { x: 11, y: 8 } })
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

  jogoNovo() {
    this.registry.set('dinheiroInicioFase', 0);
    this.irPara('Level', { fase: 0 });
  }

  irPara(cena, dados = {}) {
    this.scene.stop('UI');
    this.scene.stop('Level');
    this.scene.start(cena, dados);
  }
}
