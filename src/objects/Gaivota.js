import Phaser from 'phaser';
import { PROF, LARGURA, INIMIGOS } from '../config/constants.js';
import { piscarBranco, fumaca } from './efeitos.js';

const CFG = INIMIGOS.gaivota;

// Inimigo voador (fase 2): paira até o jogador chegar perto, voa na direção dele e dá um rasante
// até a altura do tiro; passou longe, vira e repete. Não colide com chão nem plataformas (`voa`).
// Na beira da arena espera pairando. 2 tiros. O desenho é virado para a direita.
export default class Gaivota extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'gaivota', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(PROF.inimigos);
    this.voa = true;
    this.vida = CFG.vida;
    this.alturaBase = y;
    this.direcao = -1;
    this.atacando = false;
    this.rasanteX0 = null;
    this.tempo = Math.random() * 1000;
    this.play('gaivota-voa');
  }

  // Chamado depois de entrar no grupo de inimigos (o grupo reseta gravidade e velocidade).
  prepararCorpo() {
    this.body.setAllowGravity(false);
    this.body.setSize(20, 10).setOffset(6, 8);
  }

  get naTela() {
    const cam = this.scene.cameras.main;
    return Math.abs(this.x - (cam.scrollX + LARGURA / 2)) < LARGURA / 2 + 40;
  }

  // Velocidade vertical que sobe e desce devagar, para pairar no lugar.
  get balanco() {
    return Math.sin(this.tempo / 300) * 12;
  }

  // Chamado a cada quadro pela fase.
  atualizar() {
    if (!this.active) return;
    const cena = this.scene;
    const j = cena.jogador;
    this.tempo += cena.game.loop.delta;

    if (!this.atacando) {
      this.setVelocity(0, this.balanco);
      if (this.naTela && Math.abs(j.x - this.x) < CFG.alcance) {
        this.atacando = true;
        this.direcao = j.x < this.x ? -1 : 1;
      }
      this.setFlipX(this.direcao < 0);
      return;
    }

    const dx = j.x - this.x;
    if (this.rasanteX0 === null && Math.sign(dx) === this.direcao && Math.abs(dx) < CFG.rasante / 2) {
      this.rasanteX0 = this.x;
    }
    let alvoY = this.alturaBase;
    if (this.rasanteX0 !== null) {
      const s = Math.abs(this.x - this.rasanteX0) / CFG.rasante;
      const fundo = cena.chaoY - CFG.alturaRasante;
      alvoY = fundo - (fundo - this.alturaBase) * (2 * s - 1) ** 2;
      if (s >= 1) this.rasanteX0 = null;
    } else if (Math.sign(dx) !== this.direcao && Math.abs(dx) > CFG.alcance * 0.8) {
      this.direcao *= -1;
    }
    if (cena.barradoPelaArena(this)) {
      if (dx < 0) {
        this.direcao = -1;
      } else {
        this.rasanteX0 = null;
        this.setVelocity(0, (this.alturaBase - this.y) * 6 + this.balanco);
        this.setFlipX(false);
        return;
      }
    }
    this.setVelocityX(this.direcao * CFG.velocidade);
    this.setVelocityY((alvoY - this.y) * 6);
    this.setFlipX(this.direcao < 0);
  }

  levarTiro() {
    this.vida -= 1;
    if (this.vida > 0) {
      piscarBranco(this.scene, this);
      return;
    }
    fumaca(this.scene, this.x, this.y, 8);
    this.scene.soltarDinheiro(this.x, this.y);
    this.destroy();
  }
}
