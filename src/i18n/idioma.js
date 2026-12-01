import { TEXTOS } from '../config/textos.js';

// Idioma do jogo: 'pt' (padrão) ou 'en'. A escolha fica salva no navegador.
// Ao trocar, emite `idioma:mudou` em game.events para as cenas atualizarem os textos na tela.
const CHAVE_SALVA = 'dia-do-aluguel:idioma';
export const IDIOMAS = ['pt', 'en'];

let atual = lerSalvo() ?? 'pt';

function lerSalvo() {
  try {
    const v = localStorage.getItem(CHAVE_SALVA);
    return IDIOMAS.includes(v) ? v : null;
  } catch {
    return null; // navegação privada ou armazenamento bloqueado
  }
}

export function idioma() {
  return atual;
}

export function mudarIdioma(novo, game = null) {
  if (!IDIOMAS.includes(novo) || novo === atual) return;
  atual = novo;
  try {
    localStorage.setItem(CHAVE_SALVA, novo);
  } catch { /* sem armazenamento: vale só nesta sessão */ }
  aplicarNoHtml();
  game?.events.emit('idioma:mudou', novo);
}

export function alternarIdioma(game = null) {
  mudarIdioma(IDIOMAS[(IDIOMAS.indexOf(atual) + 1) % IDIOMAS.length], game);
}

// Texto da interface pela chave (ver config/textos.js)
export function t(chave) {
  const texto = TEXTOS[atual][chave] ?? TEXTOS.pt[chave];
  if (texto === undefined) {
    console.warn(`[idioma] texto sem tradução: ${chave}`);
    return chave;
  }
  return texto;
}

// Texto de dado ({ pt, en }) vindo de levels.js ou de um chefe; string simples passa direto
export function tr(valor) {
  if (valor && typeof valor === 'object') return valor[atual] ?? valor.pt;
  return valor;
}

// "R$ 1.250" em português, "R$ 1,250" em inglês
export function formatarDinheiro(valor) {
  return `R$ ${valor.toLocaleString(atual === 'pt' ? 'pt-BR' : 'en-US')}`;
}

// Textos que ficam fora do canvas (aviso "gire o celular" e o lang da página)
export function aplicarNoHtml() {
  document.documentElement.lang = atual === 'pt' ? 'pt-BR' : 'en';
  const gire = document.getElementById('gire');
  if (gire) gire.innerHTML = t('html.gire');
}
