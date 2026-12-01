import Phaser from 'phaser';
import { LARGURA, ALTURA, FONTE, PROF } from '../config/constants.js';
import Cenario from '../objects/Cenario.js';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    this.cenario = new Cenario(this);
    this.scrollFalso = 0;

    // calçadão
    for (let x = 0; x < LARGURA; x += 16) {
      this.add.image(x, 240, 'tiles', 0).setOrigin(0).setDepth(PROF.tiles);
      this.add.image(x, 256, 'tiles', 1).setOrigin(0).setDepth(PROF.tiles);
    }
    this.add.sprite(70, 240, 'protagonista').setOrigin(0.5, 1).setDepth(PROF.jogador).play('p-parado');

    const estilo = (tam, cor) => ({ fontFamily: FONTE, fontSize: `${tam}px`, color: cor });

    // título com sombra
    this.add.text(LARGURA / 2 + 2, 52, 'DIA DO\nALUGUEL', { ...estilo(40, '#3a1450'), fontStyle: 'bold', align: 'center', lineSpacing: 6 }).setOrigin(0.5).setDepth(PROF.texto);
    const titulo = this.add.text(LARGURA / 2, 50, 'DIA DO\nALUGUEL', { ...estilo(40, '#ffe066'), fontStyle: 'bold', align: 'center', lineSpacing: 6 }).setOrigin(0.5).setDepth(PROF.texto);
    titulo.setStroke('#ff3d8b', 4);

    this.add.text(LARGURA / 2, 104, 'COBRE O ALUGUEL DOS 6 INQUILINOS', estilo(10, '#ffd1e3')).setOrigin(0.5).setDepth(PROF.texto);
    this.add.text(LARGURA / 2, 118, 'A ÚLTIMA É A CANDY... BOA SORTE.', estilo(10, '#ffd1e3')).setOrigin(0.5).setDepth(PROF.texto);

    const toque = this.sys.game.device.input.touch;
    const chamada = this.add
      .text(LARGURA / 2, 156, toque ? 'TOQUE PARA COMEÇAR' : 'APERTE ENTER PARA COMEÇAR', estilo(10, '#ffffff'))
      .setOrigin(0.5)
      .setDepth(PROF.texto);
    this.tweens.add({ targets: chamada, alpha: 0.2, duration: 500, yoyo: true, repeat: -1 });

    if (!toque) {
      this.add
        .text(LARGURA / 2, 180, '← → ANDAR   ESPAÇO PULAR   J ATIRAR', estilo(10, '#40e0d0'))
        .setOrigin(0.5)
        .setDepth(PROF.texto);
    }

    const comecar = () => {
      if (this.comecou) return;
      this.comecou = true;
      if (toque && this.scale.fullscreenAvailable && !this.scale.isFullscreen) {
        try {
          this.scale.startFullscreen();
          screen.orientation?.lock?.('landscape').catch(() => {});
        } catch (e) { /* alguns navegadores não deixam */ }
      }
      this.cameras.main.fadeOut(250, 43, 22, 84);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Level', { fase: 0 }));
    };
    this.input.keyboard.once('keydown-ENTER', comecar);
    this.input.keyboard.once('keydown-SPACE', comecar);
    this.input.once('pointerdown', comecar);
  }

  update(_, delta) {
    this.scrollFalso += delta * 0.03;
    this.cenario.atualizar(this.scrollFalso);
  }
}
