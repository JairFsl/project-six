import Phaser from 'phaser';
import { ALTURA, FONTE, TEXTO, PROF, CENAS } from '../config/constants.js';
import { t } from '../i18n/idioma.js';
import { criarBotoes } from './botoesMenu.js';
import { aoMudarLargura } from './tela.js';

const OPCOES = [
  { chave: 'escolha.enfrentar', valor: 'enfrentar' },
  { chave: 'escolha.pia', valor: 'pia' },
];

// Escolha antes da luta final (fase com `escolhaPia`): a pergunta da Candy no centro da tela e as
// opções ENFRENTAR e CONSERTAR A PIA. A fase fica pausada e recebe a resposta pelo evento
// `jogo:escolha` ('enfrentar' ou 'pia'). Teclado: ← → (ou ↑ ↓, A D, W S) e Enter/Espaço.
export default class EscolhaScene extends Phaser.Scene {
  constructor() {
    super('Escolha');
  }

  create() {
    this.abertoEm = this.time.now;
    const meio = this.scale.width / 2;
    aoMudarLargura(this, () => this.scene.restart());
    this.add.rectangle(0, 0, this.scale.width, ALTURA, 0x1a0d33, 0.45).setOrigin(0);
    const estilo = { fontFamily: FONTE, fontSize: `${TEXTO.pequeno}px`, color: '#ffffff', align: 'center' };
    this.add
      .text(meio, ALTURA / 2 - 20, t('escolha.pergunta'), { ...estilo, color: '#3a1450', backgroundColor: '#ffffff', padding: { x: 10, y: 8 }, lineSpacing: 6 })
      .setOrigin(0.5)
      .setDepth(PROF.texto);

    const itens = OPCOES.map((o, i) => ({ x: meio + (i === 0 ? -100 : 100), y: ALTURA / 2 + 44, texto: t(o.chave) }));
    this.botoes = criarBotoes(this, itens, { ...estilo, padding: { x: 14, y: 10 } }, (i) => this.escolher(i));

    const k = this.input.keyboard;
    for (const tecla of ['LEFT', 'UP', 'A', 'W']) k.on(`keydown-${tecla}`, () => this.botoes.selecionar(0));
    for (const tecla of ['RIGHT', 'DOWN', 'D', 'S']) k.on(`keydown-${tecla}`, () => this.botoes.selecionar(1));
    for (const tecla of ['ENTER', 'SPACE']) k.on(`keydown-${tecla}`, () => this.botoes.confirmar());
  }

  // Fecha a escolha e devolve a resposta à fase (ignora teclas que já estavam apertadas ao abrir).
  escolher(i) {
    if (this.time.now - this.abertoEm < CENAS.esperaEscolha) return;
    this.scene.stop();
    this.scene.resume('Level');
    this.game.events.emit('jogo:escolha', OPCOES[i].valor);
  }
}
