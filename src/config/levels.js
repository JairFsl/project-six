// Dados das fases. Cada mapa é um array de strings (23 linhas x N colunas, tile de 16px).
// O calçadão ocupa as linhas 20 a 22 (topo do chão em y = 320; a última linha aparece pela metade).
// A arena do chefe (da coluna A até o fim do mapa) deve ter 40 colunas: uma tela de 640px.
// Legenda:
//   #  chão              =  plataforma (toldo, atravessável por baixo)
//   $  dinheiro          H  coração (recupera 1 vida)
//   F  flamingo          P  início do jogador
//   A  começo da arena do chefe (só a coluna importa)
//   B  coluna onde o chefe aparece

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
];
