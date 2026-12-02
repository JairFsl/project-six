import Phaser from 'phaser';
import { PROF, TILE, INIMIGOS, SPRITE_PATINETE } from '../config/constants.js';
import { piscarBranco, fumaca } from './efeitos.js';
import { virarCorpo } from './corpo.js';

const CFG = INIMIGOS.patinete;

// Pessoa no patinete elétrico (fase 3): patrulha a rua, vira ao bater num carro, antes de um
// buraco e antes da arena. `pessoa` (0 ou 1) escolhe o desenho. 2 tiros.
export default class Patinete extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, pessoa = 0) {
    super(scene, x, y, 'patinete', pessoa * 2);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(PROF.inimigos);
    this.body.setSize(SPRITE_PATINETE.corpo.largura, SPRITE_PATINETE.corpo.altura);
    this.vida = CFG.vida;
    this.play(`patinete-${pessoa}`);
    this.virar(-1);
  }

  virar(direcao) {
    virarCorpo(this, direcao, SPRITE_PATINETE.corpo, SPRITE_PATINETE.largura);
  }

  // Chamado a cada quadro pela fase.
  atualizar() {
    if (!this.active) return;
    const b = this.body;
    if (b.blocked.left) this.virar(1);
    else if (b.blocked.right) this.virar(-1);
    if (this.scene.barradoPelaArena(this)) this.virar(-1);
    if (b.blocked.down && !this.scene.ehChao(Math.floor((this.x + this.direcao * 18) / TILE), Math.floor((this.y + 2) / TILE))) {
      this.virar(-this.direcao);
    }
    this.setVelocityX(this.direcao * CFG.velocidade);
  }

  levarTiro() {
    this.vida -= 1;
    if (this.vida > 0) {
      piscarBranco(this.scene, this);
      return;
    }
    fumaca(this.scene, this.x, this.y - 24, 8, 1.3);
    this.scene.soltarDinheiro(this.x, this.y - 18);
    this.destroy();
  }
}
