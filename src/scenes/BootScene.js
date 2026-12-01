import Phaser from 'phaser';
import { LARGURA, ALTURA, FONTE } from '../config/constants.js';

// Carrega todas as imagens e cria as animações usadas no jogo.
export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    const barra = this.add.rectangle(LARGURA / 2 - 100, ALTURA / 2, 0, 8, 0xff7ab0).setOrigin(0, 0.5);
    this.add.rectangle(LARGURA / 2, ALTURA / 2, 204, 12).setStrokeStyle(1, 0xffd1e3);
    this.add.text(LARGURA / 2, ALTURA / 2 - 20, 'CARREGANDO...', { fontFamily: FONTE, fontSize: '10px', color: '#ffd1e3' }).setOrigin(0.5);
    this.load.on('progress', (p) => (barra.width = 200 * p));

    this.load.setPath('assets/sprites/');
    for (const nome of ['ceu', 'sol', 'predios', 'coqueiros_longe', 'coqueiros_perto', 'toldo', 'bala', 'clarao',
      'chinelo', 'coco', 'onda', 'saco', 'fumaca']) {
      this.load.image(nome, `${nome}.png`);
    }
    this.load.spritesheet('protagonista', 'protagonista.png', { frameWidth: 24, frameHeight: 32 });
    this.load.spritesheet('durval', 'durval.png', { frameWidth: 56, frameHeight: 60 });
    this.load.spritesheet('flamingo', 'flamingo.png', { frameWidth: 20, frameHeight: 24 });
    this.load.spritesheet('tiles', 'tiles.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('dinheiro', 'dinheiro.png', { frameWidth: 12, frameHeight: 8 });
    this.load.spritesheet('coracao', 'coracao.png', { frameWidth: 10, frameHeight: 9 });
  }

  create() {
    const a = this.anims;
    a.create({ key: 'p-parado', frames: a.generateFrameNumbers('protagonista', { frames: [0, 1] }), frameRate: 3, repeat: -1 });
    a.create({ key: 'p-corre', frames: a.generateFrameNumbers('protagonista', { start: 2, end: 5 }), frameRate: 12, repeat: -1 });
    a.create({ key: 'p-pulo', frames: [{ key: 'protagonista', frame: 6 }] });
    a.create({ key: 'durval-parado', frames: a.generateFrameNumbers('durval', { frames: [0, 1] }), frameRate: 3, repeat: -1 });
    a.create({ key: 'flamingo-anda', frames: a.generateFrameNumbers('flamingo', { frames: [0, 1] }), frameRate: 5, repeat: -1 });
    a.create({ key: 'dinheiro-gira', frames: a.generateFrameNumbers('dinheiro', { start: 0, end: 3 }), frameRate: 8, repeat: -1 });

    this.scene.start('Menu');
  }
}
