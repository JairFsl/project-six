import Phaser from 'phaser';
import { ALTURA, FONTE, TEXTO, JOGADOR, PROF, HUD } from '../config/constants.js';
import { tr, formatarDinheiro } from '../i18n/idioma.js';
import { aoMudarLargura, margensSeguras } from './tela.js';

const COR_HP = 0x40e0d0;
const COR_HP_VAZIO = 0x4a2a6a;

// HUD por cima da fase: HP e dinheiro, barra do chefe, avisos e botão de pause. Recebe eventos
// `hud:*` da fase, emite `jogo:pausar` e mostra/esconde os botões de toque da página. Tudo é
// reposicionado quando a largura da tela muda (`posicionar`).
export default class UIScene extends Phaser.Scene {
  constructor() {
    super('UI');
  }

  // dados: { fase, vida, dinheiro }, o estado inicial vindo da fase.
  create(dados = {}) {
    this.hp = dados.vida ?? JOGADOR.hpMax;
    this.barraHP = this.add.container(0, HUD.linhaY);
    this.dinheiro = dados.dinheiro ?? 0;
    this.textoDinheiro = this.add
      .text(0, HUD.linhaY + 9, formatarDinheiro(this.dinheiro), this.estilo(TEXTO.pequeno, '#8be38b'))
      .setOrigin(0, 0);

    this.criarBarraChefe();
    this.criarBotaoPausa();
    this.posicionar();
    aoMudarLargura(this, () => this.posicionar());
    this.registry.get('botoesToque')?.mostrar(true);

    const ouvir = {
      'hud:vida': (v) => this.atualizarHP(v),
      'hud:dinheiro': (v) => {
        this.dinheiro = v;
        this.textoDinheiro.setText(formatarDinheiro(v));
      },
      'hud:dinheiro-somar': (total, ms) => this.somarDinheiro(total, ms),
      'hud:aviso': (texto, ms) => this.aviso(texto, ms),
      'hud:chefe-entrar': (nome, desc) => this.chefeEntrar(nome, desc),
      'hud:chefe-vida': (r) => this.atualizarBarra(r),
      'hud:chefe-sair': () => this.tweens.add({ targets: this.barra, alpha: 0, duration: 400 }),
      'idioma:mudou': () => this.atualizarTextos(),
    };
    for (const [ev, fn] of Object.entries(ouvir)) this.game.events.on(ev, fn, this);
    this.events.once('shutdown', () => {
      for (const [ev, fn] of Object.entries(ouvir)) this.game.events.off(ev, fn, this);
      this.registry.get('botoesToque')?.mostrar(false);
      const toque = this.registry.get('toque');
      if (toque) Object.keys(toque).forEach((k) => (toque[k] = false));
    });
  }

  estilo(tam, cor) {
    return { fontFamily: FONTE, fontSize: `${tam}px`, color: cor, stroke: '#2b1654', strokeThickness: 4, align: 'center' };
  }

  // Textos da HUD que mudam com o idioma.
  atualizarTextos() {
    this.textoDinheiro.setText(formatarDinheiro(this.dinheiro));
    if (this.dadosChefe) this.nomeChefe.setText(tr(this.dadosChefe));
  }

  // Põe cada elemento no lugar para a largura atual: barras nos cantos (longe do entalhe do celular),
  // pause no centro, e barras mais curtas se a tela for estreita.
  posicionar() {
    const w = this.scale.width;
    const seguro = margensSeguras(this.game);
    const esq = HUD.margem + seguro.esq;
    const dir = w - HUD.margem - seguro.dir;
    const largura = Math.min(HUD.larguraBarra, Math.floor((dir - esq) / 2 - HUD.espacoPausa));

    this.barraHP.x = esq;
    this.textoDinheiro.x = esq;
    this.montarBarraHP(largura);
    this.barra.x = dir;
    this.larguraCheia = largura - 4;
    this.fundoChefe.setSize(largura, 10);
    this.preenchimento.setSize(this.larguraCheia, 6);
    this.icone.x = w / 2;
    this.areaPausa.x = w / 2;
  }

  // Barra de HP do jogador (canto superior esquerdo) com `largura` px, dividida em JOGADOR.hpMax segmentos.
  montarBarraHP(largura) {
    this.barraHP.removeAll(true);
    this.barraHP.add(this.add.rectangle(0, 0, largura, 10, 0x2b1654).setOrigin(0, 0.5).setStrokeStyle(1, 0xffd1e3));
    const interno = largura - 4;
    const vao = 2;
    const passo = (interno + vao) / JOGADOR.hpMax;
    this.segmentos = [];
    for (let i = 0; i < JOGADOR.hpMax; i++) {
      const ini = Math.round(i * passo);
      const fim = Math.round(i * passo + passo - vao);
      const cheio = i < this.hp;
      this.segmentos.push(this.add.rectangle(2 + ini, 0, fim - ini, 6, cheio ? COR_HP : COR_HP_VAZIO).setOrigin(0, 0.5));
    }
    this.barraHP.add(this.segmentos);
  }

  // Acende os segmentos de vida; o segmento perdido pisca branco antes de apagar.
  atualizarHP(v) {
    this.segmentos.forEach((s, i) => {
      const cheio = i < v;
      if (!cheio && i < this.hp) {
        s.setFillStyle(0xffffff);
        this.time.delayedCall(120, () => s.setFillStyle(COR_HP_VAZIO));
      } else {
        s.setFillStyle(cheio ? COR_HP : COR_HP_VAZIO);
      }
    });
    this.hp = v;
  }

  // Contador do dinheiro subindo até o novo total (aluguel recebido), com o texto pulsando.
  somarDinheiro(total, ms) {
    const de = this.dinheiro;
    this.dinheiro = total;
    this.textoDinheiro.setColor('#ffe066');
    this.tweens.addCounter({
      from: de,
      to: total,
      duration: ms,
      onUpdate: (tw) => this.textoDinheiro.setText(formatarDinheiro(Math.round(tw.getValue()))),
      onComplete: () => {
        this.textoDinheiro.setText(formatarDinheiro(total));
        this.time.delayedCall(500, () => this.textoDinheiro.setColor('#8be38b'));
      },
    });
    this.tweens.add({ targets: this.textoDinheiro, scale: 1.25, duration: 150, yoyo: true, repeat: Math.max(0, Math.floor(ms / 300) - 1) });
  }

  // Aviso grande no centro da tela por `ms` milissegundos.
  aviso(texto, ms = 1500) {
    const aviso = this.add.text(this.scale.width / 2, ALTURA / 2 - 40, texto, { ...this.estilo(TEXTO.medio, '#ffe066'), strokeThickness: 6, lineSpacing: 2 })
      .setOrigin(0.5)
      .setDepth(PROF.texto)
      .setScale(0.2);
    this.tweens.add({ targets: aviso, scale: 1, duration: 260, ease: 'Back.out' });
    this.tweens.add({ targets: aviso, alpha: 0, delay: ms, duration: 300, onComplete: () => aviso.destroy() });
  }

  // Botão de pause discreto no topo central (acende ao passar o mouse), com área de toque maior.
  criarBotaoPausa() {
    const y = HUD.linhaY;
    const icone = this.add.container(0, y).setAlpha(0.45).setDepth(PROF.texto);
    icone.add([
      this.add.rectangle(0, 0, 22, 16, 0x2b1654, 0.6).setStrokeStyle(1, 0xffd1e3, 0.8),
      this.add.rectangle(-3, 0, 3, 8, 0xffd1e3),
      this.add.rectangle(3, 0, 3, 8, 0xffd1e3),
    ]);
    const area = this.add.zone(0, y + 4, 48, 36).setInteractive({ useHandCursor: true });
    area.on('pointerover', () => icone.setAlpha(0.95));
    area.on('pointerout', () => icone.setAlpha(0.45));
    area.on('pointerdown', () => this.game.events.emit('jogo:pausar'));
    this.icone = icone;
    this.areaPausa = area;
  }

  // Barra do chefe no canto superior direito com o nome embaixo; o dano esvazia a partir do centro.
  criarBarraChefe() {
    this.barra = this.add.container(0, HUD.linhaY).setAlpha(0);
    this.fundoChefe = this.add.rectangle(0, 0, HUD.larguraBarra, 10, 0x2b1654).setOrigin(1, 0.5).setStrokeStyle(1, 0xffd1e3);
    this.preenchimento = this.add.rectangle(-2, 0, HUD.larguraBarra - 4, 6, 0xff3d8b).setOrigin(1, 0.5);
    this.nomeChefe = this.add.text(0, 9, '', this.estilo(TEXTO.pequeno, '#ffd1e3')).setOrigin(1, 0);
    this.barra.add([this.fundoChefe, this.preenchimento, this.nomeChefe]);
  }

  // Mostra a barra do chefe e o nome/descrição dele entrando no centro ({ pt, en } ou texto).
  chefeEntrar(nome, desc) {
    this.dadosChefe = nome;
    this.nomeChefe.setText(tr(nome));
    this.preenchimento.setScale(1, 1);
    this.preenchimento.setFillStyle(0xff3d8b);
    const t1 = this.add.text(this.scale.width / 2, 123, tr(nome), { ...this.estilo(TEXTO.medio, '#ff7ab0'), strokeThickness: 6 }).setOrigin(0.5);
    const t2 = this.add.text(this.scale.width / 2, 155, tr(desc), this.estilo(TEXTO.pequeno, '#ffffff')).setOrigin(0.5);
    for (const txt of [t1, t2]) {
      txt.x -= 400;
      this.tweens.add({ targets: txt, x: txt.x + 400, duration: 300, ease: 'Back.out' });
      this.tweens.add({ targets: txt, alpha: 0, delay: 1500, duration: 300, onComplete: () => txt.destroy() });
    }
    this.tweens.add({ targets: this.barra, alpha: 1, delay: 1200, duration: 300 });
  }

  // Vida do chefe (0 a 1); usa escala para a barra continuar presa na borda direita.
  atualizarBarra(r) {
    this.preenchimento.setScale(Math.max(0, r), 1);
    if (r <= 0.5) this.preenchimento.setFillStyle(0xffb000);
  }
}
