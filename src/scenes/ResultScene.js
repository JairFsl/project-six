import Phaser from 'phaser';
import { ALTURA, FONTE, TEXTO, CENAS } from '../config/constants.js';
import { t, formatarDinheiro } from '../i18n/idioma.js';
import { criarBotoes } from './botoesMenu.js';
import { aoMudarLargura } from './tela.js';

// Tela por cima da fase: derrota, GAME OVER da rota da pia, "FIM" (fim do jogo: sem botões, volta
// sozinha para o menu) ou "CONTINUA..." (venceu a última fase que existe). Teclado: ↑ ↓ escolhem,
// Enter/Espaço confirmam.
export default class ResultScene extends Phaser.Scene {
  constructor() {
    super('Result');
  }

  create(dados) {
    const meio = this.scale.width / 2;
    aoMudarLargura(this, () => this.scene.restart(dados));
    const estilo = (tam, cor) => ({ fontFamily: FONTE, fontSize: `${tam}px`, color: cor, align: 'center', lineSpacing: 8 });
    const titulo = (texto, cor, borda) =>
      this.add.text(meio, 80, texto, { ...estilo(TEXTO.medio, cor), stroke: borda, strokeThickness: 5 }).setOrigin(0.5);
    const linha = (y, texto, cor = '#ffd1e3') => this.add.text(meio, y, texto, estilo(TEXTO.pequeno, cor)).setOrigin(0.5);
    const menu = { texto: t('resultado.menu'), acao: () => this.irPara('Menu') };

    this.add.rectangle(0, 0, this.scale.width, ALTURA, 0x1a0d33, 0.78).setOrigin(0);

    let opcoes;
    if (dados.gameOverPia) {
      titulo(t('resultado.gameOver'), '#ff7ab0', '#2b1654');
      linha(140, t('resultado.gameOverSub'));
      opcoes = [
        { texto: t('resultado.tentar'), acao: () => this.jogoNovo() },
        { texto: t('resultado.refazerLuta'), acao: () => this.irPara('Level', { fase: dados.fase, direto: 'arena' }) },
        menu,
      ];
    } else if (dados.fim) {
      titulo(t('resultado.fim'), '#ffe066', '#ff3d8b');
      linha(128, t('resultado.fimSub'));
      linha(160, `${t('resultado.total')}: ${formatarDinheiro(dados.dinheiro)}`, '#8be38b');
      this.time.delayedCall(CENAS.fimAteMenu, () => {
        this.cameras.main.fadeOut(300, 26, 13, 51);
        this.cameras.main.once('camerafadeoutcomplete', () => this.irPara('Menu'));
      });
      return;
    } else if (dados.continua) {
      titulo(t('resultado.continua'), '#ffe066', '#ff3d8b');
      linha(128, t('resultado.devendo'));
      linha(160, `${t('resultado.total')}: ${formatarDinheiro(dados.dinheiro)}`, '#8be38b');
      opcoes = [{ texto: t('resultado.jogarDeNovo'), acao: () => this.jogoNovo() }, menu];
    } else {
      titulo(t('resultado.perdeu'), '#ff7ab0', '#2b1654');
      linha(144, t('resultado.atrasado'));
      opcoes = [{ texto: t('resultado.tentar'), acao: () => this.irPara('Level', { fase: dados.fase }) }, menu];
    }

    const itens = opcoes.map((o, i) => ({ x: meio, y: 220 + i * 40, texto: o.texto }));
    const botoes = criarBotoes(this, itens, { ...estilo(TEXTO.pequeno, '#ffffff'), padding: { x: 11, y: 8 } }, (i) => opcoes[i].acao());

    const k = this.input.keyboard;
    k.on('keydown-UP', () => botoes.mover(-1));
    k.on('keydown-DOWN', () => botoes.mover(1));
    k.on('keydown-ENTER', () => botoes.confirmar());
    k.on('keydown-SPACE', () => botoes.confirmar());
  }

  // Jogo novo: fase 1 e sem dinheiro.
  jogoNovo() {
    this.registry.set('dinheiroInicioFase', 0);
    this.irPara('Level', { fase: 0 });
  }

  // Fecha a fase (e o porão, se estiver aberto) e abre outra cena.
  irPara(cena, dados = {}) {
    this.scene.stop('UI');
    this.scene.stop('Level');
    this.scene.stop('Porao');
    this.scene.start(cena, dados);
  }
}
