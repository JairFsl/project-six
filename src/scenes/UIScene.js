import Phaser from 'phaser';
import { LARGURA, ALTURA, FONTE, TEXTO, JOGADOR, PROF, HUD } from '../config/constants.js';
import { t, tr, formatarDinheiro } from '../i18n/idioma.js';

const COR_HP = 0x40e0d0;       // turquesa (o chefe é rosa)
const COR_HP_VAZIO = 0x4a2a6a;

// HUD (barra de HP, dinheiro, barra do chefe, avisos, botão de pause) + botões de toque.
// Recebe eventos da fase via `game.events` com prefixo "hud:".
// O botão de pause emite `jogo:pausar`; a fase decide se pode pausar.
export default class UIScene extends Phaser.Scene {
  constructor() {
    super('UI');
  }

  create() {
    // canto superior esquerdo: barra de HP do jogador e, logo abaixo, o dinheiro
    this.criarBarraHP();
    this.dinheiro = 0;
    this.textoDinheiro = this.add
      .text(HUD.margem, HUD.linhaY + 9, formatarDinheiro(0), this.estilo(TEXTO.pequeno, '#8be38b'))
      .setOrigin(0, 0);

    this.criarBarraChefe();
    this.criarBotaoPausa();
    this.criarBotoesToque();

    const ouvir = {
      'hud:vida': (v) => this.atualizarHP(v),
      'hud:dinheiro': (v) => {
        this.dinheiro = v;
        this.textoDinheiro.setText(formatarDinheiro(v));
      },
      'hud:aviso': (texto, ms) => this.aviso(texto, ms),
      'hud:chefe-entrar': (nome, desc) => this.chefeEntrar(nome, desc),
      'hud:chefe-vida': (r) => this.atualizarBarra(r),
      'hud:chefe-sair': () => this.tweens.add({ targets: this.barra, alpha: 0, duration: 400 }),
      'idioma:mudou': () => this.atualizarTextos(),
    };
    for (const [ev, fn] of Object.entries(ouvir)) this.game.events.on(ev, fn, this);
    this.events.once('shutdown', () => {
      for (const [ev, fn] of Object.entries(ouvir)) this.game.events.off(ev, fn, this);
      const toque = this.registry.get('toque');
      if (toque) Object.keys(toque).forEach((k) => (toque[k] = false));
    });
  }

  estilo(tam, cor) {
    return { fontFamily: FONTE, fontSize: `${tam}px`, color: cor, stroke: '#2b1654', strokeThickness: 4, align: 'center' };
  }

  // textos da HUD que mudam com o idioma
  atualizarTextos() {
    this.textoDinheiro.setText(formatarDinheiro(this.dinheiro));
    if (this.dadosChefe) this.nomeChefe.setText(tr(this.dadosChefe));
    for (const b of this.botoes) b.texto?.setText(t(b.chave));
  }

  // ----------------------------------------------------------- HP do jogador
  // Mesma moldura da barra do chefe, dividida em JOGADOR.hpMax segmentos (cada dano tira 1).
  criarBarraHP() {
    const x0 = HUD.margem;
    const y = HUD.linhaY;
    this.add.rectangle(x0, y, HUD.larguraBarra, 10, 0x2b1654).setOrigin(0, 0.5).setStrokeStyle(1, 0xffd1e3);
    const interno = HUD.larguraBarra - 4;
    const vao = 2;
    const passo = (interno + vao) / JOGADOR.hpMax;
    this.segmentos = [];
    for (let i = 0; i < JOGADOR.hpMax; i++) {
      const ini = Math.round(i * passo);
      const fim = Math.round(i * passo + passo - vao);
      this.segmentos.push(this.add.rectangle(x0 + 2 + ini, y, fim - ini, 6, COR_HP).setOrigin(0, 0.5));
    }
    this.hp = JOGADOR.hpMax;
  }

  atualizarHP(v) {
    this.segmentos.forEach((s, i) => {
      const cheio = i < v;
      // o segmento perdido pisca branco antes de apagar
      if (!cheio && i < this.hp) {
        s.setFillStyle(0xffffff);
        this.time.delayedCall(120, () => s.setFillStyle(COR_HP_VAZIO));
      } else {
        s.setFillStyle(cheio ? COR_HP : COR_HP_VAZIO);
      }
    });
    this.hp = v;
  }

  // ----------------------------------------------------------- avisos
  aviso(texto, ms = 1500) {
    const aviso = this.add.text(LARGURA / 2, ALTURA / 2 - 40, texto, { ...this.estilo(TEXTO.medio, '#ffe066'), fontStyle: 'bold', strokeThickness: 6, lineSpacing: 10 })
      .setOrigin(0.5)
      .setDepth(PROF.texto)
      .setScale(0.2);
    this.tweens.add({ targets: aviso, scale: 1, duration: 260, ease: 'Back.out' });
    this.tweens.add({ targets: aviso, alpha: 0, delay: ms, duration: 300, onComplete: () => aviso.destroy() });
  }

  // ----------------------------------------------------------- pause
  // Botão discreto no topo central: dois tracinhos, meio transparente; acende ao passar o mouse.
  criarBotaoPausa() {
    const x = LARGURA / 2;
    const y = HUD.linhaY;
    const icone = this.add.container(x, y).setAlpha(0.45).setDepth(PROF.texto);
    icone.add([
      this.add.rectangle(0, 0, 22, 16, 0x2b1654, 0.6).setStrokeStyle(1, 0xffd1e3, 0.8),
      this.add.rectangle(-3, 0, 3, 8, 0xffd1e3),
      this.add.rectangle(3, 0, 3, 8, 0xffd1e3),
    ]);
    // área de toque maior que o desenho, para o dedo acertar fácil
    const area = this.add.zone(x, y + 4, 48, 36).setInteractive({ useHandCursor: true });
    area.on('pointerover', () => icone.setAlpha(0.95));
    area.on('pointerout', () => icone.setAlpha(0.45));
    area.on('pointerdown', () => this.game.events.emit('jogo:pausar'));
  }

  // ----------------------------------------------------------- chefe
  // canto superior direito, encostada na margem; o nome do chefe fica embaixo, alinhado à direita.
  // A parte cheia fica presa na borda de fora e o dano "come" a barra a partir do lado do centro.
  criarBarraChefe() {
    this.larguraCheia = HUD.larguraBarra - 4;
    this.barra = this.add.container(LARGURA - HUD.margem, HUD.linhaY).setAlpha(0);
    const fundo = this.add.rectangle(0, 0, HUD.larguraBarra, 10, 0x2b1654).setOrigin(1, 0.5).setStrokeStyle(1, 0xffd1e3);
    this.preenchimento = this.add.rectangle(-2, 0, this.larguraCheia, 6, 0xff3d8b).setOrigin(1, 0.5);
    this.nomeChefe = this.add.text(0, 9, '', this.estilo(TEXTO.pequeno, '#ffd1e3')).setOrigin(1, 0);
    this.barra.add([fundo, this.preenchimento, this.nomeChefe]);
  }

  // nome e desc chegam como { pt, en } (ou texto simples)
  chefeEntrar(nome, desc) {
    this.dadosChefe = nome;
    this.nomeChefe.setText(tr(nome));
    this.preenchimento.setScale(1, 1);
    this.preenchimento.setFillStyle(0xff3d8b);
    const t1 = this.add.text(LARGURA / 2, 123, tr(nome), { ...this.estilo(TEXTO.medio, '#ff7ab0'), fontStyle: 'bold', strokeThickness: 6 }).setOrigin(0.5);
    const t2 = this.add.text(LARGURA / 2, 155, tr(desc), this.estilo(TEXTO.pequeno, '#ffffff')).setOrigin(0.5);
    for (const txt of [t1, t2]) {
      txt.x -= 400;
      this.tweens.add({ targets: txt, x: txt.x + 400, duration: 300, ease: 'Back.out' });
      this.tweens.add({ targets: txt, alpha: 0, delay: 1500, duration: 300, onComplete: () => txt.destroy() });
    }
    this.tweens.add({ targets: this.barra, alpha: 1, delay: 1200, duration: 300 });
  }

  atualizarBarra(r) {
    // escala (e não largura) para a barra continuar presa na borda direita
    this.preenchimento.setScale(Math.max(0, r), 1);
    if (r <= 0.5) this.preenchimento.setFillStyle(0xffb000);
  }

  // ----------------------------------------------------------- botões de toque
  criarBotoesToque() {
    this.toque = this.registry.get('toque');
    const y = ALTURA - 43;
    this.botoes = [
      { acao: 'esquerda', x: 48, y, r: 29, rotulo: '◀' },
      { acao: 'direita', x: 125, y, r: 29, rotulo: '▶' },
      { acao: 'tiro', x: LARGURA - 125, y, r: 29, chave: 'hud.tiro' },
      { acao: 'pulo', x: LARGURA - 48, y: y - 19, r: 35, chave: 'hud.pulo' },
    ];
    this.camadaToque = this.add.container(0, 0).setVisible(this.sys.game.device.input.touch);
    for (const b of this.botoes) {
      b.circulo = this.add.circle(b.x, b.y, b.r, 0xffffff, 0.18).setStrokeStyle(2, 0xffd1e3, 0.6);
      this.camadaToque.add(b.circulo);
      if (b.rotulo === '◀' || b.rotulo === '▶') {
        const tri = b.rotulo === '◀'
          ? this.add.triangle(b.x, b.y, 16, 0, 16, 21, 0, 10.5, 0xffd1e3, 0.9)
          : this.add.triangle(b.x, b.y, 0, 0, 0, 21, 16, 10.5, 0xffd1e3, 0.9);
        this.camadaToque.add(tri);
      } else {
        b.texto = this.add.text(b.x, b.y, t(b.chave), this.estilo(TEXTO.pequeno, '#ffd1e3')).setOrigin(0.5);
        this.camadaToque.add(b.texto);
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
      // cada dedo aciona o botão mais próximo (até 54px de distância)
      let melhor = null;
      let menor = 54;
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
