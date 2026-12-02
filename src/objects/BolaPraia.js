import Phaser from 'phaser';
import { PROF, LARGURA, ALTURA, INIMIGOS } from '../config/constants.js';
import { fumaca } from './efeitos.js';

const CFG = INIMIGOS.bola;

// Bola de praia (fase 2): parada até aparecer na tela; então vem quicando (~60 px) e girando na
// direção do jogador. Estoura com 1 tiro e some se cair num buraco.
export default class BolaPraia extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'bola_praia');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(PROF.inimigos);
    this.vida = CFG.vida;
    this.direcao = 0;
  }

  // Chamado depois de entrar no grupo de inimigos (o grupo reseta o corpo).
  prepararCorpo() {
    this.body.setCircle(8, 2, 2);
  }

  get naTela() {
    const cam = this.scene.cameras.main;
    return Math.abs(this.x - (cam.scrollX + LARGURA / 2)) < LARGURA / 2 - 20;
  }

  // Chamado a cada quadro pela fase.
  atualizar() {
    if (!this.active) return;
    if (this.y > ALTURA + 40) {
      this.destroy();
      return;
    }
    const b = this.body;
    if (this.direcao === 0) {
      this.setVelocityX(0);
      if (this.naTela) this.direcao = this.scene.jogador.x < this.x ? -1 : 1;
      return;
    }
    if (b.blocked.left) this.direcao = 1;
    else if (b.blocked.right) this.direcao = -1;
    if (this.scene.barradoPelaArena(this)) this.direcao = -1;
    if (b.blocked.down) this.setVelocityY(CFG.quique);
    this.setVelocityX(this.direcao * CFG.velocidade);
    this.angle += this.direcao * 6;
  }

  levarTiro() {
    this.vida -= 1;
    if (this.vida > 0) return;
    fumaca(this.scene, this.x, this.y, 8, 1.1);
    this.scene.soltarDinheiro(this.x, this.y - 6);
    this.destroy();
  }
}
