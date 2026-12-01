import Phaser from 'phaser';
import { FONTE, TEXTO, PROF, ALTURA } from '../config/constants.js';
import { piscarBranco, fumaca } from './efeitos.js';

// Base de todos os chefes. Cada chefe herda daqui e implementa:
//   - proximoAtaque(): escolhe e executa um ataque, e no fim agenda o próximo
//   - entrarFase2() (opcional): o que muda quando a vida cai pela metade
//   - quadroQueda (opcional): quadro da folha usado quando ele cai do mapa ao ser derrotado
export default class Boss extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, textura, { nome, vida }) {
    super(scene, x, y, textura, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(PROF.chefe);

    this.nome = nome;
    this.vidaMax = vida;
    this.vida = vida;
    this.fase = 1;
    this.ativo = false;
    this.morto = false;
    this.timers = [];
    this.tintBase = null;
    this.balao = null;
    this.quadroQueda = null;
    this.caindo = false;
  }

  get jogador() {
    return this.scene.jogador;
  }

  olharParaJogador() {
    // sprites de chefe são desenhados virados para a ESQUERDA
    this.setFlipX(this.jogador.x > this.x);
  }

  get direcaoJogador() {
    return this.jogador.x > this.x ? 1 : -1;
  }

  agendar(ms, fn) {
    const t = this.scene.time.delayedCall(ms, () => {
      if (!this.morto && this.active) fn();
    });
    this.timers.push(t);
    return t;
  }

  pararTudo() {
    for (const t of this.timers) t.remove(false);
    this.timers = [];
  }

  comecar() {
    this.ativo = true;
  }

  levarTiro(dano = 1) {
    if (!this.ativo || this.morto) return;
    this.vida = Math.max(0, this.vida - dano);
    piscarBranco(this.scene, this, 50, () => this.tintBase && this.setTint(this.tintBase));
    this.scene.game.events.emit('hud:chefe-vida', this.vida / this.vidaMax);

    if (this.fase === 1 && this.vida <= this.vidaMax / 2) {
      this.fase = 2;
      this.entrarFase2();
    }
    if (this.vida <= 0) this.morrer();
  }

  entrarFase2() {}

  // Balão de fala em cima do chefe
  falar(texto, ms = 1600) {
    if (this.balao) this.balao.destroy();
    const t = this.scene.add
      .text(this.x, this.y - this.displayHeight - 10, texto, {
        fontFamily: FONTE,
        fontSize: `${TEXTO.pequeno}px`,
        color: '#3a1450',
        backgroundColor: '#ffffff',
        padding: { x: 4, y: 4 },
        align: 'center',
      })
      .setOrigin(0.5, 1)
      .setDepth(PROF.texto);
    // não deixa o balão sair da tela
    const cam = this.scene.cameras.main;
    const meia = t.width / 2 + 4;
    t.x = Phaser.Math.Clamp(t.x, cam.scrollX + meia, cam.scrollX + cam.width - meia);
    this.balao = t;
    this.scene.time.delayedCall(ms, () => {
      if (this.balao === t) this.balao = null;
      t.destroy();
    });
  }

  morrer() {
    this.morto = true;
    this.ativo = false;
    this.pararTudo();
    this.setVelocity(0, 0);
    this.anims.stop();
    this.scene.cameras.main.shake(400, 0.01);
    for (let i = 0; i < 6; i++) {
      this.scene.time.delayedCall(i * 150, () => {
        fumaca(this.scene, this.x + Phaser.Math.Between(-20, 20), this.y - Phaser.Math.Between(10, 50), 6, 1.4);
      });
    }
    this.scene.game.events.emit('hud:chefe-sair');
    this.scene.chefeDerrotado(this);
  }

  // Derrotado: dá um pulinho de susto e cai atravessando o chão até sumir embaixo da tela.
  cairDoMapa() {
    if (!this.active) return;
    this.caindo = true;
    this.anims.stop();
    if (this.quadroQueda !== null) this.setFrame(this.quadroQueda);
    this.body.checkCollision.none = true;
    this.setCollideWorldBounds(false);
    this.setVelocity(this.direcaoJogador * -40, -260);
    this.scene.tweens.add({ targets: this, angle: this.direcaoJogador * -25, duration: 700 });
  }

  // chamado a cada quadro pela fase
  atualizar() {
    if (this.balao) this.balao.y = this.y - this.displayHeight - 10;
    if (this.caindo && this.y - this.displayHeight > ALTURA + 20) this.destroy();
  }
}
