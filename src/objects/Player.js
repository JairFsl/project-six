import Phaser from 'phaser';
import { JOGADOR, PROF, SPRITE_JOGADOR } from '../config/constants.js';

const CORPO = SPRITE_JOGADOR.corpo;
const PONTEIRA = SPRITE_JOGADOR.ponteira;

// O cobrador de aluguel. Anda, pula (com "coyote time" e buffer) e atira para frente.
export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'protagonista', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setOrigin(0.5, 1).setDepth(PROF.jogador);
    this.body.setSize(CORPO.largura, CORPO.altura);
    this.setCollideWorldBounds(true);

    this.vida = JOGADOR.hpMax;
    this.direcao = 1;
    this.ultimoChao = -9999;
    this.ultimoPulo = -9999;
    this.ultimoTiro = -9999;
    this.invencivelAte = 0;
    this.travadoAte = 0;
    this.morto = false;
    this.congelado = false;
    this.andandoSozinho = 0; // 1 ou -1: anda sozinho nessa direção, sem controle (passagem de fase)

    this.ajustarCorpo();

    this.clarao = scene.add.image(0, 0, 'clarao').setDepth(PROF.balas).setVisible(false);
    this.play('p-parado');
  }

  // o desenho não é simétrico (a pistola fica na frente), então o corpo muda de lado ao virar
  ajustarCorpo() {
    const offsetX = this.direcao > 0 ? CORPO.offsetX : SPRITE_JOGADOR.largura - CORPO.offsetX - CORPO.largura;
    this.body.setOffset(offsetX, CORPO.offsetY);
  }

  get noChao() {
    return this.body.blocked.down || this.body.touching.down;
  }

  // posição da ponta da pistola
  get ponteiraX() {
    return this.x + PONTEIRA.x * this.direcao;
  }

  get ponteiraY() {
    return this.y + PONTEIRA.y;
  }

  atualizar(time, controles) {
    if (this.morto) return;

    // passagem de fase: sai andando da arena ou entra andando na fase nova
    if (this.andandoSozinho) {
      this.direcao = this.andandoSozinho;
      this.setFlipX(this.direcao < 0);
      this.ajustarCorpo();
      this.setVelocityX(this.direcao * JOGADOR.velocidade);
      this.play('p-corre', true);
      this.clarao.setVisible(false);
      this.setAlpha(1);
      return;
    }

    if (this.congelado) {
      this.setVelocityX(0);
      if (this.noChao) this.play('p-parado', true);
      this.clarao.setVisible(false);
      return;
    }

    const livre = time > this.travadoAte;

    // andar
    if (livre) {
      let vx = 0;
      if (controles.esquerda) vx -= 1;
      if (controles.direita) vx += 1;
      this.setVelocityX(vx * JOGADOR.velocidade);
      if (vx !== 0 && vx !== this.direcao) {
        this.direcao = vx;
        this.setFlipX(vx < 0);
        this.ajustarCorpo();
      }
    }

    // pular
    if (this.noChao) this.ultimoChao = time;
    if (controles.puloApertou) this.ultimoPulo = time;
    const podePular = time - this.ultimoChao < JOGADOR.coyote;
    if (livre && podePular && time - this.ultimoPulo < JOGADOR.bufferPulo) {
      this.setVelocityY(JOGADOR.pulo);
      this.ultimoChao = -9999;
      this.ultimoPulo = -9999;
    }
    // pulo variável: soltar o botão cedo deixa o pulo mais baixo
    if (!controles.pulo && this.body.velocity.y < JOGADOR.corteDoPulo) {
      this.setVelocityY(JOGADOR.corteDoPulo);
    }

    // animação
    if (time < this.travadoAte) this.play('p-dano', true);
    else if (!this.noChao) this.play(this.body.velocity.y < 0 ? 'p-pulo-sobe' : 'p-pulo-cai', true);
    else if (Math.abs(this.body.velocity.x) > 1) this.play('p-corre', true);
    else this.play('p-parado', true);

    // atirar
    if (controles.tiro && time - this.ultimoTiro > JOGADOR.cadenciaTiro) {
      this.ultimoTiro = time;
      this.scene.atirar(this);
    }
    this.clarao.setVisible(time - this.ultimoTiro < 50);
    this.clarao.setPosition(this.ponteiraX + 3 * this.direcao, this.ponteiraY);

    // pisca enquanto está invencível
    this.setAlpha(time < this.invencivelAte ? (Math.floor(time / 70) % 2 ? 0.25 : 1) : 1);
  }

  levarDano(origemX, time) {
    if (this.morto || time < this.invencivelAte) return false;
    this.vida -= 1;
    this.invencivelAte = time + JOGADOR.invencivel;
    this.travadoAte = time + 220;
    const lado = this.x < origemX ? -1 : 1;
    this.setVelocity(140 * lado, -200);
    this.scene.cameras.main.shake(120, 0.006);
    return true;
  }

  curar() {
    this.vida = Math.min(JOGADOR.hpMax, this.vida + 1);
  }

  morrer() {
    this.morto = true;
    this.clarao.setVisible(false);
    this.setAlpha(1);
    this.anims.stop();
    this.setFrame(SPRITE_JOGADOR.quadros.dano);
    this.body.checkCollision.none = true;
    this.setCollideWorldBounds(false);
    this.setVelocity(0, -320);
    this.setAngle(0);
    this.scene.tweens.add({ targets: this, angle: 360 * this.direcao * -1, duration: 900 });
  }
}
