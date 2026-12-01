// Junta teclado, mouse e botões de toque num único estado.
// Os botões de toque (UIScene) escrevem em `game.registry.get('toque')`.
//
// Teclado/mouse:  andar  A D  ou  ← →
//                 pular  W  ou  ↑  (Espaço também funciona)
//                 atirar botão esquerdo do mouse  ou  C  (J, X e K também funcionam)
export default class Controls {
  constructor(scene) {
    this.scene = scene;
    this.teclas = scene.input.keyboard.addKeys('LEFT,RIGHT,UP,A,D,W,SPACE,C,J,X,K');
    if (!scene.registry.get('toque')) {
      scene.registry.set('toque', { esquerda: false, direita: false, pulo: false, tiro: false });
    }
    this.toque = scene.registry.get('toque');
    this.puloAntes = false;
    this.puloApertou = false;

    // tiro com o botão esquerdo do mouse (toques na tela são ignorados aqui: no celular
    // quem atira é o botão TIRO). Cliques em botões da HUD, como o pause, não chegam aqui.
    this.mouseTiro = false;
    scene.input.on('pointerdown', (p) => {
      if (!p.wasTouch && p.leftButtonDown()) this.mouseTiro = true;
    });
    const soltar = (p) => {
      if (!p.wasTouch && !p.leftButtonDown()) this.mouseTiro = false;
    };
    scene.input.on('pointerup', soltar);
    scene.input.on('pointerupoutside', soltar);

    // ao voltar do pause, o botão do mouse pode ter sido solto enquanto a fase estava parada
    const aoRetomar = () => (this.mouseTiro = false);
    scene.events.on('resume', aoRetomar);
    scene.events.once('shutdown', () => scene.events.off('resume', aoRetomar));
  }

  get esquerda() {
    return this.teclas.A.isDown || this.teclas.LEFT.isDown || this.toque.esquerda;
  }

  get direita() {
    return this.teclas.D.isDown || this.teclas.RIGHT.isDown || this.toque.direita;
  }

  get pulo() {
    return this.teclas.W.isDown || this.teclas.UP.isDown || this.teclas.SPACE.isDown || this.toque.pulo;
  }

  get tiro() {
    const t = this.teclas;
    return this.mouseTiro || t.C.isDown || t.J.isDown || t.X.isDown || t.K.isDown || this.toque.tiro;
  }

  // chamar uma vez por quadro, antes de ler `puloApertou`
  atualizar() {
    const agora = this.pulo;
    this.puloApertou = agora && !this.puloAntes;
    this.puloAntes = agora;
  }
}
