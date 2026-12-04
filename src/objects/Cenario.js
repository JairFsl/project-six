import { ALTURA, CHAO_Y, PROF } from '../config/constants.js';

const SOL_FRACAO_X = 0.69;
const SOL_Y = CHAO_Y - 122;

// Fundo em camadas, fixas na tela: céu, sol, prédios e duas fileiras de coqueiros com parallax
// (tileSprites ancorados no topo do chão, CHAO_Y), da largura da tela. `atualizar(scrollX)` move as
// camadas, `redimensionar(largura)` acompanha a troca de tamanho da tela e `descer(px)` sobe tudo
// junto com o chão quando a câmera da fase desce (celular deitado).
export default class Cenario {
  constructor(scene) {
    this.scene = scene;
    this.ultimoScroll = null;
    this.ceu = scene.add.image(0, 0, 'ceu').setOrigin(0).setScrollFactor(0).setDepth(PROF.ceu);
    this.sol = scene.add.image(0, SOL_Y, 'sol').setOrigin(0).setScrollFactor(0).setDepth(PROF.sol);

    this.camadas = [
      { obj: this.tile('predios', CHAO_Y, PROF.predios), fator: 0.15 },
      { obj: this.tile('coqueiros_longe', CHAO_Y + 6, PROF.coqueirosLonge), fator: 0.35 },
      { obj: this.tile('coqueiros_perto', CHAO_Y + 12, PROF.coqueirosPerto), fator: 0.6 },
    ];
    for (const c of this.camadas) c.y = c.obj.y;
    this.redimensionar(scene.scale.width);
  }

  // Ajusta o céu e as camadas à largura da tela.
  redimensionar(largura) {
    this.largura = largura;
    this.ceu.setDisplaySize(largura, ALTURA);
    for (const c of this.camadas) c.obj.setSize(largura, c.obj.height);
    this.ultimoScroll = null;
    this.atualizar(this.scrollAtual ?? 0);
  }

  // Sobe o sol e as camadas `px` px (o céu fica onde está).
  descer(px) {
    this.sol.y = SOL_Y - px;
    for (const c of this.camadas) c.obj.y = c.y - px;
  }

  // Camada que se repete na horizontal; `base` é o y de baixo da imagem.
  tile(chave, base, prof) {
    const img = this.scene.textures.get(chave).getSourceImage();
    return this.scene.add
      .tileSprite(0, base - img.height, this.scene.scale.width, img.height, chave)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(prof);
  }

  // Acompanha a câmera (só quando ela se mexeu).
  atualizar(scrollX) {
    this.scrollAtual = scrollX;
    if (scrollX === this.ultimoScroll) return;
    this.ultimoScroll = scrollX;
    for (const c of this.camadas) c.obj.tilePositionX = scrollX * c.fator;
    this.sol.x = this.largura * SOL_FRACAO_X - scrollX * 0.02;
  }
}
