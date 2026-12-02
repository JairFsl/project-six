// Dados das fases. Cada mapa é um array de strings (23 linhas x N colunas, tile de 16px).
// O calçadão ocupa as linhas 20 a 22 (topo do chão em y = 320; a última linha aparece pela metade).
// A arena do chefe (da coluna A até o fim do mapa) deve ter 40 colunas: uma tela de 640px.
// Legenda:
//   #  chão              =  plataforma (toldo ou guarda-sol, atravessável por baixo)
//   $  dinheiro          H  coração (recupera 1 vida)
//   F  flamingo          P  início do jogador
//   G  gaivota (voa; pôr na altura em que ela fica pairando)
//   O  bola de praia (cai no chão e espera aparecer na tela)
//   A  começo da arena do chefe (só a coluna importa)
//   B  coluna onde o chefe aparece

// Tipos de chão (`#`). Cada fase escolhe um com `chao` (padrão: calçadão).
// topo = quadros da linha de cima do chão; meio = quadros de baixo. Com vários quadros, a fase
// mistura as variações para o chão não parecer repetido.
// Plataformas (`=`): cada fase escolhe com `plataforma`: 'toldo' (padrão, com postes de ferro nas
// pontas) ou 'guardaSol' (copa listrada com haste única no centro). A colisão é a mesma.
export const CHAOS = {
  calcadao: { textura: 'tiles', topo: [0], meio: [1] },
  areia: { textura: 'tiles_areia', topo: [0, 1, 2, 3], meio: [4, 5, 6, 7] },
};

export const FASES = [
  {
    // textos exibidos na tela: { pt, en } (lidos com tr() de src/i18n/idioma.js)
    nome: { pt: 'FASE 1', en: 'LEVEL 1' },
    titulo: { pt: 'O CALOTEIRO DO 101', en: 'THE DEADBEAT IN 101' },
    chefe: 'durval',
    nomeChefe: { pt: 'SEU DURVAL', en: 'MR. DURVAL' },
    descricaoChefe: { pt: 'DEVE 3 MESES DE ALUGUEL', en: 'OWES 3 MONTHS OF RENT' },
    placaArena: { pt: 'APTO 101', en: 'APT 101' },
    aluguel: 1200,
    mapa: [
      '                                                                                                                                                   A                                       ',
      '                                                                                                                                                                                           ',
      '                                                                                                                                                                                           ',
      '                                                                                                                                                                                           ',
      '                                                                                                                                                                                           ',
      '                                                                                                                                                                                           ',
      '                                                                                                                                                                                           ',
      '                                                                                                                                                                                           ',
      '                                                                                                                                                                                           ',
      '                                                                                                                                                                                           ',
      '                                                                                                                                                                                           ',
      '                                                                                                                                                                                           ',
      '                                                                                                                                                                                           ',
      '                                                                            $$H$$                                                                                                          ',
      '                                                                           ======                                                                                                          ',
      '                                       $$$$                                                                       $$$$$                                                                    ',
      '                             $       ========           $$          $ $                         $$               =======             $                    =====                =====       ',
      '                            $ $                        $  $        ======                      $  $                                 $ $                                                    ',
      '   P       $$$$$                                F                                    F  $$$$               F               F $$$           $$$                                       B     ',
      '                                                                                                                                                                                           ',
      '############################    #######################     ###################################     ################################    ###################################################',
      '############################    #######################     ###################################     ################################    ###################################################',
      '############################    #######################     ###################################     ################################    ###################################################'
    ],
  },
  {
    // Fase 2: curta (110 colunas de caminho), buracos de até 6 tiles com toldo de apoio e escadinhas;
    // inimigos: 3 flamingos, 2 gaivotas e 3 bolas de praia.
    nome: { pt: 'FASE 2', en: 'LEVEL 2' },
    titulo: { pt: 'A FOFOQUEIRA DO 202', en: 'THE GOSSIP IN 202' },
    chefe: 'neide',
    chao: 'areia', // fase 2 é na praia
    plataforma: 'guardaSol', // plataformas `=` viram guarda-sóis
    nomeChefe: { pt: 'DONA NEIDE', en: 'MRS. NEIDE' },
    descricaoChefe: { pt: 'DEVE 4 MESES DE ALUGUEL', en: 'OWES 4 MONTHS OF RENT' },
    placaArena: { pt: 'APTO 202', en: 'APT 202' },
    aluguel: 1500,
    mapa: [
      '                                                                                                              A                                       ',
      '                                                                                                                                                      ',
      '                                                                                                                                                      ',
      '                                                                                                                                                      ',
      '                                                                                                                                                      ',
      '                                                                                                                                                      ',
      '                                                                                                                                                      ',
      '                                                                                                                                                      ',
      '                                                                                                                                                      ',
      '                                                                                                                                                      ',
      '                                                                                                                                                      ',
      '                                                                                                                                                      ',
      '                                      $$$H                  $$$                             G                                                         ',
      '                                     =====        G        =====                                                                                      ',
      '                                                                                                                                                      ',
      '                      $        $$$$                  $$$$                    $$$$          $                                                          ',
      '                     $ $      ======        $$$     ======        $$$$      ======        $ $                       =====                  =====      ',
      '                                            ===                   ====                                                                                ',
      '   P   $$$$$  F                         O                 F                         O             $$F$$ O                                      B      ',
      '                                                                                                                                                      ',
      '#####################    ##################     #################      ##################     ########################################################',
      '#####################    ##################     #################      ##################     ########################################################',
      '#####################    ##################     #################      ##################     ########################################################'
    ],
  },
];
