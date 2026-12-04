// Resolução base 640x360 (escala exata 2x em 1280x720 e 3x em 1920x1080), tile de 16 px, gravidade
// em px/s² e CHAO_Y = topo do chão na tela (linha 20 do mapa).
export const LARGURA = 640;
export const ALTURA = 360;
export const TILE = 16;
export const GRAVIDADE = 900;
export const CHAO_Y = 320;

// Tamanho do jogo no celular (no computador é sempre LARGURA x ALTURA). A altura continua ALTURA;
// deitado, a largura acompanha o formato da tela até larguraMax (mostra mais cenário dos lados, sem
// faixas vazias); em pé, a largura é larguraRetrato: quanto menor, mais perto fica a câmera.
// Deitado, a câmera da fase também desce para mostrar mais chão, de modo que os botões de toque
// fiquem só em cima do chão: faixaBotoes = altura (px da página) que os botões ocupam no rodapé
// (64 do botão + 12 de margem, ver index.html), folgaBotoes = px do jogo livres entre o topo dos
// botões e o chão, e chaoExtraMax = o máximo que a câmera desce (px do jogo; o céu perde isso).
export const TELA = {
  larguraMax: 848,
  larguraRetrato: 420,
  faixaBotoes: 76,
  folgaBotoes: 10,
  chaoExtraMax: 80,
};

// Endereço público do jogo (usado no botão COMPARTILHAR).
export const SITE = 'https://diadoaluguel.pages.dev';

// Fonte pixelada Jersey 10 (licença OFL): letras grossas e bem distintas, com acentos.
export const FONTE = '"Jersey 10", monospace';

// Tamanhos de texto em px na resolução base.
export const TEXTO = {
  pequeno: 20,
  medio: 36,
  grande: 64,
};

// Linha do topo da HUD: margem até as bordas, centro vertical da linha, largura máxima das duas
// barras laterais (HP do jogador e do chefe) e espaço livre entre cada barra e o centro (pause), em
// px. Em telas estreitas as barras encolhem para caber.
export const HUD = {
  margem: 16,
  linhaY: 16,
  larguraBarra: 200,
  espacoPausa: 24,
};

// Câmera da luta quando a arena não cabe na tela (celular em pé): depois que o chefe aparece na tela,
// a câmera se desloca do jogador na direção dele para mantê-lo na tela, até `limite` px; passou
// disso, volta a centralizar no jogador e só o selo indica o chefe. margemChefe = espaço (px) entre
// o chefe e a borda; suavidade = fração do caminho que o deslocamento anda a cada quadro.
export const CAMERA_LUTA = {
  limite: 170,
  margemChefe: 12,
  suavidade: 0.1,
};

// Selo com o rosto do chefe na borda da tela quando ele está fora dela durante a luta, com uma ponta
// girando em volta apontando para ele: distância do centro do selo até a borda e até o topo (abaixo
// da HUD), distância da ponta ao centro e o tranco dela na direção do chefe (px), duração da
// pulsação e da piscada da ponta (ms) e quanto o selo cresce ao pulsar.
export const SETA_CHEFE = {
  margem: 28,
  topo: 62,
  raio: 11,
  tranco: 4,
  pulso: 380,
  pisca: 190,
  crescer: 0.14,
};

// Valor de cada nota de dinheiro pega no caminho.
export const VALOR_NOTA = 50;

// Tempos (ms) depois de pegar o saco do aluguel: contador da HUD subindo, jogador saindo andando,
// início da próxima fase e, no fim do jogo, duração do abraço até a tela final.
export const VITORIA = {
  contarDinheiro: 900,
  sairAndando: 1100,
  proximaFase: 2600,
  abraco: 2400,
};

// Jogador. Velocidades em px/s (negativo = para cima); coyote, bufferPulo, cadenciaTiro,
// alcanceBala, invencivel, retornoTravado, travadoDano, claraoTiro e piscaInvencivel em ms; hpMax em
// segmentos. Dano: empurrão (empurraoDano, px/s) e controle travado. Retorno do buraco: reaparece
// retornoAltura px acima de um chão firme com retornoMargem px de chão para os dois lados.
export const JOGADOR = {
  velocidade: 125,
  pulo: -380,
  corteDoPulo: -140,
  coyote: 90,
  bufferPulo: 120,
  cadenciaTiro: 140,
  velocidadeBala: 380,
  alcanceBala: 900,
  hpMax: 5,
  invencivel: 1300,
  retornoAltura: 64,
  retornoMargem: 40,
  retornoTravado: 600,
  travadoDano: 220,
  empurraoDano: { x: 140, y: -200 },
  claraoTiro: 50,
  piscaInvencivel: 70,
  puloMorte: -320,
};

// Sprite do protagonista (px no quadro). Corpo de física e ponta da pistola (relativa ao pé)
// valem para ele virado para a direita. Quadros: 0-3 parado, 4-11 correndo, 12-13 pulo, 14 dano.
export const SPRITE_JOGADOR = {
  largura: 32,
  altura: 48,
  corpo: { largura: 12, altura: 41, offsetX: 8, offsetY: 7 },
  ponteira: { x: 14, y: -36 },
  quadros: { parado: [0, 3], correndo: [4, 11], puloSobe: 12, puloCai: 13, dano: 14 },
};

// Sprite do flamingo. O corpo cobre corpo, pescoço e cabeça para o tiro (36 px do chão) acertar.
export const SPRITE_FLAMINGO = {
  largura: 30,
  altura: 44,
  corpo: { largura: 14, altura: 41, offsetX: 7, offsetY: 3 },
  quadros: 4,
};

// Inimigos do caminho. Distâncias em px, velocidades em px/s (quique negativo = para cima),
// danoNoBuraco em segmentos. margemArena: distância da arena em que eles viram de volta.
export const INIMIGOS = {
  margemArena: 32,
  flamingo: {
    vida: 3,
    velocidade: 35,
  },
  gaivota: {
    vida: 2,
    velocidade: 95,
    alcance: 300,
    rasante: 220,
    alturaRasante: 38,
  },
  bola: {
    vida: 1,
    velocidade: 85,
    quique: -330,
  },
  patinete: {
    vida: 2,
    velocidade: 50,
  },
  jacare: {
    distanciaBoca: 90,
    velocidadeFuga: 130,
    danoNoBuraco: 2,
  },
};

// Sprite da pessoa de patinete (o corpo cobre a pessoa, para o tiro acertar o tronco).
export const SPRITE_PATINETE = {
  largura: 40,
  altura: 52,
  corpo: { largura: 16, altura: 44, offsetX: 9, offsetY: 7 },
};

// Sprite do jacaré: corpo deitado e empinado (cabeça na altura do tiro). Quadros: 0-1 deitado,
// 2 empinado de boca aberta, 3 escondido no buraco.
export const SPRITE_JACARE = {
  largura: 48,
  altura: 44,
  deitado: { largura: 34, altura: 12, offsetX: 7, offsetY: 31 },
  empinado: { largura: 24, altura: 41, offsetX: 22, offsetY: 2 },
};

// Carros da fase 3 (`C` sedã, `c` compacto; `K`/`k` os mesmos no fundo). capo e teto em px a partir
// do chão; cabine = faixa do teto onde dá para pisar, a partir da esquerda do desenho virado para a direita.
export const CARROS = {
  C: { textura: 'carro_seda', largura: 80, capo: 23, teto: 35, cabine: [26, 52] },
  c: { textura: 'carro_compacto', largura: 64, capo: 25, teto: 37, cabine: [16, 46] },
};

// Tom aplicado nos carros de fundo (mais escuros, "atrás").
export const COR_CARRO_FUNDO = 0xb49ccc;

// Cenário da fase: largura (px) de cada RenderTexture com as peças paradas e cores da água dos buracos.
export const MAPA = {
  larguraPedaco: 1024,
  corAgua: 0x1b6f8a,
  corMarola: 0x7ff0e6,
};

// Chefes: danoTiro = dano de cada tiro do jogador; ritmo = multiplica todos os tempos do chefe
// (preparo dos ataques, intervalos, sombras de aviso e pausas: 1.3 = 30% mais lento);
// velocidadeChao = multiplica a velocidade do que corre pelo chão (coco, ondas, gato, beijos do
// abraço e o salto da Candy); vida e pausa entre ataques (ms) normal e bravo (fase2). arremesso:
// objetos lançados em arco voam `tempo` vezes mais devagar, com `gravidade` (fração da gravidade do
// mundo) para o arco não subir demais. chuva: distância mínima entre os lugares onde caem (px),
// intervalo entre eles (ms), aviso extra da sombra (ms), velocidade inicial da queda (px/s),
// gravidade da queda (fração da gravidade do mundo) e a sombra de aviso da chuva (largura =
// multiplica a largura de cada chefe, altura em px; sem piscar, ela cresce de `inicio` até o tamanho cheio no
// instante em que o objeto toca o chão).
export const CHEFE = {
  danoTiro: 1.5,
  ritmo: 1.3,
  velocidadeChao: 0.85,
  durval: { vida: 80, pausas: { fase1: 1000, fase2: 640 } },
  neide: { vida: 90, pausas: { fase1: 960, fase2: 600 } },
  candy: { vida: 100, pausas: { fase1: 960, fase2: 600 } },
  arremesso: { tempo: 1.55, gravidade: 0.5 },
  chuva: {
    espaco: 64,
    intervalo: 220,
    avisoExtra: 350,
    queda: 80,
    gravidade: 0.4,
    sombra: { largura: 1.6, altura: 11, opacidade: 0.85, inicio: 0.25 },
  },
};

// Presidiária do fim do jogo: velocidade correndo (px/s), preparo do chute e tempo até comemorar (ms).
export const PRESIDIARIA = {
  velocidade: 300,
  preparoChute: 260,
  comemorar: 650,
};

// Telas: tempo (ms) em que a escolha da Candy ignora teclas logo ao abrir; tempo (ms) que a tela
// "FIM" fica aberta antes de voltar sozinha para o menu; no porão, distância (px) do centro em que
// a presidiária fica toda iluminada; quando o chefe não cabe na tela (celular em pé), duração
// (ms) da câmera indo até ele na chegada e voltando ao jogador depois da fala inicial; e, no menu do
// celular em pé, o celular da dica: tempo (ms) girando e parado em cada posição.
export const CENAS = {
  esperaEscolha: 350,
  fimAteMenu: 2000,
  luzPorao: 70,
  cameraAteChefe: 700,
  cameraDeVolta: 600,
  celularGirando: 700,
  celularParado: 600,
};

// Profundidades de desenho (maior = na frente).
export const PROF = {
  ceu: 0,
  sol: 1,
  predios: 2,
  coqueirosLonge: 3,
  coqueirosPerto: 4,
  suportes: 4.5,
  carrosFundo: 4.6,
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
