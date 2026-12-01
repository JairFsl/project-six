# Dia do Aluguel

Minigame de plataforma para navegador (Phaser 4 + Vite). Cobre o aluguel dos 6 inquilinos.

## Rodar
```bash
npm install
npm run dev      # abre em http://localhost:5173 (e mostra o endereço para testar no celular)
npm run build    # gera a pasta dist/ para publicar
npm run arte     # regenera os PNGs (precisa de Python 3 + Pillow: pip install pillow)
```

## Controles
- Computador: A D (ou ← →) andar, W (ou ↑) pular, botão esquerdo do mouse (ou C) atirar
  (segure para tiro contínuo), ESC pausa.
- Celular (em pé ou deitado): botões no rodapé da tela (◀ ▶ à esquerda, TIRO ▲ à direita), com
  multitoque; botão de pause no topo do jogo.
- Para testar no celular: `npm run dev` e abra o endereço "Network" que aparece no terminal
  (celular na mesma rede Wi-Fi).
- No pause: reiniciar a fase e trocar o idioma (português / inglês).

Veja `CLAUDE.md` (regras do projeto) e `PROXIMOS_PASSOS.md` (o que pedir ao Claude Code em seguida).
