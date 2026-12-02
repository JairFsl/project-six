// Textos da interface nos dois idiomas do jogo (pt = português do Brasil, en = inglês).
// Use `t('chave')` de `src/i18n/idioma.js` para ler. Textos de fase ficam em `levels.js`
// e falas de chefe ficam no arquivo do chefe, sempre no formato { pt: '...', en: '...' }.

export const TEXTOS = {
  pt: {
    'boot.carregando': 'CARREGANDO...',

    'menu.titulo': 'DIA DO\nALUGUEL',
    'menu.sub1': 'COBRE O ALUGUEL DOS 6 INQUILINOS',
    'menu.comecarToque': 'TOQUE PARA COMEÇAR',
    'menu.comecarTeclado': 'APERTE QUALQUER TECLA PARA COMEÇAR',
    'menu.andar': 'ANDAR',
    'menu.pular': 'PULAR',
    'menu.atirar': 'ATIRAR',
    'menu.pausar': 'PAUSAR',

    'hud.tiro': 'TIRO',
    'hud.pulo': 'PULO',

    'fase.vida': '+1 HP',
    'fase.aluguelRecebido': 'ALUGUEL RECEBIDO!',
    'chefe.derrotado': 'TÁ BOM, TÁ BOM!\nTOMA ESSE ALUGUEL!',

    'pausa.titulo': 'PAUSADO',
    'pausa.continuar': 'CONTINUAR',
    'pausa.reiniciar': 'REINICIAR A FASE',
    'pausa.idioma': 'IDIOMA: PORTUGUÊS',
    'pausa.dica': 'ESC VOLTA AO JOGO',

    'resultado.continua': 'CONTINUA...',
    'resultado.devendo': 'OS OUTROS INQUILINOS AINDA ESTÃO DEVENDO.',
    'resultado.total': 'TOTAL ARRECADADO',
    'resultado.jogarDeNovo': 'JOGAR DE NOVO',
    'resultado.menu': 'MENU',
    'resultado.perdeu': 'O INQUILINO\nVENCEU...',
    'resultado.atrasado': 'E O ALUGUEL CONTINUA ATRASADO.',
    'resultado.tentar': 'TENTAR DE NOVO',
  },

  en: {
    'boot.carregando': 'LOADING...',

    'menu.titulo': 'RENT\nDAY',
    'menu.sub1': 'COLLECT THE RENT FROM ALL 6 TENANTS',
    'menu.comecarToque': 'TAP TO START',
    'menu.comecarTeclado': 'PRESS ANY KEY TO START',
    'menu.andar': 'MOVE',
    'menu.pular': 'JUMP',
    'menu.atirar': 'SHOOT',
    'menu.pausar': 'PAUSE',

    'hud.tiro': 'SHOOT',
    'hud.pulo': 'JUMP',

    'fase.vida': '+1 HP',
    'fase.aluguelRecebido': 'RENT COLLECTED!',
    'chefe.derrotado': 'FINE, FINE!\nTAKE YOUR RENT!',

    'pausa.titulo': 'PAUSED',
    'pausa.continuar': 'RESUME',
    'pausa.reiniciar': 'RESTART LEVEL',
    'pausa.idioma': 'LANGUAGE: ENGLISH',
    'pausa.dica': 'ESC TO RESUME',

    'resultado.continua': 'TO BE CONTINUED...',
    'resultado.devendo': 'THE OTHER TENANTS STILL OWE YOU RENT.',
    'resultado.total': 'TOTAL COLLECTED',
    'resultado.jogarDeNovo': 'PLAY AGAIN',
    'resultado.menu': 'MENU',
    'resultado.perdeu': 'THE TENANT\nWON...',
    'resultado.atrasado': 'AND THE RENT IS STILL LATE.',
    'resultado.tentar': 'TRY AGAIN',
  },
};
