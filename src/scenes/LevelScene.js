import Phaser from 'phaser';
import { ALTURA, LARGURA, TILE, JOGADOR, PROF, FONTE, TEXTO, VALOR_NOTA, VITORIA, INIMIGOS, CARROS, COR_CARRO_FUNDO, SPRITE_JOGADOR, MAPA, CHEFE, TELA, SETA_CHEFE, CENAS, CAMERA_LUTA } from '../config/constants.js';
import { FASES, CHAOS } from '../config/levels.js';
import Controls from '../input/Controls.js';
import Cenario from '../objects/Cenario.js';
import Player from '../objects/Player.js';
import Flamingo from '../objects/Flamingo.js';
import Gaivota from '../objects/Gaivota.js';
import BolaPraia from '../objects/BolaPraia.js';
import Patinete from '../objects/Patinete.js';
import Jacare from '../objects/Jacare.js';
import Durval from '../objects/bosses/Durval.js';
import Neide from '../objects/bosses/Neide.js';
import Candy from '../objects/bosses/Candy.js';
import Presidiaria from '../objects/Presidiaria.js';
import { fumaca, textoFlutuante, piscarBranco } from '../objects/efeitos.js';
import { t, tr, formatarDinheiro } from '../i18n/idioma.js';
import { aoMudarLargura, chaoExtra } from './tela.js';

const CHEFES = { durval: Durval, neide: Neide, candy: Candy };

// Quadro de cada chefe na folha selo_chefe (rosto no selo de chefe fora da tela).
const SELO_CHEFE = { durval: 0, neide: 1, candy: 2 };

// Colunas de chão a mais depois do fim do mapa e linhas a mais embaixo dele (só cenário), para a
// tela larga e a câmera mais baixa do celular deitado não mostrarem o vazio.
const COLUNAS_EXTRAS = Math.ceil((TELA.larguraMax - LARGURA) / 2 / TILE) + 2;
const FUNDO_MAX = ALTURA + TELA.chaoExtraMax;

// Fase jogável: monta o mapa a partir de `levels.js`, roda o trecho de plataforma, a arena do chefe,
// a vitória (ou o fim do jogo) e a derrota. HP e dinheiro chegam pelos dados de `init`.
export default class LevelScene extends Phaser.Scene {
  constructor() {
    super('Level');
  }

  init(dados) {
    this.indiceFase = dados.fase ?? 0;
    this.dados = FASES[this.indiceFase];
    this.colunasMapa = this.dados.mapa[0].length;
    this.mapa = this.dados.mapa.map((linha) => linha + (linha.at(-1) === '#' ? '#' : ' ').repeat(COLUNAS_EXTRAS));
    const ultima = this.mapa.at(-1).replace(/[^#]/g, ' ');
    while (this.mapa.length * TILE < FUNDO_MAX) this.mapa.push(ultima);
    this.linhas = this.mapa.length;
    this.colunas = this.mapa[0].length;
    this.arenaAtiva = false;
    this.acabou = false;
    this.dinheiro = this.registry.get('dinheiroInicioFase') ?? 0;
    this.vidaInicial = dados.vida ?? JOGADOR.hpMax;
    this.chegando = !!dados.chegando;
    this.direto = dados.direto ?? null;
    this.chefe = null;
    this.chefeAterrissou = false;
    this.arenaEnquadrada = false;
    this.mostrandoChefe = false;
    this.mantendoChefe = false;
    this.desvioCamera = 0;
  }

  create() {
    const larguraMundo = this.colunasMapa * TILE;
    this.physics.world.setBounds(0, 0, larguraMundo, ALTURA + 200);
    this.physics.world.setBoundsCollision(true, true, false, false);

    this.cenario = new Cenario(this);
    this.controles = new Controls(this);

    this.solidos = this.physics.add.staticGroup();
    this.plataformas = this.physics.add.staticGroup();
    this.notas = this.physics.add.group({ allowGravity: false });
    this.coracoes = this.physics.add.group({ allowGravity: false });
    this.inimigos = this.physics.add.group();
    this.projeteis = this.physics.add.group();
    this.balas = this.physics.add.group({ allowGravity: false, maxSize: 40 });

    this.montarMapa();
    this.criarJogador();

    const cam = this.cameras.main;
    this.descerChao();
    cam.startFollow(this.jogador, true, 0.15, 0.15, 0, 27);
    cam.setDeadzone(54, 80);
    cam.fadeIn(300, 43, 22, 84);

    this.criarColisoes();
    this.criarSetaChefe();
    aoMudarLargura(this, (largura) => {
      this.cenario.redimensionar(largura);
      this.descerChao();
    });
    this.scene.launch('UI', { fase: this.dados, vida: this.jogador.vida, dinheiro: this.dinheiro });

    if (!this.direto) {
      this.time.delayedCall(350, () =>
        this.game.events.emit('hud:aviso', `${tr(this.dados.nome)}\n${tr(this.dados.titulo)}`, 1800));
    }

    this.input.keyboard.on('keydown-ESC', () => this.pausar());
    this.input.keyboard.on('keydown-P', () => this.pausar());
    this.game.events.on('jogo:pausar', this.pausar, this);
    this.game.events.on('idioma:mudou', this.atualizarTextos, this);

    this.events.once('shutdown', () => {
      this.game.events.off('jogo:pausar', this.pausar, this);
      this.game.events.off('idioma:mudou', this.atualizarTextos, this);
      this.game.events.off('jogo:escolha');
      this.scene.stop('UI');
    });
  }

  // Câmera da fase: no celular deitado ela desce `chaoExtra` px (mais chão embaixo, menos céu em
  // cima) para os botões de toque ficarem só sobre o chão. `fundo` = y do mundo na borda de baixo da tela.
  descerChao() {
    this.chaoExtra = chaoExtra(this.game);
    this.fundo = ALTURA + this.chaoExtra;
    this.cenario.descer(this.chaoExtra);
    if (this.arenaEnquadrada) this.enquadrarArena();
    else if (!this.arenaAtiva) this.cameras.main.setBounds(0, this.chaoExtra, this.colunasMapa * TILE, ALTURA);
  }

  // Cria o jogador no início do mapa; vindo da fase anterior, ele entra andando pela esquerda,
  // e no modo `direto: 'arena'` já começa na entrada da arena.
  criarJogador() {
    const inicio = this.inicioJogador;
    const j = new Player(this, inicio.x, inicio.y);
    j.vida = this.vidaInicial;
    if (this.chegando) {
      j.setCollideWorldBounds(false);
      j.body.reset(-24, inicio.y);
      j.andandoSozinho = 1;
    }
    if (this.direto === 'arena') j.body.reset(this.arenaX0 + 56, this.chaoY - 1);
    this.jogador = j;
    this.ultimoLugarSeguro = { x: j.x, y: j.y };
  }

  // Abre o menu de pause (ESC, P ou o botão da HUD) com a fase parada por baixo.
  pausar() {
    if (this.acabou || this.jogador.morto || !this.scene.isActive()) return;
    this.scene.pause();
    this.scene.launch('Pause', { fase: this.indiceFase });
  }

  // Atualiza os textos fixos no mundo quando o idioma muda.
  atualizarTextos() {
    this.textoPlacaArena?.setText(tr(this.dados.placaArena));
  }

  // Caractere do mapa na coluna/linha (espaço fora dos limites).
  celula(col, lin) {
    if (lin < 0 || lin >= this.linhas || col < 0 || col >= this.colunas) return ' ';
    return this.mapa[lin][col];
  }

  // A célula é chão firme (chão ou plataforma)?
  ehChao(col, lin) {
    const c = this.celula(col, lin);
    return c === '#' || c === '=';
  }

  // Lê o mapa e cria chão, plataformas, itens, inimigos, carros, água e a placa da arena.
  montarMapa() {
    this.qtdPatinetes = 0;
    this.qtdCarros = 0;
    this.estaticos = {};
    this.linhaChao = this.linhaDoChao();
    this.chaoY = this.linhaChao * TILE;
    const chao = CHAOS[this.dados.chao ?? 'calcadao'];

    for (let lin = 0; lin < this.linhas; lin++) {
      let inicioTrecho = -1;
      for (let col = 0; col <= this.colunas; col++) {
        const c = this.celula(col, lin);
        const x = col * TILE;
        const y = lin * TILE;

        if (c === '#' && inicioTrecho < 0) inicioTrecho = col;
        if (c !== '#' && inicioTrecho >= 0) {
          const w = (col - inicioTrecho) * TILE;
          this.solidos.add(this.add.zone(inicioTrecho * TILE + w / 2, y + TILE / 2, w, TILE));
          inicioTrecho = -1;
        }
        if (col >= this.colunas) continue;

        switch (c) {
          case '#': {
            const quadros = this.celula(col, lin - 1) !== '#' ? chao.topo : chao.meio;
            this.estatico(x, y, chao.textura, quadros[(col * 7 + lin * 3) % quadros.length], PROF.tiles);
            break;
          }
          case '=':
            this.plataformas.add(this.add.zone(x + TILE / 2, y + 3, TILE, 6));
            break;
          case '$':
            this.criarNota(x + TILE / 2, y + TILE / 2);
            break;
          case 'H': {
            const h = this.coracoes.create(x + TILE / 2, y + TILE / 2, 'coracao', 0).setDepth(PROF.itens);
            this.tweens.add({ targets: h, y: h.y - 3, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
            break;
          }
          case 'F':
            this.adicionarInimigo(new Flamingo(this, x + TILE / 2, y + TILE));
            break;
          case 'G':
            this.adicionarInimigo(new Gaivota(this, x + TILE / 2, y + TILE / 2));
            break;
          case 'O':
            this.adicionarInimigo(new BolaPraia(this, x + TILE / 2, y + TILE / 2));
            break;
          case 'S':
            this.adicionarInimigo(new Patinete(this, x + TILE / 2, y + TILE, this.qtdPatinetes++ % 2));
            break;
          case 'J':
            this.adicionarInimigo(new Jacare(this, x + TILE / 2, y + TILE));
            break;
          case 'C':
          case 'c':
            this.criarCarro(c, col, lin);
            break;
          case 'K':
          case 'k':
            this.criarCarro(c === 'K' ? 'C' : 'c', col, lin, true);
            break;
          case 'P':
            this.inicioJogador = { x: x + TILE / 2, y: y + TILE };
            break;
          case 'A':
            this.arenaX0 = x;
            break;
          case 'B':
            this.chefeX = x + TILE / 2;
            break;
        }
      }
    }
    this.arenaX1 = this.colunasMapa * TILE;
    this.desenharAgua();
    this.desenharPlataformas();
    this.assarEstaticos();
    this.criarPlacaArena();
  }

  // Guarda uma peça de cenário parada (origem no canto de cima) para assarEstaticos().
  estatico(x, y, textura, quadro, prof) {
    const img = this.make.image({ x, y, key: textura, frame: quadro, add: false }).setOrigin(0);
    (this.estaticos[prof] ??= []).push(img);
    return img;
  }

  // Desenha as peças paradas do mapa em poucas RenderTextures (pedaços de MAPA.larguraPedaco px por
  // profundidade), em vez de manter centenas de imagens soltas sendo desenhadas a cada quadro.
  assarEstaticos() {
    const largura = this.colunas * TILE;
    const altura = Math.max(this.linhas * TILE, ALTURA);
    for (const [prof, imagens] of Object.entries(this.estaticos)) {
      const limites = imagens.map((img) => img.getBounds());
      for (let x0 = 0; x0 < largura; x0 += MAPA.larguraPedaco) {
        const w = Math.min(MAPA.larguraPedaco, largura - x0);
        const doPedaco = imagens.filter((_, i) => limites[i].right > x0 && limites[i].left < x0 + w);
        if (doPedaco.length === 0) continue;
        const rt = this.add.renderTexture(x0, 0, w, altura).setOrigin(0).setDepth(Number(prof));
        rt.draw(doPedaco, -x0, 0); // no Phaser 4 o deslocamento é somado à posição de cada objeto
        rt.render();
      }
      for (const img of imagens) img.destroy();
    }
    this.estaticos = {};
  }

  // Placa com o número do apartamento na entrada da arena.
  criarPlacaArena() {
    if (!this.dados.placaArena) return;
    const px = this.arenaX0 - 24;
    this.add.rectangle(px, this.chaoY - 36, 2, 36, 0x3a1450).setOrigin(0.5, 0).setDepth(PROF.tiles);
    this.textoPlacaArena = this.add
      .text(px, this.chaoY - 40, tr(this.dados.placaArena), {
        fontFamily: FONTE, fontSize: `${TEXTO.pequeno}px`, color: '#ffe066', backgroundColor: '#3a1450', padding: { x: 4, y: 4 },
      })
      .setOrigin(0.5, 1)
      .setDepth(PROF.tiles);
  }

  // Carro estacionado (`C` sedã, `c` compacto) com dois corpos sólidos: lataria até o capô e cabine
  // até o teto. Cor e lado variam pela ordem no mapa. Carro de fundo: só o desenho, mais escuro.
  criarCarro(tipo, col, lin, fundo = false) {
    const cfg = CARROS[tipo];
    const n = this.qtdCarros++;
    const virado = n % 3 === 1;
    const cor = (n * 2 + (tipo === 'c' ? 1 : 0)) % 3;
    const x0 = col * TILE;
    const chao = (lin + 1) * TILE;
    const img = this.estatico(x0, chao, cfg.textura, cor, fundo ? PROF.carrosFundo : PROF.tiles).setOrigin(0, 1).setFlipX(virado);
    if (fundo) {
      img.setTint(COR_CARRO_FUNDO);
      return;
    }
    const bloco = (xa, xb, altura) => this.solidos.add(this.add.zone(x0 + (xa + xb) / 2, chao - altura / 2, xb - xa, altura));
    bloco(2, cfg.largura - 2, cfg.capo);
    const [ca, cb] = virado ? [cfg.largura - cfg.cabine[1], cfg.largura - cfg.cabine[0]] : cfg.cabine;
    bloco(ca, cb, cfg.teto);
  }

  // Coloca o inimigo no grupo e só depois ajusta o corpo (o grupo reseta gravidade e velocidade).
  adicionarInimigo(inimigo) {
    this.inimigos.add(inimigo);
    inimigo.prepararCorpo?.();
    return inimigo;
  }

  // Inimigos do caminho não entram na arena: indo para a direita, viram quando a borda do desenho
  // chega a INIMIGOS.margemArena da entrada.
  barradoPelaArena(inimigo) {
    return !!this.arenaX0 && inimigo.direcao > 0
      && inimigo.x + inimigo.displayWidth / 2 >= this.arenaX0 - INIMIGOS.margemArena;
  }

  // Água nos buracos do chão: um retângulo por buraco e uma marola balançando em cada coluna.
  desenharAgua() {
    const y = this.chaoY + 10;
    let col = 0;
    while (col < this.colunas) {
      if (this.celula(col, this.linhaChao) === '#') {
        col += 1;
        continue;
      }
      const inicio = col;
      while (col < this.colunas && this.celula(col, this.linhaChao) !== '#') col += 1;
      this.add.rectangle(inicio * TILE, y, (col - inicio) * TILE, FUNDO_MAX - y, MAPA.corAgua).setOrigin(0).setDepth(PROF.tiles);
      for (let c = inicio; c < col; c++) {
        const marola = this.add.rectangle(c * TILE, y, TILE, 2, MAPA.corMarola).setOrigin(0).setDepth(PROF.tiles);
        this.tweens.add({ targets: marola, y: y + 2, duration: 700 + (c % 3) * 120, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
    }
  }

  // Onde o jogador reaparece depois de cair num buraco: perto do último lugar em que pisou, com chão
  // firme dos dois lados e um pouco acima; se não houver, no chão principal perto da queda.
  pontoDeRetorno(direcaoDaQueda) {
    const { x, y } = this.ultimoLugarSeguro;
    const margem = JOGADOR.retornoMargem;
    const firme = (px, lin) => {
      for (let cx = px - margem; cx <= px + margem; cx += TILE / 2) {
        if (!this.ehChao(Math.floor(cx / TILE), lin)) return false;
      }
      return true;
    };
    const procurar = (lin, alcance) => {
      for (let d = 0; d <= alcance; d += 4) {
        for (const lado of [-direcaoDaQueda, direcaoDaQueda]) {
          const px = x + d * lado;
          if (firme(px, lin)) return { x: px, y: lin * TILE - JOGADOR.retornoAltura };
        }
      }
      return null;
    };
    return procurar(Math.round(y / TILE), TILE * 12)
      ?? procurar(this.linhaChao, this.colunas * TILE)
      ?? { x: this.inicioJogador.x, y: this.inicioJogador.y - JOGADOR.retornoAltura };
  }

  // Desenha cada trecho contínuo de `=` conforme a `plataforma` da fase: toldo com postes de ferro
  // nas pontas ou guarda-sol (cores alternando) com haste no centro. A colisão vem do mapa.
  desenharPlataformas() {
    const guardaSol = this.dados.plataforma === 'guardaSol';
    let n = 0;
    for (let lin = 0; lin < this.linhas; lin++) {
      let col = 0;
      while (col < this.colunas) {
        if (this.celula(col, lin) !== '=') {
          col += 1;
          continue;
        }
        const inicio = col;
        while (this.celula(col, lin) === '=') col += 1;
        const fim = col - 1;
        if (guardaSol) {
          this.criarGuardaSol(inicio, fim, lin, n++ % 3);
        } else {
          for (let c = inicio; c <= fim; c++) this.estatico(c * TILE, lin * TILE, 'toldo', undefined, PROF.tiles);
          for (const c of new Set([inicio, fim])) this.criarSuporte(c, lin);
        }
      }
    }
  }

  // Topo do chão firme embaixo da coluna; sem chão (buraco), um pouco abaixo da tela.
  chaoAbaixo(col, lin) {
    for (let l = lin + 1; l < this.linhas; l++) {
      if (this.ehChao(col, l)) return l * TILE;
    }
    return ALTURA + TILE;
  }

  // Poste de ferro de um toldo (folha suporte_toldo: 0 topo, 1 poste, 2 base no chão).
  criarSuporte(col, lin) {
    const x = col * TILE;
    const topo = lin * TILE + 9;
    const chaoY = this.chaoAbaixo(col, lin);
    const peca = (y, quadro) => this.estatico(x, y, 'suporte_toldo', quadro, PROF.suportes);
    peca(topo, 0);
    for (let y = topo + TILE; y < chaoY - TILE * 2; y += TILE) peca(y, 1);
    peca(chaoY - TILE * 2, 1);
    peca(chaoY - TILE, 2);
  }

  // Guarda-sol: copa em peças (quadro = cor * 3 + ponta esq/meio/ponta dir) e haste no centro
  // (folha haste_guarda_sol: 0 topo, 1 meio, 2 base fincada na areia).
  criarGuardaSol(inicio, fim, lin, cor) {
    const centro = ((inicio + fim + 1) * TILE) / 2;
    const x = centro - TILE / 2;
    const topo = lin * TILE + 8;
    const chaoY = this.chaoAbaixo(Math.floor((centro - 1) / TILE), lin);
    const haste = (y, quadro) => this.estatico(x, y, 'haste_guarda_sol', quadro, PROF.suportes);
    haste(topo, 0);
    for (let y = topo + TILE; y < chaoY - TILE; y += TILE) haste(y, 1);
    if (chaoY <= ALTURA) haste(chaoY - TILE, 2);
    for (let c = inicio; c <= fim; c++) {
      const lado = c === inicio ? 0 : c === fim ? 2 : 1;
      this.estatico(c * TILE, lin * TILE, 'guarda_sol', cor * 3 + lado, PROF.tiles);
    }
  }

  // Linha do chão principal: a primeira linha do mapa que tem chão.
  linhaDoChao() {
    for (let lin = 0; lin < this.linhas; lin++) {
      if (this.mapa[lin].includes('#')) return lin;
    }
    return this.linhas - 2;
  }

  // Nota de dinheiro girando.
  criarNota(x, y) {
    const n = this.notas.create(x, y, 'dinheiro', 0).setDepth(PROF.itens);
    n.play({ key: 'dinheiro-gira', startFrame: Phaser.Math.Between(0, 3) });
    return n;
  }

  // Nota que pula do inimigo derrotado.
  soltarDinheiro(x, y) {
    const n = this.criarNota(x, y);
    this.tweens.add({ targets: n, y: y - 14, duration: 250, yoyo: true, ease: 'Quad.out' });
  }

  // Colisões e sobreposições entre jogador, inimigos, itens, balas e projéteis.
  criarColisoes() {
    const j = this.jogador;
    this.physics.add.collider(j, this.solidos);
    this.physics.add.collider(j, this.plataformas, null, (jog, plat) => this.passaPorCima(jog, plat));
    const pisa = (inim) => !inim.voa;
    this.physics.add.collider(this.inimigos, this.solidos, null, pisa);
    this.physics.add.collider(this.inimigos, this.plataformas, null, pisa);

    this.physics.add.overlap(j, this.notas, (_, n) => {
      n.destroy();
      this.dinheiro += VALOR_NOTA;
      this.game.events.emit('hud:dinheiro', this.dinheiro);
      textoFlutuante(this, n.x, n.y - 6, `+${formatarDinheiro(VALOR_NOTA)}`);
    });
    this.physics.add.overlap(j, this.coracoes, (_, h) => {
      h.destroy();
      j.curar();
      this.game.events.emit('hud:vida', j.vida);
      textoFlutuante(this, h.x, h.y - 6, t('fase.vida'), '#ff7ab0');
    });
    const perigoso = (_, inim) => !inim.inofensivo;
    this.physics.add.overlap(j, this.inimigos, (_, inim) => this.machucar(inim.x), perigoso);
    this.physics.add.overlap(j, this.projeteis, (_, p) => {
      if (this.machucar(p.x) && p.someAoAcertar) p.destroy();
    });

    this.physics.add.collider(this.balas, this.solidos, (b) => this.sumirBala(b));
    this.physics.add.overlap(this.balas, this.inimigos, (b, inim) => {
      this.sumirBala(b, true);
      inim.levarTiro();
    }, perigoso);
    this.physics.add.overlap(this.balas, this.projeteis, (b, p) => {
      if (p.tipo !== 'coco') return;
      this.sumirBala(b, true);
      p.vida -= 1;
      piscarBranco(this, p);
      if (p.vida <= 0) {
        fumaca(this, p.x, p.y, 6);
        p.destroy();
      }
    });

    this.physics.add.collider(this.projeteis, this.solidos, (p) => {
      if (p.quebraNoChao) {
        fumaca(this, p.x, p.y, 4, 0.7);
        p.destroy();
      }
    });
  }

  // Plataforma só segura quem vem de cima e está caindo.
  passaPorCima(jog, plat) {
    return jog.body.velocity.y >= 0 && jog.body.prev.y + jog.body.height <= plat.body.top + 2;
  }

  // Aplica dano no jogador (se não estiver invencível) e avisa a HUD; devolve se ele levou.
  machucar(origemX) {
    if (this.acabou) return false;
    const levou = this.jogador.levarDano(origemX, this.time.now);
    if (levou) {
      this.game.events.emit('hud:vida', this.jogador.vida);
      if (this.jogador.vida <= 0) this.perder();
    }
    return levou;
  }

  // Dispara uma bala da ponta da pistola do jogador (balas reaproveitadas do grupo).
  atirar(j) {
    const b = this.balas.get(j.ponteiraX, j.ponteiraY, 'bala');
    if (!b) return;
    b.setActive(true).setVisible(true).setDepth(PROF.balas);
    b.body.enable = true;
    b.body.reset(j.ponteiraX, j.ponteiraY + Phaser.Math.Between(-1, 1));
    b.body.setSize(8, 4);
    b.setFlipX(j.direcao < 0);
    b.setVelocityX(JOGADOR.velocidadeBala * j.direcao);
    b.morreEm = this.time.now + JOGADOR.alcanceBala;
  }

  // Desativa a bala (com um clarão quando acertou algo).
  sumirBala(b, acertou = false) {
    if (!b.active) return;
    if (acertou) {
      const f = this.add.image(b.x, b.y, 'clarao').setDepth(PROF.efeitos).setScale(0.8);
      this.time.delayedCall(40, () => f.destroy());
    }
    b.setActive(false).setVisible(false);
    b.body.enable = false;
  }

  // Entrada na arena: trava a câmera, fecha a passagem, some com os inimigos do caminho e faz o
  // chefe cair do céu. Na fase com `escolhaPia`, a escolha abre antes da luta.
  ativarArena() {
    this.arenaAtiva = true;
    const cam = this.cameras.main;
    cam.stopFollow();

    const parede = this.add.zone(this.arenaX0 - 8, ALTURA / 2, 16, ALTURA * 2);
    this.physics.add.existing(parede, true);
    this.physics.add.collider(this.jogador, parede);

    cam.pan(this.xDaCameraNaArena(this.jogador.x), this.chaoExtra + ALTURA / 2, 600, 'Sine.easeInOut', false, (_, p) => {
      if (p !== 1) return;
      this.arenaEnquadrada = true;
      this.enquadrarArena();
      this.inimigos.clear(true, true);
    });

    this.time.delayedCall(700, () => {
      const Classe = CHEFES[this.dados.chefe];
      this.chefe = new Classe(this, this.chefeX, -10);
      this.chefe.setFlipX(false);
      this.mostrarChefe();
      this.physics.add.collider(this.chefe, this.solidos, () => {
        if (this.chefeAterrissou) return;
        this.chefeAterrissou = true;
        cam.shake(250, 0.015);
        fumaca(this, this.chefe.x, this.chefe.y, 8, 1.3);
        this.game.events.emit('hud:chefe-entrar', this.dados.nomeChefe, this.dados.descricaoChefe);
        if (this.dados.escolhaPia) this.time.delayedCall(1900, () => this.abrirEscolha());
        else this.time.delayedCall(1400, () => this.comecarLuta());
      });
      this.physics.add.overlap(this.jogador, this.chefe, () => {
        if (this.chefe.ativo) this.machucar(this.chefe.x);
      });
      this.physics.add.overlap(this.balas, this.chefe, (a, b2) => {
        const bala = a === this.chefe ? b2 : a;
        if (!this.chefe.ativo) return;
        this.sumirBala(bala, true);
        this.chefe.levarTiro(CHEFE.danoTiro);
      });
    });
  }

  // Câmera da arena: se a tela cabe a arena inteira, ela fica parada e centralizada (sobra cenário dos
  // lados); se a tela é mais estreita (celular em pé), ela segue o jogador sem sair da arena.
  enquadrarArena() {
    const cam = this.cameras.main;
    const larguraArena = this.arenaX1 - this.arenaX0;
    if (cam.width >= larguraArena) {
      cam.stopFollow();
      const x0 = this.arenaX0 - (cam.width - larguraArena) / 2;
      cam.setBounds(x0, this.chaoExtra, cam.width, ALTURA);
      cam.setScroll(x0, this.chaoExtra);
    } else {
      cam.setBounds(this.arenaX0, this.chaoExtra, larguraArena, ALTURA);
      cam.setDeadzone();
      if (!this.mostrandoChefe) cam.startFollow(this.jogador, true, 0.15, 0.15, -this.desvioCamera, 27);
    }
  }

  // Arena maior que a tela (celular em pé): a câmera segue o jogador e, depois que o chefe aparece
  // na tela, se desloca na direção dele o necessário para mantê-lo na tela (até CAMERA_LUTA.limite).
  // Se precisar de mais, volta a centralizar no jogador até o chefe aparecer de novo (o selo indica).
  manterChefeNaTela() {
    const cam = this.cameras.main;
    const c = this.chefe;
    let alvo = 0;
    if (c?.active && !c.morto && !this.acabou) {
      const dist = c.x - this.jogador.x;
      const precisa = Math.max(0, Math.abs(dist) + c.displayWidth / 2 + CAMERA_LUTA.margemChefe - cam.width / 2);
      if (precisa === 0) this.mantendoChefe = true;
      else if (precisa > CAMERA_LUTA.limite) this.mantendoChefe = false;
      if (this.mantendoChefe) alvo = Math.sign(dist) * precisa;
    }
    this.desvioCamera += (alvo - this.desvioCamera) * CAMERA_LUTA.suavidade;
    cam.setFollowOffset(-this.desvioCamera, 27);
  }

  // Centro x da câmera mais perto de `x` sem a tela sair da arena.
  xDaCameraNaArena(x) {
    const meio = (this.arenaX0 + this.arenaX1) / 2;
    const folga = Math.max(0, (this.arenaX1 - this.arenaX0 - this.cameras.main.width) / 2);
    return Phaser.Math.Clamp(x, meio - folga, meio + folga);
  }

  // Se o chefe não cabe na tela junto com o jogador (celular em pé), a câmera vai até ele enquanto
  // ele cai na arena e fica lá durante a apresentação e a fala inicial (ver comecarLuta).
  mostrarChefe() {
    const cam = this.cameras.main;
    const v = cam.worldView;
    const meia = this.chefe.displayWidth / 2;
    if (this.chefeX - meia >= v.x && this.chefeX + meia <= v.right) return;
    this.mostrandoChefe = true;
    cam.stopFollow();
    cam.pan(this.xDaCameraNaArena(this.chefeX), this.chaoExtra + ALTURA / 2, CENAS.cameraAteChefe, 'Sine.easeInOut', true);
  }

  // Volta a câmera do chefe para o jogador (se ela foi até o chefe) e depois chama `depois`.
  voltarAoJogador(depois) {
    if (!this.mostrandoChefe) {
      depois?.();
      return;
    }
    const cam = this.cameras.main;
    cam.pan(this.xDaCameraNaArena(this.jogador.x), this.chaoExtra + ALTURA / 2, CENAS.cameraDeVolta, 'Sine.easeInOut', true, (_, p) => {
      if (p < 1) return;
      this.mostrandoChefe = false;
      this.enquadrarArena();
      depois?.();
    });
  }

  // Começa a luta: o chefe faz a fala inicial e, quando ela acaba, a câmera volta ao jogador.
  comecarLuta() {
    this.chefe.comecar();
    this.time.delayedCall(Math.max(0, (this.chefe.falaAte ?? 0) - this.time.now), () => this.voltarAoJogador());
  }

  // Indicador do chefe fora da tela: selo com o rosto dele (folha selo_chefe) e uma ponta amarela.
  criarSetaChefe() {
    const fixo = (img) => img.setScrollFactor(0).setDepth(PROF.texto).setVisible(false);
    this.seloChefe = fixo(this.add.image(0, 0, 'selo_chefe', SELO_CHEFE[this.dados.chefe]));
    this.pontaSelo = fixo(this.add.image(0, 0, 'ponta_selo').setOrigin(0.1, 0.5));
  }

  // Enquanto o chefe estiver fora da tela (da chegada dele na arena até ser derrotado), põe o selo na
  // borda mais próxima dele, pulsando, com a ponta piscando e dando trancos na direção do chefe. O
  // rosto espelha para olhar para o lado da ponta.
  atualizarSetaChefe() {
    const c = this.chefe;
    const v = this.cameras.main.worldView;
    const meiaL = c?.displayWidth / 2;
    const naLuta = c?.active && this.chefeAterrissou && !c.morto && !this.acabou;
    const fora = !!naLuta && (c.x + meiaL < v.x || c.x - meiaL > v.right || c.y < v.y);
    this.seloChefe.setVisible(fora);
    this.pontaSelo.setVisible(fora);
    if (!fora) return;
    const cfg = SETA_CHEFE;
    const cy = c.y - c.displayHeight / 2;
    const x = Phaser.Math.Clamp(c.x - v.x, cfg.margem, v.width - cfg.margem);
    const y = Phaser.Math.Clamp(cy - v.y, cfg.topo, ALTURA - cfg.margem);
    const angulo = Math.atan2(cy - (v.y + y), c.x - (v.x + x));
    const onda = Math.abs(Math.sin((this.time.now / cfg.pulso) * Math.PI));
    const dist = cfg.raio + cfg.tranco * onda;
    this.seloChefe.setPosition(x, y).setScale(1 + cfg.crescer * onda).setFlipX(Math.cos(angulo) < 0);
    this.pontaSelo
      .setPosition(x + Math.cos(angulo) * dist, y + Math.sin(angulo) * dist)
      .setRotation(angulo)
      .setAlpha(Math.floor(this.time.now / cfg.pisca) % 2 ? 1 : 0.45);
  }

  // Chefe derrotado: reclama, joga o saco do aluguel e cai do mapa (no fim do jogo, é chutado).
  chefeDerrotado(chefe) {
    this.projeteis.clear(true, true);
    chefe.falar(t('chefe.derrotado'), 1600);
    if (this.dados.fimDeJogo) {
      this.cenaDoChute(chefe);
      return;
    }
    this.time.delayedCall(1100, () => {
      this.soltarSaco(chefe);
      this.time.delayedCall(500, () => chefe.cairDoMapa());
    });
  }

  // Saco com o aluguel: pula do chefe na direção do jogador; pegar = vencer a fase.
  soltarSaco(chefe) {
    const saco = this.physics.add.sprite(chefe.x, chefe.y - 40, 'saco').setDepth(PROF.itens);
    saco.setVelocity(-90 * (chefe.x > this.jogador.x ? 1 : -1), -260);
    saco.setBounce(0.4).setDragX(120);
    this.physics.add.collider(saco, this.solidos);
    this.physics.add.overlap(this.jogador, saco, () => {
      if (this.acabou) return;
      saco.destroy();
      this.vencer();
    });
  }

  // Lado de onde a presidiária entra correndo (1 = pela esquerda) e o x de entrada fora da tela.
  entradaDaPresidiaria(dir) {
    const cam = this.cameras.main;
    return dir > 0 ? cam.scrollX - 30 : cam.scrollX + cam.width + 30;
  }

  // Fim do jogo: a presidiária entra correndo, chuta a chefe para fora do mapa (o saco do aluguel
  // cai nessa hora) e fica comemorando até abraçar o jogador (abracoFinal).
  cenaDoChute(chefe) {
    chefe.setFrame(chefe.quadroQueda);
    const cam = this.cameras.main;
    const dir = chefe.x - cam.scrollX > 140 ? 1 : -1;
    this.time.delayedCall(1200, () => {
      this.presidiaria = new Presidiaria(this, this.entradaDaPresidiaria(dir), this.chaoY);
      this.presidiaria.correrAte(chefe.x - dir * 34, () => {
        this.presidiaria.setFlipX(dir < 0);
        this.presidiaria.chutar(() => {
          cam.shake(300, 0.015);
          fumaca(this, chefe.x - dir * 10, chefe.y - 30, 6, 1.2);
          this.soltarSaco(chefe);
          chefe.serChutada(dir);
        });
      });
    });
  }

  // Antes da luta final: a cena Escolha pergunta ENFRENTAR ou CONSERTAR A PIA (fase pausada).
  abrirEscolha() {
    this.game.events.once('jogo:escolha', (valor) => {
      if (valor === 'pia') this.voltarAoJogador(() => this.rotaDaPia());
      else this.comecarLuta();
    });
    this.scene.pause();
    this.scene.launch('Escolha');
  }

  // CONSERTAR A PIA: a Candy se assusta e a presidiária entra por trás do cobrador e o nocauteia.
  rotaDaPia() {
    this.acabou = true;
    const j = this.jogador;
    this.travarJogador();
    this.chefe.anims.stop();
    this.chefe.setFrame(this.chefe.quadroQueda);
    const dir = j.x - this.cameras.main.scrollX < this.cameras.main.width - 120 ? 1 : -1;
    const xEntrada = this.entradaDaPresidiaria(dir);
    this.time.delayedCall(500, () => {
      this.presidiaria = new Presidiaria(this, xEntrada, this.chaoY);
      this.presidiaria.correrAte(j.x - dir * 26, () => {
        this.presidiaria.setFlipX(dir < 0);
        this.presidiaria.socar(() => this.nocautear(dir));
      });
    });
  }

  // Cobrador nocauteado (tomba com estrelinhas girando); depois, tela preta e o porão (PoraoScene).
  nocautear(dir) {
    const j = this.jogador;
    const cam = this.cameras.main;
    j.nocauteado = true;
    j.anims.stop();
    j.setFrame(SPRITE_JOGADOR.quadros.dano);
    j.clarao?.setVisible(false);
    j.setVelocity(dir * 110, -170);
    this.time.delayedCall(350, () => j.body && j.setVelocityX(0));
    this.tweens.add({ targets: j, angle: dir * 90, duration: 420 });
    cam.shake(250, 0.02);
    fumaca(this, j.x, j.y - 24, 5, 0.9);
    const estrelas = [0, 1, 2].map(() => this.add.image(j.x, j.y, 'estrela').setDepth(PROF.efeitos));
    this.tweens.addCounter({
      from: 0,
      to: Math.PI * 6,
      duration: 2000,
      onUpdate: (tw) => {
        const a = tw.getValue();
        estrelas.forEach((e, i) => {
          const ang = a + i * 2.09;
          e.setPosition(j.x + dir * 22 + Math.cos(ang) * 12, j.y - 14 + Math.sin(ang) * 4);
        });
      },
    });
    this.time.delayedCall(1900, () => {
      cam.fadeOut(700, 0, 0, 0);
      cam.once('camerafadeoutcomplete', () => {
        this.scene.stop('UI');
        this.scene.start('Porao', { fase: this.indiceFase });
      });
    });
  }

  // Fim do jogo: a presidiária abraça o cobrador (coraçõezinhos subindo) e abre a tela FIM.
  abracoFinal() {
    this.jogador.play('p-parado', true);
    this.presidiaria.abracar(this.jogador, () => {
      for (let i = 0; i < 6; i++) {
        this.time.delayedCall(i * 220, () => {
          const c = this.add.image(this.jogador.x + Phaser.Math.Between(-14, 14), this.jogador.y - 40, 'coracao', 0).setDepth(PROF.efeitos);
          this.tweens.add({ targets: c, y: c.y - 40, alpha: 0, duration: 1100, onComplete: () => c.destroy() });
        });
      }
      this.time.delayedCall(VITORIA.abraco, () => {
        this.registry.set('dinheiroInicioFase', this.dinheiro);
        const cam = this.cameras.main;
        cam.fadeOut(600, 43, 22, 84);
        cam.once('camerafadeoutcomplete', () => {
          this.scene.pause();
          this.scene.launch('Result', { fim: true, fase: this.indiceFase, dinheiro: this.dinheiro });
        });
      });
    });
  }

  // Deixa o jogador parado, invencível e visível (cenas de vitória e da pia).
  travarJogador() {
    const j = this.jogador;
    j.congelado = true;
    j.invencivelAte = Infinity;
    j.setAlpha(1);
  }

  // Pegou o saco: HP cheio, aviso do aluguel com o contador subindo e, depois, a próxima fase
  // (ou o abraço final, no fim do jogo).
  vencer() {
    this.acabou = true;
    this.travarJogador();
    const j = this.jogador;
    if (j.vida < JOGADOR.hpMax) {
      j.curar(JOGADOR.hpMax);
      this.game.events.emit('hud:vida', j.vida);
      textoFlutuante(this, j.x, j.y - 56, t('fase.vidaCheia'), '#40e0d0');
    }
    const aluguel = this.dados.aluguel;
    this.game.events.emit('hud:aviso', `${t('fase.aluguelRecebido')}\n+${formatarDinheiro(aluguel)}`, VITORIA.proximaFase - 600);
    this.game.events.emit('hud:dinheiro-somar', this.dinheiro + aluguel, VITORIA.contarDinheiro);
    this.dinheiro += aluguel;
    if (this.dados.fimDeJogo && this.presidiaria) {
      this.time.delayedCall(VITORIA.sairAndando, () => this.abracoFinal());
      return;
    }
    this.time.delayedCall(VITORIA.sairAndando, () => {
      j.setCollideWorldBounds(false);
      j.andandoSozinho = 1;
    });
    this.time.delayedCall(VITORIA.proximaFase, () => this.irParaProximaFase());
  }

  // Próxima fase começa sozinha, levando o dinheiro e o HP; depois da última, tela "CONTINUA...".
  irParaProximaFase() {
    this.registry.set('dinheiroInicioFase', this.dinheiro);
    const proxima = this.indiceFase + 1;
    if (proxima < FASES.length) {
      const cam = this.cameras.main;
      cam.fadeOut(400, 43, 22, 84);
      cam.once('camerafadeoutcomplete', () => this.scene.restart({ fase: proxima, vida: this.jogador.vida, chegando: true }));
    } else {
      this.scene.pause();
      this.scene.launch('Result', { continua: true, fase: this.indiceFase, dinheiro: this.dinheiro });
    }
  }

  // Derrota: animação do jogador e tela com TENTAR DE NOVO e MENU.
  perder() {
    if (this.acabou) return;
    this.acabou = true;
    this.jogador.morrer();
    this.chefe?.pararTudo();
    this.time.delayedCall(1300, () => {
      this.scene.pause();
      this.scene.launch('Result', { venceu: false, fase: this.indiceFase });
    });
  }

  // Volta do buraco: tira 1 segmento (2 se houver jacaré escondido nele) e reaparece em chão firme.
  caiuNoBuraco(time) {
    const j = this.jogador;
    const jacare = this.inimigos.getChildren().find((e) => e.escondidoNoBuraco?.(j.x));
    if (jacare) {
      jacare.morder();
      this.cameras.main.shake(200, 0.01);
    }
    j.vida = Math.max(0, j.vida - (jacare ? INIMIGOS.jacare.danoNoBuraco : 1));
    this.game.events.emit('hud:vida', j.vida);
    if (j.vida <= 0) {
      this.perder();
      return;
    }
    const volta = this.pontoDeRetorno(j.direcao);
    j.body.reset(volta.x, volta.y);
    j.invencivelAte = time + JOGADOR.invencivel;
    j.travadoAte = time + JOGADOR.retornoTravado;
  }

  update(time) {
    this.controles.atualizar();
    this.jogador.atualizar(time, this.controles);
    this.cenario.atualizar(this.cameras.main.scrollX);

    // de trás para a frente: um inimigo ou projétil pode se destruir no meio da volta
    const inimigos = this.inimigos.getChildren();
    for (let i = inimigos.length - 1; i >= 0; i--) inimigos[i].atualizar();
    if (this.chefe?.active) this.chefe.atualizar();
    if (this.arenaEnquadrada && !this.mostrandoChefe && this.cameras.main.width < this.arenaX1 - this.arenaX0) this.manterChefeNaTela();
    this.atualizarSetaChefe();

    const cam = this.cameras.main;
    for (const b of this.balas.getChildren()) {
      if (b.active && (time > b.morreEm || b.x < cam.scrollX - 20 || b.x > cam.scrollX + cam.width + 20)) this.sumirBala(b);
    }
    const projeteis = this.projeteis.getChildren();
    for (let i = projeteis.length - 1; i >= 0; i--) {
      const p = projeteis[i];
      if (p.x < this.arenaX0 - 20 || p.x > this.arenaX1 + 20 || p.y > this.fundo + 40) p.destroy();
    }

    const j = this.jogador;
    if (j.morto || this.acabou) return;

    if (this.chegando && j.x >= this.inicioJogador.x) {
      this.chegando = false;
      j.andandoSozinho = 0;
      j.setCollideWorldBounds(true);
    }
    if (j.noChao) this.ultimoLugarSeguro = { x: j.x, y: j.y };
    if (j.y > this.fundo + 30) this.caiuNoBuraco(time);
    if (!this.arenaAtiva && j.x > this.arenaX0 + 24) this.ativarArena();
  }
}
