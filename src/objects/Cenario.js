import { LARGURA, ALTURA, CHAO_Y, PROF } from '../config/constants.js';

const SOL_X = LARGURA * 0.69;
const SOL_Y = CHAO_Y - 122;

// Fundo em camadas, fixas na tela: céu, sol, prédios e duas fileiras de coqueiros com parallax
// (tileSprites ancorados no topo do chão, CHAO_Y). `atualizar(scrollX)` move as camadas.
export default class Cenario {
  constructor(scene) {
    this.scene = scene;
    this.ultimoScroll = null;
    scene.add.image(0, 0, 'ceu').setOrigin(0).setDisplaySize(LARGURA, ALTURA).setScrollFactor(0).setDepth(PROF.ceu);
    this.sol = scene.add.image(SOL_X, SOL_Y, 'sol').setOrigin(0).setScrollFactor(0).setDepth(PROF.sol);

    this.camadas = [
      { obj: this.tile('predios', CHAO_Y, PROF.predios), fator: 0.15 },
      { obj: this.tile('coqueiros_longe', CHAO_Y + 6, PROF.coqueirosLonge), fator: 0.35 },
      { obj: this.tile('coqueiros_perto', CHAO_Y + 12, PROF.coqueirosPerto), fator: 0.6 },
    ];
  }

  // Camada que se repete na horizontal; `base` é o y de baixo da imagem.
  tile(chave, base, prof) {
    const img = this.scene.textures.get(chave).getSourceImage();
    return this.scene.add
      .tileSprite(0, base - img.height, LARGURA, img.height, chave)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(prof);
  }

  // Acompanha a câmera (só quando ela se mexeu).
  atualizar(scrollX) {
    if (scrollX === this.ultimoScroll) return;
    this.ultimoScroll = scrollX;
    for (const c of this.camadas) c.obj.tilePositionX = scrollX * c.fator;
    this.sol.x = SOL_X - scrollX * 0.02;
  }
}
