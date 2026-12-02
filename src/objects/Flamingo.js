import Phaser from 'phaser';
import { PROF, TILE, SPRITE_FLAMINGO, INIMIGOS } from '../config/constants.js';
import { piscarBranco, fumaca } from './efeitos.js';
import { virarCorpo } from './corpo.js';

// Inimigo do caminho (fases 1 e 2): anda de um lado para o outro, vira nas paredes, na beira
// dos buracos e antes da arena do chefe. 3 tiros.
export default class Flamingo extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'flamingo', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(PROF.inimigos);
    this.body.setSize(SPRITE_FLAMINGO.corpo.largura, SPRITE_FLAMINGO.corpo.altura);
    this.vida = INIMIGOS.flamingo.vida;
    this.velocidade = INIMIGOS.flamingo.velocidade;
    this.play('flamingo-anda');
    this.virar(-1);
  }

  virar(direcao) {
    virarCorpo(this, direcao, SPRITE_FLAMINGO.corpo, SPRITE_FLAMINGO.largura);
  }

  // Chamado a cada quadro pela fase.
  atualizar() {
    if (!this.active) return;
    const b = this.body;
    if (b.blocked.left) this.virar(1);
    else if (b.blocked.right) this.virar(-1);
    if (this.scene.barradoPelaArena(this)) this.virar(-1);
    if (b.blocked.down && !this.scene.ehChao(Math.floor((this.x + this.direcao * 8) / TILE), Math.floor((this.y + 2) / TILE))) {
      this.virar(-this.direcao);
    }
    this.setVelocityX(this.direcao * this.velocidade);
  }

  levarTiro() {
    this.vida -= 1;
    if (this.vida > 0) {
      piscarBranco(this.scene, this);
      return;
    }
    fumaca(this.scene, this.x, this.y - 20, 8, 1.3);
    this.scene.soltarDinheiro(this.x, this.y - 16);
    this.destroy();
  }
}
