// Números que controlam a "sensação" do jogo. Ajuste aqui antes de mexer no código.

export const LARGURA = 480;
export const ALTURA = 270;
export const TILE = 16;
export const GRAVIDADE = 900;

export const FONTE = '"Pixelify Sans", monospace';

export const JOGADOR = {
  velocidade: 125,
  pulo: -360,            // velocidade vertical inicial do pulo
  corteDoPulo: -140,     // soltar o botão cedo corta o pulo neste valor
  coyote: 90,            // ms em que ainda dá para pular depois de sair da beirada
  bufferPulo: 120,       // ms que um aperto de pulo "espera" o personagem tocar o chão
  cadenciaTiro: 140,     // ms entre tiros com o botão segurado
  velocidadeBala: 380,
  alcanceBala: 900,      // ms até a bala sumir
  vidas: 3,
  invencivel: 1300,      // ms piscando depois de tomar dano
};

export const PROF = {
  ceu: 0,
  sol: 1,
  predios: 2,
  coqueirosLonge: 3,
  coqueirosPerto: 4,
  tiles: 5,
  itens: 6,
  inimigos: 7,
  chefe: 8,
  projeteis: 9,
  jogador: 10,
  balas: 11,
  efeitos: 12,
  texto: 20,
};

export const CORES = {
  rosa: '#ff7ab0',
  rosaClaro: '#ffd1e3',
  turquesa: '#40e0d0',
  amarelo: '#ffe066',
  roxo: '#2b1654',
  roxoTexto: '#3a1450',
  verde: '#8be38b',
};
