import Phaser from 'phaser';
import { LARGURA, ALTURA, FONTE, JOGADOR, PROF } from '../config/constants.js';

// HUD (vidas, dinheiro, barra do chefe, avisos) + botões de toque.
// Recebe eventos da fase via `game.events` com prefixo "hud:".
export default class UIScene extends Phaser.Scene {
  constructor() {
    super('UI');
  }

  create() {
    this.coracoes = [];
    for (let i = 0; i < JOGADOR.vidas; i++) {
      this.coracoes.push(this.add.image(12 + i * 13, 12, 'coracao', 0).setOrigin(0, 0.5));
    }
    this.textoDinheiro = this.add
      .text(LARGURA - 8, 8, 'R$ 0', this.estilo(10, '#8be38b'))
      .setOrigin(1, 0);

    this.criarBarraChefe();
    this.criarBotoesToque();

    const ouvir = {
      'hud:vida': (v) => this.coracoes.forEach((c, i) => c.setFrame(i < v ? 0 : 1)),
      'hud:dinheiro': (v) => this.textoDinheiro.setText(`R$ ${v.toLocaleString('pt-BR')}`),
      'hud:aviso': (texto, ms) => this.aviso(texto, ms),
      'hud:chefe-entrar': (nome, desc) => this.chefeEntrar(nome, desc),
      'hud:chefe-vida': (r) => this.atualizarBarra(r),
      'hud:chefe-sair': () => this.tweens.add({ targets: this.barra, alpha: 0, duration: 400 }),
    };
    for (const [ev, fn] of Object.entries(ouvir)) this.game.events.on(ev, fn, this);
    this.events.once('shutdown', () => {
      for (const [ev, fn] of Object.entries(ouvir)) this.game.events.off(ev, fn, this);
      const toque = this.registry.get('toque');
      if (toque) Object.keys(toque).forEach((k) => (toque[k] = false));
    });
  }

  estilo(tam, cor) {
    return { fontFamily: FONTE, fontSize: `${tam}px`, color: cor, stroke: '#2b1654', strokeThickness: 3, align: 'center' };
  }

  // ----------------------------------------------------------- avisos
  aviso(texto, ms = 1500) {
    const t = this.add.text(LARGURA / 2, ALTURA / 2 - 30, texto, { ...this.estilo(20, '#ffe066'), fontStyle: 'bold', strokeThickness: 5, lineSpacing: 8 })
      .setOrigin(0.5)
      .setDepth(PROF.texto)
      .setScale(0.2);
    this.tweens.add({ targets: t, scale: 1, duration: 260, ease: 'Back.out' });
    this.tweens.add({ targets: t, alpha: 0, delay: ms, duration: 300, onComplete: () => t.destroy() });
  }

  // ----------------------------------------------------------- chefe
  criarBarraChefe() {
    const x = LARGURA / 2;
    this.barra = this.add.container(x, 14).setAlpha(0);
    const fundo = this.add.rectangle(0, 0, 204, 8, 0x2b1654).setStrokeStyle(1, 0xffd1e3);
    this.preenchimento = this.add.rectangle(-100, 0, 200, 4, 0xff3d8b).setOrigin(0, 0.5);
    this.nomeChefe = this.add.text(0, 10, '', this.estilo(10, '#ffd1e3')).setOrigin(0.5, 0);
    this.barra.add([fundo, this.preenchimento, this.nomeChefe]);
  }

  chefeEntrar(nome, desc) {
    this.nomeChefe.setText(nome);
    this.preenchimento.width = 200;
    this.preenchimento.setFillStyle(0xff3d8b);
    const t1 = this.add.text(LARGURA / 2, 92, nome, { ...this.estilo(20, '#ff7ab0'), fontStyle: 'bold', strokeThickness: 5 }).setOrigin(0.5);
    const t2 = this.add.text(LARGURA / 2, 116, desc, this.estilo(10, '#ffffff')).setOrigin(0.5);
    for (const t of [t1, t2]) {
      t.x -= 300;
      this.tweens.add({ targets: t, x: t.x + 300, duration: 300, ease: 'Back.out' });
      this.tweens.add({ targets: t, alpha: 0, delay: 1500, duration: 300, onComplete: () => t.destroy() });
    }
    this.tweens.add({ targets: this.barra, alpha: 1, delay: 1200, duration: 300 });
  }

  atualizarBarra(r) {
    this.preenchimento.width = Math.max(0, 200 * r);
    if (r <= 0.5) this.preenchimento.setFillStyle(0xffb000);
  }

  // ----------------------------------------------------------- botões de toque
  criarBotoesToque() {
    this.toque = this.registry.get('toque');
    const y = ALTURA - 32;
    this.botoes = [
      { acao: 'esquerda', x: 36, y, r: 22, rotulo: '◀' },
      { acao: 'direita', x: 94, y, r: 22, rotulo: '▶' },
      { acao: 'tiro', x: LARGURA - 94, y, r: 22, rotulo: 'TIRO' },
      { acao: 'pulo', x: LARGURA - 36, y: y - 14, r: 26, rotulo: 'PULO' },
    ];
    this.camadaToque = this.add.container(0, 0).setVisible(this.sys.game.device.input.touch);
    for (const b of this.botoes) {
      b.circulo = this.add.circle(b.x, b.y, b.r, 0xffffff, 0.18).setStrokeStyle(2, 0xffd1e3, 0.6);
      this.camadaToque.add(b.circulo);
      if (b.rotulo === '◀' || b.rotulo === '▶') {
        const tri = b.rotulo === '◀'
          ? this.add.triangle(b.x, b.y, 12, 0, 12, 16, 0, 8, 0xffd1e3, 0.9)
          : this.add.triangle(b.x, b.y, 0, 0, 0, 16, 12, 8, 0xffd1e3, 0.9);
        this.camadaToque.add(tri);
      } else {
        this.camadaToque.add(this.add.text(b.x, b.y, b.rotulo, this.estilo(10, '#ffd1e3')).setOrigin(0.5));
      }
    }
    // se o primeiro toque acontecer num aparelho "híbrido", mostra os botões
    this.input.on('pointerdown', (p) => {
      if (p.wasTouch) this.camadaToque.setVisible(true);
    });
  }

  update() {
    if (!this.camadaToque.visible) return;
    const estado = { esquerda: false, direita: false, pulo: false, tiro: false };
    for (const p of this.input.manager.pointers) {
      if (!p.isDown) continue;
      // cada dedo aciona o botão mais próximo (até 40px de distância)
      let melhor = null;
      let menor = 40;
      for (const b of this.botoes) {
        const dist = Phaser.Math.Distance.Between(p.x, p.y, b.x, b.y);
        if (dist < menor) {
          menor = dist;
          melhor = b;
        }
      }
      if (melhor) estado[melhor.acao] = true;
    }
    for (const b of this.botoes) {
      this.toque[b.acao] = estado[b.acao];
      b.circulo.setFillStyle(0xffffff, estado[b.acao] ? 0.45 : 0.18);
    }
  }
}
