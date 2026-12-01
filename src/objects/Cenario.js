import { LARGURA, PROF } from '../config/constants.js';

// Fundo em camadas: céu fixo, sol, prédios e duas fileiras de coqueiros com parallax.
// Chame `atualizar()` a cada quadro para as camadas acompanharem a câmera.
export default class Cenario {
  constructor(scene) {
    this.scene = scene;
    scene.add.image(0, 0, 'ceu').setOrigin(0).setScrollFactor(0).setDepth(PROF.ceu);
    this.sol = scene.add.image(330, 118, 'sol').setOrigin(0).setScrollFactor(0).setDepth(PROF.sol);

    this.camadas = [
      { obj: this.tile('predios', 240, PROF.predios), fator: 0.15 },
      { obj: this.tile('coqueiros_longe', 246, PROF.coqueirosLonge), fator: 0.35 },
      { obj: this.tile('coqueiros_perto', 252, PROF.coqueirosPerto), fator: 0.6 },
    ];
  }

  // camada que se repete na horizontal; `base` é o y de baixo da imagem
  tile(chave, base, prof) {
    const img = this.scene.textures.get(chave).getSourceImage();
    return this.scene.add
      .tileSprite(0, base - img.height, LARGURA, img.height, chave)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(prof);
  }

  atualizar(scrollX) {
    for (const c of this.camadas) c.obj.tilePositionX = scrollX * c.fator;
    this.sol.x = 330 - scrollX * 0.02;
  }
}
