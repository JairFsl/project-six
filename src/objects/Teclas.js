import { FONTE } from '../config/constants.js';

const COR = {
  face: 0xffd1e3,
  faceApertada: 0x40e0d0,
  lateral: 0x9a6aa8,
  borda: 0x2b1654,
  texto: '#3a1450',
};
const ALT_FACE = 15;
const ALT_LATERAL = 3;

const SETAS = {
  '←': [6, 0, 6, 8, 0, 4],
  '→': [0, 0, 0, 8, 6, 4],
  '↑': [0, 6, 8, 6, 4, 0],
  '↓': [0, 0, 8, 0, 4, 6],
};

// Tecla desenhada com o rótulo dentro (ex.: 'A', '←', 'ESC'; setas viram triângulos).
// (x, y) = centro do topo. `pressionar(ms)` afunda a tecla por um instante.
export function criarTecla(scene, x, y, rotulo) {
  const texto = SETAS[rotulo]
    ? scene.add.triangle(0, ALT_FACE / 2, ...SETAS[rotulo], 0x3a1450)
    : scene.add
      .text(0, ALT_FACE / 2, rotulo, { fontFamily: FONTE, fontSize: '16px', color: COR.texto })
      .setOrigin(0.5);
  const larg = SETAS[rotulo] ? 17 : Math.max(17, Math.ceil(texto.width) + 8);
  const lateral = scene.add.rectangle(0, ALT_LATERAL, larg, ALT_FACE, COR.lateral).setOrigin(0.5, 0).setStrokeStyle(1, COR.borda);
  const face = scene.add.rectangle(0, 0, larg, ALT_FACE, COR.face).setOrigin(0.5, 0).setStrokeStyle(1, COR.borda);
  const c = scene.add.container(x, y, [lateral, face, texto]);
  c.largura = larg;
  c.pressionar = (ms = 140) => {
    face.y = ALT_LATERAL - 1;
    texto.y = ALT_FACE / 2 + ALT_LATERAL - 1;
    face.setFillStyle(COR.faceApertada);
    scene.time.delayedCall(ms, () => {
      face.y = 0;
      texto.y = ALT_FACE / 2;
      face.setFillStyle(COR.face);
    });
  };
  return c;
}

// Mouse com o botão esquerdo destacado. (x, y) = centro do topo. `pressionar(ms)` acende o botão.
export function criarMouse(scene, x, y) {
  const L = 13;
  const A = 18;
  const corpo = scene.add.rectangle(0, 0, L, A, COR.face).setOrigin(0.5, 0).setStrokeStyle(1, COR.borda);
  const esquerdo = scene.add.rectangle(-L / 4, 1, L / 2 - 1, 7, COR.lateral).setOrigin(0.5, 0);
  const divisao = scene.add.rectangle(0, 1, 1, 7, COR.borda).setOrigin(0.5, 0);
  const linha = scene.add.rectangle(0, 8, L - 2, 1, COR.borda).setOrigin(0.5, 0);
  const c = scene.add.container(x, y, [corpo, esquerdo, divisao, linha]);
  c.largura = L;
  c.pressionar = (ms = 140) => {
    esquerdo.setFillStyle(COR.faceApertada);
    scene.time.delayedCall(ms, () => esquerdo.setFillStyle(COR.lateral));
  };
  return c;
}
