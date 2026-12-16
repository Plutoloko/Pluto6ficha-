/* ==========================================================================
   PLUTO — assistente animado da Forja de Personagens, no estilo dos
   assistentes do Windows (clipe, cachorro da busca etc.).

   Depende de: pluto-falas.js, pluto-magias.js, pluto-sprites.webp e da ponte
   window.PLUTO6_APP criada no final do app.js. Não altera a ficha do jogador.
   ========================================================================== */
(() => {
  "use strict";

  const FALAS = window.PLUTO_FALAS;
  const APP = window.PLUTO6_APP;
  if (!FALAS || !APP || !window.PLUTO_MAGIAS || !window.PLUTO_CENAS || !window.PLUTO_SONS || !window.PLUTO_FINAL) return;

  const SPRITES_URL = new URL("pluto-sprites.webp", document.currentScript.src).href;
  const ELENCO_URL = new URL("pluto-elenco.webp", document.currentScript.src).href;
  const PREFS_KEY = "pluto6.mascote.v1";
  const reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------------------- Preferências ----------------------------- */

  const prefs = { oculto: false, dicas: true, efeitos: true, sons: false, tamanho: 3, right: 10, bottom: 6, apresentado: false };
  try {
    Object.assign(prefs, JSON.parse(localStorage.getItem(PREFS_KEY) || "{}"));
  } catch { /* sem armazenamento: usa o padrão */ }
  function salvarPrefs() {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch { /* ignora */ }
  }

  /* ------------------------------- Quadros ------------------------------- */
  // Atlas: blocos de 3 colunas (andar, diagonal, dano, magia) + 1 de piscada.
  const T = 32;
  const BLOCO = { andar: 0, diag: 3, dano: 6, magia: 9, pisca: 12 };
  const q = (bloco, col, lin, espelhar = false) => ({
    sx: (BLOCO[bloco] + col) * T,
    sy: lin * T,
    espelhar,
  });
  const ciclo = (lin) => [q("andar", 0, lin), q("andar", 1, lin), q("andar", 2, lin), q("andar", 1, lin)];

  const Q = {
    frente: q("andar", 1, 0),
    piscaMeio: q("pisca", 0, 1),
    pisca: q("pisca", 0, 0),
    esq: ciclo(1),
    dir: ciclo(2),
    costas: q("andar", 1, 3),
    diagEsq: q("diag", 0, 0),
    diagDir: q("diag", 2, 0),
    costasEsq: q("diag", 0, 1),
    costasDir: q("diag", 2, 1),
    bracos: q("dano", 0, 0),
    tombo: q("dano", 1, 0),
    agachado: q("dano", 2, 0),
    tomboLado: q("dano", 0, 1),
    orbe: q("magia", 0, 0),
    portal: q("magia", 1, 0),
    faiscas: q("magia", 2, 0),
    apontaOrbe: q("magia", 0, 1, true),
    // a bola passa da borda do quadro: "sobra" é o resto dela, guardado na célula vazia da folha
    apontaPortal: { ...q("magia", 1, 1, true), sobra: { sx: BLOCO.pisca * T, sy: 3 * T, w: 12 } },
    apontaFim: q("magia", 2, 1, true),
    invoca: q("magia", 0, 3),
    redemoinho: q("magia", 1, 3),
  };

  /* ------------------------------ Animações ------------------------------ */
  // p = passo: quadro, duração em ms e efeitos opcionais.
  const p = (f, ms, extra) => Object.assign({ f, ms }, extra);
  const repetir = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).flat();
  const prep = () => p(Q.frente, 110, { ex: 1.12, ey: 0.86 }); // toma impulso
  const pouso = () => p(Q.frente, 110, { ex: 1.14, ey: 0.85 }); // amortece a queda

  const ANIM = {
    piscar: () => [p(Q.piscaMeio, 60), p(Q.pisca, 100), p(Q.piscaMeio, 60)],

    olhar: () => [p(Q.diagEsq, 900), p(Q.frente, 250), p(Q.diagDir, 900), p(Q.frente, 200)],

    girar: () =>
      [Q.frente, Q.diagEsq, Q.esq[1], Q.costasEsq, Q.costas, Q.costasDir, Q.dir[1], Q.diagDir, Q.frente]
        .map((f) => p(f, 130)),

    passear: () => [
      ...repetir(12, (i) => p(Q.esq[i % 4], 140, { andar: -3, dy: -(i % 2) })),
      p(Q.diagEsq, 700),
      p(Q.frente, 500),
      ...repetir(12, (i) => p(Q.dir[i % 4], 140, { andar: 3, dy: -(i % 2) })),
      p(Q.frente, 150),
    ],

    conjurar: () => [
      prep(),
      p(Q.orbe, 380, { fx: "faisca", som: "magia" }),
      ...repetir(3, () => [p(Q.portal, 150, { fx: "espiral" }), p(Q.portal, 150, { fx: "espiral", dy: -1 })]),
      p(Q.faiscas, 550, { fx: "faisca" }),
      p(Q.frente, 150),
    ],

    apontar: () => [
      p(Q.esq[1], 180),
      p(Q.apontaOrbe, 300),
      p(Q.apontaPortal, 800, { fx: "faiscaEsq" }),
      p(Q.apontaFim, 450),
      p(Q.frente, 150),
    ],

    ritual: () => [
      p(Q.costas, 200),
      p(Q.invoca, 650, { fx: "faisca" }),
      p(Q.redemoinho, 700, { fx: "espiral" }),
      p(Q.invoca, 300),
      p(Q.costas, 150),
      p(Q.frente, 200),
    ],

    sumir: () => [
      p(Q.redemoinho, 220, { fx: "espiral" }),
      p(Q.redemoinho, 80, { ex: 0.8, ey: 1.1, fx: "espiral" }),
      p(Q.redemoinho, 80, { ex: 0.55, ey: 1.25 }),
      p(Q.redemoinho, 80, { ex: 0.3, ey: 1.35 }),
      p(Q.redemoinho, 80, { ex: 0.1, ey: 1.4, fx: "estouro" }),
      p(null, 300),
    ],

    surgir: () => [
      p(null, 280, { fx: "espiral" }),
      p(Q.redemoinho, 80, { ex: 0.1, ey: 1.4, fx: "estouro" }),
      p(Q.redemoinho, 80, { ex: 0.3, ey: 1.35 }),
      p(Q.redemoinho, 80, { ex: 0.55, ey: 1.25 }),
      p(Q.redemoinho, 80, { ex: 0.8, ey: 1.1 }),
      p(Q.redemoinho, 220),
      pouso(),
      p(Q.bracos, 350, { fx: "faisca" }),
      p(Q.frente, 150),
    ],

    comemorar: () => [
      p(Q.frente, 10, { som: "vitoria" }),
      ...repetir(2, () => [
        prep(),
        p(Q.bracos, 90, { dy: -3, ex: 0.9, ey: 1.12, fx: "confete" }),
        p(Q.bracos, 90, { dy: -6 }),
        p(Q.bracos, 130, { dy: -7, fx: "confete" }),
        p(Q.bracos, 90, { dy: -4 }),
        pouso(),
      ]),
      p(Q.frente, 200),
    ],

    susto: () => [
      p(Q.bracos, 140, { dy: -4, ex: 0.88, ey: 1.14, sinal: "!", som: "erro" }),
      ...repetir(3, () => [p(Q.tombo, 80, { dx: -1, sinal: "!" }), p(Q.tombo, 80, { dx: 1, sinal: "!" })]),
      p(Q.tomboLado, 260, { sinal: "!" }),
      p(Q.agachado, 700, { sinal: "!" }),
      p(Q.frente, 150),
    ],

    pensar: () => [
      p(Q.diagEsq, 600, { sinal: "?" }),
      p(Q.diagEsq, 400, { sinal: "?", respira: true }),
      p(Q.diagDir, 700, { sinal: "?" }),
      p(Q.frente, 300, { sinal: "?" }),
    ],

    assentir: () => repetir(3, () => [p(Q.frente, 130, { respira: true }), p(Q.frente, 130)]),

    anotar: () => repetir(4, () => [
      p(Q.diagEsq, 220, { fx: "tinta" }),
      p(Q.diagEsq, 220, { respira: true }),
    ]),

    acenar: () => repetir(3, () => [p(Q.bracos, 200), p(Q.frente, 160)]),

    cutucado: () => [p(Q.tombo, 90, { dx: -1, sinal: "!" }), p(Q.tombo, 90, { dx: 1, sinal: "!" }), p(Q.frente, 500, { sinal: "!" })],

    acordar: () => [p(Q.agachado, 200, { sinal: "!" }), p(Q.bracos, 300, { sinal: "!" }), p(Q.frente, 200)],

    dormir: () => [p(Q.agachado, 2400, { sinal: "z" })],

    arrastado: () => [p(Q.tombo, 140), p(Q.tomboLado, 140)],

    cair: () => [p(Q.agachado, 130, { ex: 1.15, ey: 0.82 }), p(Q.agachado, 220), p(Q.frente, 150)],

    dado: (valor) => [
      p(Q.bracos, 10, { som: "dado" }),
      ...repetir(11, (i) =>
        p(i < 4 ? Q.bracos : Q.frente, 85, {
          dado: 1 + Math.floor(Math.random() * 6),
          dadoY: Math.round(-Math.sin((i / 10) * Math.PI) * 6),
        })
      ),
      p(Q.frente, 1500, { dado: valor, dadoY: 0 }),
    ],
  };

  /* ------------------------- Magias e trapalhadas ------------------------ */

  const SONS = window.PLUTO_SONS();
  let silencio = false; // cenas que o Pluto faz sozinho não fazem barulho
  const som = (nome) => { if (prefs.sons && !prefs.oculto && !silencio) SONS.tocar(nome); };

  const KIT = {
    p, Q, repetir, som,
    sorteio: (a, b) => a + Math.random() * (b - a),
    um: (lista) => lista[Math.floor(Math.random() * lista.length)],
    dizer: (...args) => dizer(...args),
    tocar: (nome, opcoes) => tocar(nome, opcoes),
    palco: {
      efeito: (dur, desenhar, fim, opcoes) => efeito(dur, desenhar, fim, opcoes),
      origem: () => origem(),
      tela: () => {
        const px = palco.hidden ? escala : pixel;
        return { w: Math.ceil(document.documentElement.clientWidth / px), h: Math.ceil(window.innerHeight / px) };
      },
      alvo: (no) => alvoNoPalco(no),
      visivel: (no) => visivel(no),
      tremer: (no) => tremer(no),
      calmo: () => reduzMovimento.matches,
      sprite: (c, f, x, y, w, h) => c.drawImage(folha, f.sx, f.sy, T, T, Math.round(x), Math.round(y), w, h),
      botoes: (areas, aoClicar) => criarBotoes(areas, aoClicar),
      limparBotoes: () => limparBotoes(),
      balao: { centro: () => centroDoBalao(), puxar: (x, y, ms) => puxarBalao(x, y, ms) },
    },
  };
  const MAGIAS = window.PLUTO_MAGIAS(KIT);
  const CENAS = window.PLUTO_CENAS(KIT, MAGIAS.pinceis);
  Object.assign(ANIM, MAGIAS.animacoes, CENAS.animacoes);
  const GRIMORIO = [...MAGIAS.grimorio, ...CENAS.magias];

  /* --------------------------------- DOM --------------------------------- */

  const el = (tag, cls, attrs = {}) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    return node;
  };

  const raiz = el("div", "pluto-raiz");
  const boneco = el("div", "pluto-mascote");
  const canvas = el("canvas", "", { width: "56", height: "56", "aria-hidden": "true" });
  const toque = el("button", "pluto-toque", {
    type: "button",
    "aria-label": `${FALAS.nome}, seu assistente. Abrir opções`,
    title: `${FALAS.nome} — clique para opções, arraste para mover`,
  });
  boneco.append(canvas, toque);

  const balao = el("div", "pluto-balao", { role: "dialog", "aria-label": `Fala do ${FALAS.nome}` });
  balao.hidden = true;
  const menu = el("div", "pluto-menu", { role: "menu" });
  menu.hidden = true;
  const chamar = el("button", "pluto-chamar", { type: "button" });
  chamar.textContent = `✨ Chamar ${FALAS.nome}`;
  chamar.hidden = true;
  const leitor = el("div", "pluto-leitor", { "aria-live": "polite" });

  const palco = el("canvas", "pluto-palco", { "aria-hidden": "true" });
  palco.hidden = true;

  // ponteiro em forma de sapo (quando o Pluto perde a paciência)
  const estiloSapo = el("style");
  estiloSapo.textContent = `html.pluto-sapo, html.pluto-sapo * { cursor: url("${CENAS.cursorSapo()}") 16 14, auto !important; }`;

  raiz.append(estiloSapo, boneco, palco, balao, menu, chamar, leitor);
  document.body.appendChild(raiz);

  const ctx = canvas.getContext("2d");
  const pctx = palco.getContext("2d");
  const sprites = new Image();

  // A folha traz três fases empilhadas; as estrelas da roupa cintilam trocando de fase.
  // Só se copia pixel (sem ler), então continua funcionando direto do arquivo (file://).
  const folha = el("canvas", "", { width: "416", height: "128" });
  const fctx = folha.getContext("2d");
  let fase = -1;
  function cintilar(agora) {
    // conta as fases pela altura: se o navegador guardou a folha antiga (uma só), nada some
    const fases = Math.max(1, Math.floor(sprites.naturalHeight / folha.height));
    const nova = reduzMovimento.matches ? 0 : Math.floor(agora / 520) % fases;
    if (nova === fase) return;
    fase = nova;
    fctx.clearRect(0, 0, folha.width, folha.height);
    fctx.drawImage(sprites, 0, fase * folha.height, folha.width, folha.height, 0, 0, folha.width, folha.height);
  }

  // cortina final (ao salvar o PDF)
  const FINAL = window.PLUTO_FINAL({ raiz, atlas: folha, Q, elencoUrl: ELENCO_URL, som, textos: FALAS.final });
  let ausente = false; // o Pluto se desfez no fim do espetáculo
  let estreia = 0; // apresentação marcada, esperando a janela de impressão fechar
  const emCena = () => !!estreia || FINAL.ativo();

  /* ----------------------------- Tamanho/lugar --------------------------- */

  let escala = 3;
  let passeioX = 0; // deslocamento temporário durante a caminhada (px nativos)

  function posicionarBoneco() {
    escala = window.innerWidth < 720 ? Math.min(prefs.tamanho, 2) : prefs.tamanho;
    const lado = 56 * escala;
    boneco.style.width = boneco.style.height = `${lado}px`;
    // mantém o personagem (e não as bordas vazias do canvas) dentro da tela
    const maxR = window.innerWidth - 44 * escala;
    const maxB = window.innerHeight - 34 * escala;
    const right = Math.max(-12 * escala, Math.min(prefs.right, maxR));
    const bottom = Math.max(0, Math.min(prefs.bottom, maxB));
    boneco.style.right = `${right}px`;
    boneco.style.bottom = `${bottom}px`;
    boneco.style.transform = `translateX(${passeioX * escala}px)`;
    if (!balao.hidden) posicionarBalao();
  }

  /* ---------------------------- Palco (tela toda) ------------------------ */
  // Desenhado em "pixelões" do mesmo tamanho dos do mascote.

  let efeitos = [];
  let pixel = 3;

  function abrirPalco() {
    pixel = escala;
    palco.width = Math.ceil(document.documentElement.clientWidth / pixel);
    palco.height = Math.ceil(window.innerHeight / pixel);
    palco.style.width = `${palco.width * pixel}px`;
    palco.style.height = `${palco.height * pixel}px`;
    palco.hidden = false;
  }
  function fecharPalco() {
    efeitos = [];
    palco.hidden = true;
    limparBotoes();
  }
  /** Áreas clicáveis por cima do palco (o jogo da Ilusão). */
  let botoesDaCena = [];
  function limparBotoes() {
    botoesDaCena.forEach((b) => b.remove());
    botoesDaCena = [];
  }
  function criarBotoes(areas, aoClicar) {
    limparBotoes();
    if (!prefs.efeitos || prefs.oculto) return;
    if (palco.hidden) abrirPalco();
    botoesDaCena = areas.map((a, i) => {
      const b = el("button", "pluto-copia", { type: "button", "aria-label": `Cópia ${i + 1} do ${FALAS.nome}` });
      Object.assign(b.style, { left: `${a.x * pixel}px`, top: `${a.y * pixel}px`, width: `${a.w * pixel}px`, height: `${a.h * pixel}px` });
      b.onclick = () => aoClicar(i);
      raiz.append(b);
      return b;
    });
  }
  /** Cenas que escondem o boneco somem se outra animação começar. */
  function limparCena() {
    efeitos = efeitos.filter((e) => !e.exclusivo);
    limparBotoes();
  }
  /** Adiciona um efeito: desenhar(ctx, progresso 0..1, tempo, dt). */
  function efeito(dur, desenhar, fim, opcoes) {
    if (!prefs.efeitos || prefs.oculto) return;
    if (palco.hidden) abrirPalco();
    efeitos.push({ t: 0, dur, desenhar, fim, ...opcoes });
  }
  function moverPalco(dt) {
    if (palco.hidden) return;
    pctx.clearRect(0, 0, palco.width, palco.height);
    pctx.imageSmoothingEnabled = false;
    for (const e of [...efeitos]) {
      e.t += dt;
      e.desenhar(pctx, Math.min(1, e.t / e.dur), e.t, dt);
    }
    const prontos = efeitos.filter((e) => e.t >= e.dur);
    efeitos = efeitos.filter((e) => e.t < e.dur);
    prontos.forEach((e) => e.fim?.());
    if (!efeitos.length) palco.hidden = true;
  }
  function origem() {
    const r = canvas.getBoundingClientRect();
    const px = palco.hidden ? escala : pixel;
    return { x: r.left / px, y: r.top / px };
  }
  function visivel(no) {
    if (!no) return false;
    const r = no.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
  }
  /** Centro de um elemento da página; sem elemento, um ponto qualquer do alto. */
  function alvoNoPalco(no) {
    const px = palco.hidden ? escala : pixel;
    if (visivel(no)) {
      const r = no.getBoundingClientRect();
      return { x: (r.left + r.width / 2) / px, y: (r.top + r.height / 2) / px, el: no };
    }
    return {
      x: (window.innerWidth * sorteio(0.2, 0.55)) / px,
      y: (window.innerHeight * sorteio(0.25, 0.5)) / px,
      el: null,
    };
  }
  /** Chacoalhão só visual no elemento atingido. */
  function tremer(no) {
    if (!no?.animate || reduzMovimento.matches) return;
    no.animate(
      [0, -6, 5, -4, 3, -1, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 380, easing: "linear" }
    );
  }
  window.addEventListener("resize", fecharPalco);

  /* ------------------------------ Partículas ----------------------------- */

  const CORES = ["#35d7f2", "#1f8fe0", "#8b4fd8", "#c96bf0", "#ffd66b", "#ffffff"];
  let particulas = [];
  const sorteio = (a, b) => a + Math.random() * (b - a);
  const um = (lista) => lista[Math.floor(Math.random() * lista.length)];

  function soltar(tipo) {
    const nova = (o) => particulas.push({ vx: 0, vy: 0, g: 0, s: 1, idade: 0, cor: um(CORES), ...o });
    if (tipo === "faisca") {
      for (let i = 0; i < 3; i++)
        nova({ x: sorteio(14, 42), y: sorteio(32, 50), vy: sorteio(-0.018, -0.006), vida: sorteio(400, 800) });
    } else if (tipo === "faiscaEsq") {
      for (let i = 0; i < 3; i++)
        nova({ x: sorteio(10, 16), y: sorteio(36, 46), vx: sorteio(-0.022, -0.008), vy: sorteio(-0.008, 0.008), vida: sorteio(350, 700) });
    } else if (tipo === "espiral") {
      for (let i = 0; i < 4; i++)
        nova({ orbita: true, ang: sorteio(0, 6.28), raio: sorteio(12, 21), x: 28, y: 40, vida: sorteio(350, 650), s: Math.random() < 0.3 ? 2 : 1 });
    } else if (tipo === "estouro") {
      for (let i = 0; i < 26; i++) {
        const a = sorteio(0, 6.28), v = sorteio(0.01, 0.045);
        nova({ x: 28, y: 40, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: sorteio(300, 650) });
      }
    } else if (tipo === "confete") {
      for (let i = 0; i < 9; i++)
        nova({ x: sorteio(6, 50), y: sorteio(6, 22), vx: sorteio(-0.008, 0.008), vy: sorteio(-0.012, 0.008), g: 0.00004,
          cor: um(["#ff5d5d", "#ffd66b", "#5be37a", "#35d7f2", "#c96bf0"]), vida: sorteio(600, 1100) });
    } else if (tipo === "tinta") {
      nova({ x: sorteio(12, 17), y: sorteio(42, 47), vx: -0.004, vy: -0.01, cor: "#ffd66b", vida: 450 });
    }
  }

  function moverParticulas(dt) {
    for (const k of particulas) {
      k.idade += dt;
      if (k.orbita) {
        k.ang += dt * 0.011;
        k.raio *= 1 - dt * 0.0011;
        k.x = 28 + Math.cos(k.ang) * k.raio;
        k.y = 40 + Math.sin(k.ang) * k.raio * 0.55;
      } else {
        k.vy += k.g * dt;
        k.x += k.vx * dt;
        k.y += k.vy * dt;
      }
    }
    particulas = particulas.filter((k) => k.idade < k.vida);
  }

  /* ------------------------------- Desenho ------------------------------- */

  const GLIFOS = {
    "!": ["##", "##", "##", "##", "##", "..", "##"],
    "?": [".###.", "##.##", "...##", "..##.", "..#..", ".....", "..#.."],
    z: ["####", "..#.", ".#..", "####"],
  };
  const PINTAS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

  function glifo(nome, x, y, cor) {
    const linhas = GLIFOS[nome];
    const pintar = (dx, dy, c) => {
      ctx.fillStyle = c;
      linhas.forEach((l, j) => [...l].forEach((ch, i) => ch === "#" && ctx.fillRect(x + i + dx, y + j + dy, 1, 1)));
    };
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) pintar(dx, dy, "#140c1e");
    pintar(0, 0, cor);
  }

  function desenharDado(valor, desloc) {
    const x = 22, y = 9 + desloc;
    ctx.fillStyle = "#140c1e";
    ctx.fillRect(x, y - 1, 11, 13);
    ctx.fillRect(x - 1, y, 13, 11);
    ctx.fillStyle = "#f6efdc";
    ctx.fillRect(x, y, 11, 11);
    ctx.fillStyle = valor === 6 ? "#b3261e" : "#2a1747";
    for (const n of PINTAS[valor]) ctx.fillRect(x + 1 + (n % 3) * 4, y + 1 + Math.floor(n / 3) * 4, 2, 2);
  }

  function desenhar(passo, agora) {
    ctx.clearRect(0, 0, 56, 56);
    ctx.imageSmoothingEnabled = false;
    const f = passo.f;

    if (f) {
      const ex = passo.ex || 1;
      // sombra
      const alto = -(passo.dy || 0);
      const meia = Math.max(3, Math.round((12 - alto / 2) * ex));
      ctx.fillStyle = `rgba(0,0,0,${passo.alfa === undefined ? 0.28 : 0.08 + 0.2 * passo.alfa})`;
      ctx.fillRect(28 - meia, 53, meia * 2, 2);
      ctx.fillRect(28 - meia + 3, 52, meia * 2 - 6, 4);

      const w = Math.max(1, Math.round(T * ex));
      const h = Math.round(T * (passo.ey || 1));
      const x = Math.round(28 - w / 2) + (passo.dx || 0);
      const y = 22 + T - h + (passo.dy || 0);

      ctx.save();
      if (f.espelhar) {
        ctx.translate(56, 0);
        ctx.scale(-1, 1);
      }
      const dx = f.espelhar ? 56 - x - w : x;
      if (passo.alfa !== undefined) ctx.globalAlpha = passo.alfa;
      if (passo.respira) {
        // só o tronco sobe e desce; os pés ficam no chão
        ctx.drawImage(folha, f.sx, f.sy, T, 26, dx, y + 1, w, 26);
        ctx.drawImage(folha, f.sx, f.sy + 26, T, 6, dx, y + 26, w, 6);
      } else {
        ctx.drawImage(folha, f.sx, f.sy, T, T, dx, y, w, h);
        if (f.sobra) ctx.drawImage(folha, f.sobra.sx, f.sobra.sy, f.sobra.w, T, dx + w, y, Math.round((f.sobra.w * w) / T), h);
      }
      if (passo.mascara) {
        ctx.globalAlpha = 1;
        ctx.drawImage(folha, BLOCO.pisca * T, 2 * T, T, T, dx, y, w, h);
      }
      ctx.restore();
    }
    passo.desenho?.(ctx, agora, passo);
    if (f && (assombrado || passo.fantasma)) CENAS.fantasma(ctx, agora, passo.fantasma);

    for (const k of particulas) {
      ctx.globalAlpha = Math.min(1, (1 - k.idade / k.vida) * 2);
      ctx.fillStyle = k.cor;
      ctx.fillRect(Math.round(k.x), Math.round(k.y), k.s, k.s);
    }
    ctx.globalAlpha = 1;

    if (passo.sinal === "!") glifo("!", 27, 12 + (Math.floor(agora / 120) % 2), "#ffd23f");
    else if (passo.sinal === "?") glifo("?", 26, 12 + (Math.floor(agora / 300) % 2), "#6fe3ff");
    else if (passo.sinal === "z") {
      const t = (agora / 900) % 3;
      glifo("z", 33, 20 - Math.floor(t * 2), "#e8e4ff");
      if (t > 1) glifo("z", 39, 16 - Math.floor(t), "#e8e4ff");
    }
    if (passo.dado) desenharDado(passo.dado, passo.dadoY || 0);
  }

  /* ------------------------------- Player -------------------------------- */

  let atual = null; // { nome, passos, i, t, repete, depois }
  let assombrado = false; // a ficha tem a Desvantagem Assombrado
  let relogio = 0;
  let ultimoEfeito = 0;
  let proximaPiscada = 2000;
  let olharPara = 0; // -1 esquerda, 1 direita (acompanha o mouse)
  let olharAte = 0;

  const SEM_PALCO = {
    bolaDeFogo: "conjurar", relampago: "ritual", pedra: "susto", kobolds: "susto", meteoro: "susto",
    ilusao: "girar", megalon: "comemorar", gato: "susto", sapo: "acenar", corvo: "olhar", visita: "acenar", familiar: "acenar",
  };

  function entrarPasso() {
    const passo = atual.passos[atual.i];
    if (passo.som) som(passo.som);
    passo.acao?.();
    if (passo.andar) {
      // não sai da tela ao passear para a esquerda
      const r = toque.getBoundingClientRect();
      if (!(passo.andar < 0 && r.left < 24)) passeioX = Math.min(0, passeioX + passo.andar);
      boneco.style.transform = `translateX(${passeioX * escala}px)`;
    }
  }

  function tocar(nome, { repete = false, depois, arg, pedido = false, mudo = false } = {}) {
    if (reduzMovimento.matches && !pedido && nome !== "piscar" && nome !== "dado") {
      // movimento reduzido: sem pulos, teleportes ou passeios
      atual = null;
      particulas = [];
      if (depois) depois();
      return;
    }
    if (nome !== "piscar") {
      silencio = mudo;
      limparCena();
    }
    // com "Efeitos na tela" desligado, troca as cenas que dependem do palco
    if (!prefs.efeitos) nome = SEM_PALCO[nome] || nome;
    if (nome !== "passear" && passeioX) {
      passeioX = 0;
      boneco.style.transform = "translateX(0)";
    }
    atual = { nome, passos: ANIM[nome](arg), i: 0, t: 0, repete, depois };
    entrarPasso();
  }

  function quadroParado(agora) {
    let f = Q.frente;
    if (agora < olharAte && olharPara) f = olharPara < 0 ? Q.diagEsq : Q.diagDir;
    return { f, respira: f === Q.frente && !reduzMovimento.matches && agora % 2600 > 1400 };
  }

  let antes = performance.now();
  function quadro(agora) {
    const dt = Math.min(80, agora - antes);
    antes = agora;
    relogio += dt;
    cintilar(relogio);

    if (atual) {
      atual.t += dt;
      while (atual && atual.t >= atual.passos[atual.i].ms) {
        atual.t -= atual.passos[atual.i].ms;
        atual.i++;
        if (atual.i >= atual.passos.length) {
          if (atual.repete) atual.i = 0;
          else {
            const { depois } = atual;
            atual = null;
            if (passeioX) {
              passeioX = 0;
              boneco.style.transform = "translateX(0)";
            }
            if (depois) depois();
            continue;
          }
        }
        entrarPasso();
      }
    } else if (relogio > proximaPiscada) {
      proximaPiscada = relogio + sorteio(2500, 5500);
      if (!(relogio < olharAte && olharPara)) tocar("piscar");
    }

    if (!boneco.hidden) {
      const passo = atual ? atual.passos[atual.i] : quadroParado(relogio);
      if (passo.fx && relogio - ultimoEfeito > 70) {
        ultimoEfeito = relogio;
        soltar(passo.fx);
      }
      moverParticulas(dt);
      if (sprites.complete) desenhar(passo, relogio);
      const noAr = passo.balao ?? (passo.voa ? passo.dy || 0 : 0); // sobe o balão para não cobrir a cena
      if (noAr !== altura) {
        altura = noAr;
        if (!balao.hidden && !balaoDoJogador) posicionarBalao();
      }
      moverPalco(dt);
    }
    requestAnimationFrame(quadro);
  }

  /* --------------------------------- Balão ------------------------------- */

  let altura = 0; // quanto o Pluto está no ar (negativo = para cima)
  let balaoTimer = 0;
  let digitando = 0;
  let balaoDoJogador = false; // aberto pelo jogador: falas automáticas não atropelam

  let geracaoBalao = 0;

  function centroDoBalao() {
    if (balao.hidden || balaoDoJogador) return null;
    const r = balao.getBoundingClientRect();
    return { x: (r.left + r.width / 2) / pixel, y: (r.top + r.height / 2) / pixel };
  }
  /** O sapo puxa o balão até a boca. */
  function puxarBalao(x, y, ms) {
    if (balao.hidden || balaoDoJogador || !balao.animate) return;
    const r = balao.getBoundingClientRect();
    const esta = geracaoBalao;
    const dx = x * pixel - (r.left + r.width / 2), dy = y * pixel - (r.top + r.height / 2);
    balao.animate([{ transform: "none" }, { transform: `translate(${dx}px, ${dy}px) scale(0.04)` }], { duration: ms, easing: "ease-in" })
      .onfinish = () => { if (esta === geracaoBalao) fecharBalao(); };
  }

  function fecharBalao() {
    geracaoBalao++;
    clearTimeout(balaoTimer);
    clearInterval(digitando);
    balao.hidden = true;
    balaoDoJogador = false;
  }

  function posicionarBalao() {
    const r = toque.getBoundingClientRect();
    const w = balao.offsetWidth, h = balao.offsetHeight;
    const vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const cx = r.left + r.width / 2;
    let left = cx > vw / 2 ? cx - w + 48 : cx - 48;
    left = Math.max(8, Math.min(left, vw - w - 8));
    let top = r.top - h - 14 + altura * escala;
    let ponta = "baixo";
    if (top < 8) {
      top = r.bottom + 14;
      ponta = "cima";
      if (top + h > vh - 8) {
        // não cabe nem em cima nem embaixo: vai para o lado
        ponta = "nenhuma";
        top = Math.max(8, vh - h - 8);
        left = cx > vw / 2 ? Math.max(8, r.left - w - 10) : Math.min(vw - w - 8, r.right + 10);
      }
    }
    balao.style.left = `${left}px`;
    balao.style.top = `${top}px`;
    balao.dataset.ponta = ponta;
    balao.style.setProperty("--ponta-x", `${Math.max(14, Math.min(cx - left, w - 14))}px`);
  }

  /**
   * Mostra um balão. opcoes = [{ rotulo, detalhe, acao }]
   * duracao 0 = fica até o jogador fechar.
   */
  function falar({ titulo, texto, opcoes, busca, duracao, doJogador = false, semDigitar = false, grade = false }) {
    if (prefs.oculto) return false;
    if (!doJogador && balaoDoJogador && !balao.hidden) return false;
    fecharBalao();
    balaoDoJogador = doJogador;
    balao.textContent = "";

    const x = el("button", "pluto-x", { type: "button", "aria-label": "Fechar balão" });
    x.textContent = "×";
    x.onclick = fecharBalao;
    balao.append(x);

    if (titulo) {
      const h = el("div", "pluto-titulo");
      h.textContent = titulo;
      balao.append(h);
    }
    let corpo = null;
    if (texto) {
      corpo = el("div", "pluto-texto");
      corpo.textContent = texto;
      balao.append(corpo);
    }
    if (opcoes?.length) {
      const lista = el("div", grade ? "pluto-opcoes pluto-grade" : "pluto-opcoes");
      for (const o of opcoes) {
        const b = el("button", "", { type: "button" });
        b.textContent = o.rotulo;
        if (o.detalhe) {
          const d = el("small");
          d.textContent = o.detalhe;
          b.append(d);
        }
        b.onclick = () => {
          fecharBalao();
          o.acao();
        };
        lista.append(b);
      }
      balao.append(lista);
    }
    if (busca) {
      const form = el("form", "pluto-busca");
      const campo = el("input", "", { type: "search", placeholder: FALAS.menu.buscaDica, "aria-label": "Pesquisar no manual" });
      const ok = el("button", "", { type: "submit" });
      ok.textContent = FALAS.menu.buscar;
      form.append(campo, ok);
      form.onsubmit = (e) => {
        e.preventDefault();
        if (campo.value.trim()) pesquisar(campo.value.trim());
      };
      balao.append(form);
    }

    balao.hidden = false;
    posicionarBalao();
    leitor.textContent = [titulo, texto].filter(Boolean).join(" ");

    // efeito de "digitando", como nos assistentes antigos
    if (corpo && !semDigitar && !reduzMovimento.matches) {
      corpo.style.minHeight = `${corpo.offsetHeight}px`;
      let n = 0;
      corpo.textContent = "";
      digitando = setInterval(() => {
        n += 2;
        corpo.textContent = texto.slice(0, n);
        if (n >= texto.length) clearInterval(digitando);
      }, 24);
    }

    const tempo = duracao ?? Math.max(5500, 60 * ((texto || "").length + (titulo || "").length));
    if (tempo > 0) {
      const armar = () => {
        clearTimeout(balaoTimer);
        balaoTimer = setTimeout(() => {
          if (balao.matches(":hover") || balao.contains(document.activeElement)) armar();
          else fecharBalao();
        }, tempo);
      };
      armar();
    }
    return true;
  }

  const preencher = (modelo, dados = {}) => {
    const nome = APP.getSnapshot().name;
    const base = { mascote: FALAS.nome, virgulaNome: nome ? `, ${nome}` : "", nome };
    return String(modelo).replace(/\{(\w+)\}/g, (_, k) => dados[k] ?? base[k] ?? "");
  };

  /* ------------------------------ Ações do menu -------------------------- */

  function dicaDaEtapa(doJogador = true) {
    const s = APP.getSnapshot();
    tocar(s.stepId === "magias" ? "conjurar" : "apontar");
    falar({ texto: FALAS.etapas[s.stepId] || FALAS.etapas.destino, doJogador, duracao: doJogador ? 0 : undefined });
  }

  function abrirMenuPrincipal() {
    fecharMenu();
    tocar("assentir");
    const bicho = familiarDe(APP.getSnapshot());
    falar({
      titulo: FALAS.menu.titulo,
      doJogador: true,
      duracao: 0,
      busca: true,
      opcoes: [
        { rotulo: FALAS.menu.dica, acao: () => dicaDaEtapa() },
        { rotulo: FALAS.menu.conferir, acao: conferirFicha },
        { rotulo: FALAS.menu.magia, acao: abrirGrimorio },
        ...(bicho ? [{ rotulo: preencher(FALAS.menu.familiar, { bicho }), acao: () => lancar("familiar", null, { especie: bicho }) }] : []),
        { rotulo: FALAS.menu.dado, acao: rolarDado },
        { rotulo: FALAS.menu.truque, acao: () => truque() },
        { rotulo: prefs.sons ? FALAS.menu.semSom : FALAS.menu.comSom, acao: alternarSons },
        { rotulo: preencher(FALAS.menu.ocultar), acao: ocultar },
      ],
    });
  }

  const familiarDe = (s) => s.advantages.find((a) => a.id === "adv-familiar")?.choice || "";

  /**
   * Fala curta durante uma cena. Por padrão não passa por cima de outro balão;
   * com "forcar" troca uma fala automática (nunca um balão que o jogador abriu).
   */
  function dizer(chave, forcar = false, dados, duracao = 2600) {
    const fala = FALAS.magias[chave];
    if (!fala || prefs.oculto) return;
    if (forcar && !balaoDoJogador) fecharBalao();
    if (balao.hidden) falar({ texto: preencher(fala, dados), duracao });
  }

  function lancar(nome, alvoEl, extra) {
    fecharBalao();
    tocar(nome, { arg: { alvoEl, ...extra }, pedido: true });
  }

  function alternarSons() {
    prefs.sons = !prefs.sons;
    salvarPrefs();
    tocar("assentir");
    som("magia");
  }

  function abrirGrimorio() {
    const todas = [...GRIMORIO, ...MAGIAS.trapalhadas];
    falar({
      titulo: preencher(FALAS.menu.grimorio),
      doJogador: true,
      duracao: 0,
      grade: true,
      opcoes: [
        ...GRIMORIO.map((n) => ({ rotulo: FALAS.nomesDasMagias[n], acao: () => lancar(n) })),
        { rotulo: FALAS.menu.surpresa, acao: () => lancar(um(todas)) },
      ],
    });
  }

  let ultimoTruque = "";
  // calmo: sem cenas que mudam os cliques de lugar (usado no duplo clique)
  function truque({ calmo = false } = {}) {
    const opcoes = ["conjurar", "ritual", "girar", "comemorar", "passear", "apontar", "acenar", "leitura", "gato", "sapo", "corvo",
      ...GRIMORIO, ...MAGIAS.trapalhadas].filter((n) => n !== ultimoTruque && !(calmo && (n === "ilusao" || n === "passear")));
    ultimoTruque = um(opcoes);
    fecharBalao();
    tocar(ultimoTruque, { pedido: true });
  }

  function rolarDado() {
    const valor = 1 + Math.floor(Math.random() * 6);
    const fim = () => {
      const fala = valor === 6 ? FALAS.dado.seis : valor === 1 ? FALAS.dado.um : preencher(FALAS.dado.outro, { valor });
      falar({ texto: fala, doJogador: true, duracao: 5000 });
      if (valor === 6) tocar("comemorar");
      else if (valor === 1) tocar("susto");
    };
    tocar("dado", { arg: valor, depois: fim });
  }

  function conferirFicha() {
    const s = APP.getSnapshot();
    const t = s.totals;
    const itens = [];
    const add = (rotulo, stepId) => itens.push({ rotulo, detalhe: "ir até lá", acao: () => { APP.irPara(stepId); } });

    if (!s.name) add("Falta o nome do personagem", "destino");
    if (t.remaining < 0) add(`Orçamento estourado em ${-t.remaining} PP`, "atributos");
    if (t.remaining > 0) add(`Ainda há ${t.remaining} PP livre(s)`, "vantagens");
    const acima = Object.entries(s.attrs).filter(([, v]) => v > s.attrCap).map(([k]) => k);
    if (acima.length) add(`${acima.join(", ")} acima do teto ${s.attrCap} do patamar`, "atributos");
    for (const a of s.advantages.filter((a) => a.missingChoice && !a.racial)) add(`Escolha a opção de ${a.name}`, "vantagens");
    for (const d of s.disadvantages.filter((d) => d.missingOption)) add(`Escolha a variante de ${d.name}`, "desvantagens");
    if (s.disadvantages.filter((d) => d.kind === "Livre").length > 3) add("Mais de 3 Desvantagens livres", "desvantagens");
    if (s.hasMagic && !s.spells.length) add("Você tem magia, mas o Grimório está vazio", "magias");
    if (!s.hasPortrait) add("Sem retrato (opcional)", "destino");
    if (!s.hasBio) add("História em branco (opcional)", "historia");

    if (!itens.length) {
      tocar("comemorar");
      falar({ titulo: "Tudo certo!", texto: "Não achei nada faltando. Pode salvar o PDF.", doJogador: true, duracao: 0,
        opcoes: [{ rotulo: "Ver a ficha final", acao: () => APP.irPara("ficha") }] });
    } else {
      tocar("pensar");
      falar({ titulo: "Dei uma olhada na sua ficha:", opcoes: itens.slice(0, 6), doJogador: true, duracao: 0 });
    }
  }

  const semAcento = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  function pesquisar(termo) {
    const D = window.PLUTO6_DATA || {};
    const grupos = [
      ["race", "Raça", D.races],
      ["adv", "Vantagem", [...(D.advantages || []), ...(D.extensionAdvantages || [])]],
      ["dis", "Desvantagem", D.disadvantages],
      ["skill", "Perícia", D.skills],
      ["spell", "Magia", D.grimoire],
      ["item", "Item", D.items],
    ];
    const alvo = semAcento(termo);
    const achados = [];
    for (const [tipo, rotulo, lista] of grupos) {
      for (const it of lista || []) {
        const nome = semAcento(it.name);
        let nota = 9;
        if (nome === alvo) nota = 0;
        else if (nome.startsWith(alvo)) nota = 1;
        else if (nome.includes(alvo)) nota = 2;
        else if (alvo.length > 3 && semAcento(`${it.description || it.desc || it.racialAdvantage || it.effect || ""}`).includes(alvo)) nota = 3;
        if (nota < 9) achados.push({ tipo, rotulo, it, nota });
      }
    }
    achados.sort((a, b) => a.nota - b.nota || a.it.name.length - b.it.name.length);

    if (!achados.length) {
      tocar("pensar");
      falar({ texto: `Não achei nada sobre “${termo}”. Tente outra palavra.`, busca: true, doJogador: true, duracao: 0 });
      return;
    }
    tocar("conjurar");
    falar({
      titulo: `Encontrei ${achados.length} resultado(s):`,
      doJogador: true,
      duracao: 0,
      busca: true,
      opcoes: achados.slice(0, 5).map((a) => ({
        rotulo: a.it.name,
        detalhe: a.rotulo,
        acao: () => {
          const r = semComentar(() => APP.mostrar(a.tipo, a.it.id));
          if (!r) return;
          falar({
            texto: r.navegou
              ? `Aqui está: ${r.nome}. A regra completa está no card de descrição.`
              : `Essa etapa está bloqueada no Modo Guiado, mas abri a regra de ${r.nome} no card de descrição.`,
            doJogador: true,
          });
          tocar("apontar");
          document.getElementById("inspector-card")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
        },
      })),
    });
  }

  /* -------------------------- Ocultar / chamar --------------------------- */

  function ocultar() {
    fecharBalao();
    fecharMenu();
    prefs.oculto = true;
    salvarPrefs();
    fecharPalco();
    const fim = () => {
      if (!prefs.oculto) return;
      boneco.hidden = true;
      chamar.hidden = false;
      document.body.classList.remove("pluto-ativo");
    };
    tocar("sumir", { depois: fim });
  }

  function mostrarBoneco() {
    ausente = false;
    prefs.oculto = false;
    salvarPrefs();
    boneco.hidden = false;
    chamar.hidden = true;
    document.body.classList.add("pluto-ativo");
    posicionarBoneco();
  }

  chamar.onclick = () => {
    mostrarBoneco();
    tocar("surgir", { depois: () => falar({ texto: "Voltei! Clique em mim se precisar.", duracao: 4000 }) });
  };

  /* ----------------------- Menu do botão direito ------------------------- */

  function fecharMenu() { menu.hidden = true; }

  function abrirMenuContexto(x, y) {
    fecharBalao();
    menu.textContent = "";
    const item = (rotulo, acao, marcado) => {
      const b = el("button", "", { type: "button", role: marcado === undefined ? "menuitem" : "menuitemcheckbox" });
      if (marcado !== undefined) b.setAttribute("aria-checked", String(marcado));
      b.textContent = rotulo;
      b.onclick = () => { fecharMenu(); acao(); };
      menu.append(b);
    };
    const linha = () => menu.append(el("hr"));

    item("Animar!", () => truque());
    item("Opções…", abrirMenuPrincipal);
    linha();
    item("Dicas automáticas", () => { prefs.dicas = !prefs.dicas; salvarPrefs(); tocar("assentir"); }, prefs.dicas);
    item("Efeitos na tela", () => { prefs.efeitos = !prefs.efeitos; salvarPrefs(); if (!prefs.efeitos) fecharPalco(); }, prefs.efeitos);
    item("Sons", alternarSons, prefs.sons);
    for (const [n, rotulo] of [[2, "Pequeno"], [3, "Médio"], [4, "Grande"]]) {
      item(rotulo, () => { prefs.tamanho = n; salvarPrefs(); posicionarBoneco(); }, prefs.tamanho === n);
    }
    item("Voltar para o canto", () => {
      prefs.right = 10; prefs.bottom = 6; salvarPrefs();
      tocar("surgir"); posicionarBoneco();
    });
    linha();
    item("Ocultar", ocultar);

    menu.hidden = false;
    // como no Windows: perto da borda, o menu abre para o outro lado do cursor
    const w = menu.offsetWidth, h = menu.offsetHeight;
    menu.style.left = `${Math.max(4, x + w > window.innerWidth - 4 ? x - w : x)}px`;
    menu.style.top = `${Math.max(4, y + h > window.innerHeight - 4 ? y - h : y)}px`;
    menu.querySelector("button").focus({ preventScroll: true });
  }

  /* --------------------------- Clique e arraste -------------------------- */

  let arrasto = null;
  let arrastouAgora = false;

  toque.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    fecharMenu();
    const est = getComputedStyle(boneco);
    arrasto = { x: e.clientX, y: e.clientY, right: parseFloat(est.right), bottom: parseFloat(est.bottom), movendo: false };
    toque.setPointerCapture(e.pointerId);
  });
  toque.addEventListener("pointermove", (e) => {
    if (!arrasto) return;
    const dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y;
    if (!arrasto.movendo && Math.hypot(dx, dy) < 6) return;
    if (!arrasto.movendo) {
      arrasto.movendo = true;
      fecharBalao();
      tocar("arrastado", { repete: true });
    }
    prefs.right = arrasto.right - dx;
    prefs.bottom = arrasto.bottom - dy;
    posicionarBoneco();
  });
  function soltarArrasto() {
    if (!arrasto) return;
    const moveu = arrasto.movendo;
    arrasto = null;
    if (!moveu) return;
    arrastouAgora = true;
    setTimeout(() => (arrastouAgora = false), 50);
    const est = getComputedStyle(boneco);
    prefs.right = parseFloat(est.right);
    prefs.bottom = parseFloat(est.bottom);
    salvarPrefs();
    atual = null;
    tocar("cair");
    if (Math.random() < 0.5) falar({ texto: um(FALAS.eventos.arrastado), duracao: 2800 });
  }
  toque.addEventListener("pointerup", soltarArrasto);
  toque.addEventListener("pointercancel", soltarArrasto);

  /* cutucar demais tem consequências */
  let cliques = [];
  let fimDoSapo = 0;
  function desfazerSapo() {
    clearTimeout(fimDoSapo);
    if (!document.documentElement.classList.contains("pluto-sapo")) return;
    document.documentElement.classList.remove("pluto-sapo");
    dizer("sapoPassou", true);
  }
  function virarSapo() {
    fecharBalao();
    fecharPalco();
    if (window.matchMedia("(pointer: coarse)").matches) {
      return tocar("visita", { arg: { nome: "sapo", especie: "Sapo", fala: "viraSapoToque" }, pedido: true });
    }
    const aoFim = () => {
      document.documentElement.classList.add("pluto-sapo");
      clearTimeout(fimDoSapo);
      fimDoSapo = setTimeout(desfazerSapo, 6000);
    };
    tocar("zangado", { arg: { aoFim }, pedido: true });
  }

  toque.addEventListener("click", (e) => {
    if (arrastouAgora) return;
    if (e.detail > 0) {
      const agora = performance.now();
      cliques = [...cliques.filter((t) => agora - t < 3000), agora];
      if (cliques.length >= 6) {
        cliques = [];
        return virarSapo();
      }
      // quem continua cutucando já leva um aviso
      if (cliques.length >= 3) {
        fecharBalao();
        return tocar("cutucado", { pedido: true });
      }
    }
    if (e.detail >= 2) return truque({ calmo: true });
    if (!balao.hidden && balaoDoJogador) return fecharBalao();
    abrirMenuPrincipal();
    // aberto pelo teclado: leva o foco para a primeira opção
    if (e.detail === 0) balao.querySelector(".pluto-opcoes button")?.focus();
  });
  toque.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    abrirMenuContexto(e.clientX, e.clientY);
  });

  document.addEventListener("pointerdown", (e) => {
    if (!menu.hidden && !menu.contains(e.target)) fecharMenu();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { fecharMenu(); fecharBalao(); desfazerSapo(); }
  });

  /* ----------------------- Reações ao que o jogador faz ------------------ */

  // só estas rendem piada; as demais (deficiências, saúde mental etc.) não
  const DESVANTAGENS_COM_PIADA = new Set([
    "dis-ambiente-especial", "dis-assombrado", "dis-bateria", "dis-interferencia-magica",
    "dis-maldicao", "dis-modelo-especial", "dis-municao-limitada", "dis-poder-vingativo",
    "dis-ponto-fraco", "dis-protegido-indefeso", "dis-restricao-poder", "dis-vulnerabilidade-especial",
  ]);

  const etapasVistas = new Set();
  let anterior = APP.getSnapshot();
  let esperaAnalise = 0;

  /** Mudança feita pelo próprio Pluto: não precisa ser comentada de novo. */
  function semComentar(fn) {
    const r = fn();
    clearTimeout(esperaAnalise);
    anterior = APP.getSnapshot();
    etapasVistas.add(anterior.stepId);
    return r;
  }

  /** Anima e, se as dicas estiverem ligadas, comenta. */
  function reagir(animacao, texto, dados) {
    if (prefs.oculto || ausente || emCena()) return;
    if (animacao) tocar(animacao);
    if (texto && prefs.dicas) falar({ texto: preencher(texto, dados) });
  }

  const novos = (agora, antesLista) => {
    const tinha = new Set(antesLista.map((x) => x.id ?? x));
    return agora.filter((x) => !tinha.has(x.id ?? x));
  };

  const marcarAssombrado = (s) => { assombrado = s.disadvantages.some((d) => d.id === "dis-assombrado"); };
  marcarAssombrado(anterior);

  function analisar() {
    const a = anterior;
    const s = APP.getSnapshot();
    anterior = s;
    marcarAssombrado(s);
    if (prefs.oculto || emCena()) return;
    if (ausente) {
      // voltou a mexer na ficha: ele reaparece, ainda sem dizer nada
      if (s.stepId !== a.stepId && s.stepId !== "ficha") {
        mostrarBoneco();
        tocar("surgir");
      }
      return;
    }
    const E = FALAS.eventos;
    const t = s.totals;

    if (s.stepId !== a.stepId) {
      const primeira = !etapasVistas.has(s.stepId);
      etapasVistas.add(s.stepId);
      fecharBalao(); // o que estava no balão era da etapa anterior
      if (primeira && prefs.dicas) dicaDaEtapa(false);
      else tocar(um(["apontar", "assentir", "olhar"]));
      return;
    }

    if (t.remaining < 0 && t.remaining < a.totals.remaining) {
      // a pedra cai quando o orçamento estoura; se só piorar, apenas o susto
      const dados = { falta: -t.remaining };
      if (a.totals.remaining < 0 || !prefs.efeitos || reduzMovimento.matches) return reagir("susto", E.estourou, dados);
      fecharBalao();
      const aoBater = () => prefs.dicas && falar({ texto: preencher(E.estourou, dados) });
      return tocar("pedra", { arg: { aoBater } });
    }
    if (s.raceId !== a.raceId) {
      const extra = s.racePP > 0 ? preencher(E.racaCusto, { pp: s.racePP }) : "";
      return reagir("conjurar", E.raca + extra, { raca: s.raceName, movY: s.movY, afinidade: s.affinity });
    }
    if (s.tier !== a.tier) return reagir("ritual", E.patamar, { patamar: s.tierLabel, teto: s.attrCap });
    if (s.hasMagic && !a.hasMagic) return reagir("ritual", E.magiaLiberada);

    const especie = familiarDe(s);
    if (especie && especie !== familiarDe(a)) {
      if (!prefs.efeitos || reduzMovimento.matches) return reagir("acenar", E.familiar, { bicho: especie });
      fecharBalao();
      return tocar("familiar", { arg: { especie } });
    }

    const adv = novos(s.advantages, a.advantages)[0];
    if (adv) return reagir(um(["comemorar", "assentir", "conjurar"]), E.vantagem, { item: adv.name });
    const dis = novos(s.disadvantages, a.disadvantages)[0];
    if (dis) {
      const leve = DESVANTAGENS_COM_PIADA.has(dis.id);
      return reagir(leve ? "susto" : "assentir", leve ? E.desvantagem : E.desvantagemNeutra, { item: dis.name, pp: dis.ppGain });
    }
    const pericia = novos(s.skills, a.skills)[0];
    if (pericia) return reagir("assentir", E.pericia, { item: pericia });
    const magia = novos(s.spells, a.spells)[0];
    if (magia) {
      const nome = MAGIAS.familia(semAcento(magia)) || um(["conjurar", "ritual"]);
      const cartao = [...document.querySelectorAll(".cat-item.picked")]
        .find((c) => c.querySelector(".cat-item-name")?.textContent === magia);
      reagir(null, E.magia, { item: magia });
      if (!prefs.oculto) tocar(nome, { arg: { alvoEl: cartao } });
      return;
    }
    const item = novos(s.items, a.items)[0];
    if (item) return reagir("apontar", E.item, { item });

    const menos = ["advantages", "disadvantages", "skills", "spells", "items"].some((k) => s[k].length < a[k].length);
    if (menos) return reagir("pensar", E.removeu);

    if (s.hasPortrait && !a.hasPortrait) return reagir("comemorar", E.retrato);
    if (t.remaining === 0 && a.totals.remaining > 0) return reagir("comemorar", E.zerou);

    const falasAttr = {
      R: [E.resistencia, { pv: t.maxPV, pm: t.maxPM, lmt: t.lmt }],
      F: [E.forca, { fa: t.faMelee }],
      H: [E.habilidade, { mov: t.movC }],
      A: [E.armadura, { fd: t.fdBase }],
      PdF: [E.poderDeFogo, { fa: t.faRanged }],
    };
    for (const [k, [texto, dados]] of Object.entries(falasAttr)) {
      if (s.baseAttrs[k] !== a.baseAttrs[k]) return reagir("assentir", texto, { valor: s.attrs[k], ...dados });
    }
  }

  window.addEventListener("pluto6:mudou", () => {
    clearTimeout(esperaAnalise);
    esperaAnalise = setTimeout(analisar, 90);
  });

  window.addEventListener("pluto6:evento", (e) => {
    const { nome, teto } = e.detail;
    const E = FALAS.eventos;
    // ficha trocada por inteiro: não comentar cada diferença
    if (nome === "importou" || nome === "nova-ficha") {
      clearTimeout(esperaAnalise);
      anterior = APP.getSnapshot();
      marcarAssombrado(anterior);
      etapasVistas.clear();
      etapasVistas.add(anterior.stepId);
    }
    if (nome === "teto-atributo") reagir("pensar", E.teto, { teto });
    else if (nome === "limite-desvantagens") reagir("susto", E.limiteDesvantagens);
    else if (nome === "exportou") reagir("comemorar", E.exportou);
    else if (nome === "importou") reagir("surgir", E.importou);
    else if (nome === "nova-ficha") reagir("ritual", E.novaFicha);
  });

  /* ---------------------------- Cortina final ---------------------------- */

  function estrear() {
    estreia = 0;
    if (prefs.oculto || FINAL.ativo()) return;
    fecharBalao();
    fecharMenu();
    atual = null;
    particulas = [];
    passeioX = 0;
    desfazerSapo();
    fecharPalco();
    silencio = false;
    const s = APP.getSnapshot();
    const comecou = FINAL.estrear({
      nome: s.name,
      aoTerminar: (pulou) => {
        anterior = APP.getSnapshot();
        if (pulou) mostrarBoneco();
      },
    });
    if (!comecou) return reagir("comemorar", FALAS.eventos.imprimiu);
    // o Pluto "vai para o palco": some da ficha até ser chamado de novo
    ausente = true;
    boneco.hidden = true;
    chamar.hidden = false;
    document.body.classList.remove("pluto-ativo");
  }

  /** Espera a janela de impressão sumir (no celular ela esconde a página). */
  function marcarEstreia() {
    clearTimeout(estreia);
    estreia = setTimeout(() => {
      if (!document.hidden) return estrear();
      document.addEventListener("visibilitychange", marcarEstreia, { once: true });
    }, 350);
  }

  window.addEventListener("afterprint", () => {
    if (prefs.oculto || FINAL.ativo()) return;
    const s = APP.getSnapshot();
    const pronta = s.name && s.totals.remaining >= 0;
    if (!pronta) return reagir("comemorar", FALAS.eventos.quaseLa);
    if (prefs.efeitos && !reduzMovimento.matches) return marcarEstreia();
    // pouco movimento ou efeitos desligados: só com o seu "sim"
    if (ausente) return;
    fecharBalao();
    falar({ texto: FALAS.final.convite, doJogador: true, duracao: 12000,
      opcoes: [{ rotulo: FALAS.final.ver, acao: estrear }] });
  });

  // Nome digitado: cumprimenta quando o campo perde o foco
  let nomeSaudado = anterior.name;
  document.addEventListener("change", (e) => {
    if (e.target.id !== "inp-name") return;
    const nome = e.target.value.trim();
    if (nome && nome !== nomeSaudado) {
      nomeSaudado = nome;
      reagir("acenar", FALAS.eventos.nome, { nome });
    }
  });

  // Enquanto o jogador escreve, o Pluto "anota" ou pensa junto
  let ultimaEscrita = 0;
  document.addEventListener("input", (e) => {
    if (!e.target.closest?.(".card-body") || prefs.oculto) return;
    if (performance.now() - ultimaEscrita < 4500) return;
    if (atual && !["piscar", "dormir", "olhar", "passear"].includes(atual.nome)) return;
    ultimaEscrita = performance.now();
    tocar(e.target.type === "search" ? "pensar" : "anotar");
  });

  /* ------------------------------ Vida própria --------------------------- */

  let ultimaAtividade = Date.now();
  let jaLeu = false;
  function atividade() {
    ultimaAtividade = Date.now();
    jaLeu = false;
    if (atual?.nome === "dormir") tocar("acordar");
  }
  for (const ev of ["pointerdown", "keydown", "scroll", "wheel"]) {
    window.addEventListener(ev, atividade, { passive: true, capture: true });
  }
  window.addEventListener("pointermove", (e) => {
    atividade();
    const r = toque.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    olharPara = Math.abs(dx) < 160 ? 0 : Math.sign(dx);
    olharAte = relogio + 1600;
  }, { passive: true });

  function vidaPropria() {
    setTimeout(vidaPropria, sorteio(5000, 9000));
    if (prefs.oculto || ausente || emCena() || document.hidden || arrasto || !menu.hidden) return;
    if (atual && atual.nome !== "piscar") return;
    const parado = Date.now() - ultimaAtividade;
    if (parado > 60000) {
      // antes de dormir de vez, tenta estudar
      if (!jaLeu) { jaLeu = true; return tocar("leitura", { mudo: true }); }
      return tocar("dormir", { repete: true, mudo: true });
    }
    const especie = familiarDe(APP.getSnapshot());
    const opcoes = ["olhar", "olhar", "olhar", "girar", "conjurar", "apontar", "pensar", "assentir"];
    if (assombrado) opcoes.push("assombro", "assombro");
    if (balao.hidden) {
      opcoes.push("passear", "passear", "ritual", "levitar", "invisivel");
      // trapalhadas só quando o jogador deu uma pausa, para não distrair
      if (parado > 20000) opcoes.push("virarPudim", "gelo", "kobolds", "mikron", "leitura", ...(especie ? ["familiar", "familiar"] : []));
    }
    const nome = um(opcoes);
    tocar(nome, { mudo: true, arg: nome === "familiar" ? { especie } : undefined });
  }

  /* -------------------------------- Início ------------------------------- */

  window.addEventListener("resize", posicionarBoneco);
  window.addEventListener("scroll", () => !balao.hidden && posicionarBalao(), { passive: true });

  function apresentar() {
    const A = FALAS.apresentacao;
    prefs.apresentado = true;
    salvarPrefs();
    falar({
      titulo: preencher(A.titulo),
      texto: preencher(A.texto),
      duracao: 0,
      opcoes: [
        { rotulo: A.sim, acao: () => { prefs.dicas = true; salvarPrefs(); dicaDaEtapa(false); } },
        { rotulo: A.companhia, acao: () => { prefs.dicas = false; salvarPrefs(); tocar("comemorar"); } },
        { rotulo: A.nao, acao: ocultar },
      ],
    });
  }

  function iniciar() {
    cintilar(0);
    etapasVistas.add(anterior.stepId);
    posicionarBoneco();
    if (prefs.oculto) {
      boneco.hidden = true;
      chamar.hidden = false;
    } else {
      mostrarBoneco();
      tocar("surgir", {
        depois: () => {
          if (!prefs.apresentado) apresentar();
          else if (prefs.dicas) falar({ texto: preencher(um(FALAS.voltou)), duracao: 4500 });
        },
      });
    }
    antes = performance.now();
    requestAnimationFrame(quadro);
    setTimeout(vidaPropria, 7000);
  }

  window.addEventListener("pointerdown", () => prefs.sons && SONS.preparar(), { once: true, capture: true });

  sprites.onload = iniciar;
  sprites.onerror = () => raiz.remove(); // sem a imagem, a ficha segue normal
  sprites.src = SPRITES_URL;
})();
