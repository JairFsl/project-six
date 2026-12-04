import Phaser from 'phaser';
import { LARGURA, ALTURA, CHAO_Y, TELA } from '../config/constants.js';

export const ehCelular = () => window.matchMedia('(pointer: coarse)').matches;

// Tamanho do jogo (px da resolução base) para a tela atual. No computador é sempre LARGURA x ALTURA;
// no celular a altura é ALTURA e a largura segue TELA (deitado acompanha o formato da tela, em pé é fixa).
export function tamanhoDoJogo() {
  if (!ehCelular()) return { largura: LARGURA, altura: ALTURA };
  const area = document.getElementById('jogo');
  const w = area.clientWidth || window.innerWidth;
  const h = area.clientHeight || window.innerHeight;
  if (h > w) return { largura: TELA.larguraRetrato, altura: ALTURA };
  const largura = Math.round((ALTURA * w) / h / 2) * 2;
  return { largura: Phaser.Math.Clamp(largura, LARGURA, TELA.larguraMax), altura: ALTURA };
}

// Acompanha giros e mudanças de tamanho da tela e troca o tamanho do jogo quando ele muda.
export function acompanharTela(game) {
  let espera;
  const ajustar = () => {
    const { largura, altura } = tamanhoDoJogo();
    if (largura !== game.scale.width || altura !== game.scale.height) game.scale.setGameSize(largura, altura);
  };
  const agendar = () => {
    clearTimeout(espera);
    espera = setTimeout(ajustar, 150);
  };
  window.addEventListener('resize', agendar);
  window.addEventListener('orientationchange', agendar);
}

// Chama `aoMudar(largura)` sempre que a largura do jogo mudar (celular girado), até a cena fechar.
export function aoMudarLargura(cena, aoMudar) {
  let atual = cena.scale.width;
  const ouvir = (tamanho) => {
    if (tamanho.width === atual) return;
    atual = tamanho.width;
    aoMudar(atual);
  };
  cena.scale.on('resize', ouvir);
  cena.events.once('shutdown', () => cena.scale.off('resize', ouvir));
}

let sonda;

// Safe area da página (entalhe, cantos arredondados e barra de gestos) convertida para px do jogo.
function areaSegura(game) {
  if (!sonda) {
    sonda = document.createElement('div');
    sonda.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;'
      + 'padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right);'
      + 'padding-bottom:env(safe-area-inset-bottom)';
    document.body.appendChild(sonda);
  }
  const estilo = getComputedStyle(sonda);
  const escala = game.canvas.getBoundingClientRect().width / game.scale.width || 1;
  const px = (v) => parseFloat(v) / escala || 0;
  return { esq: px(estilo.paddingLeft), dir: px(estilo.paddingRight), baixo: px(estilo.paddingBottom), escala };
}

// Espaço (px do jogo) a deixar nas laterais por causa do entalhe e dos cantos arredondados do celular deitado.
export function margensSeguras(game) {
  const { esq, dir } = areaSegura(game);
  return { esq, dir };
}

// Quanto (px do jogo) a câmera da fase desce no celular deitado para os botões de toque ficarem só
// em cima do chão (até TELA.chaoExtraMax). Em pé e no computador é 0.
export function chaoExtra(game) {
  if (!ehCelular() || game.scale.width < LARGURA) return 0;
  const { baixo, escala } = areaSegura(game);
  const faixa = TELA.faixaBotoes / escala + baixo + TELA.folgaBotoes;
  return Phaser.Math.Clamp(Math.ceil(faixa - (ALTURA - CHAO_Y)), 0, TELA.chaoExtraMax);
}
