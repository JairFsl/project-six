import { TEXTOS } from '../config/textos.js';

const CHAVE_SALVA = 'dia-do-aluguel:idioma';
const IDIOMAS = ['pt', 'en'];

let atual = lerSalvo() ?? 'pt';

// Idioma salvo no navegador ('pt' ou 'en'), ou null se não houver ou o armazenamento estiver bloqueado.
function lerSalvo() {
  try {
    const v = localStorage.getItem(CHAVE_SALVA);
    return IDIOMAS.includes(v) ? v : null;
  } catch {
    return null;
  }
}

// Troca o idioma, salva no navegador (quando o armazenamento deixa) e avisa as cenas com o
// evento `idioma:mudou`.
export function mudarIdioma(novo, game = null) {
  if (!IDIOMAS.includes(novo) || novo === atual) return;
  atual = novo;
  try {
    localStorage.setItem(CHAVE_SALVA, novo);
  } catch {}
  aplicarNoHtml();
  game?.events.emit('idioma:mudou', novo);
}

// Passa para o próximo idioma da lista.
export function alternarIdioma(game = null) {
  mudarIdioma(IDIOMAS[(IDIOMAS.indexOf(atual) + 1) % IDIOMAS.length], game);
}

// Texto da interface pela chave (config/textos.js), com o português como reserva.
export function t(chave) {
  const texto = TEXTOS[atual][chave] ?? TEXTOS.pt[chave];
  if (texto === undefined) {
    console.warn(`[idioma] texto sem tradução: ${chave}`);
    return chave;
  }
  return texto;
}

// Texto de dado no formato { pt, en } (fases e chefes); string simples passa direto.
export function tr(valor) {
  if (valor && typeof valor === 'object') return valor[atual] ?? valor.pt;
  return valor;
}

// Valor em reais: "R$ 1.250" em português, "R$ 1,250" em inglês.
export function formatarDinheiro(valor) {
  return `R$ ${valor.toLocaleString(atual === 'pt' ? 'pt-BR' : 'en-US')}`;
}

// Atualiza o atributo lang da página.
export function aplicarNoHtml() {
  document.documentElement.lang = atual === 'pt' ? 'pt-BR' : 'en';
}
