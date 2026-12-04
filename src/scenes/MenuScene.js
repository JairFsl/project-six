import Phaser from 'phaser';
import { FASES } from '../config/levels.js';
import { CHAO_Y, TILE, FONTE, TEXTO, PROF, CENAS } from '../config/constants.js';
import Cenario from '../objects/Cenario.js';
import { criarTecla, criarMouse } from '../objects/Teclas.js';
import { t } from '../i18n/idioma.js';
import { compartilhar } from './compartilhar.js';
import { aoMudarLargura, margensSeguras, ehCelular } from './tela.js';

// Teclas que começam o jogo no menu: letras de A a Z, Enter, Espaço e setas, sem Ctrl, Cmd ou Alt apertados.
const TECLAS_EXTRAS = new Set(['Enter', 'NumpadEnter', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const teclaDeComecar = (e) =>
  !e.ctrlKey && !e.metaKey && !e.altKey && (/^Key[A-Z]$/.test(e.code) || TECLAS_EXTRAS.has(e.code));

// Menu inicial: título, chamada para começar, controles desenhados (no computador), o botão
// COMPARTILHAR no canto e, no celular em pé, uma dica para virar o celular (texto e um celular
// girando). Se a largura da tela mudar, o menu é montado de novo. Começa um jogo novo com uma letra,
// Enter, Espaço ou seta (teclaDeComecar), clique ou toque fora do botão; `?fase=N` no endereço começa direto na
// fase N (atalho de teste).
export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    this.comecou = false;
    const w = this.scale.width;
    const meio = w / 2;
    aoMudarLargura(this, () => !this.comecou && this.scene.restart());
    this.cenario = new Cenario(this);
    this.scrollFalso = 0;

    for (let x = 0; x < w; x += TILE) {
      this.add.image(x, CHAO_Y, 'tiles', 0).setOrigin(0).setDepth(PROF.tiles);
      this.add.image(x, CHAO_Y + TILE, 'tiles', 1).setOrigin(0).setDepth(PROF.tiles);
      this.add.image(x, CHAO_Y + TILE * 2, 'tiles', 1).setOrigin(0).setDepth(PROF.tiles);
    }
    this.add.sprite(93, CHAO_Y, 'protagonista').setOrigin(0.5, 1).setDepth(PROF.jogador).play('p-parado');

    const estilo = (tam, cor) => ({ fontFamily: FONTE, fontSize: `${tam}px`, color: cor });

    this.add.text(meio + 3, 70, t('menu.titulo'), { ...estilo(TEXTO.grande, '#3a1450'), align: 'center', lineSpacing: 0 }).setOrigin(0.5).setDepth(PROF.texto);
    const titulo = this.add.text(meio, 67, t('menu.titulo'), { ...estilo(TEXTO.grande, '#ffe066'), align: 'center', lineSpacing: 0 }).setOrigin(0.5).setDepth(PROF.texto);
    titulo.setStroke('#ff3d8b', 5);

    this.add.text(meio, 146, t('menu.sub1'), estilo(TEXTO.pequeno, '#ffd1e3')).setOrigin(0.5).setDepth(PROF.texto);

    const toque = this.sys.game.device.input.touch;
    const chamada = this.add
      .text(meio, 208, toque ? t('menu.comecarToque') : t('menu.comecarTeclado'), estilo(TEXTO.pequeno, '#ffffff'))
      .setOrigin(0.5)
      .setDepth(PROF.texto);
    this.tweens.add({ targets: chamada, alpha: 0.2, duration: 500, yoyo: true, repeat: -1 });

    if (!toque) this.criarControles(236);
    if (ehCelular() && window.matchMedia('(orientation: portrait)').matches) this.criarDicaCelular(meio);

    const comecar = () => {
      if (this.comecou) return;
      this.comecou = true;
      if (toque && this.scale.fullscreenAvailable && !this.scale.isFullscreen) {
        try {
          this.scale.startFullscreen();
        } catch {}
      }
      this.cameras.main.fadeOut(250, 43, 22, 84);
      this.registry.set('dinheiroInicioFase', 0);
      const pedida = Number(new URLSearchParams(window.location.search).get('fase'));
      const fase = Number.isInteger(pedida) && pedida >= 1 && pedida <= FASES.length ? pedida - 1 : 0;
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Level', { fase }));
    };
    const botao = this.criarBotaoCompartilhar();
    this.input.keyboard.on('keydown', (e) => teclaDeComecar(e) && comecar());
    this.input.on('pointerdown', (_, sobre) => !sobre.includes(botao) && comecar());
  }

  // Dica do celular em pé: texto "VIRE O CELULAR..." e, embaixo, o celular girando para deitado e voltando.
  criarDicaCelular(x) {
    this.add
      .text(x, 240, t('menu.dicaPaisagem'), { fontFamily: FONTE, fontSize: `${TEXTO.pequeno}px`, color: '#ffd1e3', stroke: '#2b1654', strokeThickness: 3 })
      .setOrigin(0.5)
      .setAlpha(0.75)
      .setDepth(PROF.texto);
    const celular = this.add.image(x, 284, 'celular_dica').setScale(2).setAlpha(0.85).setDepth(PROF.texto);
    this.tweens.add({
      targets: celular,
      angle: 90,
      duration: CENAS.celularGirando,
      ease: 'Sine.inOut',
      hold: CENAS.celularParado,
      repeatDelay: CENAS.celularParado,
      yoyo: true,
      repeat: -1,
    });
  }

  // Botão COMPARTILHAR no canto de cima à direita (rosa ao passar o mouse).
  criarBotaoCompartilhar() {
    const x = this.scale.width - 12 - margensSeguras(this.game).dir;
    const botao = this.add
      .text(x, 12, t('compartilhar.botao'), { fontFamily: FONTE, fontSize: `${TEXTO.pequeno}px`, color: '#ffffff', backgroundColor: '#3a1450', padding: { x: 10, y: 6 } })
      .setOrigin(1, 0)
      .setDepth(PROF.texto)
      .setInteractive({ useHandCursor: true });
    botao.on('pointerover', () => botao.setBackgroundColor('#ff3d8b'));
    botao.on('pointerout', () => botao.setBackgroundColor('#3a1450'));
    botao.on('pointerdown', () => compartilhar(this, x - botao.width / 2, 12 + botao.height + 14));
    return botao;
  }

  // Controles do computador desenhados como teclas (teclas em cima, ação embaixo). Uma demonstração
  // aperta um grupo de cada vez, e apertar a tecla de verdade afunda o desenho.
  criarControles(y) {
    const grupos = [
      { chave: 'menu.andar', pecas: ['A', 'D', '/', '←', '→'], demo: [['A', 'D'], ['←', '→']] },
      { chave: 'menu.pular', pecas: ['W', '/', '↑'], demo: [['W'], ['↑']] },
      { chave: 'menu.atirar', pecas: ['MOUSE', '/', 'C'], demo: [['MOUSE'], ['C']] },
      { chave: 'menu.pausar', pecas: ['ESC'], demo: [['ESC']] },
    ];
    const ESPACO_PECA = 3;
    const ESPACO_GRUPO = 40;
    const estiloBarra = { fontFamily: FONTE, fontSize: `${TEXTO.pequeno}px`, color: '#ffd1e3' };
    this.pecas = {};

    for (const g of grupos) {
      g.container = this.add.container(0, y).setDepth(PROF.texto);
      let x = 0;
      for (const p of g.pecas) {
        let obj;
        if (p === '/') {
          obj = this.add.text(0, 2, '/', estiloBarra).setOrigin(0.5, 0);
          obj.largura = obj.width;
        } else {
          obj = p === 'MOUSE' ? criarMouse(this, 0, 0) : criarTecla(this, 0, 0, p);
          this.pecas[p] = obj;
        }
        obj.x = x + obj.largura / 2;
        x += obj.largura + ESPACO_PECA;
        g.container.add(obj);
      }
      g.largura = x - ESPACO_PECA;
      g.rotulo = this.add
        .text(g.largura / 2, 24, t(g.chave), { fontFamily: FONTE, fontSize: `${TEXTO.pequeno}px`, color: '#40e0d0', stroke: '#2b1654', strokeThickness: 3 })
        .setOrigin(0.5, 0);
      g.container.add(g.rotulo);
    }
    const total = grupos.reduce((s, g) => s + g.largura, 0) + ESPACO_GRUPO * (grupos.length - 1);
    let x = this.scale.width / 2 - total / 2;
    for (const g of grupos) {
      g.container.x = x;
      x += g.largura + ESPACO_GRUPO;
    }

    const passos = grupos.flatMap((g) => g.demo.map((teclas) => ({ g, teclas })));
    let i = 0;
    this.time.addEvent({
      delay: 650,
      loop: true,
      callback: () => {
        const { g, teclas } = passos[i % passos.length];
        i += 1;
        teclas.forEach((p, k) => this.time.delayedCall(k * 220, () => this.pecas[p].pressionar(160)));
        grupos.forEach((o) => o.rotulo.setColor(o === g ? '#ffe066' : '#40e0d0'));
      },
    });

    const mapa = { A: 'A', D: 'D', LEFT: '←', RIGHT: '→', W: 'W', UP: '↑', C: 'C', ESC: 'ESC' };
    for (const [codigo, peca] of Object.entries(mapa)) {
      this.input.keyboard.on(`keydown-${codigo}`, () => this.pecas[peca].pressionar(160));
    }
  }

  // Cenário rolando sozinho ao fundo.
  update(_, delta) {
    this.scrollFalso += delta * 0.03;
    this.cenario.atualizar(this.scrollFalso);
  }
}
