import Phaser from 'phaser';
import { FONTE, TEXTO, PROF, GRAVIDADE, CHEFE } from '../config/constants.js';
import { piscarBranco, fumaca } from './efeitos.js';

// Base de todos os chefes (desenhados virados para a ESQUERDA; vida e pausas em CHEFE[textura]). Cada chefe define os ataques
// (um método por ataque), `sequenciaFase1`, `ataquesFase2`, `ataqueEspecial` (opcional: aparece
// pelo menos a cada 3 ataques na fase 2) e, se quiser, `entrarFase2()` e `quadroQueda`.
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
    this.caindo = false;
    this.timers = [];
    this.tintBase = null;
    this.balao = null;
    this.quadroQueda = null;
    this.animParado = `${textura}-parado`;
    this.sequenciaFase1 = [];
    this.ataquesFase2 = [];
    this.ataqueEspecial = null;
    this.pausas = CHEFE[textura].pausas;
    this.historico = [];
    this.indice = 0;
    this.sombras = new Set();
  }

  get jogador() {
    return this.scene.jogador;
  }

  // Fase 2 (vida abaixo da metade): mesmo visual, ataques mais rápidos ou um ataque a mais.
  get bravo() {
    return this.fase === 2;
  }

  get pausa() {
    return this.bravo ? this.pausas.fase2 : this.pausas.fase1;
  }

  get direcaoJogador() {
    return this.jogador.x > this.x ? 1 : -1;
  }

  olharParaJogador() {
    this.setFlipX(this.jogador.x > this.x);
  }

  // delayedCall que é cancelado quando o chefe morre ou para (pararTudo). O tempo é esticado por
  // CHEFE.ritmo, então todo ataque e pausa do chefe fica no mesmo ritmo.
  agendar(ms, fn) {
    const t = this.scene.time.delayedCall(ms * CHEFE.ritmo, () => {
      if (!this.morto && this.active) fn();
    });
    this.timers.push(t);
    return t;
  }

  // Cancela os ataques agendados e apaga as sombras de aviso que ainda estão no chão.
  pararTudo() {
    for (const t of this.timers) t.remove(false);
    this.timers = [];
    for (const s of [...this.sombras]) s.destroy();
  }

  comecar() {
    this.ativo = true;
    this.play(this.animParado);
  }

  voltarAoNormal() {
    this.play(this.animParado, true);
  }

  // Fase 1 segue a sequência fixa; na fase 2 sorteia sem repetir o anterior, e o ataque
  // especial não demora mais que 3 ataques para aparecer.
  proximoAtaque() {
    let ataque;
    if (!this.bravo) {
      ataque = this.sequenciaFase1[this.indice % this.sequenciaFase1.length];
      this.indice += 1;
    } else {
      const opcoes = this.ataquesFase2.filter((a) => a !== this.historico.at(-1));
      const esp = this.ataqueEspecial;
      const faltaEspecial = esp && opcoes.includes(esp) && !this.historico.slice(-3).includes(esp);
      ataque = faltaEspecial ? esp : Phaser.Utils.Array.GetRandom(opcoes);
    }
    this.historico.push(ataque);
    if (this.historico.length > 3) this.historico.shift();
    this[ataque]();
  }

  // Depois de `ms`, volta à pose parada e agenda o próximo ataque (após a pausa).
  terminarAtaque(ms, pausaExtra = 0) {
    this.agendar(ms, () => {
      this.voltarAoNormal();
      this.agendar(this.pausa + pausaExtra, () => this.proximoAtaque());
    });
  }

  // Projétil lançado de (x0, y0) em arco até cair em (alvoX, alvoY) após `tempoVoo` s, deixado mais
  // lento e com gravidade mais leve por CHEFE.arremesso (para dar tempo de desviar).
  lancarEmArco(textura, x0, y0, alvoX, alvoY, tempoVoo) {
    const t = tempoVoo * CHEFE.arremesso.tempo;
    const g = GRAVIDADE * CHEFE.arremesso.gravidade;
    const p = this.scene.projeteis.create(x0, y0, textura);
    p.setDepth(PROF.projeteis);
    p.body.setGravityY(g - GRAVIDADE);
    p.setVelocity((alvoX - x0) / t, (alvoY - y0 - 0.5 * g * t * t) / t);
    return p;
  }

  // X do alvo de um arremesso: o jogador deslocado de `desvioX`, sem sair da arena.
  alvoNaArena(desvioX = 0, margem = 8) {
    const cena = this.scene;
    return Phaser.Math.Clamp(this.jogador.x + desvioX, cena.arenaX0 + margem, cena.arenaX1 - margem);
  }

  // Sombra de aviso no chão: cresce até o tamanho certo em `duracao` ms (vezes CHEFE.ritmo, como
  // `agendar`) e, com `piscar`, pisca até ser destruída. `altura`, `escalaInicial` e `opacidade` mudam o visual.
  criarSombra(x, largura, duracao, { piscar = true, altura = 8, escalaInicial = 0.3, opacidade = 0.75 } = {}) {
    const cena = this.scene;
    const sombra = cena.add.ellipse(x, cena.chaoY - 1, largura, altura, 0x1a0d33, opacidade).setDepth(PROF.projeteis).setScale(escalaInicial);
    this.sombras.add(sombra);
    sombra.once('destroy', () => {
      this.sombras.delete(sombra);
      cena.tweens.killTweensOf(sombra);
    });
    cena.tweens.add({ targets: sombra, scale: 1, duration: duracao * CHEFE.ritmo });
    if (piscar) cena.tweens.add({ targets: sombra, alpha: 0.35, duration: 160, yoyo: true, repeat: -1 });
    return sombra;
  }

  // Chuva de `qtd` objetos do alto: um sempre em cima do jogador e o resto espalhado com espaço
  // para desviar. Cada um tem sombra de aviso por `aviso` ms (+ CHEFE.chuva.avisoExtra) que continua
  // crescendo durante a queda e fica cheia quando o objeto chega ao chão; `criar(x)` cria o objeto
  // no alto e a queda (velocidade e gravidade) vem de CHEFE.chuva.
  // Devolve quanto tempo a chuva leva (para terminar o ataque).
  chuva(qtd, avisoBase, larguraSombra, criar) {
    const cena = this.scene;
    const cfg = CHEFE.chuva;
    const aviso = avisoBase + cfg.avisoExtra;
    const g = GRAVIDADE * cfg.gravidade;
    const queda = (-cfg.queda + Math.sqrt(cfg.queda ** 2 + 2 * g * (cena.chaoY + 12))) / g * 1000;
    const crescer = aviso + queda / CHEFE.ritmo;
    const estilo = { piscar: false, altura: cfg.sombra.altura, escalaInicial: cfg.sombra.inicio, opacidade: cfg.sombra.opacidade };
    const lugares = [this.alvoNaArena(0, 16)];
    for (let tent = 0; lugares.length < qtd && tent < 60; tent++) {
      const x = Phaser.Math.Between(cena.arenaX0 + 20, cena.arenaX1 - 20);
      if (lugares.every((l) => Math.abs(l - x) >= cfg.espaco)) lugares.push(x);
    }
    lugares.forEach((x, i) => {
      this.agendar(i * cfg.intervalo, () => {
        const sombra = this.criarSombra(x, larguraSombra * cfg.sombra.largura, crescer, estilo);
        this.agendar(aviso, () => {
          const obj = criar(x);
          obj.body.setGravityY(g - GRAVIDADE);
          obj.setVelocityY(cfg.queda);
          obj.once('destroy', () => sombra.destroy());
        });
      });
    });
    return aviso + qtd * cfg.intervalo + queda / CHEFE.ritmo;
  }

  // Leva `dano` de um tiro; na metade da vida entra na fase 2 e, zerada, morre.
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

  // Balão de fala em cima do chefe (sem sair da tela), que some depois de `ms`.
  falar(texto, ms = 1600) {
    this.balao?.destroy();
    this.falaAte = this.scene.time.now + ms;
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
    const cam = this.scene.cameras.main;
    const meia = t.width / 2 + 4;
    t.x = Phaser.Math.Clamp(t.x, cam.scrollX + meia, cam.scrollX + cam.width - meia);
    this.balao = t;
    this.scene.time.delayedCall(ms, () => {
      if (this.balao === t) this.balao = null;
      t.destroy();
    });
  }

  // Apaga o balão de fala na hora.
  calar() {
    this.balao?.destroy();
    this.balao = null;
  }

  // Derrota: para tudo, solta fumaça e avisa a fase (que cuida do saco do aluguel e do final).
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

  // Sai de cena sem colisão: velocidade (vx, vy) e giro até `angulo` em `duracao` ms.
  sairVoando(vx, vy, angulo, duracao) {
    this.caindo = true;
    this.anims.stop();
    if (this.quadroQueda !== null) this.setFrame(this.quadroQueda);
    this.body.checkCollision.none = true;
    this.setCollideWorldBounds(false);
    this.setVelocity(vx, vy);
    this.scene.tweens.add({ targets: this, angle: angulo, duration: duracao });
  }

  // Derrotado: dá um pulinho de susto e cai atravessando o chão até sumir embaixo da tela.
  cairDoMapa() {
    if (!this.active) return;
    this.sairVoando(this.direcaoJogador * -40, -260, this.direcaoJogador * -25, 700);
  }

  // Chamado a cada quadro pela fase.
  atualizar() {
    if (this.balao) this.balao.y = this.y - this.displayHeight - 10;
    if (this.caindo && this.y - this.displayHeight > this.scene.fundo + 20) this.destroy();
  }
}
