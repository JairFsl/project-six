import Phaser from 'phaser';
import { LARGURA, ALTURA, FONTE, TEXTO, CENAS } from '../config/constants.js';
import { aoMudarLargura } from './tela.js';
import { t } from '../i18n/idioma.js';

const CHAO = 300;
const QUADRO_MIRANDO = 7;

// Fim alternativo da fase 3 (CONSERTAR A PIA): porão escuro com o cobrador amarrado embaixo de uma
// lâmpada que balança. A presidiária sai do escuro (fica escura fora do cone de luz, até CENAS.luzPorao px
// do centro), mira e "BANG!": flash branco, corte para o preto e GAME OVER. O porão fica centralizado
// na tela (preto dos lados); se a largura da tela mudar, a cena recomeça.
export default class PoraoScene extends Phaser.Scene {
  constructor() {
    super('Porao');
  }

  create(dados) {
    this.fase = dados.fase;
    this.cx = this.scale.width / 2;
    const cx = this.cx;
    aoMudarLargura(this, () => this.scene.isActive() && this.scene.restart(dados));
    this.cameras.main.setBackgroundColor('#000000');
    this.add.image(cx - LARGURA / 2, 0, 'porao').setOrigin(0);
    this.add.sprite(cx, CHAO, 'amarrado', 0).setOrigin(0.5, 1).play('amarrado-debate');
    this.presidiaria = this.add.sprite(-30, CHAO, 'presidiaria', 0).setOrigin(0.5, 1);
    this.lampada = this.add.image(cx, 68, 'lampada').setOrigin(0.5, 0).setBlendMode(Phaser.BlendModes.ADD);
    this.lampada.setAngle(-3);
    this.tweens.add({ targets: this.lampada, angle: 3, duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.cameras.main.fadeIn(900, 0, 0, 0);
    this.time.delayedCall(1800, () => this.entrar());
  }

  // Escurece a presidiária conforme ela se afasta do cone de luz (só quando o tom muda).
  update() {
    const d = Math.abs(this.presidiaria.x - this.cx);
    const c = Math.round(255 * Phaser.Math.Clamp(1 - (d - CENAS.luzPorao) / 140, 0.22, 1));
    if (c === this.tom) return;
    this.tom = c;
    this.presidiaria.setTint(Phaser.Display.Color.GetColor(c, c, Math.min(255, c + 20)));
  }

  // Ela entra andando devagar até perto do cobrador, mira e, depois da lâmpada piscar, atira.
  entrar() {
    const p = this.presidiaria;
    const alvo = this.cx - 74;
    p.play('presidiaria-corre');
    p.anims.timeScale = 0.6;
    this.tweens.add({
      targets: p,
      x: alvo,
      duration: ((alvo - p.x) / 95) * 1000,
      onComplete: () => {
        p.anims.stop();
        p.setFrame(QUADRO_MIRANDO);
        this.tweens.add({ targets: this.lampada, alpha: 0.25, duration: 70, yoyo: true, repeat: 3, delay: 500 });
        this.time.delayedCall(1700, () => this.tiro());
      },
    });
  }

  // Flash branco, tela preta com "BANG!" e a tela de GAME OVER.
  tiro() {
    const flash = this.add.rectangle(-LARGURA, 0, this.scale.width + LARGURA * 2, ALTURA, 0xffffff).setOrigin(0).setDepth(10);
    this.cameras.main.shake(300, 0.03);
    this.time.delayedCall(110, () => {
      flash.setFillStyle(0x000000);
      const bang = this.add
        .text(this.cx, ALTURA / 2, t('porao.bang'), { fontFamily: FONTE, fontSize: `${TEXTO.grande}px`, color: '#ffe066', stroke: '#ff3d8b', strokeThickness: 6 })
        .setOrigin(0.5)
        .setDepth(11);
      this.tweens.add({ targets: bang, scale: 1.25, alpha: 0, duration: 900, delay: 300 });
      this.time.delayedCall(1400, () => {
        this.scene.pause();
        this.scene.launch('Result', { gameOverPia: true, fase: this.fase });
      });
    });
  }
}
