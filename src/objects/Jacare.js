import Phaser from 'phaser';
import { PROF, TILE, INIMIGOS, SPRITE_JACARE } from '../config/constants.js';
import { piscarBranco, respingo } from './efeitos.js';
import { virarCorpo } from './corpo.js';

const CFG = INIMIGOS.jacare;
const QUADRO = { deitado: 0, empinado: 2, escondido: 3 };

// Jacaré (fase 3), deitado na beira de um buraco da rua. Estados: deitado → empinado (jogador
// perto: boca aberta, na altura do tiro) → fugindo (levou tiro) → escondido (só os olhos na água,
// `inofensivo`). Cair no buraco dele tira mais vida (`escondidoNoBuraco` / `morder`).
export default class Jacare extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'jacare', QUADRO.deitado);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(PROF.inimigos);
    this.estado = 'deitado';
    this.direcao = -1;
    this.inofensivo = false;
    this.buraco = null;
  }

  // Chamado depois de entrar no grupo de inimigos (o grupo reseta o corpo).
  prepararCorpo() {
    this.ajustarCorpo();
  }

  // Corpo de física da pose atual (deitado ou empinado), espelhado para o lado em que ele olha.
  ajustarCorpo() {
    const corpo = this.estado === 'empinado' ? SPRITE_JACARE.empinado : SPRITE_JACARE.deitado;
    this.body.setSize(corpo.largura, corpo.altura, false);
    virarCorpo(this, this.direcao, corpo, SPRITE_JACARE.largura);
  }

  // Troca de pose (estado + quadro) e acerta o corpo.
  posar(estado, direcao = this.direcao) {
    this.estado = estado;
    this.direcao = direcao;
    this.setFrame(QUADRO[estado]);
    this.ajustarCorpo();
  }

  // Buraco mais perto na linha do chão (até 10 tiles para cada lado): { ini, fim, lado } ou null.
  acharBuraco() {
    const cena = this.scene;
    const lin = Math.floor(cena.chaoY / TILE);
    const col0 = Math.floor(this.x / TILE);
    for (let d = 1; d <= 10; d++) {
      for (const lado of [1, -1]) {
        const col = col0 + d * lado;
        if (cena.ehChao(col, lin)) continue;
        let ini = col;
        let fim = col;
        while (ini > 0 && !cena.ehChao(ini - 1, lin)) ini -= 1;
        while (fim < cena.colunas - 1 && !cena.ehChao(fim + 1, lin)) fim += 1;
        return { ini, fim, lado };
      }
    }
    return null;
  }

  // O jogador caiu (na posição x) no buraco onde este jacaré está escondido?
  escondidoNoBuraco(x) {
    if (this.estado !== 'escondido' || !this.buraco) return false;
    return x >= (this.buraco.ini - 1) * TILE && x < (this.buraco.fim + 2) * TILE;
  }

  // Chamado a cada quadro pela fase.
  atualizar() {
    if (!this.active || this.estado === 'escondido') return;
    const cena = this.scene;
    if (this.buraco === null) this.buraco = this.acharBuraco() ?? false;

    if (this.estado === 'fugindo') {
      this.setVelocityX(this.direcao * CFG.velocidadeFuga);
      if (this.y > cena.chaoY + 12) this.esconder();
      return;
    }

    this.setVelocityX(0);
    const dx = cena.jogador.x - this.x;
    const perto = Math.abs(dx) < CFG.distanciaBoca;
    if (perto && this.estado === 'deitado') this.posar('empinado', dx < 0 ? -1 : 1);
    else if (!perto && this.estado === 'empinado') this.posar('deitado');
  }

  // Só acerta de boca aberta: solta uma nota e foge para o buraco.
  levarTiro() {
    if (this.estado !== 'empinado') return;
    this.scene.soltarDinheiro(this.x, this.y - 30);
    piscarBranco(this.scene, this);
    this.inofensivo = true;
    this.estado = 'fugindo';
    if (this.buraco) this.direcao = this.buraco.lado;
    this.ajustarCorpo();
    this.play('jacare-rasteja');
  }

  // Caiu na água: some o corpo e fica dentro do buraco, com os olhos na linha da água.
  esconder() {
    const cena = this.scene;
    this.anims.stop();
    this.estado = 'escondido';
    this.setFrame(QUADRO.escondido);
    this.body.stop();
    this.body.enable = false;
    if (this.buraco) {
      const min = this.buraco.ini * TILE + 20;
      const max = (this.buraco.fim + 1) * TILE - 20;
      this.x = Phaser.Math.Clamp(this.x, Math.min(min, max), Math.max(min, max));
    }
    this.y = cena.chaoY + 13;
    respingo(cena, this.x, cena.chaoY + 10, 10);
  }

  // O jogador caiu no buraco dele: aparece empinado de boca aberta por um instante.
  morder() {
    respingo(this.scene, this.x, this.scene.chaoY + 10, 10);
    this.setFrame(QUADRO.empinado);
    this.scene.time.delayedCall(600, () => this.active && this.setFrame(QUADRO.escondido));
  }
}
