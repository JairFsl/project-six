// Números que controlam a "sensação" do jogo. Ajuste aqui antes de mexer no código.

// Resolução base 640x360: escala exata 2x em 1280x720 e 3x em 1920x1080.
export const LARGURA = 640;
export const ALTURA = 360;
export const TILE = 16;
export const GRAVIDADE = 900;
export const CHAO_Y = 320;       // topo do calçadão na tela (linha 20 do mapa); usado no menu e no cenário

export const FONTE = '"Pixelify Sans", monospace';

// Tamanhos de texto (px na resolução base)
export const TEXTO = {
  pequeno: 13,
  medio: 26,
  grande: 52,
};

// Linha do topo da HUD: vida do jogador (esquerda), pause (centro) e vida do chefe (direita),
// todos centrados na mesma altura e com a mesma margem até as bordas da tela.
// As duas barras laterais têm a mesma largura, então os espaços até o pause ficam iguais.
export const HUD = {
  margem: 16,          // distância das bordas esquerda/direita
  linhaY: 16,          // centro vertical da linha do topo
  larguraBarra: 200,   // largura das barras de HP do jogador e do chefe
};

export const VALOR_NOTA = 50;    // quanto vale cada nota de dinheiro pega no caminho

// Passagem de fase depois de pegar o saco do aluguel
export const VITORIA = {
  contarDinheiro: 900,   // ms do contador da HUD subindo com o valor do aluguel
  sairAndando: 1100,     // ms até o jogador sair andando sozinho pela direita da arena
  proximaFase: 2600,     // ms até a próxima fase começar sozinha (com ele entrando pela esquerda)
};

export const JOGADOR = {
  velocidade: 125,
  pulo: -380,            // velocidade vertical inicial do pulo (alcança ~5 tiles segurando o botão)
  corteDoPulo: -140,     // soltar o botão cedo corta o pulo neste valor
  coyote: 90,            // ms em que ainda dá para pular depois de sair da beirada
  bufferPulo: 120,       // ms que um aperto de pulo "espera" o personagem tocar o chão
  cadenciaTiro: 140,     // ms entre tiros com o botão segurado
  velocidadeBala: 380,
  alcanceBala: 900,      // ms até a bala sumir
  hpMax: 5,             // segmentos da barra de HP: 5 danos = derrota
  invencivel: 1300,      // ms piscando depois de tomar dano
  // ao cair num buraco: volta num lugar com chão firme e cai do alto
  retornoAltura: 64,     // px acima do chão onde ele reaparece (4 tiles)
  retornoMargem: 40,     // precisa ter chão até esta distância para os dois lados (px)
  retornoTravado: 600,   // ms sem controle depois de reaparecer (tecla segurada não joga ele no buraco de novo)
};

// Sprite do protagonista (desenho em tools/arte_protagonista.py). Medidas em px dentro do quadro.
export const SPRITE_JOGADOR = {
  largura: 32,
  altura: 48,
  // corpo de física: tronco e pernas, sem a pistola; offsetX vale para ele virado para a direita
  corpo: { largura: 12, altura: 41, offsetX: 8, offsetY: 7 },
  // ponta da pistola em relação ao pé do personagem (origem 0.5, 1), virado para a direita
  ponteira: { x: 14, y: -36 },
  // quadros da folha: 0-3 parado, 4-11 correndo, 12 pulo subindo, 13 pulo caindo, 14 dano
  quadros: { parado: [0, 3], correndo: [4, 11], puloSobe: 12, puloCai: 13, dano: 14 },
};

// Sprite do flamingo (desenho em tools/arte_flamingo.py). O corpo de física cobre corpo, pescoço e
// cabeça, para o tiro (36 px acima do chão) acertar. offsetX vale para ele virado para a direita.
export const SPRITE_FLAMINGO = {
  largura: 30,
  altura: 44,
  corpo: { largura: 14, altura: 41, offsetX: 7, offsetY: 3 },
  quadros: 4,
};

// Inimigos do caminho (além do flamingo). Desenhos em tools/arte_inimigos.py.
export const INIMIGOS = {
  margemArena: 32,       // inimigos do caminho viram antes de chegar a esta distância da arena (px)
  gaivota: {
    vida: 2,
    velocidade: 95,       // px/s voando na horizontal
    alcance: 300,         // começa a atacar quando o jogador está a esta distância (px)
    rasante: 220,         // distância horizontal (px) que o rasante leva para descer e subir de novo
    alturaRasante: 38,    // no ponto mais baixo do rasante fica a esta altura do chão (altura do tiro)
  },
  bola: {
    vida: 1,
    velocidade: 85,       // px/s rolando em direção ao jogador
    quique: -330,         // velocidade do quique (~60 px de altura)
  },
};

export const PROF = {
  ceu: 0,
  sol: 1,
  predios: 2,
  coqueirosLonge: 3,
  coqueirosPerto: 4,
  suportes: 4.5,         // postes de ferro dos toldos: atrás dos toldos, do chão e do jogador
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
