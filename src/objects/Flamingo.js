import Phaser from 'phaser';
import { PROF, TILE, SPRITE_FLAMINGO } from '../config/constants.js';

const CORPO = SPRITE_FLAMINGO.corpo;
import { piscarBranco, fumaca } from './efeitos.js';

// Inimigo do trecho de plataforma: anda de um lado para o outro e vira na beirada.
export default class Flamingo extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'flamingo', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(PROF.inimigos);
    this.body.setSize(CORPO.largura, CORPO.altura);
    this.vida = 3;
    this.direcao = -1;
    this.velocidade = 35;
    this.play('flamingo-anda');
    this.virar(-1);
  }

  // o desenho é virado para a direita; ao virar, espelha e o corpo de física acompanha
  virar(direcao) {
    this.direcao = direcao;
    this.setFlipX(direcao < 0);
    const offsetX = direcao > 0 ? CORPO.offsetX : SPRITE_FLAMINGO.largura - CORPO.offsetX - CORPO.largura;
    this.body.setOffset(offsetX, CORPO.offsetY);
  }

  atualizar() {
    if (!this.active) return;
    const b = this.body;
    if (b.blocked.left) this.virar(1);
    else if (b.blocked.right) this.virar(-1);
    // não entra na arena do chefe
    if (this.scene.barradoPelaArena(this)) this.virar(-1);

    // vira antes de cair do chão
    if (b.blocked.down) {
      const frenteX = this.x + this.direcao * 8;
      const col = Math.floor(frenteX / TILE);
      const lin = Math.floor((this.y + 2) / TILE);
      if (!this.scene.ehChao(col, lin)) this.virar(-this.direcao);
    }
    this.setVelocityX(this.direcao * this.velocidade);
  }

  levarTiro() {
    this.vida -= 1;
    if (this.vida <= 0) {
      fumaca(this.scene, this.x, this.y - 20, 8, 1.3);
      this.scene.soltarDinheiro(this.x, this.y - 16);
      this.destroy();
      return;
    }
    piscarBranco(this.scene, this);
  }
}
