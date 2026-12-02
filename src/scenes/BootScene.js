import Phaser from 'phaser';
import { LARGURA, ALTURA, FONTE, TEXTO, SPRITE_JOGADOR, SPRITE_FLAMINGO } from '../config/constants.js';
import { t, aplicarNoHtml } from '../i18n/idioma.js';
import { criarBotoesToque } from '../input/BotoesToque.js';

// Carrega todas as imagens e cria as animações usadas no jogo.
export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    const barra = this.add.rectangle(LARGURA / 2 - 133, ALTURA / 2, 0, 10, 0xff7ab0).setOrigin(0, 0.5);
    this.add.rectangle(LARGURA / 2, ALTURA / 2, 272, 16).setStrokeStyle(1, 0xffd1e3);
    this.add.text(LARGURA / 2, ALTURA / 2 - 26, t('boot.carregando'), { fontFamily: FONTE, fontSize: `${TEXTO.pequeno}px`, color: '#ffd1e3' }).setOrigin(0.5);
    this.load.on('progress', (p) => (barra.width = 266 * p));

    this.load.setPath('assets/sprites/');
    for (const nome of ['ceu', 'sol', 'predios', 'coqueiros_longe', 'coqueiros_perto', 'toldo', 'bala', 'clarao',
      'chinelo', 'coco', 'onda', 'saco', 'fumaca']) {
      this.load.image(nome, `${nome}.png`);
    }
    this.load.spritesheet('protagonista', 'protagonista.png', { frameWidth: SPRITE_JOGADOR.largura, frameHeight: SPRITE_JOGADOR.altura });
    this.load.spritesheet('durval', 'durval.png', { frameWidth: 56, frameHeight: 60 });
    this.load.spritesheet('neide', 'neide.png', { frameWidth: 72, frameHeight: 92 });
    this.load.image('martelo', 'martelo.png');
    this.load.spritesheet('bobe', 'bobe.png', { frameWidth: 10, frameHeight: 10 });
    this.load.spritesheet('gato', 'gato.png', { frameWidth: 34, frameHeight: 24 });
    this.load.spritesheet('gaivota', 'gaivota.png', { frameWidth: 32, frameHeight: 24 });
    this.load.image('bola_praia', 'bola_praia.png');
    this.load.spritesheet('flamingo', 'flamingo.png', { frameWidth: SPRITE_FLAMINGO.largura, frameHeight: SPRITE_FLAMINGO.altura });
    this.load.spritesheet('tiles', 'tiles.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('tiles_areia', 'tiles_areia.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('guarda_sol', 'guarda_sol.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('haste_guarda_sol', 'haste_guarda_sol.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('suporte_toldo', 'suporte_toldo.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('dinheiro', 'dinheiro.png', { frameWidth: 12, frameHeight: 8 });
    this.load.spritesheet('coracao', 'coracao.png', { frameWidth: 10, frameHeight: 9 });
  }

  create() {
    aplicarNoHtml();
    // botões de toque da página (aparecem só durante a fase, em aparelhos de toque)
    this.registry.set('botoesToque', criarBotoesToque(this.game));
    const a = this.anims;
    const q = SPRITE_JOGADOR.quadros;
    a.create({ key: 'p-parado', frames: a.generateFrameNumbers('protagonista', { start: q.parado[0], end: q.parado[1] }), frameRate: 4, repeat: -1 });
    a.create({ key: 'p-corre', frames: a.generateFrameNumbers('protagonista', { start: q.correndo[0], end: q.correndo[1] }), frameRate: 14, repeat: -1 });
    a.create({ key: 'p-pulo-sobe', frames: [{ key: 'protagonista', frame: q.puloSobe }] });
    a.create({ key: 'p-pulo-cai', frames: [{ key: 'protagonista', frame: q.puloCai }] });
    a.create({ key: 'p-dano', frames: [{ key: 'protagonista', frame: q.dano }] });
    a.create({ key: 'durval-parado', frames: a.generateFrameNumbers('durval', { frames: [0, 1] }), frameRate: 3, repeat: -1 });
    a.create({ key: 'neide-parado', frames: a.generateFrameNumbers('neide', { frames: [0, 1] }), frameRate: 3, repeat: -1 });
    a.create({ key: 'gato-corre', frames: a.generateFrameNumbers('gato', { start: 0, end: 3 }), frameRate: 14, repeat: -1 });
    a.create({ key: 'gaivota-voa', frames: a.generateFrameNumbers('gaivota', { start: 0, end: 3 }), frameRate: 10, repeat: -1 });
    a.create({ key: 'flamingo-anda', frames: a.generateFrameNumbers('flamingo', { start: 0, end: SPRITE_FLAMINGO.quadros - 1 }), frameRate: 6, repeat: -1 });
    a.create({ key: 'dinheiro-gira', frames: a.generateFrameNumbers('dinheiro', { start: 0, end: 3 }), frameRate: 8, repeat: -1 });

    this.scene.start('Menu');
  }
}
