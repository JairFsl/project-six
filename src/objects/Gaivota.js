import Phaser from 'phaser';
import { PROF, LARGURA, INIMIGOS } from '../config/constants.js';
import { piscarBranco, fumaca } from './efeitos.js';

const CFG = INIMIGOS.gaivota;

// Inimigo voador: fica pairando até o jogador chegar perto; então voa na direção dele e dá um
// rasante que desce até a altura do tiro e sobe de novo. Passou longe do jogador? Vira e repete.
// O desenho é virado para a direita. Não colide com chão nem toldos (`voa`).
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
    this.rasanteX0 = null; // x onde o rasante atual começou
    this.tempo = Math.random() * 1000;
    this.play('gaivota-voa');
  }

  // chamado depois de entrar no grupo de inimigos (o grupo reseta gravidade e velocidade)
  prepararCorpo() {
    this.body.setAllowGravity(false);
    this.body.setSize(20, 10).setOffset(6, 8);
  }

  get naTela() {
    const cam = this.scene.cameras.main;
    return Math.abs(this.x - (cam.scrollX + LARGURA / 2)) < LARGURA / 2 + 40;
  }

  atualizar() {
    if (!this.active) return;
    const cena = this.scene;
    const j = cena.jogador;
    this.tempo += cena.game.loop.delta;

    if (!this.atacando) {
      // pairando: sobe e desce devagar
      this.setVelocity(0, Math.sin(this.tempo / 300) * 12);
      if (this.naTela && Math.abs(j.x - this.x) < CFG.alcance) {
        this.atacando = true;
        this.direcao = j.x < this.x ? -1 : 1;
      }
      this.setFlipX(this.direcao < 0);
      return;
    }

    const dx = j.x - this.x;
    // começa o rasante quando o jogador está à frente, a meio rasante de distância
    if (this.rasanteX0 === null && Math.sign(dx) === this.direcao && Math.abs(dx) < CFG.rasante / 2) {
      this.rasanteX0 = this.x;
    }
    let alvoY = this.alturaBase;
    if (this.rasanteX0 !== null) {
      const s = Math.abs(this.x - this.rasanteX0) / CFG.rasante; // 0 → 1
      const fundo = cena.chaoY - CFG.alturaRasante;
      alvoY = fundo - (fundo - this.alturaBase) * Math.pow(2 * s - 1, 2);
      if (s >= 1) this.rasanteX0 = null;
    } else if (Math.sign(dx) !== this.direcao && Math.abs(dx) > CFG.alcance * 0.8) {
      this.direcao *= -1; // passou longe: vira e volta
    }
    // não entra na arena do chefe: na beira dela, se o jogador ficou para a direita, espera pairando
    // (sem ficar virando de um lado para o outro); se ele voltou para a esquerda, vai atrás
    if (cena.barradoPelaArena(this)) {
      if (dx < 0) {
        this.direcao = -1;
      } else {
        this.rasanteX0 = null;
        this.setVelocity(0, (this.alturaBase - this.y) * 6 + Math.sin(this.tempo / 300) * 12);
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
    if (this.vida <= 0) {
      fumaca(this.scene, this.x, this.y, 8);
      this.scene.soltarDinheiro(this.x, this.y);
      this.destroy();
      return;
    }
    piscarBranco(this.scene, this);
  }
}
