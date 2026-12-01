// Dados das fases. Cada mapa é um array de strings (17 linhas x N colunas, tile de 16px).
// Legenda:
//   #  chão              =  plataforma (toldo, atravessável por baixo)
//   $  dinheiro          H  coração (recupera 1 vida)
//   F  flamingo          P  início do jogador
//   A  começo da arena do chefe (só a coluna importa)
//   B  coluna onde o chefe aparece

export const FASES = [
  {
    nome: 'FASE 1',
    titulo: 'O CALOTEIRO DO 101',
    chefe: 'durval',
    nomeChefe: 'SEU DURVAL',
    descricaoChefe: 'DEVE 3 MESES DE ALUGUEL',
    placaArena: 'APTO 101',
    aluguel: 1200,
    mapa: [
      '                                                                                                              A                             ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                                                                                                            ',
      '                                                        $$H$$                                                                               ',
      '                                                        =====                                                                               ',
      '                             $$$$                                                    $$$$$                                                  ',
      '                      $     ======        $$       $ $                  $$           =====          $              ====            ====     ',
      '                     $ $                 $  $     =====                $  $                        $ $                                      ',
      '  P     $$$$$                       F                           F $$$$          F           F $$$       $$$                           B     ',
      '                                                                                                                                            ',
      '#####################   #################    ##########################    ########################   ######################################',
      '#####################   #################    ##########################    ########################   ######################################'
    ],
  },
];
