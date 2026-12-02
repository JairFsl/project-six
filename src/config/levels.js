// Fases do jogo. Cada mapa tem 23 linhas de tiles 16x16 (chão nas linhas 20 a 22) e termina na
// arena do chefe, com 40 colunas a partir da coluna `A`.
// Legenda:
//   #  chão (tipo em `chao`)   =  plataforma atravessável por baixo (`plataforma`: 'toldo' ou 'guardaSol')
//   $  dinheiro                H  item de cura
//   F  flamingo                G  gaivota (na altura em que fica pairando)
//   O  bola de praia           S  pessoa de patinete elétrico
//   J  jacaré (na beira de um buraco)
//   C  carro sedã (5 tiles)    c  carro compacto (4 tiles): linha logo acima do chão, coluna = lado esquerdo
//   K  k  os mesmos carros no fundo (só cenário)
//   P  início do jogador       A  começo da arena          B  coluna onde o chefe aparece

// Tipos de chão (`chao` em cada fase): quadros do topo e do meio, misturados para variar.
export const CHAOS = {
  calcadao: { textura: 'tiles', topo: [0], meio: [1] },
  areia: { textura: 'tiles_areia', topo: [0, 1, 2, 3], meio: [4, 5, 6, 7] },
  asfalto: { textura: 'tiles_asfalto', topo: [0, 1, 2, 3], meio: [4, 5, 6, 7] },
};

export const FASES = [
  {
    // Fase 1: calçadão com toldos e flamingos; chefe Seu Durval.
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
    // Fase 2: praia com guarda-sóis, flamingos, gaivotas e bolas de praia; chefe Dona Neide.
    nome: { pt: 'FASE 2', en: 'LEVEL 2' },
    titulo: { pt: 'A FOFOQUEIRA DO 202', en: 'THE GOSSIP IN 202' },
    chefe: 'neide',
    chao: 'areia',
    plataforma: 'guardaSol',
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
  {
    // Fase 3 (final): rua com carros, patinetes e jacarés; chefe Candy, com a escolha da pia.
    nome: { pt: 'FASE 3', en: 'LEVEL 3' },
    titulo: { pt: 'A VIZINHA APAIXONADA', en: 'THE NEIGHBOR IN LOVE' },
    chefe: 'candy',
    fimDeJogo: true,
    escolhaPia: true,
    chao: 'asfalto',
    nomeChefe: { pt: 'CANDY', en: 'CANDY' },
    descricaoChefe: { pt: 'APAIXONADA POR VOCÊ', en: 'IN LOVE WITH YOU' },
    placaArena: { pt: 'APTO 303', en: 'APT 303' },
    aluguel: 2000,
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
      '                                                                                                                                                      ',
      '                                                            H                                                                                         ',
      '                                                                                                                                                      ',
      '                                                   $$                                                                                                 ',
      '             $$         $$      $$$               $  $             $$       $$       $$$                                                              ',
      '                       $  $                                                $  $                                                                       ',
      '   P $$$$          S J                  S      J                S        J                  S     $$$$                                         B      ',
      '            k                  C           k              C       k                 C          k                                                      ',
      '#######################    ######################     #####################    #######################################################################',
      '#######################    ######################     #####################    #######################################################################',
      '#######################    ######################     #####################    #######################################################################',
    ],
  },
];
