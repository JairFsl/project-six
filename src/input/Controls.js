// Junta teclado e botões de toque num único estado.
// Os botões de toque (UIScene) escrevem em `game.registry.get('toque')`.

export default class Controls {
  constructor(scene) {
    this.scene = scene;
    this.teclas = scene.input.keyboard.addKeys('LEFT,RIGHT,UP,A,D,W,SPACE,J,X,K');
    if (!scene.registry.get('toque')) {
      scene.registry.set('toque', { esquerda: false, direita: false, pulo: false, tiro: false });
    }
    this.toque = scene.registry.get('toque');
    this.puloAntes = false;
    this.puloApertou = false;
  }

  get esquerda() {
    return this.teclas.LEFT.isDown || this.teclas.A.isDown || this.toque.esquerda;
  }

  get direita() {
    return this.teclas.RIGHT.isDown || this.teclas.D.isDown || this.toque.direita;
  }

  get pulo() {
    return this.teclas.SPACE.isDown || this.teclas.UP.isDown || this.teclas.W.isDown || this.toque.pulo;
  }

  get tiro() {
    return this.teclas.J.isDown || this.teclas.X.isDown || this.teclas.K.isDown || this.toque.tiro;
  }

  // chamar uma vez por quadro, antes de ler `puloApertou`
  atualizar() {
    const agora = this.pulo;
    this.puloApertou = agora && !this.puloAntes;
    this.puloAntes = agora;
  }
}
