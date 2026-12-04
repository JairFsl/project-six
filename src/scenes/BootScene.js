import Phaser from 'phaser';
import { ALTURA, FONTE, TEXTO, SPRITE_JOGADOR, SPRITE_FLAMINGO, SPRITE_PATINETE, SPRITE_JACARE, CARROS } from '../config/constants.js';
import { t, aplicarNoHtml } from '../i18n/idioma.js';
import { criarBotoesToque } from '../input/BotoesToque.js';

const IMAGENS = [
  'ceu', 'sol', 'predios', 'coqueiros_longe', 'coqueiros_perto', 'toldo', 'bala', 'clarao', 'chinelo', 'coco',
  'onda', 'saco', 'fumaca', 'martelo', 'beijo', 'celular', 'porao', 'lampada', 'estrela', 'bola_praia',
  'ponta_selo', 'celular_dica',
];

// Folhas de quadros: [chave (= nome do PNG), largura do quadro, altura do quadro].
const FOLHAS = [
  ['protagonista', SPRITE_JOGADOR.largura, SPRITE_JOGADOR.altura],
  ['durval', 56, 60],
  ['neide', 72, 92],
  ['candy', 64, 88],
  ['presidiaria', 48, 56],
  ['amarrado', 40, 48],
  ['bobe', 10, 10],
  ['gato', 34, 24],
  ['gaivota', 32, 24],
  ['flamingo', SPRITE_FLAMINGO.largura, SPRITE_FLAMINGO.altura],
  ['tiles', 16, 16],
  ['tiles_areia', 16, 16],
  ['tiles_asfalto', 16, 16],
  ['guarda_sol', 16, 16],
  ['haste_guarda_sol', 16, 16],
  ['suporte_toldo', 16, 16],
  ['carro_seda', CARROS.C.largura, 40],
  ['carro_compacto', CARROS.c.largura, 40],
  ['patinete', SPRITE_PATINETE.largura, SPRITE_PATINETE.altura],
  ['jacare', SPRITE_JACARE.largura, SPRITE_JACARE.altura],
  ['dinheiro', 12, 8],
  ['coracao', 10, 9],
  ['selo_chefe', 28, 28],
];

// Lista de quadros de `ini` até `fim` (inclusive).
const intervalo = (ini, fim) => Array.from({ length: fim - ini + 1 }, (_, i) => ini + i);

// Animações em loop: [chave, folha, quadros, quadros por segundo].
const QJ = SPRITE_JOGADOR.quadros;
const ANIMACOES = [
  ['p-parado', 'protagonista', intervalo(...QJ.parado), 4],
  ['p-corre', 'protagonista', intervalo(...QJ.correndo), 14],
  ['durval-parado', 'durval', [0, 1], 3],
  ['neide-parado', 'neide', [0, 1], 3],
  ['candy-parado', 'candy', [0, 1], 3],
  ['presidiaria-corre', 'presidiaria', [0, 1], 10],
  ['amarrado-debate', 'amarrado', [0, 1], 4],
  ['gato-corre', 'gato', intervalo(0, 3), 14],
  ['gaivota-voa', 'gaivota', intervalo(0, 3), 10],
  ['flamingo-anda', 'flamingo', intervalo(0, SPRITE_FLAMINGO.quadros - 1), 6],
  ['patinete-0', 'patinete', [0, 1], 6],
  ['patinete-1', 'patinete', [2, 3], 6],
  ['jacare-rasteja', 'jacare', [0, 1], 12],
  ['dinheiro-gira', 'dinheiro', intervalo(0, 3), 8],
];

// Animações de um quadro só do protagonista: [chave, quadro].
const POSES_JOGADOR = [['p-pulo-sobe', QJ.puloSobe], ['p-pulo-cai', QJ.puloCai], ['p-dano', QJ.dano]];

// Carrega todas as imagens (com barra de progresso), cria as animações e os botões de toque.
export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    const meio = this.scale.width / 2;
    const barra = this.add.rectangle(meio - 133, ALTURA / 2, 0, 10, 0xff7ab0).setOrigin(0, 0.5);
    this.add.rectangle(meio, ALTURA / 2, 272, 16).setStrokeStyle(1, 0xffd1e3);
    this.add.text(meio, ALTURA / 2 - 26, t('boot.carregando'), { fontFamily: FONTE, fontSize: `${TEXTO.pequeno}px`, color: '#ffd1e3' }).setOrigin(0.5);
    this.load.on('progress', (p) => (barra.width = 266 * p));

    this.load.setPath('assets/sprites/');
    for (const nome of IMAGENS) this.load.image(nome, `${nome}.png`);
    for (const [nome, frameWidth, frameHeight] of FOLHAS) this.load.spritesheet(nome, `${nome}.png`, { frameWidth, frameHeight });
  }

  create() {
    aplicarNoHtml();
    this.registry.set('botoesToque', criarBotoesToque(this.game));

    const a = this.anims;
    for (const [key, folha, frames, frameRate] of ANIMACOES) {
      a.create({ key, frames: a.generateFrameNumbers(folha, { frames }), frameRate, repeat: -1 });
    }
    for (const [key, frame] of POSES_JOGADOR) a.create({ key, frames: [{ key: 'protagonista', frame }] });

    this.scene.start('Menu');
  }
}
