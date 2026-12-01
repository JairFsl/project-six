import { LARGURA, ALTURA, CHAO_Y, PROF } from '../config/constants.js';

// Fundo em camadas: céu fixo, sol, prédios e duas fileiras de coqueiros com parallax.
// Chame `atualizar()` a cada quadro para as camadas acompanharem a câmera.
// As camadas são ancoradas no topo do calçadão (CHAO_Y), para ficarem certas em qualquer resolução.
const SOL_X = LARGURA * 0.69;   // posição do sol quando a câmera está no começo da fase
const SOL_Y = CHAO_Y - 122;     // topo do sol (fica parcialmente atrás dos prédios)

export default class Cenario {
  constructor(scene) {
    this.scene = scene;
    // PROVISÓRIO (Etapa 2A): o ceu.png ainda tem 480x270 e é esticado para cobrir a tela.
    // Na Etapa 2E o céu é redesenhado direto em 640x360.
    scene.add.image(0, 0, 'ceu').setOrigin(0).setDisplaySize(LARGURA, ALTURA).setScrollFactor(0).setDepth(PROF.ceu);
    this.sol = scene.add.image(SOL_X, SOL_Y, 'sol').setOrigin(0).setScrollFactor(0).setDepth(PROF.sol);

    this.camadas = [
      { obj: this.tile('predios', CHAO_Y, PROF.predios), fator: 0.15 },
      { obj: this.tile('coqueiros_longe', CHAO_Y + 6, PROF.coqueirosLonge), fator: 0.35 },
      { obj: this.tile('coqueiros_perto', CHAO_Y + 12, PROF.coqueirosPerto), fator: 0.6 },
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
    this.sol.x = SOL_X - scrollX * 0.02;
  }
}
