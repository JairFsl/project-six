# Dia do Aluguel

![Menu inicial do Dia do Aluguel com a demonstração dos controles](docs/menu_inicial.gif)

Minigame de plataforma 2D para navegador, em pixel art 16 bits, com humor. Você é o cobrador e
precisa receber o aluguel dos inquilinos atrasados num calçadão ao pôr do sol: atravesse cada
fase desviando de flamingos, gaivotas, patinetes e jacarés, pegue o dinheiro pelo caminho e
enfrente o inquilino no fim.

- **3 fases**: Seu Durval (apto 101), Dona Neide (apto 202) e a vizinha Candy (apto 303), que
  antes da luta final faz uma proposta... escolha bem.
- Português e inglês, teclado, mouse e toque (celular em pé ou deitado).

## Jogar na web
**https://diadoaluguel.pages.dev**

## Controles
- **Computador:** A D (ou ← →) andar, W (ou ↑) pular (segure para ir mais alto), botão esquerdo
  do mouse (ou C) atirar (segure para tiro contínuo), ESC pausa.
- **Celular:** botões no rodapé da tela (◀ ▶ à esquerda, TIRO e ▲ à direita), com multitoque;
  pause no topo do jogo.
- **Pause:** continuar, reiniciar a fase, voltar ao menu inicial, trocar o idioma e compartilhar.

## Rodar localmente
Requer Node.js com Corepack e o gerenciador **pnpm** (a versão fica fixada em `packageManager`
no `package.json`).
```bash
pnpm install
pnpm dev         # abre em http://localhost:5173 e mostra o endereço "Network" para o celular
pnpm build       # gera a pasta dist/ (site estático)
pnpm preview     # serve a pasta dist/ para conferir o build
```
- **No celular:** com `pnpm dev` rodando, abra o endereço "Network" do terminal no celular
  conectado à mesma rede Wi-Fi.
- **Ir direto para uma fase:** acrescente `?fase=N` ao endereço (ex.: http://localhost:5173/?fase=3);
  ao começar pelo menu (Enter, Espaço, setas, uma letra, clique ou toque), o jogo começa nela.

## Tecnologia
Phaser 4 (Arcade Physics), Vite e JavaScript (ES modules). Fonte Jersey 10 (licença OFL).
Toda a arte é original.
