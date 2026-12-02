import Phaser from 'phaser';
import { PROF, PRESIDIARIA } from '../config/constants.js';

const QUADRO = { preparo: 2, chute: 3, comemora: 4, abraco: 5, soco: 6 };

// Personagem secundária do fim do jogo (só animação, sem física): chuta a Candy para fora do mapa
// e abraça o protagonista; na rota "consertar a pia", nocauteia ele com um soco. Virada para a direita.
export default class Presidiaria extends Phaser.GameObjects.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'presidiaria', 0);
    scene.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(PROF.jogador + 0.5);
  }

  // Corre (VELOCIDADE px/s) até `x` e chama `aoChegar`.
  correrAte(x, aoChegar) {
    this.scene.tweens.killTweensOf(this);
    this.setFlipX(x < this.x);
    this.play('presidiaria-corre', true);
    this.scene.tweens.add({
      targets: this,
      x,
      duration: (Math.abs(x - this.x) / PRESIDIARIA.velocidade) * 1000,
      onComplete: () => {
        this.anims.stop();
        aoChegar?.();
      },
    });
  }

  // Prepara (perna para trás), chuta e comemora com o punho para o alto.
  chutar(aoChutar) {
    this.setFrame(QUADRO.preparo);
    this.scene.time.delayedCall(PRESIDIARIA.preparoChute, () => {
      this.setFrame(QUADRO.chute);
      aoChutar?.();
      this.scene.time.delayedCall(PRESIDIARIA.comemorar, () => this.setFrame(QUADRO.comemora));
    });
  }

  // Soco de nocaute (rota "consertar a pia").
  socar(aoSocar) {
    this.setFrame(QUADRO.soco);
    aoSocar?.();
  }

  // Corre até o jogador e o abraça (fica na frente dele, de braços em volta).
  abracar(jogador, aoAbracar) {
    const lado = this.x < jogador.x ? -1 : 1;
    this.correrAte(jogador.x + lado * 12, () => {
      this.setFlipX(lado > 0);
      this.setFrame(QUADRO.abraco);
      jogador.setFlipX(lado < 0);
      aoAbracar?.();
    });
  }
}
