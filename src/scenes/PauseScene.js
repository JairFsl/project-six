import Phaser from 'phaser';
import { LARGURA, ALTURA, FONTE, TEXTO, PROF } from '../config/constants.js';
import { t, alternarIdioma } from '../i18n/idioma.js';

// Menu de pause por cima da fase (a fase fica parada enquanto ele está aberto).
// Abre pelo botão de pause da HUD ou pelas teclas ESC / P (ver LevelScene.pausar).
// Opções: continuar, reiniciar a fase e trocar o idioma (português / inglês).
// Teclado: ↑ ↓ (ou W S) escolhem, Enter/Espaço confirmam, ← → trocam o idioma,
// ESC/P voltam ao jogo.
export default class PauseScene extends Phaser.Scene {
  constructor() {
    super('Pause');
  }

  create(dados) {
    this.fase = dados.fase ?? 0;
    this.abertoEm = this.time.now;

    this.add.rectangle(0, 0, LARGURA, ALTURA, 0x1a0d33, 0.72).setOrigin(0);
    const estilo = (tam, cor) => ({ fontFamily: FONTE, fontSize: `${tam}px`, color: cor, align: 'center' });
    this.titulo = this.add
      .text(LARGURA / 2, 96, '', { ...estilo(TEXTO.medio, '#ffe066'), fontStyle: 'bold', stroke: '#ff3d8b', strokeThickness: 5 })
      .setOrigin(0.5);
    this.dica = this.add.text(LARGURA / 2, ALTURA - 40, '', estilo(TEXTO.pequeno, '#9a7aa8')).setOrigin(0.5);

    this.opcoes = [
      { chave: 'pausa.continuar', acao: () => this.continuar() },
      { chave: 'pausa.reiniciar', acao: () => this.irParaFase(this.fase) },
      { chave: 'pausa.idioma', acao: () => alternarIdioma(this.game) },
    ];
    this.opcoes.forEach((o, i) => {
      o.t = this.add
        .text(LARGURA / 2, 160 + i * 36, '', { ...estilo(TEXTO.pequeno, '#ffffff'), backgroundColor: '#3a1450', padding: { x: 11, y: 8 } })
        .setOrigin(0.5)
        .setDepth(PROF.texto)
        .setInteractive({ useHandCursor: true });
      o.t.on('pointerdown', () => {
        this.selecionar(i);
        o.acao();
      });
      o.t.on('pointerover', () => this.selecionar(i));
    });
    this.atualizarTextos();
    this.selecionar(0);

    // teclado
    const k = this.input.keyboard;
    const pronto = () => this.time.now - this.abertoEm > 150; // evita fechar com a mesma tecla que abriu
    k.on('keydown-UP', () => this.mover(-1));
    k.on('keydown-W', () => this.mover(-1));
    k.on('keydown-DOWN', () => this.mover(1));
    k.on('keydown-S', () => this.mover(1));
    k.on('keydown-ENTER', () => this.opcoes[this.sel].acao());
    k.on('keydown-SPACE', () => this.opcoes[this.sel].acao());
    for (const tecla of ['LEFT', 'RIGHT', 'A', 'D']) {
      k.on(`keydown-${tecla}`, () => this.opcoes[this.sel].chave === 'pausa.idioma' && alternarIdioma(this.game));
    }
    k.on('keydown-ESC', () => pronto() && this.continuar());
    k.on('keydown-P', () => pronto() && this.continuar());

    this.game.events.on('idioma:mudou', this.atualizarTextos, this);
    this.events.once('shutdown', () => this.game.events.off('idioma:mudou', this.atualizarTextos, this));
  }

  atualizarTextos() {
    this.titulo.setText(t('pausa.titulo'));
    this.dica.setText(t('pausa.dica'));
    for (const o of this.opcoes) o.t.setText(t(o.chave));
  }

  mover(d) {
    this.selecionar((this.sel + d + this.opcoes.length) % this.opcoes.length);
  }

  selecionar(i) {
    this.sel = i;
    this.opcoes.forEach((o, k) => o.t.setBackgroundColor(k === i ? '#ff3d8b' : '#3a1450'));
  }

  continuar() {
    this.scene.resume('Level');
    this.scene.stop();
  }

  // reinicia a fase do começo
  irParaFase(fase) {
    this.scene.stop('UI');
    this.scene.stop('Level');
    this.scene.start('Level', { fase });
  }
}
