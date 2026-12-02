import Phaser from 'phaser';
import { SITE, FONTE, TEXTO, PROF, LARGURA } from '../config/constants.js';
import { t } from '../i18n/idioma.js';

// Compartilha o link do jogo. No celular abre a janela de compartilhar do aparelho (Web Share API);
// no computador copia a mensagem com o link e mostra um aviso na tela, em (x, y).
export async function compartilhar(cena, x, y) {
  const dados = { title: t('compartilhar.titulo'), text: t('compartilhar.texto'), url: SITE };
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share(dados);
    } catch {}
    return;
  }
  let aviso = t('compartilhar.copiado');
  try {
    await navigator.clipboard.writeText(`${dados.text} ${SITE}`);
  } catch {
    aviso = `${t('compartilhar.falhou')} ${SITE}`;
  }
  if (!cena.sys.isActive()) return;
  const txt = cena.add
    .text(x, y, aviso, { fontFamily: FONTE, fontSize: `${TEXTO.pequeno}px`, color: '#8be38b', stroke: '#2b1654', strokeThickness: 4 })
    .setOrigin(0.5)
    .setDepth(PROF.texto + 1);
  txt.x = Phaser.Math.Clamp(x, txt.width / 2 + 8, LARGURA - txt.width / 2 - 8);
  cena.tweens.add({ targets: txt, alpha: 0, delay: 1500, duration: 400, onComplete: () => txt.destroy() });
}
