import Phaser from 'phaser';
import { PROF, FONTE, TEXTO } from '../config/constants.js';

// Pisca o sprite de branco por um instante (feedback de acerto).
export function piscarBranco(scene, sprite, ms = 60, depois = null) {
  sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
  scene.time.delayedCall(ms, () => {
    if (!sprite.active) return;
    sprite.clearTint();
    if (depois) depois();
  });
}

// Nuvenzinhas de fumaça que se espalham e somem.
export function fumaca(scene, x, y, qtd = 6, escala = 1) {
  for (let i = 0; i < qtd; i++) {
    const ang = (Math.PI * 2 * i) / qtd + Math.random() * 0.5;
    const dist = (10 + Math.random() * 10) * escala;
    const f = scene.add.image(x, y, 'fumaca').setDepth(PROF.efeitos).setScale(0.6 * escala);
    scene.tweens.add({
      targets: f,
      x: x + Math.cos(ang) * dist,
      y: y + Math.sin(ang) * dist,
      scale: 0.1,
      alpha: 0,
      duration: 350 + Math.random() * 200,
      onComplete: () => f.destroy(),
    });
  }
}

// Texto que sobe e some (ex.: "+R$ 50").
export function textoFlutuante(scene, x, y, texto, cor = '#8be38b') {
  const t = scene.add
    .text(x, y, texto, { fontFamily: FONTE, fontSize: `${TEXTO.pequeno}px`, color: cor, stroke: '#2b1654', strokeThickness: 3 })
    .setOrigin(0.5)
    .setDepth(PROF.texto);
  scene.tweens.add({ targets: t, y: y - 18, alpha: 0, duration: 700, onComplete: () => t.destroy() });
}

// Respingo de água (gotinhas que sobem e caem) quando algo cai num buraco alagado.
export function respingo(scene, x, y, qtd = 8) {
  for (let i = 0; i < qtd; i++) {
    const g = scene.add.rectangle(x, y, 2, 2, i % 2 ? 0x7ff0e6 : 0xffffff).setDepth(PROF.efeitos);
    const dx = (Math.random() - 0.5) * 36;
    scene.tweens.add({ targets: g, x: x + dx, duration: 450, onComplete: () => g.destroy() });
    scene.tweens.add({ targets: g, y: y - 14 - Math.random() * 14, duration: 220, yoyo: true, ease: 'Quad.out' });
  }
}
