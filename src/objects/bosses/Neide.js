import Phaser from 'phaser';
import Boss from '../Boss.js';
import { PROF, CHEFE } from '../../config/constants.js';
import { fumaca } from '../efeitos.js';
import { tr } from '../../i18n/idioma.js';

const QUADRO = { parado: 0, preparo: 2, arremesso: 3, chamar: 4, apontar: 5, queda: 6 };

const FALAS = {
  ola: { pt: 'ALUGUEL?! JÁ CAIU NA CONTA\nDA MINHA SOBRINHA, MEU FILHO!', en: 'RENT?! I SENT IT TO MY\nNIECE\'S ACCOUNT, DEAR!' },
  bobes: { pt: 'OLHA O PENTEADO!', en: 'MIND MY HAIRDO!' },
  gato: { pt: 'PEGA, BICHANO!', en: 'GET HIM, KITTY!' },
  brava: { pt: 'AGORA EU FIQUEI\nNERVOSA!', en: 'NOW I\'M\nUPSET!' },
};

// Chefe 2 — Dona Neide, apto 202. Fofoqueira do prédio: jura que "o aluguel caiu na conta da sobrinha".
// Ataques: martelada (martelos em arco), bobes (chuva com sombra de aviso) e, brava, o gato
// Bichano, que atravessa a arena correndo (pule por cima).
export default class Neide extends Boss {
  constructor(scene, x, y) {
    super(scene, x, y, 'neide', { nome: { pt: 'DONA NEIDE', en: 'MRS. NEIDE' }, vida: CHEFE.neide.vida });
    this.body.setSize(34, 80).setOffset(19, 12);
    this.quadroQueda = QUADRO.queda;
    this.sequenciaFase1 = ['martelada', 'martelada', 'bobes', 'martelada', 'bobes'];
    this.ataquesFase2 = ['martelada', 'bobes', 'gato'];
    this.ataqueEspecial = 'gato';
  }

  comecar() {
    super.comecar();
    this.falar(tr(FALAS.ola), 2200);
    this.agendar(2400, () => this.proximoAtaque());
  }

  // Leva o martelo atrás da cabeça e arremessa 2 martelos em arco (3 quando brava).
  martelada() {
    this.olharParaJogador();
    this.anims.stop();
    this.setFrame(QUADRO.preparo);
    this.agendar(this.bravo ? 380 : 560, () => {
      this.setFrame(QUADRO.arremesso);
      const espalhar = [0, -56, 56];
      const qtd = this.bravo ? 3 : 2;
      for (let i = 0; i < qtd; i++) {
        this.agendar(i * 140, () => this.jogarMartelo(espalhar[i], 0.95 + i * 0.1));
      }
      this.terminarAtaque(480);
    });
  }

  jogarMartelo(desvioX, tempoVoo) {
    const x0 = this.x + (this.flipX ? 26 : -26);
    const m = this.lancarEmArco('martelo', x0, this.y - 64, this.alvoNaArena(desvioX), this.scene.chaoY - 6, tempoVoo);
    m.body.setSize(12, 12);
    m.setAngularVelocity(m.body.velocity.x > 0 ? 600 : -600);
    m.tipo = 'martelo';
    m.quebraNoChao = true;
    m.someAoAcertar = true;
  }

  // Levanta os braços gritando: chuva de 4 bobes (6 quando brava) com sombra de aviso.
  bobes() {
    this.anims.stop();
    this.setFrame(QUADRO.chamar);
    this.falar(tr(FALAS.bobes), 900);
    const duracao = this.chuva(this.bravo ? 6 : 4, this.bravo ? 650 : 900, 26, (x) => {
      const b = this.scene.projeteis.create(x, -12, 'bobe', Phaser.Math.Between(0, 2));
      b.setDepth(PROF.projeteis);
      b.body.setSize(8, 8);
      b.setVelocityY(220);
      b.setAngularVelocity(Phaser.Math.Between(-300, 300));
      b.tipo = 'bobe';
      b.quebraNoChao = true;
      b.someAoAcertar = true;
      return b;
    });
    this.terminarAtaque(duracao);
  }

  // Só brava: aponta e solta o gato, que atravessa a arena correndo rente ao chão.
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
      g.setFlipX(dir > 0);
      g.setVelocityX(dir * 230);
      g.play('gato-corre');
      g.tipo = 'gato';
      fumaca(cena, g.x, g.y - 4, 4);
      this.terminarAtaque(500);
    });
  }

  entrarFase2() {
    this.falar(tr(FALAS.brava), 1500);
  }
}
