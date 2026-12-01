import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/700.css';
import Phaser from 'phaser';

import { LARGURA, ALTURA, GRAVIDADE } from './config/constants.js';
import BootScene from './scenes/BootScene.js';
import MenuScene from './scenes/MenuScene.js';
import LevelScene from './scenes/LevelScene.js';
import UIScene from './scenes/UIScene.js';
import ResultScene from './scenes/ResultScene.js';
import PauseScene from './scenes/PauseScene.js';

const config = {
  type: Phaser.AUTO,
  parent: 'jogo',
  width: LARGURA,
  height: ALTURA,
  backgroundColor: '#2b1654',
  pixelArt: true,
  roundPixels: true,
  input: { activePointers: 4 }, // multitoque: andar + pular + atirar ao mesmo tempo
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: GRAVIDADE }, debug: false },
  },
  scene: [BootScene, MenuScene, LevelScene, UIScene, PauseScene, ResultScene],
};

// espera a fonte pixelada carregar antes de criar textos
document.fonts
  .load('10px "Pixelify Sans"')
  .catch(() => {})
  .finally(() => {
    window.jogo = new Phaser.Game(config);
  });
