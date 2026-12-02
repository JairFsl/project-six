// Junta teclado, mouse e botões de toque (registry 'toque') num único estado de controle.
// Andar: A D ou ← →. Pular: W, ↑ ou Espaço. Atirar: botão esquerdo do mouse, C, J, X ou K.
// Toques na tela não atiram (no celular quem atira é o botão TIRO).
export default class Controls {
  constructor(scene) {
    this.teclas = scene.input.keyboard.addKeys('LEFT,RIGHT,UP,A,D,W,SPACE,C,J,X,K');
    if (!scene.registry.get('toque')) {
      scene.registry.set('toque', { esquerda: false, direita: false, pulo: false, tiro: false });
    }
    this.toque = scene.registry.get('toque');
    this.puloAntes = false;
    this.puloApertou = false;
    this.mouseTiro = false;

    scene.input.on('pointerdown', (p) => {
      if (!p.wasTouch && p.leftButtonDown()) this.mouseTiro = true;
    });
    const soltar = (p) => {
      if (!p.wasTouch && !p.leftButtonDown()) this.mouseTiro = false;
    };
    scene.input.on('pointerup', soltar);
    scene.input.on('pointerupoutside', soltar);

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

  // Detecta o aperto do pulo neste quadro (`puloApertou`); chamar uma vez por quadro antes de lê-lo.
  atualizar() {
    const agora = this.pulo;
    this.puloApertou = agora && !this.puloAntes;
    this.puloAntes = agora;
  }
}
