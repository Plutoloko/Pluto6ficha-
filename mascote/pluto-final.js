/* ==========================================================================
   CORTINA FINAL
   Com a ficha pronta, depois de "Salvar em PDF": a cortina fecha sobre a tela e
   abre num palco, o Pluto invoca quatro aventureiros e se desfaz sem dizer
   nada; eles agradecem, fazem a reverência e a cortina devolve a ficha.
   Um clique, o botão "Pular" ou a tecla Esc encerram. Depende de
   pluto-elenco.webp (4 personagens, cada um com 3 colunas x 4 linhas de 32x32).
   ========================================================================== */
window.PLUTO_FINAL = (opcoes) => {
  "use strict";

  const { raiz, atlas, Q, elencoUrl, som, textos } = opcoes;
  const T = 32;
  /** Roteiro, em milissegundos. */
  const M = {
    fechou: 850, abre: 1100, aberto: 2000, invoca: 2300,
    surge: 2900, intervalo: 330, materializa: 900,
    some: [3400, 5100], caveira: [5100, 5800], junta: [5800, 6600],
    guerreiro: [6700, 8100], elfa: [8100, 9600], bardo: [9600, 11500], minotauro: [11500, 13100],
    bis: 13300, fecha: 17300, fechado: 18100, fim: 18900,
  };
  const HEROIS = [
    { id: "guerreiro", k: 0, lugar: -2, fila: -1.5, cor: ["#ffd76a", "#fff3c4"] },
    { id: "elfa", k: 1, lugar: -1, fila: -0.5, cor: ["#8fe08a", "#d9ffd0"] },
    { id: "bardo", k: 2, lugar: 1, fila: 0.5, cor: ["#9fd8ff", "#e3f4ff"] },
    { id: "minotauro", k: 3, lugar: 2, fila: 1.5, cor: ["#ff9a5a", "#ffd9b8"] },
  ];

  const ROSA = ["..rr.", ".rRRr", ".rRrr", "..rr.", "..g..", ".gg..", "..g.."];
  const CORACAO = [".#.#.", "#####", "#####", ".###.", "..#.."];
  const NOTA = ["..##.", "..#.#", "..#..", "###..", "###.."];
  const TINTAS = { r: "#b3122e", R: "#ff5d73", g: "#3f9a45", "#": null };

  const limitar = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const trecho = (t, a, b) => limitar((t - a) / (b - a));
  const suave = (k) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const um = (l) => l[Math.floor(Math.random() * l.length)];
  const tela = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });

  const elenco = new Image();
  let branco = null; // silhueta branca do elenco, para a materialização
  elenco.onload = () => {
    branco = tela(elenco.width, elenco.height);
    const c = branco.getContext("2d");
    c.drawImage(elenco, 0, 0);
    c.globalCompositeOperation = "source-in";
    c.fillStyle = "#fff";
    c.fillRect(0, 0, branco.width, branco.height);
  };
  elenco.src = elencoUrl;

  const molde = tela(T, T); // onde o Pluto é desfeito pixel a pixel

  let cena = null; // estado da apresentação em andamento

  /* ------------------------------- Cenário ------------------------------- */

  function medidas() {
    const vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const s = limitar(Math.floor(Math.min(vw / 200, vh / 140)), 2, 6);
    const W = Math.ceil(vw / s), H = Math.ceil(vh / s);
    const lado = Math.max(9, Math.round(W * 0.07));
    // em tela em pé o tablado sobe, para a cena não ficar toda no rodapé
    const chao = Math.round(Math.min(H - 22, H * (H > W * 1.5 ? 0.68 : 0.76)));
    const d = Math.min(46, Math.floor((W - 2 * lado - 30) / 4));
    const dFila = Math.min(Math.round(d * 1.15), Math.floor((W - 2 * lado - 34) / 3));
    return { vw, vh, s, W, H, lado, chao, cx: Math.round(W / 2), d, dFila, va: 12 };
  }

  function pintarFundo({ W, H, chao, cx }) {
    const cv = tela(W, H), c = cv.getContext("2d");
    const CEU = ["#0d0a1f", "#140f2c", "#1d1440", "#2a1a52", "#3b2260", "#553071"];
    const horizonte = chao - 12;
    const BAYER = [0, 2, 3, 1];
    for (let y = 0; y < horizonte; y++) {
      const v = (y / horizonte) * (CEU.length - 1);
      for (let x = 0; x < W; x++) {
        const i = Math.min(CEU.length - 1, Math.floor(v + BAYER[(x & 1) + 2 * (y & 1)] / 4));
        c.fillStyle = CEU[i];
        c.fillRect(x, y, 1, 1);
      }
    }
    for (let i = 0; i < (W * horizonte) / 260; i++) {
      c.fillStyle = um(["#ffffff", "#ffd76a", "#9fd8ff", "#8d7fc0", "#8d7fc0"]);
      c.fillRect(Math.floor(rnd(0, W)), Math.floor(rnd(0, horizonte * 0.8)), 1, 1);
    }
    const disco = (x, y, r, cor) => {
      c.fillStyle = cor;
      for (let dy = -r; dy <= r; dy++) {
        const w = Math.floor(Math.sqrt(r * r - dy * dy) + 0.4);
        c.fillRect(x - w, y + dy, w * 2 + 1, 1);
      }
    };
    const lx = Math.round(W * 0.77), ly = Math.round(horizonte * 0.3);
    disco(lx, ly, 10, "#3f2a66");
    disco(lx, ly, 8, "#f3e9c6");
    disco(lx - 3, ly - 2, 2, "#d8cda6");
    disco(lx + 3, ly + 3, 1, "#d8cda6");

    const serra = (base, alt, passo, fase, cor) => {
      c.fillStyle = cor;
      for (let x = 0; x < W; x++) {
        const k = ((x + fase) % passo) / passo;
        const h = Math.round(alt * (1 - Math.abs(k - 0.5) * 2) + 3 * Math.sin(x * 0.21 + fase));
        c.fillRect(x, base - h, 1, h + 1);
      }
    };
    serra(horizonte, 34, 92, 20, "#2b1b4d");
    serra(horizonte, 20, 58, 7, "#1c1236");
    // castelo ao longe
    const bx = Math.round(W * 0.17), by = horizonte - 6;
    c.fillStyle = "#120b24";
    for (const [dx, w, h] of [[0, 8, 30], [8, 18, 18], [26, 9, 38], [35, 8, 24]]) {
      c.fillRect(bx + dx, by - h, w, h + 6);
      for (let m = 0; m < w; m += 3) c.fillRect(bx + dx + m, by - h - 2, 2, 2);
    }
    c.fillStyle = "#ffd76a";
    for (const [dx, dy] of [[3, 20], [30, 27], [30, 15], [14, 9], [38, 13]]) c.fillRect(bx + dx, by - dy, 2, 3);

    // tablado
    c.fillStyle = "#6e4427";
    c.fillRect(0, horizonte, W, H - horizonte);
    c.fillStyle = "#98653a";
    c.fillRect(0, horizonte, W, 1);
    c.fillStyle = "#4f301a";
    for (let y = horizonte + 5, p = 6; y < H; y += p, p++) c.fillRect(0, y, W, 1);
    for (let x0 = -W; x0 < W * 2; x0 += 24) {
      for (let y = horizonte + 1; y < H; y++) {
        const k = 0.72 + 0.28 * ((y - horizonte) / (H - horizonte));
        c.fillRect(Math.round(cx + (x0 - cx) * k), y, 1, 1);
      }
    }
    c.fillStyle = "#2b1a10";
    c.fillRect(0, H - 9, W, 9);
    c.fillStyle = "#d9a441";
    c.fillRect(0, H - 9, W, 1);
    return cv;
  }

  const VERMELHOS = ["#3a0610", "#560a17", "#740e1f", "#911427", "#ab1c2f", "#c52b3b"];

  function pintarPano(w, h, franja) {
    const cv = tela(w, h), c = cv.getContext("2d");
    for (let x = 0; x < w; x++) {
      const v = (Math.sin((x * Math.PI * 2) / 13 + Math.sin(x * 0.31) * 0.9) + 1) / 2;
      const i = Math.min(VERMELHOS.length - 1, Math.floor(v * VERMELHOS.length));
      c.fillStyle = VERMELHOS[i];
      c.fillRect(x, 0, 1, h);
      c.fillStyle = VERMELHOS[Math.max(0, i - 1)];
      c.fillRect(x, Math.round(h * 0.82 + Math.sin(x * 0.4) * 3), 1, h);
    }
    if (franja) {
      c.fillStyle = "#d9a441";
      c.fillRect(0, h - 5, w, 2);
      for (let x = 0; x < w; x += 2) c.fillRect(x, h - 3, 1, 3);
    }
    return cv;
  }

  function pintarSanefa({ W, va }) {
    const cv = tela(W, va + 4), c = cv.getContext("2d");
    const pano = pintarPano(W, va + 4, false);
    for (let x = 0; x < W; x++) {
      const h = va - 3 + Math.round(5 * Math.sin((Math.PI * (x % 22)) / 22));
      c.drawImage(pano, x, 0, 1, h, x, 0, 1, h);
      c.fillStyle = "#d9a441";
      c.fillRect(x, h, 1, 2);
      c.fillStyle = "#7a5416";
      c.fillRect(x, h + 2, 1, 1);
    }
    return cv;
  }

  function montar() {
    const m = medidas();
    const cv = cena.canvas;
    cv.width = m.W;
    cv.height = m.H;
    cv.style.width = `${m.W * m.s}px`;
    cv.style.height = `${m.H * m.s}px`;
    cena.ctx.imageSmoothingEnabled = false;
    cena.m = m;
    cena.fundo = pintarFundo(m);
    cena.meia = pintarPano(Math.ceil(m.W / 2) + 1, m.H, true);
    cena.sanefa = pintarSanefa(m);
    cena.luz = tela(m.W, m.H);
    cena.cartaz.style.top = `${Math.round((m.chao - T) * m.s * 0.4)}px`;
  }

  /** cobre: largura de cada metade; amarra: 0 solta, 1 presa pelo cordão. */
  function cortina(c, cobre, amarra) {
    const { W, H } = cena.m, meia = cena.meia;
    if (cobre <= 0) return;
    const ty = Math.round(H * 0.6);
    let presa = cobre;
    for (let y = 0; y < H; y += 2) {
      const aperto = amarra * 0.55 * Math.exp(-(((y - ty) / (H * 0.13)) ** 2));
      const w = Math.max(2, Math.round(cobre * (1 - aperto)));
      if (Math.abs(y - ty) < 2) presa = w;
      c.drawImage(meia, 0, y, meia.width, 2, 0, y, w, 2);
      c.save();
      c.translate(W, 0);
      c.scale(-1, 1);
      c.drawImage(meia, 0, y, meia.width, 2, 0, y, w, 2);
      c.restore();
    }
    if (amarra > 0.6) {
      c.fillStyle = "#d9a441";
      c.fillRect(0, ty - 1, presa + 1, 3);
      c.fillRect(W - presa - 1, ty - 1, presa + 1, 3);
      c.fillRect(presa - 1, ty + 2, 2, 5);
      c.fillRect(W - presa - 1, ty + 2, 2, 5);
    }
  }

  function luzes(c, focos) {
    const { W, H, chao } = cena.m;
    const l = cena.luz.getContext("2d");
    l.globalCompositeOperation = "source-over";
    l.clearRect(0, 0, W, H);
    l.fillStyle = "rgba(6,3,16,0.5)";
    l.fillRect(0, 0, W, H);
    l.globalCompositeOperation = "destination-out";
    const cone = (ctx, f) => {
      ctx.beginPath();
      ctx.moveTo(f.x - 3, 0);
      ctx.lineTo(f.x + 3, 0);
      ctx.lineTo(f.x + f.r, chao + 2);
      ctx.lineTo(f.x - f.r, chao + 2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(f.x, chao + 2, f.r, f.r * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    for (const f of focos) {
      l.fillStyle = `rgba(0,0,0,${0.85 * f.a})`;
      cone(l, f);
    }
    c.drawImage(cena.luz, 0, 0);
    c.save();
    c.globalCompositeOperation = "lighter";
    for (const f of focos) {
      c.fillStyle = `rgba(255,214,150,${0.055 * f.a})`;
      cone(c, f);
    }
    c.restore();
  }

  /* ------------------------------ Partículas ----------------------------- */

  function po(x, y, extra) {
    cena.ps.push(Object.assign({ x, y, vx: 0, vy: 0, g: 0, idade: 0, vida: 800, t: 1, cor: "#fff" }, extra));
  }
  function estouro(x, y, cores, n, forca = 0.05) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, 6.28), v = rnd(forca * 0.3, forca);
      po(x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.00004, cor: um(cores), vida: rnd(400, 900), t: Math.random() < 0.3 ? 2 : 1 });
    }
  }
  function figura(c, linhas, x, y, cor) {
    linhas.forEach((l, j) => {
      for (let i = 0; i < l.length; i++) {
        if (l[i] === ".") continue;
        c.fillStyle = TINTAS[l[i]] || cor;
        c.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1);
      }
    });
  }
  function particulas(c, dt) {
    cena.ps = cena.ps.filter((q) => (q.idade += dt) < q.vida);
    for (const q of cena.ps) {
      q.vy += q.g * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      if (q.chao && q.y > q.chao) { q.y = q.chao; q.vx = q.vy = q.g = 0; }
      const x = q.x + (q.onda ? Math.sin(q.idade / 140) * q.onda : 0);
      c.globalAlpha = limitar((q.vida - q.idade) / 250);
      if (q.figura) figura(c, q.figura, x, q.y, q.cor);
      else {
        c.fillStyle = q.cor;
        c.fillRect(Math.round(x), Math.round(q.y), q.t, q.t);
      }
    }
    c.globalAlpha = 1;
  }

  /* -------------------------------- Atores ------------------------------- */

  function sombra(c, x, y, w) {
    c.fillStyle = "rgba(0,0,0,0.38)";
    c.beginPath();
    c.ellipse(x, y, w, w * 0.24, 0, 0, Math.PI * 2);
    c.fill();
  }

  /** Desenha um quadro com os pés em (x, pes). `curva` inclina o tronco (reverência). */
  function boneco(c, img, sx, sy, x, pes, { ex = 1, ey = 1, curva = 0 } = {}) {
    const w = Math.round(T * ex), h = Math.round(T * ey);
    const x0 = Math.round(x - w / 2), y0 = Math.round(pes - h);
    if (!curva) {
      c.drawImage(img, sx, sy, T, T, x0, y0, w, h);
      return;
    }
    const corte = 23; // da cintura para cima, o tronco desce sobre as pernas
    const alto = Math.round(corte * ey);
    c.drawImage(img, sx, sy + corte, T, T - corte, x0, y0 + alto, w, h - alto);
    c.drawImage(img, sx, sy, T, corte, x0, y0 + Math.round(curva), w, alto);
  }

  const passoDe = (t, ms = 130) => [0, 1, 2, 1][Math.floor(t / ms) % 4];

  /** Onde e como cada herói está no instante t. */
  function pose(h, i, t) {
    const { cx, d, dFila, chao } = cena.m;
    const nasce = M.surge + i * M.intervalo;
    const junta = suave(trecho(t, M.junta[0], M.junta[1]));
    const de = cx + h.lugar * d, para = cx + h.fila * dFila;
    const a = {
      x: de + (para - de) * junta, pes: chao, col: 1, lin: 0, ex: 1, ey: 1, curva: 0,
      revela: trecho(t, nasce, nasce + M.materializa),
    };
    // respiração
    if (Math.floor((t + i * 370) / 650) % 2) a.curva = 1;
    if (junta > 0 && junta < 1) {
      a.lin = h.lugar < 0 ? 2 : 1;
      a.col = passoDe(t);
      a.curva = 0;
    }
    const [ini, fim] = M[h.id];
    if (t >= ini && t < fim) ACOES[h.id](a, trecho(t, ini, fim), t - ini);

    // os outros pulam com a pisada do minotauro
    const pisada = M.minotauro[0] + (M.minotauro[1] - M.minotauro[0]) * 0.5;
    if (h.id !== "minotauro") a.pes -= Math.round(5 * Math.sin(Math.PI * trecho(t, pisada, pisada + 260)));

    if (t >= M.bis) {
      const b = t - M.bis;
      a.pes = chao + Math.round(3 * trecho(b, 0, 300));
      a.col = 1;
      a.lin = 0;
      // duas reverências juntos, depois pulinhos de alegria
      const dobra = (ini2) => Math.sin(Math.PI * trecho(b, ini2, ini2 + 850)) ** 0.6 || 0;
      a.curva = Math.round(6 * Math.max(dobra(400), dobra(1450)));
      if (b > 2450) {
        const k = ((b - 2450 + i * 140) % 560) / 560;
        a.pes -= Math.round(6 * Math.sin(Math.PI * k));
        a.col = passoDe(t + i * 100, 140);
      }
    }
    return a;
  }

  const ACOES = {
    // um passo à frente, ajoelha como cavaleiro e se levanta
    guerreiro(a, u, t) {
      a.pes += Math.round(4 * trecho(u, 0, 0.2));
      a.curva = 0;
      if (u < 0.2) a.col = passoDe(t, 90);
      else if (u < 0.75) { a.ey = 0.8; a.ex = 1.08; a.curva = 4; }
      else a.pes -= Math.round(7 * Math.sin(Math.PI * trecho(u, 0.75, 0.95)));
    },
    // pirueta com pétalas e uma mesura
    elfa(a, u, t) {
      a.curva = 0;
      if (u < 0.65) {
        a.lin = [0, 1, 3, 2][Math.floor(t / 90) % 4];
        a.pes -= Math.round(8 * Math.sin((Math.PI * u) / 0.65));
      } else a.curva = Math.round(5 * Math.sin(Math.PI * trecho(u, 0.66, 1)));
    },
    // toca o alaúde balançando
    bardo(a, u, t) {
      a.col = passoDe(t, 120);
      a.x += Math.round(Math.sin(t / 190) * 2);
      a.pes -= Math.floor(t / 240) % 2;
      a.curva = Math.floor(t / 480) % 2 ? 2 : 0;
    },
    // toma impulso, salta e pisa forte
    minotauro(a, u) {
      a.curva = 0;
      if (u < 0.22) { a.ey = 0.84; a.ex = 1.12; }
      else if (u < 0.5) { a.ey = 1.08; a.ex = 0.94; a.pes -= Math.round(22 * Math.sin((Math.PI / 2) * trecho(u, 0.22, 0.4))); }
      else if (u < 0.62) { a.ey = 0.8; a.ex = 1.2; }
    },
  };

  function desenharHeroi(c, h, a) {
    if (a.revela <= 0) return;
    const sx = (h.k * 3 + a.col) * T, sy = a.lin * T;
    if (a.revela < 0.55) {
      // sobe do círculo mágico, ainda feito de luz
      const alto = Math.max(1, Math.round(T * (a.revela / 0.55)));
      c.drawImage(branco, sx, sy, T, alto, Math.round(a.x - T / 2), Math.round(a.pes - alto), T, alto);
      return;
    }
    sombra(c, a.x, cena.m.chao + 1, 11);
    boneco(c, elenco, sx, sy, a.x, a.pes + 1, a);
    if (a.revela < 1) {
      c.globalAlpha = 1 - (a.revela - 0.55) / 0.45;
      boneco(c, branco, sx, sy, a.x, a.pes + 1, a);
      c.globalAlpha = 1;
    }
  }

  function circulo(c, x, y, r, t, cores, alfa) {
    if (r < 1 || alfa <= 0) return;
    c.globalAlpha = alfa;
    for (const [raio, giro, n] of [[r, 0.002, 44], [r * 0.68, -0.003, 26]]) {
      for (let i = 0; i < n; i++) {
        if (raio < r && i % 4 === 0) continue;
        const a = (i / n) * Math.PI * 2 + t * giro;
        c.fillStyle = cores[i % 5 === 0 ? 1 : 0];
        c.fillRect(Math.round(x + Math.cos(a) * raio), Math.round(y + Math.sin(a) * raio * 0.34), 1, 1);
      }
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 0.0016;
      c.fillStyle = cores[1];
      c.fillRect(Math.round(x + Math.cos(a) * r * 0.85) - 1, Math.round(y + Math.sin(a) * r * 0.29), 3, 1);
    }
    c.globalAlpha = 1;
  }

  /** O Pluto: chega calado, ergue o orbe, invoca e se desfaz em fagulhas. */
  function desenharPluto(c, t, dt) {
    const { cx, chao } = cena.m;
    if (t >= M.caveira[1]) return;
    if (t >= M.some[1]) {
      // fica só a máscara, por um instante
      const k = trecho(t, M.caveira[0], M.caveira[1]);
      c.globalAlpha = 1 - trecho(k, 0.65, 1);
      boneco(c, atlas, 12 * T, 2 * T, cx, chao + 1 - Math.round(3 + k * 5 + Math.sin(t / 130)));
      c.globalAlpha = 1;
      return;
    }
    let f = Q.frente, sobe = 0;
    if (t > M.invoca) {
      f = t < M.invoca + 450 ? Q.orbe : Math.floor(t / 150) % 2 ? Q.portal : Q.faiscas;
      sobe = Math.round(4 * trecho(t, M.invoca, M.surge) + Math.sin(t / 160));
    } else if (t % 1700 > 1580) f = Q.pisca;

    const k = trecho(t, M.some[0], M.some[1]);
    const m = molde.getContext("2d");
    m.clearRect(0, 0, T, T);
    m.drawImage(atlas, f.sx, f.sy, T, T, 0, 0, T, T);
    if (k > 0) {
      for (let y = 0; y < T; y++) {
        for (let x = 0; x < T; x++) {
          // cada pixel tem a sua hora de sumir; os de cima vão antes
          const sorte = ((x * 73 + y * 151 + x * y * 13) % 97) / 97;
          if (sorte * 0.7 + (y / T) * 0.3 < k) m.clearRect(x, y, 1, 1);
        }
      }
      for (let i = 0; i < dt / 7; i++) {
        po(cx + rnd(-11, 11), chao - sobe - rnd(2, 30), { vy: rnd(-0.035, -0.012), vx: rnd(-0.008, 0.008), cor: um(["#b48cff", "#ffd76a", "#7fd6ff", "#6b4bb0"]), vida: rnd(400, 1000) });
      }
    }
    if (k < 0.5) sombra(c, cx, chao + 1, 11);
    boneco(c, molde, 0, 0, cx, chao + 1 - sobe);
  }

  /* -------------------------------- Deixas ------------------------------- */
  // Coisas que acontecem uma única vez, na hora marcada.

  function deixas() {
    const lista = [
      [0, () => som("cortina")],
      [M.abre, () => som("cortina")],
      [M.invoca, () => som("magia")],
      ...HEROIS.map((h, i) => [M.surge + i * M.intervalo, () => {
        const { cx, d, chao } = cena.m;
        estouro(cx + h.lugar * d, chao - 6, h.cor, 22);
        som("brilho");
      }]),
      [M.some[0], () => som("sumir")],
      [M.caveira[1], () => estouro(cena.m.cx, cena.m.chao - 26, ["#fff", "#ffd76a", "#b48cff"], 26)],
      [M.guerreiro[0] + 300, () => {
        const a = poseDe("guerreiro");
        estouro(a.x, a.pes - 26, HEROIS[0].cor, 34, 0.07);
        som("vitoria");
      }],
      [M.bardo[0], () => som("alaude")],
      [M.minotauro[0] + (M.minotauro[1] - M.minotauro[0]) * 0.5, () => {
        const a = poseDe("minotauro");
        for (let i = 0; i < 40; i++) {
          const lado = i % 2 ? 1 : -1;
          po(a.x + lado * rnd(4, 14), cena.m.chao - rnd(0, 3), { vx: lado * rnd(0.01, 0.07), vy: rnd(-0.03, -0.004), g: 0.00008, t: um([1, 2, 2]), cor: um(["#c9a57a", "#a5815b", "#e3cba6"]), vida: rnd(350, 800) });
        }
        cena.tremor = cena.t;
        som("baque");
      }],
      [M.bis, () => som("fanfarra")],
      [M.bis + 900, () => som("aplauso")],
      [M.bis + 2300, () => som("aplauso")],
      ...[1100, 1500, 1900, 2500, 2900, 3300].map((q, i) => [M.bis + q, () => jogarRosa(i)]),
      [M.fecha, () => som("cortina")],
    ];
    return lista.sort((x, y) => x[0] - y[0]);
  }

  const poseDe = (id) => {
    const i = HEROIS.findIndex((h) => h.id === id);
    return pose(HEROIS[i], i, cena.t);
  };

  /** Rosa atirada da plateia: sobe em arco e fica no tablado. */
  function jogarRosa(i) {
    const { W, H, chao, lado } = cena.m;
    const x = i % 2 ? rnd(lado + 4, W * 0.4) : rnd(W * 0.6, W - lado - 8);
    const alvo = chao + rnd(2, Math.min(9, H - chao - 14));
    po(x + (i % 2 ? -14 : 14), H, { vx: (i % 2 ? 1 : -1) * 0.02, vy: -0.13, g: 0.0002, chao: alvo, figura: ROSA, vida: 6000 });
  }

  /** Efeitos contínuos de cada trecho. */
  function continuos(c, t, dt) {
    const chance = (porSegundo) => Math.random() < (porSegundo * dt) / 1000;
    const { W, lado } = cena.m;

    const g = trecho(t, M.guerreiro[0] + 300, M.guerreiro[1]);
    if (g > 0 && g < 1) {
      const a = poseDe("guerreiro");
      circulo(c, a.x, a.pes, 8 + g * 16, t, HEROIS[0].cor, 1 - g);
      if (chance(40)) po(a.x + rnd(-13, 13), a.pes - rnd(0, 6), { vy: -0.04, cor: um(HEROIS[0].cor), vida: 700 });
    }
    if (t > M.elfa[0] && t < M.elfa[1] - 300) {
      const a = poseDe("elfa"), ang = t / 110;
      if (chance(90)) po(a.x + Math.cos(ang) * 16, a.pes - 14 + Math.sin(ang) * 6, { vx: Math.cos(ang) * 0.012, vy: rnd(-0.02, 0.008), g: 0.00002, t: um([1, 2]), cor: um(["#8fe08a", "#f7a8c4", "#ffe08a"]), vida: rnd(600, 1200), onda: 2 });
    }
    if (t > M.bardo[0] && t < M.bardo[1] - 200 && chance(8)) {
      const a = poseDe("bardo");
      po(a.x + rnd(-18, 14), a.pes - rnd(20, 30), { vy: -0.018, vx: rnd(-0.008, 0.008), figura: NOTA, cor: um(["#9fd8ff", "#ffd76a", "#f7a8c4", "#8fe08a"]), vida: 1500, onda: 3 });
    }
    if (t > M.bis + 200 && t < M.fecha) {
      if (chance(55)) po(rnd(lado, W - lado), 8, { vy: rnd(0.015, 0.04), onda: rnd(2, 5), t: um([1, 2]), cor: um(["#ffd76a", "#ff5d73", "#8fe08a", "#9fd8ff", "#c9a2ff"]), vida: 5000 });
      if (t > M.bis + 2400 && chance(6)) {
        const a = poseDe(um(HEROIS).id);
        po(a.x + rnd(-8, 4), a.pes - 32, { vy: -0.016, figura: CORACAO, cor: "#ff5d73", vida: 1100, onda: 2 });
      }
    }
  }

  /* -------------------------------- Textos ------------------------------- */

  function falas(t, poses) {
    const { s, vw } = cena.m;
    let quem = null;
    for (const [i, h] of HEROIS.entries()) {
      const [ini, fim] = M[h.id];
      const de = ini + (fim - ini) * (h.id === "minotauro" ? 0.52 : 0.15);
      if (t >= de && t < fim) quem = { h, a: poses[i] };
    }
    const b = cena.balao;
    b.hidden = !quem;
    if (quem) {
      const texto = textos[quem.h.id];
      if (b.textContent !== texto) b.textContent = texto;
      const meio = b.offsetWidth / 2;
      const x = limitar(quem.a.x * s, meio + 8, vw - meio - 8);
      b.style.left = `${x}px`;
      b.style.top = `${(quem.a.pes - 34) * s}px`;
      b.style.setProperty("--ponta", `${limitar(quem.a.x * s - x + meio, 14, meio * 2 - 14)}px`);
    }
    cena.cartaz.hidden = !(t >= M.bis + 250 && t < M.fecha + 500);
  }

  /* ---------------------------------- Laço -------------------------------- */

  function quadro(agora) {
    if (!cena) return;
    const dt = Math.min(60, Math.max(0, agora - (cena.antes ?? agora)));
    cena.antes = agora;
    cena.t += dt;
    const t = cena.t;
    while (cena.deixas.length && cena.deixas[0][0] <= t) cena.deixas.shift()[1]();

    const c = cena.ctx;
    const { W, H, chao, cx, d, lado, va } = cena.m;
    c.clearRect(0, 0, W, H);
    const metade = cena.meia.width;
    let poses = [];

    if (t >= M.fechou && t < M.fechado) {
      c.save();
      const idade = t - (cena.tremor ?? -1e9);
      if (idade < 420) {
        const forca = 3 * (1 - idade / 420);
        c.translate(Math.round(rnd(-forca, forca)), Math.round(rnd(-forca, forca)));
      }
      c.drawImage(cena.fundo, 0, 0);

      // círculos da invocação
      HEROIS.forEach((h, i) => {
        const nasce = M.surge + i * M.intervalo;
        const abre = trecho(t, nasce - 450, nasce);
        circulo(c, cx + h.lugar * d, chao, 17 * suave(abre), t, h.cor, abre * (1 - trecho(t, nasce + 900, nasce + 1400)));
      });
      const invocando = trecho(t, M.invoca, M.invoca + 400) * (1 - trecho(t, M.some[0] + 600, M.some[1]));
      circulo(c, cx, chao + 1, 20 * invocando, -t, ["#b48cff", "#ffd76a"], invocando);

      desenharPluto(c, t, dt);
      poses = HEROIS.map((h, i) => pose(h, i, t));
      poses.map((a, i) => [a, HEROIS[i]]).sort((x, y) => x[0].pes - y[0].pes).forEach(([a, h]) => desenharHeroi(c, h, a));

      // luzes: no Pluto, depois em quem chegou ou está em cena
      const focos = [];
      const some = trecho(t, M.some[0], M.caveira[1]);
      if (some < 1) focos.push({ x: cx, r: 22, a: trecho(t, M.abre, M.aberto) * (1 - some * 0.8) });
      const emCena = HEROIS.findIndex((h) => t >= M[h.id][0] && t < M[h.id][1]);
      poses.forEach((a, i) => {
        if (a.revela <= 0) return;
        const forte = t >= M.bis ? 0.9 : emCena < 0 ? 0.75 : emCena === i ? 1 : 0.25;
        focos.push({ x: a.x, r: emCena === i ? 25 : 19, a: forte * a.revela });
      });
      luzes(c, focos);

      continuos(c, t, dt);
      particulas(c, dt);

      // ribalta
      for (let x = 10, i = 0; x < W - 6; x += 18, i++) {
        c.fillStyle = `rgba(255,224,150,${0.13 + 0.06 * Math.sin(t / 110 + i * 2)})`;
        c.beginPath();
        c.ellipse(x + 1, H - 6, 6, 5, 0, Math.PI, 0);
        c.fill();
        c.fillStyle = "#ffe9a8";
        c.fillRect(x, H - 6, 3, 2);
      }
      c.restore();
    }

    // cortina: fecha sobre a ficha, abre no palco, fecha e devolve a ficha
    let cobre, amarra = 0, sanefa = 1;
    if (t < M.fechou) { cobre = metade * suave(t / M.fechou); sanefa = trecho(t, 0, M.fechou); }
    else if (t < M.fecha) {
      const k = suave(trecho(t, M.abre, M.aberto));
      cobre = metade + (lado - metade) * k;
      amarra = trecho(k, 0.6, 1);
    } else if (t < M.fechado) {
      const k = suave(trecho(t, M.fecha, M.fechado));
      cobre = lado + (metade - lado) * k;
      amarra = 1 - trecho(k, 0, 0.3);
    } else {
      cobre = metade * (1 - suave(trecho(t, M.fechado, M.fim)));
      sanefa = 1 - trecho(t, M.fechado, M.fim);
    }
    cortina(c, Math.round(cobre), amarra);
    c.drawImage(cena.sanefa, 0, Math.round(-(va + 6) * (1 - sanefa)));

    falas(t, poses);
    if (t >= M.fim) return encerrar(false);
    cena.pedido = requestAnimationFrame(quadro);
  }

  /* ------------------------------ Abrir/fechar ---------------------------- */

  function el(tag, classe, pai, texto) {
    const n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texto) n.textContent = texto;
    pai.append(n);
    return n;
  }

  const teclado = (e) => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); encerrar(true); }
  };
  const redimensionar = () => cena && montar();

  /** Começa a apresentação. Devolve false se não der (ex.: imagem ausente). */
  function estrear({ nome, aoTerminar }) {
    if (cena || !branco) return false;
    const caixa = el("div", "pluto-teatro", raiz);
    caixa.setAttribute("role", "dialog");
    caixa.setAttribute("aria-label", textos.rotulo);
    const canvas = el("canvas", "", caixa);
    canvas.setAttribute("aria-hidden", "true");
    const balao = el("div", "pluto-fala-elenco", caixa);
    balao.hidden = true;
    const cartaz = el("div", "pluto-cartaz", caixa);
    cartaz.setAttribute("role", "status");
    el("strong", "", cartaz, textos.titulo);
    el("span", "", cartaz, textos.pronta.replace("{nome}", () => nome));
    el("small", "", cartaz, textos.boa);
    cartaz.hidden = true;
    const pular = el("button", "pluto-pular", caixa, textos.pular);
    pular.type = "button";

    cena = { t: 0, ps: [], caixa, canvas, ctx: canvas.getContext("2d"), balao, cartaz, aoTerminar, foco: document.activeElement };
    montar();
    cena.deixas = deixas();
    pular.onclick = (e) => { e.stopPropagation(); encerrar(true); };
    // um clique em qualquer lugar pula (depois de um instante, contra clique duplo)
    caixa.onclick = () => cena && cena.t > 700 && encerrar(true);
    window.addEventListener("keydown", teclado, true);
    window.addEventListener("resize", redimensionar);
    pular.focus({ preventScroll: true });
    cena.pedido = requestAnimationFrame(quadro);
    return true;
  }

  function encerrar(pulou) {
    if (!cena) return;
    const { caixa, pedido, aoTerminar, foco } = cena;
    cena = null;
    cancelAnimationFrame(pedido);
    window.removeEventListener("keydown", teclado, true);
    window.removeEventListener("resize", redimensionar);
    caixa.remove();
    foco?.focus?.({ preventScroll: true });
    aoTerminar?.(pulou);
  }

  return { estrear, encerrar, ativo: () => !!cena };
};
