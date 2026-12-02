import Phaser from 'phaser';
import Boss from '../Boss.js';
import { GRAVIDADE, PROF } from '../../config/constants.js';
import { fumaca } from '../efeitos.js';
import { tr } from '../../i18n/idioma.js';

// Chefe 2 — Dona Neide, apto 202. Fofoqueira do prédio: jura que "o aluguel caiu na conta da sobrinha".
// Ataques:
//   martelada — leva o martelo atrás da cabeça e arremessa martelos em arco na direção do jogador
//   bobes     — levanta os braços gritando: sombras de aviso aparecem no chão e os bobes caem ali
//   gato      — (só brava) aponta e solta o Bichano, que atravessa a arena correndo (pule por cima)
const QUADRO = { parado: 0, preparo: 2, arremesso: 3, chamar: 4, apontar: 5, queda: 6 };

const FALAS = {
  ola: { pt: 'ALUGUEL?! JÁ CAIU NA CONTA\nDA MINHA SOBRINHA, MEU FILHO!', en: 'RENT?! I SENT IT TO MY\nNIECE\'S ACCOUNT, DEAR!' },
  bobes: { pt: 'OLHA O PENTEADO!', en: 'MIND MY HAIRDO!' },
  gato: { pt: 'PEGA, BICHANO!', en: 'GET HIM, KITTY!' },
  brava: { pt: 'AGORA EU FIQUEI\nNERVOSA!', en: 'NOW I\'M\nUPSET!' },
};

export default class Neide extends Boss {
  constructor(scene, x, y) {
    super(scene, x, y, 'neide', { nome: { pt: 'DONA NEIDE', en: 'MRS. NEIDE' }, vida: 90 });
    this.body.setSize(34, 80).setOffset(19, 12);
    this.quadroQueda = QUADRO.queda;
    this.historico = [];
    this.sequenciaFase1 = ['martelada', 'martelada', 'bobes', 'martelada', 'bobes'];
    this.indice = 0;
    this.sombras = new Set(); // sombras de aviso dos bobes que ainda estão no chão
  }

  comecar() {
    super.comecar();
    this.play('neide-parado');
    this.falar(tr(FALAS.ola), 2200);
    this.agendar(2400, () => this.proximoAtaque());
  }

  // "brava" = fase 2 do Boss (50% da vida): mesmo visual, ataques mais rápidos e o gato
  get brava() {
    return this.fase === 2;
  }

  get pausa() {
    return this.brava ? 480 : 820;
  }

  proximoAtaque() {
    let ataque;
    if (!this.brava) {
      ataque = this.sequenciaFase1[this.indice % this.sequenciaFase1.length];
      this.indice += 1;
    } else {
      // nunca repete o anterior, e o gato não demora mais que 3 ataques para aparecer
      const semGato = this.historico.slice(-3).every((a) => a !== 'gato');
      const opcoes = ['martelada', 'bobes', 'gato'].filter((a) => a !== this.historico.at(-1));
      ataque = semGato && opcoes.includes('gato') ? 'gato' : Phaser.Utils.Array.GetRandom(opcoes);
    }
    this.historico.push(ataque);
    this[ataque]();
  }

  voltarAoNormal() {
    this.play('neide-parado', true);
  }

  terminarAtaque(ms) {
    this.agendar(ms, () => {
      this.voltarAoNormal();
      this.agendar(this.pausa, () => this.proximoAtaque());
    });
  }

  // ------------------------------------------------------------- martelada
  martelada() {
    this.olharParaJogador();
    this.anims.stop();
    this.setFrame(QUADRO.preparo);
    this.agendar(this.brava ? 380 : 560, () => {
      this.setFrame(QUADRO.arremesso);
      const qtd = this.brava ? 3 : 2;
      const espalhar = [0, -56, 56];
      for (let i = 0; i < qtd; i++) {
        this.agendar(i * 140, () => this.jogarMartelo(espalhar[i], 0.95 + i * 0.1));
      }
      this.terminarAtaque(480);
    });
  }

  jogarMartelo(desvioX, tempoVoo) {
    const cena = this.scene;
    const x0 = this.x + (this.flipX ? 26 : -26);
    const y0 = this.y - 64;
    const alvoX = Phaser.Math.Clamp(this.jogador.x + desvioX, cena.arenaX0 + 8, cena.arenaX1 - 8);
    const alvoY = cena.chaoY - 6;
    const vx = (alvoX - x0) / tempoVoo;
    const vy = (alvoY - y0 - 0.5 * GRAVIDADE * tempoVoo * tempoVoo) / tempoVoo;
    const m = cena.projeteis.create(x0, y0, 'martelo');
    m.setDepth(PROF.projeteis);
    m.body.setSize(12, 12);
    m.setVelocity(vx, vy);
    m.setAngularVelocity(vx > 0 ? 600 : -600);
    m.tipo = 'martelo';
    m.quebraNoChao = true;
    m.someAoAcertar = true;
  }

  // ------------------------------------------------------------- chuva de bobes
  bobes() {
    this.anims.stop();
    this.setFrame(QUADRO.chamar);
    this.falar(tr(FALAS.bobes), 900);
    const cena = this.scene;
    // lugares onde vão cair: sempre um em cima do jogador, o resto espalhado com espaço para desviar
    const qtd = this.brava ? 6 : 4;
    const lugares = [Phaser.Math.Clamp(this.jogador.x, cena.arenaX0 + 16, cena.arenaX1 - 16)];
    for (let tent = 0; lugares.length < qtd && tent < 60; tent++) {
      const x = Phaser.Math.Between(cena.arenaX0 + 20, cena.arenaX1 - 20);
      if (lugares.every((l) => Math.abs(l - x) >= 56)) lugares.push(x);
    }
    const aviso = this.brava ? 650 : 900;
    lugares.forEach((x, i) => {
      const atraso = i * 120;
      this.agendar(atraso, () => {
        // sombra de aviso no chão: cresce, pisca e só some quando o bobe bate no chão
        const sombra = cena.add.ellipse(x, cena.chaoY - 1, 26, 8, 0x1a0d33, 0.75).setDepth(PROF.projeteis).setScale(0.3);
        this.sombras.add(sombra);
        sombra.once('destroy', () => this.sombras.delete(sombra));
        cena.tweens.add({ targets: sombra, scale: 1, duration: aviso });
        cena.tweens.add({ targets: sombra, alpha: 0.35, duration: 160, yoyo: true, repeat: -1 });
        this.agendar(aviso, () => {
          const b = cena.projeteis.create(x, -12, 'bobe', Phaser.Math.Between(0, 2));
          b.once('destroy', () => sombra.destroy());
          b.setDepth(PROF.projeteis);
          b.body.setSize(8, 8);
          b.setVelocityY(220);
          b.setAngularVelocity(Phaser.Math.Between(-300, 300));
          b.tipo = 'bobe';
          b.quebraNoChao = true;
          b.someAoAcertar = true;
        });
      });
    });
    this.terminarAtaque(aviso + qtd * 120 + 200);
  }

  // ------------------------------------------------------------- gato (só brava)
  gato() {
    this.olharParaJogador();
    this.anims.stop();
    this.setFrame(QUADRO.apontar);
    this.falar(tr(FALAS.gato), 1000);
    this.agendar(650, () => {
      const cena = this.scene;
      const dir = this.direcaoJogador;
      const g = cena.projeteis.create(this.x + dir * 30, cena.chaoY, 'gato');
      g.setOrigin(0.5, 1).setDepth(PROF.projeteis);
      g.body.allowGravity = false;
      g.body.setSize(24, 12).setOffset(5, 10);
      g.setFlipX(dir > 0); // o desenho corre para a esquerda
      g.setVelocityX(dir * 230);
      g.play('gato-corre');
      g.tipo = 'gato';
      fumaca(cena, g.x, g.y - 4, 4);
      this.terminarAtaque(500);
    });
  }

  // ao ser derrotada (ou o jogador perder), nenhuma sombra fica esquecida no chão
  pararTudo() {
    super.pararTudo();
    for (const s of [...this.sombras]) s.destroy();
  }

  entrarFase2() {
    this.falar(tr(FALAS.brava), 1500);
  }
}
