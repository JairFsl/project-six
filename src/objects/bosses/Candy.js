import Phaser from 'phaser';
import Boss from '../Boss.js';
import { GRAVIDADE, PROF, CHEFE } from '../../config/constants.js';
import { fumaca } from '../efeitos.js';
import { tr } from '../../i18n/idioma.js';

const QUADRO = { parado: 0, preparo: 2, arremesso: 3, apaixonada: 4, investida: 5, queda: 6 };

const FALAS = {
  ola: { pt: 'FINALMENTE VEIO ME VISITAR,\nGATINHO?', en: 'YOU FINALLY CAME\nTO SEE ME, CUTIE?' },
  fotos: { pt: 'TE MANDEI UMAS FOTOS...', en: 'I SENT YOU SOME PICS...' },
  abraco: { pt: 'VEM CÁ, ME DÁ UM ABRAÇO!', en: 'COME HERE, HUG ME!' },
  brava: { pt: 'NINGUÉM ME DEIXA\nNO VÁCUO!', en: 'NOBODY LEAVES ME\nON READ!' },
};

// Chefe final — Candy, apto 303, a vizinha obcecada pelo cobrador.
// Ataques: beijos (marcas de batom em arco), fotos (chuva de celulares com a foto censurada, com
// sombra de aviso) e, brava, o abraço (salta onde o jogador está e solta dois beijos pelo chão).
export default class Candy extends Boss {
  constructor(scene, x, y) {
    super(scene, x, y, 'candy', { nome: { pt: 'CANDY', en: 'CANDY' }, vida: CHEFE.candy.vida });
    this.body.setSize(26, 76).setOffset(19, 12);
    this.quadroQueda = QUADRO.queda;
    this.sequenciaFase1 = ['beijos', 'beijos', 'fotos', 'beijos', 'fotos'];
    this.ataquesFase2 = ['beijos', 'fotos', 'abraco'];
    this.ataqueEspecial = 'abraco';
    this.saltando = false;
    this.inicioSalto = 0;
    this.sombraAbraco = null;
  }

  comecar() {
    super.comecar();
    this.falar(tr(FALAS.ola), 2200);
    this.agendar(2400, () => this.proximoAtaque());
  }

  // Piscadinha e biquinho, depois sopra 2 beijos em arco (3 quando brava).
  beijos() {
    this.olharParaJogador();
    this.anims.stop();
    this.setFrame(QUADRO.preparo);
    this.agendar(this.bravo ? 380 : 560, () => {
      this.setFrame(QUADRO.arremesso);
      const espalhar = [0, -56, 56];
      const qtd = this.bravo ? 3 : 2;
      for (let i = 0; i < qtd; i++) {
        this.agendar(i * 140, () => this.soprarBeijo(espalhar[i], 1.0 + i * 0.1));
      }
      this.terminarAtaque(480);
    });
  }

  soprarBeijo(desvioX, tempoVoo) {
    const cena = this.scene;
    const x0 = this.x + (this.flipX ? 24 : -24);
    const c = this.lancarEmArco('beijo', x0, this.y - 62, this.alvoNaArena(desvioX), cena.chaoY - 6, tempoVoo);
    c.body.setSize(10, 9);
    const pulso = cena.tweens.add({ targets: c, scale: 1.25, duration: 180, yoyo: true, repeat: -1 });
    c.once('destroy', () => pulso.remove());
    c.tipo = 'beijo';
    c.quebraNoChao = true;
    c.someAoAcertar = true;
  }

  // "Te mandei umas fotos...": chuva de 4 celulares (6 quando brava) com sombra de aviso.
  fotos() {
    this.anims.stop();
    this.setFrame(QUADRO.apaixonada);
    this.falar(tr(FALAS.fotos), 1000);
    const duracao = this.chuva(this.bravo ? 6 : 4, this.bravo ? 650 : 900, 22, (x) => {
      const f = this.scene.projeteis.create(x, -14, 'celular');
      f.setDepth(PROF.projeteis);
      f.body.setSize(10, 14);
      f.setAngularVelocity(Phaser.Math.Between(-240, 240));
      f.tipo = 'celular';
      f.quebraNoChao = true;
      f.someAoAcertar = true;
      return f;
    });
    this.terminarAtaque(duracao);
  }

  // Só brava: marca com sombra o lugar do jogador e salta até lá de braços abertos (aterrissar).
  abraco() {
    const cena = this.scene;
    this.olharParaJogador();
    this.anims.stop();
    this.setFrame(QUADRO.apaixonada);
    this.falar(tr(FALAS.abraco), 1100);
    const alvoX = this.alvoNaArena(0, 40);
    const aviso = 600;
    this.sombraAbraco = this.criarSombra(alvoX, 48, aviso);
    this.agendar(aviso, () => {
      const voo = 0.85 / CHEFE.velocidadeChao;
      this.setFlipX(alvoX > this.x);
      this.setFrame(QUADRO.investida);
      this.setVelocity((alvoX - this.x) / voo, -0.5 * GRAVIDADE * voo);
      this.saltando = true;
      this.inicioSalto = cena.time.now;
    });
  }

  // Caiu do abraço: tremida e dois beijos deslizando pelo chão para os lados.
  aterrissar() {
    const cena = this.scene;
    this.saltando = false;
    this.setVelocity(0, 0);
    this.sombraAbraco?.destroy();
    cena.cameras.main.shake(250, 0.012);
    fumaca(cena, this.x, this.y, 8, 1.3);
    for (const dir of [-1, 1]) {
      const c = cena.projeteis.create(this.x + dir * 20, cena.chaoY - 7, 'beijo');
      c.setDepth(PROF.projeteis);
      c.body.allowGravity = false;
      c.body.setSize(10, 9);
      c.setVelocityX(dir * 170 * CHEFE.velocidadeChao);
      c.tipo = 'beijoChao';
    }
    this.setFrame(QUADRO.apaixonada);
    this.terminarAtaque(500);
  }

  atualizar() {
    super.atualizar();
    if (this.saltando && this.body.blocked.down && this.scene.time.now - this.inicioSalto > 200) this.aterrissar();
  }

  pararTudo() {
    super.pararTudo();
    this.saltando = false;
  }

  entrarFase2() {
    this.falar(tr(FALAS.brava), 1500);
  }

  // Fim do jogo: chutada pela presidiária, sai voando e girando para fora da tela.
  serChutada(dir) {
    this.calar();
    this.sairVoando(dir * 330, -520, dir * 900, 1600);
  }
}
