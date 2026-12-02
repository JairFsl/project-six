import Phaser from 'phaser';
import { ALTURA, LARGURA, TILE, JOGADOR, PROF, FONTE, TEXTO, VALOR_NOTA, VITORIA, INIMIGOS } from '../config/constants.js';
import { FASES, CHAOS } from '../config/levels.js';
import Controls from '../input/Controls.js';
import Cenario from '../objects/Cenario.js';
import Player from '../objects/Player.js';
import Flamingo from '../objects/Flamingo.js';
import Gaivota from '../objects/Gaivota.js';
import BolaPraia from '../objects/BolaPraia.js';
import Durval from '../objects/bosses/Durval.js';
import Neide from '../objects/bosses/Neide.js';
import { fumaca, textoFlutuante, piscarBranco } from '../objects/efeitos.js';
import { t, tr, formatarDinheiro } from '../i18n/idioma.js';

const CHEFES = { durval: Durval, neide: Neide };

export default class LevelScene extends Phaser.Scene {
  constructor() {
    super('Level');
  }

  init(dados) {
    this.indiceFase = dados.fase ?? 0;
    this.dados = FASES[this.indiceFase];
    this.mapa = this.dados.mapa;
    this.linhas = this.mapa.length;
    this.colunas = this.mapa[0].length;
    this.arenaAtiva = false;
    this.acabou = false;
    // dinheiro acumulado: continua entre as fases (registry `dinheiroInicioFase`); ao morrer, a fase
    // recomeça com o valor que o jogador tinha quando ela começou
    this.dinheiro = this.registry.get('dinheiroInicioFase') ?? 0;
    // HP: vem da fase anterior (com o +1 da vitória); recomeçar a fase (morte ou pause) volta cheio
    this.vidaInicial = dados.vida ?? JOGADOR.hpMax;
    this.chegando = !!dados.chegando; // veio da fase anterior: entra andando pela esquerda
    this.chefe = null;
    this.chefeAterrissou = false;
  }

  create() {
    const larguraMundo = this.colunas * TILE;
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

    // jogador
    const inicio = this.inicioJogador;
    this.jogador = new Player(this, inicio.x, inicio.y);
    this.jogador.vida = this.vidaInicial;
    if (this.chegando) {
      this.jogador.setCollideWorldBounds(false);
      this.jogador.body.reset(-24, inicio.y);
      this.jogador.andandoSozinho = 1;
    }
    this.ultimoLugarSeguro = { x: inicio.x, y: inicio.y };

    // câmera
    const cam = this.cameras.main;
    cam.setBounds(0, 0, larguraMundo, ALTURA);
    cam.startFollow(this.jogador, true, 0.15, 0.15, 0, 27);
    cam.setDeadzone(54, 80);
    cam.fadeIn(300, 43, 22, 84);

    this.criarColisoes();

    // HUD e botões de toque rodam numa cena separada, por cima
    // a HUD só termina de abrir no próximo quadro: o estado inicial vai junto, não por evento
    this.scene.launch('UI', { fase: this.dados, vida: this.jogador.vida, dinheiro: this.dinheiro });

    this.time.delayedCall(350, () =>
      this.game.events.emit('hud:aviso', `${tr(this.dados.nome)}\n${tr(this.dados.titulo)}`, 1800));

    // pause: teclas ESC/P ou o botão no topo da HUD (evento `jogo:pausar`)
    this.input.keyboard.on('keydown-ESC', () => this.pausar());
    this.input.keyboard.on('keydown-P', () => this.pausar());
    this.game.events.on('jogo:pausar', this.pausar, this);
    this.game.events.on('idioma:mudou', this.atualizarTextos, this);

    this.events.once('shutdown', () => {
      this.game.events.off('jogo:pausar', this.pausar, this);
      this.game.events.off('idioma:mudou', this.atualizarTextos, this);
      this.scene.stop('UI');
    });
  }

  // --------------------------------------------------------------- pause
  pausar() {
    if (this.acabou || this.jogador.morto || !this.scene.isActive()) return;
    this.scene.pause();
    this.scene.launch('Pause', { fase: this.indiceFase });
  }

  // textos fixos no mundo que mudam com o idioma
  atualizarTextos() {
    this.textoPlacaArena?.setText(tr(this.dados.placaArena));
  }

  // --------------------------------------------------------------- mapa
  celula(col, lin) {
    if (lin < 0 || lin >= this.linhas || col < 0 || col >= this.colunas) return ' ';
    return this.mapa[lin][col];
  }

  ehChao(col, lin) {
    const c = this.celula(col, lin);
    return c === '#' || c === '=';
  }

  montarMapa() {
    for (let lin = 0; lin < this.linhas; lin++) {
      let inicioTrecho = -1;
      for (let col = 0; col <= this.colunas; col++) {
        const c = this.celula(col, lin);
        const x = col * TILE;
        const y = lin * TILE;

        // corpos de chão juntando tiles vizinhos numa peça só
        if (c === '#' && inicioTrecho < 0) inicioTrecho = col;
        if (c !== '#' && inicioTrecho >= 0) {
          const w = (col - inicioTrecho) * TILE;
          const z = this.add.zone(inicioTrecho * TILE + w / 2, y + TILE / 2, w, TILE);
          this.solidos.add(z);
          inicioTrecho = -1;
        }
        if (col >= this.colunas) continue;

        switch (c) {
          case '#': {
            const chao = CHAOS[this.dados.chao ?? 'calcadao'];
            const quadros = this.celula(col, lin - 1) !== '#' ? chao.topo : chao.meio;
            const quadro = quadros[(col * 7 + lin * 3) % quadros.length]; // variação fixa por posição
            this.add.image(x, y, chao.textura, quadro).setOrigin(0).setDepth(PROF.tiles);
            break;
          }
          case '=': {
            // o desenho (toldo ou guarda-sol) é feito por trecho em desenharPlataformas()
            const z = this.add.zone(x + TILE / 2, y + 3, TILE, 6);
            this.plataformas.add(z);
            break;
          }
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
    // o chão "principal" é a linha mais baixa com topo de calçadão
    this.chaoY = this.linhaDoChao() * TILE;
    this.desenharAgua();
    this.desenharPlataformas();
    this.arenaX1 = this.colunas * TILE;

    // placa na entrada da arena
    if (this.dados.placaArena) {
      const px = this.arenaX0 - 24;
      this.add.rectangle(px, this.chaoY - 36, 2, 36, 0x3a1450).setOrigin(0.5, 0).setDepth(PROF.tiles);
      this.textoPlacaArena = this.add
        .text(px, this.chaoY - 40, tr(this.dados.placaArena), {
          fontFamily: FONTE, fontSize: `${TEXTO.pequeno}px`, color: '#ffe066', backgroundColor: '#3a1450', padding: { x: 4, y: 4 },
        })
        .setOrigin(0.5, 1)
        .setDepth(PROF.tiles);
    }
  }

  // o grupo de física reseta gravidade/velocidade ao receber o inimigo; por isso o ajuste vem depois
  adicionarInimigo(inimigo) {
    this.inimigos.add(inimigo);
    inimigo.prepararCorpo?.();
    return inimigo;
  }

  // Inimigos do caminho não entram na arena do chefe: indo para a direita, viram de volta quando a
  // borda do desenho chega a INIMIGOS.margemArena da entrada (regra única para todos os tipos).
  barradoPelaArena(inimigo) {
    return !!this.arenaX0 && inimigo.direcao > 0
      && inimigo.x + inimigo.displayWidth / 2 >= this.arenaX0 - INIMIGOS.margemArena;
  }

  // canal de água nos buracos do chão (deixa claro que é perigo)
  desenharAgua() {
    const lin = this.linhaDoChao();
    for (let col = 0; col < this.colunas; col++) {
      if (this.celula(col, lin) === '#') continue;
      const x = col * TILE;
      const y = this.chaoY + 10;
      this.add.rectangle(x, y, TILE, ALTURA - y, 0x1b6f8a).setOrigin(0).setDepth(PROF.tiles);
      const onda = this.add.rectangle(x, y, TILE, 2, 0x7ff0e6).setOrigin(0).setDepth(PROF.tiles);
      this.tweens.add({ targets: onda, y: y + 2, duration: 700 + (col % 3) * 120, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }

  // Onde o jogador reaparece depois de cair num buraco: perto do último lugar em que pisou, mas com
  // chão firme dos dois lados (longe da beirada) e um pouco acima, para cair de volta no chão.
  pontoDeRetorno(direcaoDaQueda) {
    const { x, y } = this.ultimoLugarSeguro;
    const margem = JOGADOR.retornoMargem;
    const firme = (px, lin) => {
      for (let cx = px - margem; cx <= px + margem; cx += TILE / 2) {
        if (!this.ehChao(Math.floor(cx / TILE), lin)) return false;
      }
      return true;
    };
    // procura primeiro para trás (longe do buraco) e depois para a frente
    const procurar = (lin, alcance) => {
      for (let d = 0; d <= alcance; d += 4) {
        for (const lado of [-direcaoDaQueda, direcaoDaQueda]) {
          const px = x + d * lado;
          if (firme(px, lin)) return { x: px, y: lin * TILE - JOGADOR.retornoAltura };
        }
      }
      return null;
    };
    // 1) na altura em que ele pisava (chão ou toldo largo); 2) no chão principal, perto de onde caiu
    // (um toldo pequeno em cima de um buraco não tem espaço firme suficiente)
    return procurar(Math.round(y / TILE), TILE * 12)
      ?? procurar(this.linhaDoChao(), this.colunas * TILE)
      ?? { x: this.inicioJogador.x, y: this.inicioJogador.y - JOGADOR.retornoAltura };
  }

  // Desenha cada trecho contínuo de `=` conforme o tipo de plataforma da fase (só visual: a
  // colisão são as zonas criadas no mapa). Toldo: listras + postes de ferro nas duas pontas.
  // Guarda-sol: copa em peças (ponta, meio, ponta) com cor alternando + haste única no centro.
  desenharPlataformas() {
    const guardaSol = this.dados.plataforma === 'guardaSol';
    let n = 0; // quantos guarda-sóis já foram desenhados (para alternar as cores)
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
          this.criarGuardaSol(inicio, fim, lin, n % 3);
          n += 1;
        } else {
          for (let c = inicio; c <= fim; c++) this.add.image(c * TILE, lin * TILE, 'toldo').setOrigin(0).setDepth(PROF.tiles);
          for (const c of new Set([inicio, fim])) this.criarSuporte(c, lin);
        }
      }
    }
  }

  // topo do chão firme embaixo da coluna; sem chão (buraco) desce até sumir na água
  chaoAbaixo(col, lin) {
    for (let l = lin + 1; l < this.linhas; l++) {
      if (this.ehChao(col, l)) return l * TILE;
    }
    return ALTURA + TILE;
  }

  // quadros da folha suporte_toldo: 0 topo (mão-francesa), 1 poste, 2 base no chão
  criarSuporte(col, lin) {
    const x = col * TILE;
    const topo = lin * TILE + 9; // logo abaixo da franja do toldo
    const chaoY = this.chaoAbaixo(col, lin);
    const peca = (y, quadro) => this.add.image(x, y, 'suporte_toldo', quadro).setOrigin(0).setDepth(PROF.suportes);
    peca(topo, 0);
    for (let y = topo + TILE; y < chaoY - TILE * 2; y += TILE) peca(y, 1);
    peca(chaoY - TILE * 2, 1);
    peca(chaoY - TILE, 2);
  }

  // folha guarda_sol: quadro = cor * 3 + (0 ponta esq, 1 meio, 2 ponta dir)
  // folha haste_guarda_sol: 0 topo (encaixe na copa), 1 meio, 2 base fincada na areia
  criarGuardaSol(inicio, fim, lin, cor) {
    const centro = ((inicio + fim + 1) * TILE) / 2;
    const x = centro - TILE / 2;               // a haste tem 2 px bem no meio do quadro
    const topo = lin * TILE + 8;               // logo abaixo da copa
    const chaoY = this.chaoAbaixo(Math.floor((centro - 1) / TILE), lin);
    const haste = (y, quadro) => this.add.image(x, y, 'haste_guarda_sol', quadro).setOrigin(0).setDepth(PROF.suportes);
    haste(topo, 0);
    for (let y = topo + TILE; y < chaoY - TILE; y += TILE) haste(y, 1);
    if (chaoY <= ALTURA) haste(chaoY - TILE, 2);
    for (let c = inicio; c <= fim; c++) {
      const lado = c === inicio ? 0 : c === fim ? 2 : 1;
      this.add.image(c * TILE, lin * TILE, 'guarda_sol', cor * 3 + lado).setOrigin(0).setDepth(PROF.tiles);
    }
  }

  linhaDoChao() {
    for (let lin = 0; lin < this.linhas; lin++) {
      if (this.mapa[lin].includes('#')) return lin;
    }
    return this.linhas - 2;
  }

  criarNota(x, y) {
    const n = this.notas.create(x, y, 'dinheiro', 0).setDepth(PROF.itens);
    n.play({ key: 'dinheiro-gira', startFrame: Phaser.Math.Between(0, 3) });
    return n;
  }

  // nota que pula do inimigo derrotado
  soltarDinheiro(x, y) {
    const n = this.criarNota(x, y);
    this.tweens.add({ targets: n, y: y - 14, duration: 250, yoyo: true, ease: 'Quad.out' });
  }

  // --------------------------------------------------------------- colisões
  criarColisoes() {
    const j = this.jogador;
    this.physics.add.collider(j, this.solidos);
    this.physics.add.collider(j, this.plataformas, null, (jog, plat) => this.passaPorCima(jog, plat));
    // inimigos que voam (gaivota) atravessam chão e toldos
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
    this.physics.add.overlap(j, this.inimigos, (_, inim) => this.machucar(inim.x));
    this.physics.add.overlap(j, this.projeteis, (_, p) => {
      // projéteis com `someAoAcertar` (chinelo, martelo, bobe) somem ao acertar; coco, onda e gato seguem
      if (this.machucar(p.x) && p.someAoAcertar) p.destroy();
    });

    // balas
    this.physics.add.collider(this.balas, this.solidos, (b) => this.sumirBala(b));
    this.physics.add.overlap(this.balas, this.inimigos, (b, inim) => {
      this.sumirBala(b, true);
      inim.levarTiro();
    });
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

    // projéteis do chefe
    this.physics.add.collider(this.projeteis, this.solidos, (p) => {
      if (p.quebraNoChao) {
        fumaca(this, p.x, p.y, 4, 0.7);
        p.destroy();
      }
    });
  }

  passaPorCima(jog, plat) {
    // plataforma só segura quem vem de cima e está caindo
    return jog.body.velocity.y >= 0 && jog.body.prev.y + jog.body.height <= plat.body.top + 2;
  }

  machucar(origemX) {
    if (this.acabou) return false;
    const levou = this.jogador.levarDano(origemX, this.time.now);
    if (levou) {
      this.game.events.emit('hud:vida', this.jogador.vida);
      if (this.jogador.vida <= 0) this.perder();
    }
    return levou;
  }

  // --------------------------------------------------------------- tiro
  atirar(j) {
    const b = this.balas.get(j.ponteiraX, j.ponteiraY + Phaser.Math.Between(-1, 1), 'bala');
    if (!b) return;
    b.setActive(true).setVisible(true).setDepth(PROF.balas);
    b.body.enable = true;
    b.body.reset(j.ponteiraX, j.ponteiraY + Phaser.Math.Between(-1, 1));
    b.body.setSize(8, 4);
    b.setFlipX(j.direcao < 0);
    b.setVelocityX(JOGADOR.velocidadeBala * j.direcao);
    b.morreEm = this.time.now + JOGADOR.alcanceBala;
  }

  sumirBala(b, acertou = false) {
    if (!b.active) return;
    if (acertou) {
      const f = this.add.image(b.x, b.y, 'clarao').setDepth(PROF.efeitos).setScale(0.8);
      this.time.delayedCall(40, () => f.destroy());
    }
    b.setActive(false).setVisible(false);
    b.body.enable = false;
  }

  // --------------------------------------------------------------- arena do chefe
  ativarArena() {
    this.arenaAtiva = true;
    const cam = this.cameras.main;
    cam.stopFollow();
    const travar = () => cam.setBounds(this.arenaX0, 0, this.arenaX1 - this.arenaX0, ALTURA);

    // parede invisível atrás do jogador
    const parede = this.add.zone(this.arenaX0 - 8, ALTURA / 2, 16, ALTURA * 2);
    this.physics.add.existing(parede, true);
    this.physics.add.collider(this.jogador, parede);

    // ao travar a câmera, os inimigos do caminho que sobraram (fora da tela, atrás da parede) somem:
    // assim nenhum deles aparece durante a luta
    cam.pan(this.arenaX0 + LARGURA / 2, ALTURA / 2, 600, 'Sine.easeInOut', false, (_, p) => {
      if (p !== 1) return;
      travar();
      this.inimigos.clear(true, true);
    });

    // o chefe cai do céu
    this.time.delayedCall(700, () => {
      const Classe = CHEFES[this.dados.chefe];
      this.chefe = new Classe(this, this.chefeX, -10);
      this.chefe.setFlipX(false);
      this.physics.add.collider(this.chefe, this.solidos, () => {
        if (!this.chefeAterrissou) {
          this.chefeAterrissou = true;
          cam.shake(250, 0.015);
          fumaca(this, this.chefe.x, this.chefe.y, 8, 1.3);
          this.game.events.emit('hud:chefe-entrar', this.dados.nomeChefe, this.dados.descricaoChefe);
          this.time.delayedCall(1400, () => this.chefe.comecar());
        }
      });
      this.physics.add.overlap(this.jogador, this.chefe, () => {
        if (this.chefe.ativo) this.machucar(this.chefe.x);
      });
      this.physics.add.overlap(this.balas, this.chefe, (a, b2) => {
        const bala = a === this.chefe ? b2 : a;
        if (!this.chefe.ativo) return;
        this.sumirBala(bala, true);
        this.chefe.levarTiro(1);
      });
    });
  }

  // O chefe derrotado reclama, joga o saco do aluguel e cai do mapa (ver Boss.cairDoMapa).
  chefeDerrotado(chefe) {
    this.projeteis.clear(true, true);
    chefe.falar(t('chefe.derrotado'), 1600);
    this.time.delayedCall(1100, () => {
      const saco = this.physics.add.sprite(chefe.x, chefe.y - 40, 'saco').setDepth(PROF.itens);
      saco.setVelocity(-90 * (chefe.x > this.jogador.x ? 1 : -1), -260);
      saco.setBounce(0.4).setDragX(120);
      this.physics.add.collider(saco, this.solidos);
      this.physics.add.overlap(this.jogador, saco, () => {
        if (this.acabou) return;
        saco.destroy();
        this.vencer();
      });
      this.time.delayedCall(500, () => chefe.cairDoMapa());
    });
  }

  // --------------------------------------------------------------- fim da fase
  vencer() {
    this.acabou = true;
    this.jogador.congelado = true;
    this.jogador.invencivelAte = Infinity;
    this.jogador.setAlpha(1);
    // prêmio pelo chefe: +1 de HP (até o máximo), que segue para a próxima fase
    if (this.jogador.vida < JOGADOR.hpMax) {
      this.jogador.curar();
      this.game.events.emit('hud:vida', this.jogador.vida);
      textoFlutuante(this, this.jogador.x, this.jogador.y - 56, t('fase.vida'), '#40e0d0');
    }
    const aluguel = this.dados.aluguel;
    this.game.events.emit('hud:aviso', `${t('fase.aluguelRecebido')}\n+${formatarDinheiro(aluguel)}`, VITORIA.proximaFase - 600);
    // o aluguel entra no contador da HUD subindo aos poucos
    this.game.events.emit('hud:dinheiro-somar', this.dinheiro + aluguel, VITORIA.contarDinheiro);
    this.dinheiro += aluguel;
    // segue viagem: depois do aviso ele sai andando pela direita da arena
    this.time.delayedCall(VITORIA.sairAndando, () => {
      this.jogador.setCollideWorldBounds(false);
      this.jogador.andandoSozinho = 1;
    });
    this.time.delayedCall(VITORIA.proximaFase, () => this.irParaProximaFase());
  }

  // Próxima fase começa sozinha, levando o dinheiro; se for a última que existe, tela "CONTINUA..."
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

  // --------------------------------------------------------------- loop
  update(time) {
    this.controles.atualizar();
    this.jogador.atualizar(time, this.controles);
    this.cenario.atualizar(this.cameras.main.scrollX);

    for (const inim of this.inimigos.getChildren()) inim.atualizar();
    if (this.chefe?.active) this.chefe.atualizar();

    // balas que passaram do alcance ou saíram da tela
    const cam = this.cameras.main;
    for (const b of this.balas.getChildren()) {
      if (b.active && (time > b.morreEm || b.x < cam.scrollX - 20 || b.x > cam.scrollX + LARGURA + 20)) this.sumirBala(b);
    }
    // projéteis que saíram da arena
    for (const p of this.projeteis.getChildren()) {
      if (p.x < this.arenaX0 - 20 || p.x > this.arenaX1 + 20 || p.y > ALTURA + 40) p.destroy();
    }

    const j = this.jogador;
    if (j.morto || this.acabou) return;

    // terminou de entrar andando na fase: devolve o controle
    if (this.chegando && j.x >= this.inicioJogador.x) {
      this.chegando = false;
      j.andandoSozinho = 0;
      j.setCollideWorldBounds(true);
    }

    // lembra o último lugar firme para voltar depois de cair num buraco
    if (j.noChao) this.ultimoLugarSeguro = { x: j.x, y: j.y };

    // caiu no buraco
    if (j.y > ALTURA + 30) {
      j.vida -= 1;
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

    // entrou na arena
    if (!this.arenaAtiva && j.x > this.arenaX0 + 24) this.ativarArena();
  }
}
