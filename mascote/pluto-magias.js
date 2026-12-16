/* ==========================================================================
   MAGIAS E TRAPALHADAS DO PLUTO
   Cada magia é uma animação (lista de passos). Os passos podem chamar
   efeitos no "palco": um canvas transparente por cima da tela inteira, que
   não bloqueia cliques. Nada aqui altera a ficha do jogador.
   ========================================================================== */
window.PLUTO_MAGIAS = (kit) => {
  "use strict";

  const { p, Q, repetir, sorteio, um, palco, dizer, som } = kit;
  const prep = () => p(Q.frente, 110, { ex: 1.12, ey: 0.86 });
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ------------------------------ Pincéis -------------------------------- */

  function disco(c, x, y, r, cor) {
    c.fillStyle = cor;
    for (let dy = -r; dy <= r; dy++) {
      const w = Math.floor(Math.sqrt(r * r - dy * dy) + 0.4);
      c.fillRect(Math.round(x) - w, Math.round(y) + dy, w * 2 + 1, 1);
    }
  }
  function anel(c, x, y, r, cor, achatar = 1) {
    c.fillStyle = cor;
    const n = Math.max(12, Math.round(r * 7));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      c.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * achatar), 1, 1);
    }
  }
  function linha(c, x0, y0, x1, y1, cor, esp = 1) {
    c.fillStyle = cor;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++)
      c.fillRect(Math.round(lerp(x0, x1, i / n) - esp / 2), Math.round(lerp(y0, y1, i / n) - esp / 2), esp, esp);
  }
  function mapa(c, linhas, cores, x, y, espelhar = false) {
    linhas.forEach((l, j) => {
      for (let i = 0; i < l.length; i++) {
        const cor = cores[l[i]];
        if (!cor) continue;
        c.fillStyle = cor;
        c.fillRect(Math.round(x) + (espelhar ? l.length - 1 - i : i), Math.round(y) + j, 1, 1);
      }
    });
  }

  /* --------------------------- Efeitos comuns ---------------------------- */

  function explosao(x, y, cores, n = 40, forca = 0.09, dur = 700, gravidade = 0.00009) {
    const ps = Array.from({ length: n }, () => {
      const a = sorteio(0, 6.28), v = sorteio(forca * 0.25, forca);
      return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, cor: um(cores), s: Math.random() < 0.35 ? 2 : 1, vida: sorteio(0.5, 1) };
    });
    palco.efeito(dur, (c, k, t, dt) => {
      for (const q of ps) {
        q.vy += gravidade * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        if (k > q.vida) continue;
        c.fillStyle = q.cor;
        c.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s);
      }
    });
  }

  function fumaca(x, y, cores = ["#e9e6f2", "#c9c4d8", "#a39db8"], raio = 7) {
    const bolas = Array.from({ length: 11 }, () => ({
      dx: sorteio(-14, 14), dy: sorteio(-14, 12), r: sorteio(raio * 0.5, raio), cor: um(cores),
    }));
    palco.efeito(650, (c, k) => {
      c.globalAlpha = 1 - k * k;
      for (const b of bolas) disco(c, x + b.dx * (0.4 + k), y + b.dy * (0.4 + k) - k * 6, Math.round(b.r * (0.5 + k * 0.7)), b.cor);
      c.globalAlpha = 1;
    });
  }

  /** Ponto do canvas do mascote (56x56) convertido para o palco. */
  const noCorpo = (x, y) => {
    const o = palco.origem();
    return { x: o.x + x, y: o.y + y };
  };

  /* ---------------------------- Bola de Fogo ----------------------------- */

  function chama(c, x, y, r, t) {
    const tremor = Math.floor(t / 60) % 2;
    disco(c, x, y, r + 1 + tremor, "#b3261e");
    disco(c, x, y, r, "#f2711c");
    disco(c, x - 1, y, Math.max(1, r - 2), "#ffd23f");
    disco(c, x - 1, y - 1, Math.max(0, r - 4), "#fff6d5");
  }

  function carregarFogo() {
    const m = noCorpo(9, 40);
    palco.efeito(470, (c, k, t) => {
      chama(c, m.x, m.y, Math.round(1 + k * 5), t);
      c.fillStyle = "#ffd23f";
      for (let i = 0; i < 6; i++) {
        const a = i + t / 130, d = 16 * (1 - ((k * 2 + i / 6) % 1));
        c.fillRect(Math.round(m.x + Math.cos(a) * d), Math.round(m.y + Math.sin(a) * d), 1, 1);
      }
    });
  }

  function dispararFogo(alvoEl) {
    const de = noCorpo(8, 40);
    const alvo = palco.alvo(alvoEl);
    const dist = Math.hypot(alvo.x - de.x, alvo.y - de.y);
    const dur = Math.max(380, Math.min(800, dist * 1.9));
    const rastro = [];
    let antes = de;
    som("fogo");
    palco.efeito(dur, (c, k, t) => {
      const x = lerp(de.x, alvo.x, k), y = lerp(de.y, alvo.y, k) - Math.sin(k * Math.PI) * 26;
      // vários pontos entre um quadro e outro, para a cauda não ficar picotada
      for (let i = 1; i <= 4; i++)
        rastro.push({ x: lerp(antes.x, x, i / 4) + sorteio(-2, 2), y: lerp(antes.y, y, i / 4) + sorteio(-2, 2), n: t });
      antes = { x, y };
      for (const r of rastro) {
        const idade = (t - r.n) / 260;
        if (idade < 1) disco(c, r.x, r.y - idade * 5, Math.round(3 * (1 - idade)), idade < 0.35 ? "#f2711c" : idade < 0.7 ? "#b3261e" : "#6b5b6e");
      }
      chama(c, x, y, 6, t);
    }, () => {
      som("explosao");
      explosao(alvo.x, alvo.y, ["#fff6d5", "#ffd23f", "#f2711c", "#b3261e", "#6b5b6e"], 80, 0.13, 800);
      palco.efeito(260, (c, k) => {
        c.globalAlpha = 1 - k;
        disco(c, alvo.x, alvo.y, Math.round(6 + k * 16), "#ffd23f");
        anel(c, alvo.x, alvo.y, 10 + k * 34, "#f2711c");
        c.globalAlpha = 1;
      });
      // marca chamuscada que some aos poucos
      palco.efeito(1900, (c, k) => {
        c.globalAlpha = 0.5 * (1 - k);
        disco(c, alvo.x, alvo.y, 13, "#1d120e");
        disco(c, alvo.x + 7, alvo.y + 3, 7, "#1d120e");
        c.globalAlpha = 1;
      });
      palco.tremer(alvo.el);
      dizer("fogo");
    });
  }

  const bolaDeFogo = ({ alvoEl } = {}) => [
    prep(),
    p(Q.esq[1], 470, { acao: carregarFogo }),
    p(Q.esq[0], 90, { dx: -2, ex: 0.92, ey: 1.08, acao: () => dispararFogo(alvoEl) }),
    p(Q.esq[0], 260, { dx: 3, ex: 1.1, ey: 0.9 }),
    p(Q.esq[1], 750),
    p(Q.frente, 150),
  ];

  /* ------------------------------ Relâmpago ------------------------------ */

  function relampagoNoPalco(alvoEl) {
    const alvo = palco.alvo(alvoEl);
    const topo = Math.max(9, alvo.y - 70);
    const nuvem = (c, k) => {
      c.globalAlpha = k;
      for (const [dx, dy, r] of [[-20, 3, 8], [-9, -2, 11], [5, -4, 13], [18, 1, 10], [27, 5, 6], [2, 5, 10]])
        disco(c, alvo.x + dx, topo + dy, r, dy < 0 ? "#5a5272" : "#3b3452");
      c.globalAlpha = 1;
    };
    let raio = null;
    const novoRaio = () => {
      const pts = [{ x: alvo.x, y: topo + 8 }];
      for (let i = 1; i < 7; i++)
        pts.push({ x: alvo.x + sorteio(-11, 11), y: lerp(topo + 8, alvo.y, i / 7) });
      pts.push(alvo);
      return pts;
    };
    let caiu = false;
    palco.efeito(1700, (c, k, t) => {
      nuvem(c, t < 450 ? t / 450 : t > 1300 ? Math.max(0, 1 - (t - 1300) / 400) : 1);
      if (t >= 520 && t < 900) {
        if (!caiu) {
          caiu = true;
          som("raio");
          explosao(alvo.x, alvo.y, ["#ffffff", "#fff3a0", "#6fe3ff"], 45, 0.11, 600);
          palco.tremer(alvo.el);
          dizer("raio");
        }
        if (!raio || Math.floor(t / 70) % 2 === 0) raio = novoRaio();
        for (let i = 1; i < raio.length; i++) linha(c, raio[i - 1].x, raio[i - 1].y, raio[i].x, raio[i].y, "#ffd23f", 4);
        for (let i = 1; i < raio.length; i++) linha(c, raio[i - 1].x, raio[i - 1].y, raio[i].x, raio[i].y, "#ffffff", 2);
      }
      // um único clarão suave (nada de piscar várias vezes)
      if (t >= 520 && t < 700 && !palco.calmo()) {
        const { w, h } = palco.tela();
        c.fillStyle = `rgba(235,240,255,${0.22 * (1 - (t - 520) / 180)})`;
        c.fillRect(0, 0, w, h);
      }
    });
  }

  const relampago = ({ alvoEl } = {}) => [
    prep(),
    p(Q.bracos, 520, { fx: "faisca", acao: () => relampagoNoPalco(alvoEl) }),
    p(Q.bracos, 130, { dy: -3, ex: 0.9, ey: 1.1 }),
    p(Q.bracos, 650),
    p(Q.frente, 300),
  ];

  /* --------------------------- Prisão de Gelo ---------------------------- */

  const blocoDeGelo = (nivel, rachas = 0) => (c) => {
    const h = Math.round(36 * nivel), y = 55 - h;
    c.fillStyle = "rgba(120,205,255,0.45)";
    c.fillRect(10, y, 36, h);
    c.fillStyle = "rgba(225,248,255,0.95)";
    c.fillRect(11, y - 1, 34, 1);
    c.fillRect(9, y, 1, h);
    c.fillRect(46, y, 1, h);
    c.fillRect(10, 55, 36, 1);
    linha(c, 13, y + h * 0.45, 21, y + h * 0.12, "rgba(255,255,255,0.85)", 2);
    linha(c, 13, y + h * 0.65, 17, y + h * 0.5, "rgba(255,255,255,0.7)");
    linha(c, 38, y + h * 0.9, 43, y + h * 0.7, "rgba(255,255,255,0.6)");
    if (nivel === 1) for (const [x, t] of [[13, 3], [22, 2], [31, 4], [40, 2]]) linha(c, x, y - 1, x, y - 1 - t, "#e1f8ff", 2);
    const trincas = [
      [[29, 20], [25, 28], [30, 33], [26, 41]],
      [[46, 34], [38, 37], [41, 44], [34, 47]],
      [[10, 40], [17, 42], [15, 49], [22, 55]],
    ];
    for (const t of trincas.slice(0, rachas))
      for (let i = 1; i < t.length; i++) linha(c, t[i - 1][0], t[i - 1][1], t[i][0], t[i][1], "#ffffff");
  };

  function estilhacar() {
    const m = noCorpo(28, 38);
    explosao(m.x, m.y, ["#ffffff", "#e1f8ff", "#78cdff", "#3f9fe0"], 70, 0.11, 900, 0.00022);
    som("quebra");
    dizer("gelo");
  }

  const gelo = () => [
    prep(),
    p(Q.orbe, 420, { fx: "faisca" }),
    p(Q.portal, 420, { fx: "espiral" }),
    p(Q.bracos, 120, { sinal: "!", desenho: blocoDeGelo(0.3), som: "gelo" }),
    p(Q.bracos, 120, { sinal: "!", desenho: blocoDeGelo(0.65) }),
    p(Q.bracos, 1300, { desenho: blocoDeGelo(1) }),
    ...[1, 2, 3].flatMap((n) =>
      repetir(3, () => [
        p(Q.bracos, 60, { dx: -1, desenho: blocoDeGelo(1, n) }),
        p(Q.bracos, 60, { dx: 1, desenho: blocoDeGelo(1, n) }),
      ])
    ),
    p(Q.agachado, 90, { ex: 1.15, ey: 0.85, acao: estilhacar }),
    ...repetir(9, () => [p(Q.agachado, 55, { dx: -1 }), p(Q.agachado, 55, { dx: 1 })]),
    p(Q.frente, 200),
  ];

  /* --------------------------- Invisibilidade ---------------------------- */

  const sumido = (extra) => Object.assign({ alfa: 0, mascara: true }, extra);
  const invisivel = () => [
    prep(),
    p(Q.portal, 420, { fx: "espiral", som: "sumir" }),
    p(Q.frente, 140, { alfa: 0.65 }),
    p(Q.frente, 140, { alfa: 0.3 }),
    p(Q.frente, 800, sumido({ acao: () => dizer("invisivel") })),
    ...repetir(14, (i) => p(Q.frente, 90, sumido({ andar: -2, dy: Math.round(Math.sin(i / 2) * 2) }))),
    p(Q.frente, 420, sumido({ dx: -3 })),
    p(Q.frente, 420, sumido({ dx: 3 })),
    p(Q.piscaMeio, 500, sumido({ dy: -1 })),
    ...repetir(14, (i) => p(Q.frente, 90, sumido({ andar: 2, dy: Math.round(Math.sin(i / 2) * 2) }))),
    p(Q.frente, 140, { alfa: 0.3, som: "subir" }),
    p(Q.frente, 140, { alfa: 0.65 }),
    p(Q.frente, 200),
  ];

  /* ----------------------------- Levitação ------------------------------- */

  const vento = (c, agora, passo) => {
    const y = 56 + (passo.dy || 0);
    for (let i = 0; i < 3; i++) {
      const k = (agora / 600 + i / 3) % 1;
      c.globalAlpha = 1 - k;
      anel(c, 28, y + k * 9, 7 + k * 9, i % 2 ? "#c96bf0" : "#6fe3ff", 0.28);
    }
    c.globalAlpha = 1;
  };
  const voando = (quadro, ms, dy, extra) =>
    p(quadro, ms, Object.assign({ dy, voa: true, desenho: vento, fx: "faisca" }, extra));

  const levitar = () => [
    prep(),
    voando(Q.bracos, 100, -4, { ex: 0.92, ey: 1.08, som: "subir" }),
    voando(Q.bracos, 100, -9),
    voando(Q.bracos, 100, -14),
    voando(Q.bracos, 120, -18, { acao: () => dizer("voo") }),
    ...repetir(3, () => [voando(Q.bracos, 240, -20), voando(Q.bracos, 240, -18)]),
    voando(Q.diagEsq, 700, -18),
    voando(Q.diagDir, 700, -20),
    voando(Q.frente, 500, -19),
    p(Q.bracos, 70, { dy: -12 }),
    p(Q.bracos, 60, { dy: -4, ex: 0.9, ey: 1.12 }),
    p(Q.agachado, 150, { ex: 1.22, ey: 0.76, acao: () => { const m = noCorpo(28, 53); explosao(m.x, m.y, ["#d8cfc0", "#a89c8a"], 24, 0.05, 450, 0); } }),
    p(Q.agachado, 200),
    p(Q.frente, 150),
  ];

  /* ------------------------ Feitiço errado: pudim ------------------------ */

  const pudim = (balanco, salto = 0, amassa = 0) => (c) => {
    const base = 52 + salto, h = 17 - amassa;
    // prato
    c.fillStyle = "#140c1e";
    c.fillRect(12, base - 1, 32, 5);
    c.fillStyle = "#e8e6ef";
    c.fillRect(13, base, 30, 2);
    c.fillStyle = "#a9a5bd";
    c.fillRect(16, base + 2, 24, 1);
    // doce em forma de cúpula; o topo balança mais que a base
    for (let j = 0; j < h; j++) {
      const k = j / (h - 1); // 0 = topo
      const meia = Math.round(5 + Math.sqrt(k) * 8 + amassa * 0.6);
      const x = 28 + Math.round(balanco * (1 - k) * 2), y = base - h + j;
      c.fillStyle = "#140c1e";
      c.fillRect(x - meia - 1, y, meia * 2 + 2, 1);
      c.fillStyle = k < 0.22 ? "#fff1d0" : "#6e2547";
      c.fillRect(x - meia, y, meia * 2, 1);
      c.fillStyle = k < 0.22 ? "#ffffff" : "#96405f";
      c.fillRect(x - meia + 2, y, 2, 1);
    }
    const topo = base - h, x = 28 + Math.round(balanco * 2);
    // calda escorrendo
    c.fillStyle = "#fff1d0";
    for (const [dx, t] of [[-6, 4], [-2, 2], [3, 5], [6, 3]]) c.fillRect(x + dx, topo + 3, 2, t);
    // ameixa no alto
    disco(c, x, topo - 3, 3, "#140c1e");
    disco(c, x, topo - 3, 2, "#7b2f8f");
    c.fillStyle = "#d9a2ea";
    c.fillRect(x - 1, topo - 4, 1, 1);
    // os olhos do Pluto continuam lá, mal-humorados
    const olhos = 28 + Math.round(balanco);
    c.fillStyle = "#140c1e";
    c.fillRect(olhos - 6, topo + 9, 4, 3);
    c.fillRect(olhos + 2, topo + 9, 4, 3);
    c.fillStyle = "#ffd23f";
    c.fillRect(olhos - 5, topo + 10, 2, 2);
    c.fillRect(olhos + 3, topo + 10, 2, 2);
    c.fillStyle = "#140c1e";
    c.fillRect(olhos - 2, topo + 14, 4, 1);
  };
  const doce = (ms, ...args) => p(null, ms, { desenho: pudim(...args) });
  const puf = () => { const m = noCorpo(28, 40); fumaca(m.x, m.y); som("boing"); };

  const virarPudim = () => [
    prep(),
    p(Q.orbe, 420, { fx: "faisca" }),
    p(Q.portal, 380, { fx: "espiral" }),
    ...repetir(6, () => [p(Q.portal, 55, { dx: -1, sinal: "!", fx: "espiral" }), p(Q.portal, 55, { dx: 1, sinal: "!" })]),
    p(null, 90, { acao: puf }),
    doce(240, 0, 0, 3),
    ...repetir(5, () => [doce(150, -1.5), doce(150, 1.5)]),
    doce(110, 0, -5),
    doce(130, 0, -8),
    doce(110, 0, -4),
    doce(220, 0, 0, 4),
    doce(700, 0),
    p(null, 90, { acao: puf }),
    p(Q.agachado, 900, { acao: () => dizer("pudim") }),
    ...repetir(3, () => [p(Q.diagEsq, 150), p(Q.diagDir, 150)]),
    p(Q.frente, 200),
  ];

  /* --------------------------- Praga de Kobolds -------------------------- */

  const CORES_KOBOLD = { o: "#140c1e", s: "#c65a32", e: "#8f3a24", h: "#efe3c0", y: "#ffd23f", c: "#57742f", b: "#e3a763" };
  const TRONCO = [
    "....h...h.......",
    "....hh.hh.......",
    "...ooooooo......",
    "..osssssssoo....",
    "..ossssyyosso...",
    "..ossssyossssoo.",
    "..osssssssssssso",
    "...osssssoooooo.",
    "....oessoo......",
    "o..occccccoo....",
    "eooccbbbbccsso..",
    ".oeecbbbbcoooo..",
    "..oocccccco.....",
  ];
  const KOBOLD = [
    [...TRONCO, "...oso...oso....", "..osso...osso...", "..ooo....ooo...."],
    [...TRONCO, ".....osso.......", ".....osso.......", ".....ooooo......"],
  ];
  const PINTAS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function dado(c, x, y, valor) {
    x = Math.round(x); y = Math.round(y);
    c.fillStyle = "#140c1e";
    c.fillRect(x, y - 1, 11, 13);
    c.fillRect(x - 1, y, 13, 11);
    c.fillStyle = "#f6efdc";
    c.fillRect(x, y, 11, 11);
    c.fillStyle = valor === 6 ? "#b3261e" : "#2a1747";
    for (const n of PINTAS[valor]) c.fillRect(x + 1 + (n % 3) * 4, y + 1 + Math.floor(n / 3) * 4, 2, 2);
  }

  function invasao() {
    som("risada");
    const o = palco.origem();
    const chao = o.y + 54 - 16;
    const perto = o.x + 2; // logo à esquerda do Pluto
    const passo = (t, fase) => Math.floor((t + fase) / 90) % 2;
    const bichos = [
      { entra: 0, chega: 1150, sai: 1500, fim: 3300, x: perto, fase: 0 },
      { entra: 300, chega: 1500, sai: 2500, fim: 3800, x: perto - 20, fase: 45 },
      { entra: 600, chega: 1800, sai: 2700, fim: 4200, x: perto - 40, fase: 20 },
    ];
    palco.efeito(4200, (c, k, t) => {
      const roubado = t >= 1350;
      let ladrao = null;
      bichos.forEach((b, i) => {
        if (t < b.entra) return;
        let x, y = chao, volta = false;
        if (t < b.chega) x = lerp(-24, b.x, (t - b.entra) / (b.chega - b.entra));
        else if (t < b.sai) {
          x = b.x;
          y -= Math.abs(Math.sin((t - b.chega) / 110)) * (i === 0 ? 0 : 7);
          if (i === 0) y -= Math.sin(Math.min(1, (t - b.chega) / 350) * Math.PI) * 24; // pula no dado
        } else {
          volta = true;
          x = lerp(b.x, -40, Math.min(1, (t - b.sai) / (b.fim - b.sai)));
          y -= passo(t, b.fase);
        }
        mapa(c, KOBOLD[passo(t, b.fase)], CORES_KOBOLD, x, y, volta);
        if (i === 0) ladrao = { x, y };
      });
      // o dado flutua sobre o Pluto até ser levado
      if (!roubado) dado(c, o.x + 21, o.y + 8 + Math.sin(t / 150) * 2, 6);
      else if (ladrao) dado(c, ladrao.x + 2, ladrao.y - 12, 1 + (Math.floor(t / 120) % 6));
    });
  }

  const kobolds = () => [
    p(Q.frente, 80, { acao: invasao }),
    p(Q.bracos, 500),
    p(Q.frente, 320),
    p(Q.diagEsq, 350, { sinal: "?" }),
    p(Q.bracos, 180, { dy: -5, sinal: "!", acao: () => dizer("kobolds") }),
    ...repetir(4, () => [p(Q.tombo, 70, { dx: -1, sinal: "!" }), p(Q.tombo, 70, { dx: 1, sinal: "!" })]),
    ...repetir(8, (i) => p(Q.esq[i % 4], 100, { andar: -3, sinal: "!", dy: -(i % 2) })),
    ...repetir(3, () => [p(Q.bracos, 130, { dy: -2 }), p(Q.frente, 110)]),
    p(Q.agachado, 700),
    ...repetir(8, (i) => p(Q.dir[i % 4], 120, { andar: 3 })),
    p(Q.frente, 200),
  ];

  /* ----------------------------- Pedra dos PP ---------------------------- */

  function rocha(c, x, y, giro) {
    disco(c, x, y, 11, "#140c1e");
    disco(c, x, y, 10, "#6f6872");
    disco(c, x - 2, y - 2, 7, "#8b8490");
    disco(c, x - 4, y - 4, 2, "#b6b0bb");
    for (let i = 0; i < 4; i++) {
      const a = giro + i * 1.7;
      disco(c, x + Math.cos(a) * 6, y + Math.sin(a) * 6, i % 2 ? 1 : 2, "#514b55");
    }
  }

  function pedraNoPalco() {
    const o = palco.origem();
    const cabeca = { x: o.x + 28, y: o.y + 22 };
    const el = document.querySelector(".pp-pill.over") || document.querySelector(".pp-pill");
    const contador = palco.visivel(el) ? palco.alvo(el) : null;
    const poeira = (x, y) => explosao(x, y, ["#e3dccd", "#a89c8a", "#6f6872"], 30, 0.07, 500, 0.0001);
    let bateu = false, quebrou = false;
    palco.efeito(950, (c, k, t) => {
      let x, y;
      if (contador && t < 430) {
        const u = t / 430;
        x = contador.x;
        y = lerp(-14, contador.y - 8, u * u);
      } else if (contador) {
        if (!bateu) { bateu = true; poeira(contador.x, contador.y); palco.tremer(el); }
        const u = (t - 430) / 470;
        x = lerp(contador.x, cabeca.x, Math.min(1, u));
        y = lerp(contador.y - 8, cabeca.y, Math.min(1, u)) - Math.sin(Math.min(1, u) * Math.PI) * 55;
      } else {
        const u = Math.min(1, t / 900);
        x = cabeca.x;
        y = lerp(-14, cabeca.y, u * u);
      }
      if (t < 900) rocha(c, x, y, t / 90);
      else if (!quebrou) {
        quebrou = true;
        poeira(cabeca.x, cabeca.y + 8);
        explosao(cabeca.x, cabeca.y + 6, ["#8b8490", "#6f6872", "#514b55"], 18, 0.09, 700, 0.0003);
      }
    });
  }

  const estrelas = (c, agora) => {
    for (let i = 0; i < 3; i++) {
      const a = agora / 220 + i * 2.1;
      const x = Math.round(28 + Math.cos(a) * 13), y = Math.round(22 + Math.sin(a) * 4);
      c.fillStyle = "#ffd23f";
      c.fillRect(x - 2, y, 5, 1);
      c.fillRect(x, y - 2, 1, 5);
      c.fillStyle = "#ffffff";
      c.fillRect(x, y, 1, 1);
    }
  };

  const pedra = ({ aoBater } = {}) => [
    p(Q.diagEsq, 430, { sinal: "!", acao: pedraNoPalco }),
    p(Q.bracos, 470, { sinal: "!", ex: 0.92, ey: 1.08 }),
    p(Q.agachado, 900, { ex: 1.5, ey: 0.4, desenho: estrelas, acao: aoBater, som: "baque" }),
    p(Q.agachado, 100, { ex: 0.85, ey: 1.2, desenho: estrelas }),
    p(Q.agachado, 120, { ex: 1.2, ey: 0.82, desenho: estrelas }),
    p(Q.agachado, 500, { desenho: estrelas }),
    ...repetir(3, () => [p(Q.diagEsq, 220, { desenho: estrelas }), p(Q.diagDir, 220, { desenho: estrelas })]),
    p(Q.frente, 200),
  ];

  /* ------------------------- Qual magia combina? ------------------------- */

  const FAMILIAS = [
    [/pudim/, "virarPudim"],
    [/rocha cadente|meteor/, "meteoro"],
    [/megalon/, "megalon"],
    [/mikron/, "mikron"],
    [/ilusao/, "ilusao"],
    [/assombr/, "assombro"],
    [/kobold/, "kobolds"],
    [/gelo|gelante|congel|nevasca/, "gelo"],
    [/fogo|igne|chama|explos|magma|lava|vulcao|fornalha|erupcao/, "bolaDeFogo"],
    [/raio|relampago|trovo|eletri|descarga|tempestade/, "relampago"],
    [/invisib|sombra|furtiv|escurid|nevoa|nevoeiro|treva/, "invisivel"],
    [/voo|levit|vento|salto|aerea/, "levitar"],
  ];

  return {
    animacoes: { bolaDeFogo, relampago, gelo, invisivel, levitar, virarPudim, kobolds, pedra },
    familia: (nomeSemAcento) => (FAMILIAS.find(([re]) => re.test(nomeSemAcento)) || [])[1] || null,
    // o que aparece no "grimório" do menu
    grimorio: ["bolaDeFogo", "relampago", "gelo", "invisivel", "levitar"],
    trapalhadas: ["virarPudim", "kobolds"],
    pinceis: { disco, anel, linha, mapa, explosao, fumaca, noCorpo, lerp, dado },
  };
};
