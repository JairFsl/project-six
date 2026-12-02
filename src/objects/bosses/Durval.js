import Phaser from 'phaser';
import Boss from '../Boss.js';
import { GRAVIDADE, PROF } from '../../config/constants.js';
import { fumaca } from '../efeitos.js';
import { tr } from '../../i18n/idioma.js';

// Chefe 1 — Seu Durval, apto 101. Deve 3 meses e jura que "já pagou".
// Ataques:
//   chinelada  — prepara o braço e arremessa chinelos em arco na direção do jogador
//   coco       — agacha e rola cocos pelo chão (dá para pular ou destruir com 3 tiros)
//   barrigada  — (só na fase 2) pula para o outro lado da arena e solta ondas de choque
const QUADRO = { parado: 0, preparo: 2, arremesso: 3, agachado: 4, pulo: 5 };

const FALAS = {
  ola: { pt: 'ALUGUEL? QUE ALUGUEL?!\nEU JÁ PAGUEI!', en: 'RENT? WHAT RENT?!\nI ALREADY PAID!' },
  barrigada: { pt: 'SEGURA ESSA!', en: 'CATCH THIS!' },
  bravo: { pt: 'AGORA EU\nFIQUEI BRAVO!', en: "NOW I'M\nREALLY MAD!" },
};

export default class Durval extends Boss {
  constructor(scene, x, y) {
    super(scene, x, y, 'durval', { nome: { pt: 'SEU DURVAL', en: 'MR. DURVAL' }, vida: 80 });
    this.body.setSize(28, 51).setOffset(14, 8);
    this.pulando = false;
    this.quadroQueda = QUADRO.pulo;
    this.historico = [];
    this.sequenciaFase1 = ['chinelada', 'coco', 'chinelada', 'chinelada', 'coco'];
    this.indice = 0;
  }

  comecar() {
    super.comecar();
    this.play('durval-parado');
    this.falar(tr(FALAS.ola), 1900);
    this.agendar(2100, () => this.proximoAtaque());
  }

  get pausa() {
    return this.fase === 1 ? 850 : 520;
  }

  proximoAtaque() {
    let ataque;
    if (this.fase === 1) {
      ataque = this.sequenciaFase1[this.indice % this.sequenciaFase1.length];
      this.indice += 1;
    } else {
      const opcoes = ['chinelada', 'coco', 'barrigada'].filter((a) => a !== this.historico.at(-1));
      ataque = Phaser.Utils.Array.GetRandom(opcoes);
    }
    this.historico.push(ataque);
    this[ataque]();
  }

  voltarAoNormal() {
    this.play('durval-parado', true);
  }

  // ------------------------------------------------------------- ataques
  chinelada() {
    this.olharParaJogador();
    this.anims.stop();
    this.setFrame(QUADRO.preparo);
    const preparo = this.fase === 1 ? 520 : 380;
    this.agendar(preparo, () => {
      this.setFrame(QUADRO.arremesso);
      const qtd = this.fase === 1 ? 3 : 4;
      const espalhar = [-48, 0, 48, 96];
      for (let i = 0; i < qtd; i++) {
        this.agendar(i * 90, () => this.jogarChinelo(espalhar[i] * this.direcaoJogador * -1, 0.85 + i * 0.12));
      }
      this.agendar(450, () => {
        this.voltarAoNormal();
        this.agendar(this.pausa, () => this.proximoAtaque());
      });
    });
  }

  jogarChinelo(desvioX, tempoVoo) {
    const cena = this.scene;
    const x0 = this.x + (this.flipX ? 22 : -22);
    const y0 = this.y - 34;
    const alvoX = Phaser.Math.Clamp(this.jogador.x + desvioX, cena.arenaX0 + 8, cena.arenaX1 - 8);
    const alvoY = cena.chaoY - 4;
    const vx = (alvoX - x0) / tempoVoo;
    const vy = (alvoY - y0 - 0.5 * GRAVIDADE * tempoVoo * tempoVoo) / tempoVoo;

    const c = cena.projeteis.create(x0, y0, 'chinelo');
    c.setDepth(PROF.projeteis);
    c.body.setSize(10, 5);
    c.setVelocity(vx, vy);
    c.setAngularVelocity(vx > 0 ? 720 : -720);
    c.tipo = 'chinelo';
    c.quebraNoChao = true;
    c.someAoAcertar = true;
  }

  coco() {
    this.olharParaJogador();
    this.anims.stop();
    this.setFrame(QUADRO.agachado);
    this.agendar(420, () => {
      this.setFrame(QUADRO.arremesso);
      this.rolarCoco();
      if (this.fase === 2) this.agendar(650, () => this.rolarCoco());
      this.agendar(this.fase === 1 ? 500 : 1000, () => {
        this.voltarAoNormal();
        this.agendar(this.pausa, () => this.proximoAtaque());
      });
    });
  }

  rolarCoco() {
    const dir = this.flipX ? 1 : -1;
    const c = this.scene.projeteis.create(this.x + dir * 26, this.scene.chaoY - 8, 'coco');
    c.setDepth(PROF.projeteis);
    c.body.setCircle(6, 1, 1);
    c.setVelocityX(dir * (this.fase === 1 ? 140 : 185));
    c.setAngularVelocity(dir * 420);
    c.tipo = 'coco';
    c.vida = 3;
    c.rola = true;
  }

  barrigada() {
    this.olharParaJogador();
    this.anims.stop();
    this.setFrame(QUADRO.agachado);
    this.falar(tr(FALAS.barrigada), 900);
    this.agendar(600, () => {
      const cena = this.scene;
      const meio = (cena.arenaX0 + cena.arenaX1) / 2;
      const alvoX = this.x > meio ? cena.arenaX0 + 64 : cena.arenaX1 - 64;
      const tempo = 1.0;
      this.setFrame(QUADRO.pulo);
      this.setVelocity((alvoX - this.x) / tempo, -0.5 * GRAVIDADE * tempo);
      this.pulando = true;
    });
  }

  aterrissar() {
    this.pulando = false;
    this.setVelocityX(0);
    this.setFrame(QUADRO.agachado);
    const cena = this.scene;
    cena.cameras.main.shake(220, 0.012);
    fumaca(cena, this.x - 18, this.y - 4, 5);
    fumaca(cena, this.x + 18, this.y - 4, 5);
    for (const dir of [-1, 1]) {
      const o = cena.projeteis.create(this.x + dir * 30, cena.chaoY - 7, 'onda');
      o.setDepth(PROF.projeteis);
      o.body.allowGravity = false;
      o.body.setSize(12, 10).setOffset(2, 4);
      o.setVelocityX(dir * 210);
      o.setFlipX(dir < 0);
      o.tipo = 'onda';
    }
    this.agendar(350, () => {
      this.olharParaJogador();
      this.voltarAoNormal();
      this.agendar(this.pausa + 300, () => this.proximoAtaque());
    });
  }

  entrarFase2() {
    this.tintBase = 0xffb0b0;
    this.setTint(this.tintBase);
    this.falar(tr(FALAS.bravo), 1500);
  }

  atualizar() {
    super.atualizar();
    if (this.pulando && this.body.velocity.y >= 0 && this.body.blocked.down) this.aterrissar();
  }
}
