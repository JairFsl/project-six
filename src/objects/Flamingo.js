import Phaser from 'phaser';
import { PROF, TILE } from '../config/constants.js';
import { piscarBranco, fumaca } from './efeitos.js';

// Inimigo do trecho de plataforma: anda de um lado para o outro e vira na beirada.
export default class Flamingo extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'flamingo', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(PROF.inimigos);
    this.body.setSize(12, 20).setOffset(4, 4);
    this.vida = 3;
    this.direcao = -1;
    this.velocidade = 35;
    this.play('flamingo-anda');
  }

  atualizar() {
    if (!this.active) return;
    const b = this.body;
    if (b.blocked.left) this.direcao = 1;
    else if (b.blocked.right) this.direcao = -1;

    // vira antes de cair do chão
    if (b.blocked.down) {
      const frenteX = this.x + this.direcao * 8;
      const col = Math.floor(frenteX / TILE);
      const lin = Math.floor((this.y + 2) / TILE);
      if (!this.scene.ehChao(col, lin)) this.direcao *= -1;
    }
    this.setVelocityX(this.direcao * this.velocidade);
    this.setFlipX(this.direcao < 0);
  }

  levarTiro() {
    this.vida -= 1;
    if (this.vida <= 0) {
      fumaca(this.scene, this.x, this.y - 12, 8);
      this.scene.soltarDinheiro(this.x, this.y - 12);
      this.destroy();
      return;
    }
    piscarBranco(this.scene, this);
  }
}
