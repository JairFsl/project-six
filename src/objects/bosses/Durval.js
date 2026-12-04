import Boss from '../Boss.js';
import { GRAVIDADE, PROF, CHEFE } from '../../config/constants.js';
import { fumaca } from '../efeitos.js';
import { tr } from '../../i18n/idioma.js';

const QUADRO = { parado: 0, preparo: 2, arremesso: 3, agachado: 4, pulo: 5 };

const FALAS = {
  ola: { pt: 'ALUGUEL? QUE ALUGUEL?!\nEU JÁ PAGUEI!', en: 'RENT? WHAT RENT?!\nI ALREADY PAID!' },
  barrigada: { pt: 'SEGURA ESSA!', en: 'CATCH THIS!' },
  coco: { pt: 'OLHA O COCO!', en: 'COCONUT COMING!' },
  bravo: { pt: 'AGORA EU\nFIQUEI BRAVO!', en: "NOW I'M\nREALLY MAD!" },
};

// Chefe 1 — Seu Durval, apto 101. Deve 3 meses e jura que "já pagou".
// Ataques: chinelada (2 chinelos em arco, 3 bravo), coco (rola cocos pelo chão; 3 tiros destroem) e, bravo,
// barrigada (pula para o outro lado da arena e solta ondas de choque no chão).
export default class Durval extends Boss {
  constructor(scene, x, y) {
    super(scene, x, y, 'durval', { nome: { pt: 'SEU DURVAL', en: 'MR. DURVAL' }, vida: CHEFE.durval.vida });
    this.body.setSize(28, 51).setOffset(14, 8);
    this.quadroQueda = QUADRO.pulo;
    this.sequenciaFase1 = ['chinelada', 'coco', 'chinelada', 'chinelada', 'coco'];
    this.ataquesFase2 = ['chinelada', 'coco', 'barrigada'];
    this.pulando = false;
  }

  comecar() {
    super.comecar();
    this.falar(tr(FALAS.ola), 1900);
    this.agendar(2100, () => this.proximoAtaque());
  }

  // Prepara o braço e arremessa 2 chinelos em arco (3 quando bravo).
  chinelada() {
    this.olharParaJogador();
    this.anims.stop();
    this.setFrame(QUADRO.preparo);
    this.agendar(this.bravo ? 380 : 520, () => {
      this.setFrame(QUADRO.arremesso);
      const espalhar = [0, -48, 48];
      const qtd = this.bravo ? 3 : 2;
      for (let i = 0; i < qtd; i++) {
        this.agendar(i * 90, () => this.jogarChinelo(espalhar[i] * -this.direcaoJogador, 0.85 + i * 0.12));
      }
      this.terminarAtaque(450);
    });
  }

  jogarChinelo(desvioX, tempoVoo) {
    const x0 = this.x + (this.flipX ? 22 : -22);
    const c = this.lancarEmArco('chinelo', x0, this.y - 34, this.alvoNaArena(desvioX), this.scene.chaoY - 4, tempoVoo);
    c.body.setSize(10, 5);
    c.setAngularVelocity(c.body.velocity.x > 0 ? 720 : -720);
    c.tipo = 'chinelo';
    c.quebraNoChao = true;
    c.someAoAcertar = true;
  }

  // Grita o aviso, agacha e rola um coco pelo chão (dois quando bravo).
  coco() {
    this.olharParaJogador();
    this.anims.stop();
    this.setFrame(QUADRO.agachado);
    this.falar(tr(FALAS.coco), 1000);
    this.agendar(600, () => {
      this.setFrame(QUADRO.arremesso);
      this.rolarCoco();
      if (this.bravo) this.agendar(650, () => this.rolarCoco());
      this.terminarAtaque(this.bravo ? 1000 : 500);
    });
  }

  rolarCoco() {
    const dir = this.flipX ? 1 : -1;
    const c = this.scene.projeteis.create(this.x + dir * 28, this.scene.chaoY - 10, 'coco');
    c.setDepth(PROF.projeteis);
    c.body.setCircle(8, 2, 2);
    c.setVelocityX(dir * (this.bravo ? 185 : 140) * CHEFE.velocidadeChao);
    c.setAngularVelocity(dir * 420);
    c.tipo = 'coco';
    c.vida = 3;
    c.rola = true;
    const poeira = this.scene.time.addEvent({
      delay: 110,
      loop: true,
      callback: () => fumaca(this.scene, c.x - dir * 6, c.y + 4, 1, 0.6),
    });
    c.once('destroy', () => poeira.remove());
  }

  // Pula para o outro lado da arena; ao cair, solta as ondas de choque (aterrissar).
  barrigada() {
    this.olharParaJogador();
    this.anims.stop();
    this.setFrame(QUADRO.agachado);
    this.falar(tr(FALAS.barrigada), 900);
    this.agendar(600, () => {
      const cena = this.scene;
      const meio = (cena.arenaX0 + cena.arenaX1) / 2;
      const alvoX = this.x > meio ? cena.arenaX0 + 64 : cena.arenaX1 - 64;
      this.setFrame(QUADRO.pulo);
      this.setVelocity(alvoX - this.x, -0.5 * GRAVIDADE);
      this.pulando = true;
    });
  }

  aterrissar() {
    const cena = this.scene;
    this.pulando = false;
    this.setVelocityX(0);
    this.setFrame(QUADRO.agachado);
    cena.cameras.main.shake(220, 0.012);
    fumaca(cena, this.x - 18, this.y - 4, 5);
    fumaca(cena, this.x + 18, this.y - 4, 5);
    for (const dir of [-1, 1]) {
      const o = cena.projeteis.create(this.x + dir * 30, cena.chaoY - 7, 'onda');
      o.setDepth(PROF.projeteis);
      o.body.allowGravity = false;
      o.body.setSize(12, 10).setOffset(2, 4);
      o.setVelocityX(dir * 210 * CHEFE.velocidadeChao);
      o.setFlipX(dir < 0);
      o.tipo = 'onda';
    }
    this.agendar(350, () => this.olharParaJogador());
    this.terminarAtaque(350, 300);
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
