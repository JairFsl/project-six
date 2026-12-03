import Phaser from 'phaser';
import { JOGADOR, PROF, SPRITE_JOGADOR } from '../config/constants.js';
import { virarCorpo } from './corpo.js';

const CORPO = SPRITE_JOGADOR.corpo;
const PONTEIRA = SPRITE_JOGADOR.ponteira;

// O cobrador de aluguel. Anda, pula (com "coyote time" e buffer) e atira para frente.
// `andandoSozinho` (1 ou -1) anda sem controle na passagem de fase; `congelado` e `nocauteado`
// tiram o controle nas cenas finais.
export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'protagonista', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setOrigin(0.5, 1).setDepth(PROF.jogador);
    this.body.setSize(CORPO.largura, CORPO.altura);
    this.setCollideWorldBounds(true);

    this.vida = JOGADOR.hpMax;
    this.ultimoChao = -Infinity;
    this.ultimoPulo = -Infinity;
    this.ultimoTiro = -Infinity;
    this.invencivelAte = 0;
    this.travadoAte = 0;
    this.morto = false;
    this.congelado = false;
    this.nocauteado = false;
    this.andandoSozinho = 0;

    this.virar(1);
    this.clarao = scene.add.image(0, 0, 'clarao').setDepth(PROF.balas).setVisible(false);
    this.play('p-parado');
  }

  // O desenho não é simétrico (a pistola fica na frente): o corpo muda de lado junto com ele.
  virar(direcao) {
    virarCorpo(this, direcao, CORPO, SPRITE_JOGADOR.largura);
  }

  get noChao() {
    return this.body.blocked.down || this.body.touching.down;
  }

  // Posição da ponta da pistola.
  get ponteiraX() {
    return this.x + PONTEIRA.x * this.direcao;
  }

  get ponteiraY() {
    return this.y + PONTEIRA.y;
  }

  // Chamado a cada quadro pela fase.
  atualizar(time, controles) {
    if (this.morto || this.nocauteado) return;

    if (this.andandoSozinho) {
      if (this.direcao !== this.andandoSozinho) this.virar(this.andandoSozinho);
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

    if (livre) {
      const vx = (controles.direita ? 1 : 0) - (controles.esquerda ? 1 : 0);
      this.setVelocityX(vx * JOGADOR.velocidade);
      if (vx !== 0 && vx !== this.direcao) this.virar(vx);
    }

    if (this.noChao) this.ultimoChao = time;
    if (controles.puloApertou) this.ultimoPulo = time;
    const podePular = time - this.ultimoChao < JOGADOR.coyote;
    if (livre && podePular && time - this.ultimoPulo < JOGADOR.bufferPulo) {
      this.setVelocityY(JOGADOR.pulo);
      this.ultimoChao = -Infinity;
      this.ultimoPulo = -Infinity;
    }
    if (!controles.pulo && this.body.velocity.y < JOGADOR.corteDoPulo) {
      this.setVelocityY(JOGADOR.corteDoPulo);
    }

    if (!livre) this.play('p-dano', true);
    else if (!this.noChao) this.play(this.body.velocity.y < 0 ? 'p-pulo-sobe' : 'p-pulo-cai', true);
    else if (Math.abs(this.body.velocity.x) > 1) this.play('p-corre', true);
    else this.play('p-parado', true);

    if (controles.tiro && time - this.ultimoTiro > JOGADOR.cadenciaTiro) {
      this.ultimoTiro = time;
      this.scene.atirar(this);
    }
    const clarao = time - this.ultimoTiro < JOGADOR.claraoTiro;
    this.clarao.setVisible(clarao);
    if (clarao) this.clarao.setPosition(this.ponteiraX + 3 * this.direcao, this.ponteiraY);

    this.setAlpha(time < this.invencivelAte && Math.floor(time / JOGADOR.piscaInvencivel) % 2 ? 0.25 : 1);
  }

  // Leva um golpe vindo de `origemX`: perde 1 de vida, é empurrado e fica invencível um tempo.
  levarDano(origemX, time) {
    if (this.morto || time < this.invencivelAte) return false;
    this.vida -= 1;
    this.invencivelAte = time + JOGADOR.invencivel;
    this.travadoAte = time + JOGADOR.travadoDano;
    const lado = this.x < origemX ? -1 : 1;
    this.setVelocity(JOGADOR.empurraoDano.x * lado, JOGADOR.empurraoDano.y);
    this.scene.cameras.main.shake(120, 0.006);
    return true;
  }

  // Recupera `qtd` segmentos de HP (sem passar do máximo).
  curar(qtd = 1) {
    this.vida = Math.min(JOGADOR.hpMax, this.vida + qtd);
  }

  // Derrota: pula para cima girando e cai atravessando o chão.
  morrer() {
    this.morto = true;
    this.clarao.setVisible(false);
    this.setAlpha(1);
    this.anims.stop();
    this.setFrame(SPRITE_JOGADOR.quadros.dano);
    this.body.checkCollision.none = true;
    this.setCollideWorldBounds(false);
    this.setVelocity(0, JOGADOR.puloMorte);
    this.setAngle(0);
    this.scene.tweens.add({ targets: this, angle: -360 * this.direcao, duration: 900 });
  }
}
