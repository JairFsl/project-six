import '@fontsource/jersey-10/400.css';
import Phaser from 'phaser';

import { LARGURA, ALTURA, GRAVIDADE } from './config/constants.js';
import BootScene from './scenes/BootScene.js';
import MenuScene from './scenes/MenuScene.js';
import LevelScene from './scenes/LevelScene.js';
import UIScene from './scenes/UIScene.js';
import ResultScene from './scenes/ResultScene.js';
import PauseScene from './scenes/PauseScene.js';
import EscolhaScene from './scenes/EscolhaScene.js';
import PoraoScene from './scenes/PoraoScene.js';

// Configuração do Phaser: pixel art em 640x360 escalado para caber na tela, multitoque com até
// 4 dedos e Arcade Physics.
const config = {
  type: Phaser.AUTO,
  parent: 'jogo',
  width: LARGURA,
  height: ALTURA,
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
  });
