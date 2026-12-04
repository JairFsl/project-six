import '@fontsource/jersey-10/400.css';
import Phaser from 'phaser';

import { GRAVIDADE } from './config/constants.js';
import { tamanhoDoJogo, acompanharTela } from './scenes/tela.js';
import BootScene from './scenes/BootScene.js';
import MenuScene from './scenes/MenuScene.js';
import LevelScene from './scenes/LevelScene.js';
import UIScene from './scenes/UIScene.js';
import ResultScene from './scenes/ResultScene.js';
import PauseScene from './scenes/PauseScene.js';
import EscolhaScene from './scenes/EscolhaScene.js';
import PoraoScene from './scenes/PoraoScene.js';

// Configuração do Phaser: pixel art em 640x360 (no celular, a largura acompanha a tela: ver TELA)
// escalado para caber na tela, multitoque com até 4 dedos e Arcade Physics.
const inicial = tamanhoDoJogo();

const config = {
  type: Phaser.AUTO,
  parent: 'jogo',
  width: inicial.largura,
  height: inicial.altura,
  backgroundColor: '#2b1654',
  pixelArt: true,
  roundPixels: true,
  input: { activePointers: 4 },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: GRAVIDADE }, debug: false },
  },
  scene: [BootScene, MenuScene, LevelScene, UIScene, PauseScene, EscolhaScene, PoraoScene, ResultScene],
};

document.fonts
  .load('20px "Jersey 10"')
  .catch(() => {})
  .finally(() => {
    window.jogo = new Phaser.Game(config);
    acompanharTela(window.jogo);
  });
