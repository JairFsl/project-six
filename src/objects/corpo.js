// Vira um sprite desenhado para a direita: espelha o desenho e leva junto o corpo de física
// (offset espelhado dentro do quadro). `corpo` = { largura, offsetX, offsetY }.
export function virarCorpo(sprite, direcao, corpo, larguraQuadro) {
  sprite.direcao = direcao;
  sprite.setFlipX(direcao < 0);
  const offsetX = direcao > 0 ? corpo.offsetX : larguraQuadro - corpo.offsetX - corpo.largura;
  sprite.body.setOffset(offsetX, corpo.offsetY);
}
