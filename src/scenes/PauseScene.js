import Phaser from 'phaser';
import { ALTURA, FONTE, TEXTO } from '../config/constants.js';
import { t, alternarIdioma } from '../i18n/idioma.js';
import { criarBotoes } from './botoesMenu.js';
import { compartilhar } from './compartilhar.js';
import { aoMudarLargura } from './tela.js';

const OPCOES = ['pausa.continuar', 'pausa.reiniciar', 'pausa.idioma', 'compartilhar.botao'];
const IDIOMA = 2;

// Menu de pause por cima da fase parada: CONTINUAR, REINICIAR A FASE, IDIOMA e COMPARTILHAR.
// Teclado: ↑ ↓ (ou W S) escolhem, Enter/Espaço confirmam, ← → (ou A D) trocam o idioma, ESC/P voltam.
export default class PauseScene extends Phaser.Scene {
  constructor() {
    super('Pause');
  }

  create(dados) {
    this.fase = dados.fase ?? 0;
    const abertoEm = this.time.now;
    const meio = this.scale.width / 2;
    aoMudarLargura(this, () => this.scene.restart(dados));

    this.add.rectangle(0, 0, this.scale.width, ALTURA, 0x1a0d33, 0.72).setOrigin(0);
    const estilo = (tam, cor) => ({ fontFamily: FONTE, fontSize: `${tam}px`, color: cor, align: 'center' });
    this.titulo = this.add
      .text(meio, 96, '', { ...estilo(TEXTO.medio, '#ffe066'), stroke: '#ff3d8b', strokeThickness: 5 })
      .setOrigin(0.5);
    this.dica = this.add.text(meio, ALTURA - 40, '', estilo(TEXTO.pequeno, '#9a7aa8')).setOrigin(0.5);

    const acoes = [() => this.continuar(), () => this.reiniciar(), () => alternarIdioma(this.game), () => compartilhar(this, meio, 128)];
    const itens = OPCOES.map((_, i) => ({ x: meio, y: 160 + i * 42, texto: '' }));
    this.menu = criarBotoes(this, itens, { ...estilo(TEXTO.pequeno, '#ffffff'), padding: { x: 11, y: 8 } }, (i) => acoes[i]());
    this.atualizarTextos();

    const k = this.input.keyboard;
    const pronto = () => this.time.now - abertoEm > 150;
    for (const tecla of ['UP', 'W']) k.on(`keydown-${tecla}`, () => this.menu.mover(-1));
    for (const tecla of ['DOWN', 'S']) k.on(`keydown-${tecla}`, () => this.menu.mover(1));
    for (const tecla of ['ENTER', 'SPACE']) k.on(`keydown-${tecla}`, () => this.menu.confirmar());
    for (const tecla of ['LEFT', 'RIGHT', 'A', 'D']) {
      k.on(`keydown-${tecla}`, () => this.menu.sel === IDIOMA && alternarIdioma(this.game));
    }
    for (const tecla of ['ESC', 'P']) k.on(`keydown-${tecla}`, () => pronto() && this.continuar());

    this.game.events.on('idioma:mudou', this.atualizarTextos, this);
    this.events.once('shutdown', () => this.game.events.off('idioma:mudou', this.atualizarTextos, this));
  }

  // Textos da tela no idioma atual.
  atualizarTextos() {
    this.titulo.setText(t('pausa.titulo'));
    this.dica.setText(t('pausa.dica'));
    this.menu.textos.forEach((txt, i) => txt.setText(t(OPCOES[i])));
  }

  continuar() {
    this.scene.resume('Level');
    this.scene.stop();
  }

  // Recomeça a fase atual do início.
  reiniciar() {
    this.scene.stop('UI');
    this.scene.stop('Level');
    this.scene.start('Level', { fase: this.fase });
  }
}
