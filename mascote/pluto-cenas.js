/* ==========================================================================
   CENAS DO PLUTO (parte 2): as demais magias, os familiares, o fantasminha
   da Desvantagem Assombrado, o grimório e o sapo do cursor.
   Nada aqui altera a ficha do jogador.
   ========================================================================== */
window.PLUTO_CENAS = (kit, pinceis) => {
  "use strict";

  const { p, Q, repetir, sorteio, palco, dizer, som, tocar } = kit;
  const { disco, anel, linha, mapa, explosao, fumaca, noCorpo, lerp } = pinceis;
  const prep = () => p(Q.frente, 110, { ex: 1.12, ey: 0.86 });
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ------------------------------- Bichos -------------------------------- */
  // Desenhados letra a letra: cada letra é um pixel e "." é transparente.
  // Todos olham para a direita; o desenho é espelhado quando preciso.

  const gatoCorpo = [
    ".........o....o.",
    ".o......ogo..ogo",
    "ogo.....oggggggo",
    "ogo.....ogyggygo",
    "ogo.....oggppggo",
    ".ogooooooogggoo.",
    "..ogggggggggggo.",
    "..ogggggggggggo.",
    "..ogggggggggggo.",
    "..oggooooooggo..",
  ];
  const corujaCorpo = [
    "oo........oo",
    "obo......obo",
    "obboooooobbo",
    "obwwbbbbwwbo",
    "owkkwbbwkkwo",
    "obwwbyybwwbo",
    "obbbbyybbbbo",
    "obddbbbbddbo",
    "obdbcbcbcdbo",
    ".obbcbcbcbo.",
    "..obbbbbbo..",
    "...yy..yy...",
  ];

  const BICHOS = {
    gato: {
      cores: { o: "#140c1e", g: "#e2903a", y: "#140c1e", p: "#ff8fa3" },
      q: [
        [...gatoCorpo, "..ogo.ogo.ogogo.", "..ooo.ooo.ooooo."],
        [...gatoCorpo, "...ogogo..ogogo.", "...ooooo..ooooo."],
      ],
    },
    sapo: {
      cores: { o: "#140c1e", g: "#5fae3f", b: "#d8e88a", w: "#ffffff", k: "#140c1e", r: "#2f6b22" },
      q: [
        [
          "..ooo....ooo..",
          ".owwwo..owwwo.",
          ".owkwoooowkwo.",
          ".oggggggggggo.",
          "oggggggggggggo",
          "ogrrrrrrrrrrgo",
          "oggbbbbbbbbggo",
          "ogogbbbbbbgogo",
          "ogoggbbbbggogo",
          "ogggoooooogggo",
          ".ooo......ooo.",
        ],
        [
          "..ooo....ooo..",
          ".owkwo..owkwo.",
          ".oggggooggggo.",
          "oggrrrrrrrrggo",
          "oggbbbbbbbbggo",
          ".ogbbbbbbbbgo.",
          "..oggbbbbggo..",
          ".oggo.oo.oggo.",
          "oggo......oggo",
          "ooo........ooo",
        ],
      ],
    },
    corvo: {
      cores: { o: "#0b0710", k: "#3a3354", d: "#5b5280", w: "#ffffff", y: "#ffb43a" },
      q: [
        [
          "..........ooo...",
          ".........okkko..",
          ".........okwkoyo",
          "........okkkkoo.",
          "......ookkkkko..",
          "....ookkddkkko..",
          "..ookkddddkkko..",
          "ookkkkkddkkko...",
          "okkoooookkoo....",
          "oo.....oyooyo...",
          ".......yy..yy...",
        ],
        [
          "...oo...........",
          "...okko...ooo...",
          "...okkko.okkko..",
          "....okkkookwkoyo",
          ".....okkkkkkkoo.",
          "..ooookkkkkko...",
          "ookkkkkkkkko....",
          "oooooooooo......",
          ".......y..y.....",
          "................",
          "................",
        ],
      ],
    },
    coruja: { cores: { o: "#140c1e", b: "#8a5a3b", d: "#6a4029", c: "#e8d2a6", w: "#f5f0dc", k: "#140c1e", y: "#ffb43a" }, q: [corujaCorpo] },
    cobra: {
      cores: { o: "#140c1e", g: "#4f9a55", k: "#ffd23f", r: "#e0405a" },
      q: [[
        "..........ooo...",
        ".........ogkgo..",
        ".........ogggorr",
        "..........oggo..",
        ".........oggo...",
        "........oggo....",
        "..oooo.oggo.....",
        ".oggggooggo.....",
        "oggooggggo......",
        "ooo..oooo.......",
      ]],
    },
    raposa: {
      cores: { o: "#140c1e", r: "#e0662b", w: "#fff1d8", k: "#2a1747" },
      q: [[
        "............o...o.",
        "...........oro.oro",
        "...........orrorro",
        "...........orrrrro",
        ".ooo.......orkrrko",
        "owrro.....oorrrwwk",
        "owrrrooooorrrwwwo.",
        ".orrrrrrrrrrrwwo..",
        "..ooorrrrrrrrrwo..",
        ".....orroooorro...",
        ".....oko....oko...",
        ".....ooo....ooo...",
      ]],
    },
    grilo: {
      cores: { o: "#140c1e", g: "#7fbf3a", d: "#4f8a24", w: "#ffffff", k: "#140c1e" },
      q: [[
        ".......o...o..",
        "........o.o...",
        "........ogggo.",
        ".....oooggwkgo",
        "...oogggggggo.",
        ".oogggddddggo.",
        "oggggggggggo..",
        ".oooogoogoo...",
        "....o..o..o...",
        "...oo.oo.oo...",
      ]],
    },
    tartaruga: {
      cores: { o: "#140c1e", s: "#5f8a3a", d: "#3f6128", g: "#a9d06a", k: "#140c1e" },
      q: [[
        "....oooooo......",
        "..oossddssoo....",
        ".osddsssssddo...",
        ".osssddddssso.oo",
        "osssddddssssoggo",
        "osddsssssddsogko",
        "ooooooooooooggo.",
        ".oggo....oggo...",
        ".oooo....oooo...",
      ]],
    },
  };
  const DE_ESPECIE = {
    Gato: "gato", Coruja: "coruja", Sapo: "sapo", Cobra: "cobra",
    Raposa: "raposa", "Grilo Falante": "grilo", Tartaruga: "tartaruga", Corvo: "corvo",
  };

  const largura = (nome) => BICHOS[nome].q[0][0].length;
  const alto = (nome) => BICHOS[nome].q[0].length;
  function bicho(c, nome, quadro, x, y, espelhar) {
    const b = BICHOS[nome];
    mapa(c, b.q[quadro % b.q.length], b.cores, x, y, espelhar);
  }

  /** Onde é o chão e de que lado o bicho entra (dir 1 = vem da esquerda). */
  function cenario(larg, folga = 4) {
    const o = palco.origem();
    const { w } = palco.tela();
    const dir = o.x > larg + 50 ? 1 : -1;
    const perto = dir > 0 ? o.x + 12 - larg - folga : o.x + 44 + folga;
    const fora = dir > 0 ? -larg - 4 : w + 4;
    return { o, dir, perto, fora, chao: o.y + 54 };
  }
  const olharPro = (s) => (s.dir > 0 ? Q.diagEsq : Q.diagDir);

  const CORACAO = [".##.##.", "#######", ".#####.", "..###..", "...#..."];

  /* ------------------------------ Familiares ----------------------------- */

  // Gato: chega, senta e dá uma patada no dado. Na cabeça do Pluto.
  function gatoNoPalco() {
    const s = cenario(largura("gato"), 17);
    const y = s.chao - alto("gato") - 1;
    const dadoX = s.dir > 0 ? s.o.x - 2 : s.o.x + 46;
    const testa = { x: s.o.x + 23, y: s.o.y + 16 };
    let miou = false, patada = false, acertou = false;
    palco.efeito(5200, (c, k, t) => {
      let x = s.perto, quadro = 0, indo = false, avanco = 0;
      if (t < 1500) { x = lerp(s.fora, s.perto, t / 1500); quadro = Math.floor(t / 130) % 2; }
      else if (t >= 2200 && t < 2450) avanco = Math.sin(((t - 2200) / 250) * Math.PI) * 6 * s.dir;
      else if (t >= 3800) { x = lerp(s.perto, s.fora, (t - 3800) / 1400); quadro = Math.floor(t / 130) % 2; indo = true; }
      if (t >= 1550 && !miou) { miou = true; som("miau"); }
      bicho(c, "gato", quadro, x + avanco, y, indo ? s.dir > 0 : s.dir < 0);

      if (t < 2320) pinceis.dado(c, dadoX, s.chao - 12, 6);
      else if (t < 2750) {
        if (!patada) { patada = true; som("dado"); }
        const u = (t - 2320) / 430;
        pinceis.dado(c, lerp(dadoX, testa.x, u), lerp(s.chao - 12, testa.y, u) - Math.sin(u * Math.PI) * 18, 1 + (Math.floor(t / 90) % 6));
      } else if (t < 3600) {
        if (!acertou) { acertou = true; som("baque"); }
        const u = (t - 2750) / 850;
        pinceis.dado(c, testa.x + s.dir * u * 60, testa.y - Math.sin(u * Math.PI) * 26 + u * u * 40, 1 + (Math.floor(t / 90) % 6));
      }
    });
  }
  const gato = () => {
    const lado = olharPro(cenario(largura("gato")));
    return [
      p(Q.frente, 80, { acao: gatoNoPalco }),
      p(lado, 2120),
      p(lado, 550, { sinal: "?" }),
      p(Q.bracos, 130, { dy: -4, sinal: "!" }),
      ...repetir(3, () => [p(Q.tombo, 80, { dx: -1, sinal: "!" }), p(Q.tombo, 80, { dx: 1, sinal: "!" })]),
      p(Q.agachado, 700, { acao: () => dizer("gato", true) }),
      p(lado, 1100),
      p(Q.frente, 200),
    ];
  };

  // Sapo: entra pulando e rouba o balão de fala com a língua.
  function sapoNoPalco() {
    const s = cenario(largura("sapo"), 24);
    let puxou = false;
    palco.efeito(4300, (c, k, t) => {
      let x = s.perto, y = s.chao - alto("sapo"), quadro = 0, indo = false;
      if (t < 1200 || t >= 3000) {
        indo = t >= 3000;
        const u = indo ? (t - 3000) / 1300 : t / 1200;
        x = indo ? lerp(s.perto, s.fora, u) : lerp(s.fora, s.perto, u);
        const h = Math.abs(Math.sin(u * Math.PI * 3));
        y -= h * 14;
        quadro = h > 0.35 ? 1 : 0;
      }
      bicho(c, "sapo", quadro, x, y, indo ? s.dir > 0 : s.dir < 0);
      const alvo = t >= 1600 && t < 2200 ? palco.balao.centro() : null;
      if (alvo) {
        const boca = { x: x + 7, y: y + 6 };
        const u = Math.min(1, (t - 1600) / 200);
        linha(c, boca.x, boca.y, lerp(boca.x, alvo.x, u), lerp(boca.y, alvo.y, u), "#e0405a", 2);
        if (u === 1 && !puxou) { puxou = true; palco.balao.puxar(boca.x, boca.y, 360); som("coaxar"); }
      }
    });
  }
  const sapo = () => {
    const lado = olharPro(cenario(largura("sapo")));
    return [
      p(Q.frente, 80, { acao: () => { dizer("sapoOlha", true); sapoNoPalco(); som("coaxar"); } }),
      p(lado, 1550),
      p(Q.bracos, 600, { sinal: "!" }),
      p(lado, 600, { sinal: "?", acao: () => dizer("sapoRoubo", true) }),
      p(Q.agachado, 1100),
      p(lado, 500),
      p(Q.frente, 200),
    ];
  };

  // Corvo: pousa no capuz como se fosse um poleiro.
  function corvoNoPalco() {
    const s = cenario(largura("corvo"));
    const poleiro = { x: s.o.x + 28 - 9, y: s.o.y + 25 - alto("corvo") };
    const partida = { x: s.fora, y: Math.max(2, s.o.y - 60) };
    let chegou = false, grasnou = false;
    palco.efeito(5600, (c, k, t) => {
      let x = poleiro.x, y = poleiro.y, quadro = 0, espelhar = s.dir < 0;
      if (t < 1300) {
        const u = t / 1300;
        x = lerp(partida.x, poleiro.x, u);
        y = lerp(partida.y, poleiro.y, u) - Math.sin(u * Math.PI) * 16;
        quadro = Math.floor(t / 110) % 2;
      } else if (t < 4000) {
        if (!chegou) { chegou = true; som("baque"); }
        if (t > 2500 && t < 2750) y -= Math.sin(((t - 2500) / 250) * Math.PI) * 6;
        if (t > 3300) x += Math.floor(t / 80) % 2 ? 1 : -1;
        if (t >= 1800 && !grasnou) { grasnou = true; som("crau"); dizer("corvo", true); }
      } else {
        const u = Math.min(1, (t - 4000) / 1100);
        x = lerp(poleiro.x, poleiro.x + s.dir * 90, u);
        y = lerp(poleiro.y, -20, u * u);
        quadro = Math.floor(t / 110) % 2;
        espelhar = s.dir < 0;
      }
      if (y > -15) bicho(c, "corvo", quadro, x, y, espelhar);
      if (t > 4100) { // uma pena fica para trás
        const u = (t - 4100) / 1500;
        const px = poleiro.x + 8 + Math.sin(u * 14) * 6, py = poleiro.y + 4 + u * 36;
        linha(c, px, py, px + 4, py + (Math.cos(u * 14) > 0 ? 2 : -2), "#5b5280", 2);
      }
    });
  }
  const balaoAcima = (passos) => passos.map((x) => Object.assign(x, { balao: -16 }));
  const corvo = () => balaoAcima([
    p(Q.frente, 80, { acao: corvoNoPalco }),
    p(Q.frente, 1320),
    p(Q.pisca, 500, { ex: 1.08, ey: 0.9 }),
    p(Q.frente, 900, { sinal: "?" }),
    p(Q.piscaMeio, 500),
    ...repetir(6, () => [p(Q.tombo, 70, { dx: -1 }), p(Q.tombo, 70, { dx: 1 })]),
    p(Q.frente, 500),
    p(Q.diagEsq, 900, { acao: () => dizer("corvo2", true) }),
    p(Q.frente, 200),
  ]);

  // Os outros familiares fazem uma visita carinhosa.
  function visitaNoPalco(nome) {
    const s = cenario(largura(nome), 6);
    palco.efeito(4600, (c, k, t) => {
      let x = s.perto, indo = false;
      const andando = t < 1400 || t >= 3300;
      if (t < 1400) x = lerp(s.fora, s.perto, t / 1400);
      else if (t >= 3300) { x = lerp(s.perto, s.fora, (t - 3300) / 1300); indo = true; }
      const pulinho = andando && Math.floor(t / 150) % 2 ? 1 : 0;
      bicho(c, nome, 0, x, s.chao - alto(nome) - pulinho, indo ? s.dir > 0 : s.dir < 0);
      if (t > 1500 && t < 3200) {
        for (let i = 0; i < 3; i++) {
          const u = ((t - 1500) / 900 + i / 3) % 1;
          c.globalAlpha = 1 - u;
          mapa(c, CORACAO, { "#": "#ff5d7a" }, s.perto + largura(nome) / 2 - 3 + (i - 1) * 7, s.chao - alto(nome) - 8 - u * 18);
        }
        c.globalAlpha = 1;
      }
    });
  }
  const visita = ({ nome = "coruja", especie = "Coruja", fala = "visita" } = {}) => {
    const lado = olharPro(cenario(largura(nome)));
    return [
      p(Q.frente, 80, { acao: () => visitaNoPalco(nome) }),
      p(lado, 1400),
      p(Q.bracos, 220, { som: "magia", acao: () => dizer(fala, true, { bicho: especie }) }),
      p(lado, 300), p(Q.bracos, 220), p(lado, 900),
      p(Q.agachado, 300, { ex: 1.08, ey: 0.92 }),
      p(lado, 1100),
      p(Q.frente, 200),
    ];
  };

  const familiar = ({ especie } = {}) => {
    const nome = DE_ESPECIE[especie] || "coruja";
    if (nome === "gato") return gato();
    if (nome === "sapo") return sapo();
    if (nome === "corvo") return corvo();
    return visita({ nome, especie });
  };

  /* -------------------------- Fantasma (Assombrado) ---------------------- */

  const FANTASMA = [
    "...ooo...",
    ".oowwwoo.",
    ".owwwwwo.",
    "owwkwkwwo",
    "owwkwkwwo",
    "owwwwwwwo",
    "owwwkwwwo",
    "owwwwwwwo",
    "owowwowwo",
    "o.o.oo.o.",
  ];
  function fantasma(c, agora, onde) {
    const x = onde ? onde.x : 45 + Math.round(Math.sin(agora / 900));
    const y = (onde ? onde.y : 23) + Math.round(Math.sin(agora / 420) * 2);
    c.globalAlpha = 0.85;
    mapa(c, FANTASMA, { o: "#6a7fb5", w: "#eaf4ff", k: "#1d2446" }, x, y);
    c.globalAlpha = 1;
  }
  const perto = (x, y, extra) => Object.assign({ fantasma: { x, y } }, extra);
  const assombro = () => [
    p(Q.frente, 600, perto(45, 22)),
    p(Q.frente, 160, perto(36, 26)),
    p(Q.frente, 420, perto(24, 29, { som: "fantasma", acao: () => dizer("bu", true) })),
    p(Q.bracos, 140, perto(32, 24, { dy: -4, sinal: "!" })),
    ...repetir(3, () => [p(Q.tombo, 80, perto(40, 23, { dx: -1, sinal: "!" })), p(Q.tombo, 80, perto(40, 23, { dx: 1, sinal: "!" }))]),
    p(Q.agachado, 900, perto(45, 30)),
    p(Q.frente, 300, perto(45, 23)),
  ];

  /* ------------------------- Grimório no rosto --------------------------- */

  function livroAberto(c, x, y, virando) {
    c.fillStyle = "#140c1e";
    c.fillRect(x - 12, y - 1, 25, 12);
    c.fillStyle = "#6b3fa8";
    c.fillRect(x - 11, y, 23, 10);
    c.fillStyle = "#f6efdc";
    c.fillRect(x - 10, y + 1, 10, 7);
    c.fillRect(x + 1, y + 1, 10, 7);
    c.fillStyle = "#8a7f9e";
    for (let j = 0; j < 3; j++) {
      c.fillRect(x - 9, y + 2 + j * 2, 7, 1);
      c.fillRect(x + 3, y + 2 + j * 2, 7, 1);
    }
    c.fillStyle = "#e7c16c";
    c.fillRect(x - 11, y + 8, 2, 2);
    c.fillRect(x + 10, y + 8, 2, 2);
    if (virando) {
      c.fillStyle = "#140c1e";
      c.fillRect(x - 1, y - 4, 4, 11);
      c.fillStyle = "#ffffff";
      c.fillRect(x, y - 3, 2, 10);
    }
  }
  function livroFechado(c, x, y) {
    c.fillStyle = "#140c1e";
    c.fillRect(x - 9, y - 1, 19, 14);
    c.fillStyle = "#6b3fa8";
    c.fillRect(x - 8, y, 17, 12);
    c.fillStyle = "#f6efdc";
    c.fillRect(x - 7, y + 10, 15, 1);
    c.fillStyle = "#e7c16c";
    c.fillRect(x - 8, y, 2, 12);
    disco(c, x + 2, y + 5, 2, "#e7c16c");
  }
  const lendo = (y, virando) => ({ desenho: (c) => livroAberto(c, 28, y, virando) });
  const livro = (x, y, extra) => Object.assign({ desenho: (c) => livroFechado(c, x, y) }, extra);
  const leitura = () => [
    p(Q.frente, 420, livro(28, 40)),
    p(Q.frente, 900, lendo(40)),
    p(Q.frente, 160, lendo(40, true)),
    p(Q.piscaMeio, 900, lendo(40)),
    p(Q.frente, 160, lendo(40, true)),
    p(Q.piscaMeio, 700, lendo(40)),
    p(Q.pisca, 900, Object.assign(lendo(41), { sinal: "z" })),
    p(Q.pisca, 1000, Object.assign(lendo(42), { sinal: "z", dy: 1 })),
    p(Q.pisca, 90, livro(28, 34)),
    p(Q.pisca, 90, livro(28, 28)),
    p(Q.agachado, 800, livro(28, 29, { ex: 1.12, ey: 0.86, som: "baque" })),
    p(Q.bracos, 140, livro(40, 40, { dy: -5, sinal: "!" })),
    p(Q.bracos, 300, livro(43, 43, { sinal: "!", acao: () => dizer("leitura", true) })),
    p(Q.frente, 900, livro(43, 43)),
    p(Q.frente, 200),
  ];

  /* ------------------------------- Ilusão -------------------------------- */

  function ilusaoNoPalco() {
    const o = palco.origem();
    const lado = o.x > 100 ? -1 : 1;
    const inicio = o.x + 12, y = o.y + 22;
    const xs = [0, 1, 2].map((i) => inicio + lado * i * 40);
    const real = Math.floor(Math.random() * 3);
    let revelou = false;
    palco.botoes(xs.map((x) => ({ x: x + 3, y, w: 26, h: 32 })), (i) => {
      if (i !== real) fumaca(xs[i] + 16, y + 18);
      tocar(i === real ? "achou" : "errou", { pedido: true });
    });
    palco.efeito(6000, (c, k, t) => {
      const abre = Math.min(1, t / 350);
      for (let i = 0; i < 3; i++) {
        if (revelou && i !== real) continue;
        const x = lerp(inicio, xs[i], abre);
        const sobe = Math.round(Math.sin(t / 260 + i * 2));
        if (i === real) { // a dica: só o verdadeiro faz sombra
          c.fillStyle = "rgba(0,0,0,0.45)";
          c.fillRect(x + 4, y + 31, 24, 3);
        }
        c.globalAlpha = i === real ? 1 : 0.9 + Math.sin(t / 90 + i) * 0.07;
        palco.sprite(c, Q.frente, x, y + sobe, 32, 32);
        c.globalAlpha = 1;
      }
      if (t > 5000 && !revelou) {
        revelou = true;
        palco.limparBotoes();
        xs.forEach((x, i) => i !== real && fumaca(x + 16, y + 18));
        dizer("ilusaoFim", true);
      }
    }, () => palco.limparBotoes(), { exclusivo: true });
  }
  const ilusao = () => [
    prep(),
    p(Q.portal, 420, { fx: "espiral", som: "sumir" }),
    p(null, 6000, { acao: () => { ilusaoNoPalco(); dizer("ilusao", true, undefined, 4800); } }),
    p(Q.frente, 200),
  ];
  const achou = () => [
    p(Q.bracos, 120, { dy: -4, fx: "confete", som: "vitoria", acao: () => dizer("achou", true) }),
    ...repetir(3, () => [p(Q.bracos, 130, { dy: -7, fx: "confete" }), p(Q.frente, 110)]),
    p(Q.frente, 200),
  ];
  const errou = () => [
    p(Q.frente, 300, { som: "erro", acao: () => dizer("errou", true) }),
    ...repetir(3, () => [p(Q.frente, 130, { respira: true }), p(Q.frente, 130)]),
  ];

  /* ---------------------------- Megalon / Mikron ------------------------- */

  function giganteNoPalco() {
    const o = palco.origem();
    const { w } = palco.tela();
    const pes = o.y + 54;
    let pisadas = 0;
    palco.efeito(3600, (c, k, t) => {
      let escala = 3;
      if (t < 500) escala = 1 + Math.floor(t / 100) * 0.4;
      else if (t > 3100) escala = Math.max(1, 3 - (Math.floor((t - 3100) / 100) + 1) * 0.4);
      const lado = Math.round(32 * escala);
      const x = limitar(Math.round(o.x + 28 - lado / 2), 0, w - lado);
      let y = pes - lado;
      const pisando = t > 1500 && t < 3000;
      if (pisando) y -= Math.round(Math.abs(Math.sin(((t - 1500) / 500) * Math.PI)) * 7);
      c.fillStyle = "rgba(0,0,0,0.3)";
      c.fillRect(x + Math.round(lado * 0.15), pes - 2, Math.round(lado * 0.7), 4);
      palco.sprite(c, t < 1500 ? Q.bracos : Q.frente, x, y, lado, lado);
      if (pisando && Math.floor((t - 1500) / 500) > pisadas) {
        pisadas++;
        explosao(x + lado / 2, pes, ["#e3dccd", "#a89c8a", "#6f6872"], 34, 0.12, 500, 0.0002);
        palco.tremer(document.querySelector(".card-body"));
        som("baque");
      }
    }, null, { exclusivo: true });
  }
  const noAlto = { voa: true, dy: -66 }; // o balão sobe acima do gigante
  const megalon = () => [
    prep(),
    p(Q.portal, 420, { fx: "espiral", som: "gigante" }),
    p(null, 800, Object.assign({ acao: giganteNoPalco }, noAlto)),
    p(null, 2800, Object.assign({ acao: () => dizer("megalon", true) }, noAlto)),
    p(Q.frente, 110, { ex: 1.14, ey: 0.85 }),
    p(Q.frente, 300),
  ];

  const mini = (f, ms, k, extra) => p(f, ms, Object.assign({ ex: k, ey: k }, extra));
  const mikron = () => [
    prep(),
    p(Q.portal, 420, { fx: "espiral" }),
    mini(Q.frente, 90, 0.75, { som: "sumir" }),
    mini(Q.frente, 90, 0.5),
    mini(Q.frente, 1100, 0.34, { sinal: "?", acao: () => dizer("mikron", true) }),
    ...repetir(12, (i) => mini(Q.esq[i % 4], 80, 0.34, { andar: -2 })),
    mini(Q.frente, 500, 0.34, { sinal: "!" }),
    ...repetir(12, (i) => mini(Q.dir[i % 4], 80, 0.34, { andar: 2 })),
    mini(Q.frente, 300, 0.34),
    mini(Q.frente, 90, 0.5, { som: "subir" }),
    mini(Q.frente, 90, 0.75),
    mini(Q.bracos, 120, 1.15, { fx: "faisca" }),
    p(Q.frente, 200),
  ];

  /* ------------------------- Rocha de Vectorius -------------------------- */

  function cratera(c, x, y, alfa) {
    c.globalAlpha = alfa;
    for (const [rx, ry, cor] of [[26, 8, "#5a4a44"], [22, 6, "#1d120e"], [13, 3, "#0b0604"]]) {
      c.fillStyle = cor;
      for (let j = -ry; j <= ry; j++) {
        const meia = Math.round(rx * Math.sqrt(1 - (j / ry) ** 2));
        c.fillRect(Math.round(x) - meia, Math.round(y) + j, meia * 2, 1);
      }
    }
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3;
      disco(c, x + Math.cos(a) * 25, y + Math.sin(a) * 8, i % 3 ? 1 : 2, "#8b8490");
    }
    c.globalAlpha = 1;
  }

  function meteoroNoPalco(alvoEl) {
    const alvo = palco.alvo(alvoEl);
    const { w, h } = palco.tela();
    const de = { x: Math.min(w + 20, alvo.x + 110), y: -24 };
    const rastro = [];
    let antes = de;
    dizer("meteoro", true);
    som("fogo");
    palco.efeito(1000, (c, k, t) => {
      const u = (k + k * k) / 2;
      const x = lerp(de.x, alvo.x, u), y = lerp(de.y, alvo.y, u);
      for (let i = 1; i <= 4; i++)
        rastro.push({ x: lerp(antes.x, x, i / 4) + sorteio(-3, 3), y: lerp(antes.y, y, i / 4) + sorteio(-3, 3), n: t });
      antes = { x, y };
      for (const r of rastro) {
        const idade = (t - r.n) / 300;
        if (idade < 1) disco(c, r.x, r.y, Math.round(7 * (1 - idade)), idade < 0.3 ? "#ffd23f" : idade < 0.65 ? "#f2711c" : "#6b5b6e");
      }
      disco(c, x, y, 11, "#b3261e");
      disco(c, x, y, 9, "#2f252b");
      disco(c, x - 2, y - 2, 6, "#6f6872");
      disco(c, x + 3, y + 2, 2, "#f2711c");
    }, () => {
      som("explosao");
      palco.efeito(3000, (c, k) => cratera(c, alvo.x, alvo.y + 4, k < 0.65 ? 0.9 : 0.9 * (1 - (k - 0.65) / 0.35)));
      explosao(alvo.x, alvo.y, ["#fff6d5", "#ffd23f", "#f2711c", "#b3261e"], 110, 0.16, 900);
      explosao(alvo.x, alvo.y, ["#8b8490", "#6f6872", "#514b55"], 36, 0.13, 1200, 0.00045);
      palco.efeito(420, (c, k) => {
        c.globalAlpha = 1 - k;
        anel(c, alvo.x, alvo.y + 4, 14 + k * 60, "#ffd23f", 0.4);
        anel(c, alvo.x, alvo.y + 4, 10 + k * 46, "#ffffff", 0.4);
        if (!palco.calmo() && k < 0.5) {
          c.fillStyle = "rgba(255,190,90,0.35)";
          c.fillRect(0, 0, w, h);
        }
        c.globalAlpha = 1;
      });
      palco.tremer(alvo.el);
      palco.tremer(document.querySelector(".card-body"));
    });
  }
  const meteoro = ({ alvoEl } = {}) => [
    prep(),
    p(Q.bracos, 600, { fx: "faisca", acao: () => meteoroNoPalco(alvoEl) }),
    p(Q.bracos, 420, { sinal: "!" }),
    p(Q.agachado, 1000, { ex: 1.18, ey: 0.8 }),
    p(Q.frente, 500),
    p(Q.diagEsq, 1200, { sinal: "?", acao: () => dizer("cratera", true) }),
    p(Q.frente, 200),
  ];

  /* ------------------------------ Vira sapo ------------------------------ */

  const zangado = ({ aoFim } = {}) => [
    ...repetir(4, () => [p(Q.tombo, 60, { dx: -1, sinal: "!" }), p(Q.tombo, 60, { dx: 1, sinal: "!" })]),
    p(Q.bracos, 600, { sinal: "!", fx: "faisca", som: "magia", acao: () => dizer("viraSapo", true) }),
    p(Q.faiscas, 450, { fx: "faisca", som: "coaxar", acao: aoFim }),
    p(Q.frente, 200),
  ];

  /** Imagem do sapo para usar como ponteiro do mouse. */
  function cursorSapo() {
    const desenho = document.createElement("canvas");
    desenho.width = largura("sapo");
    desenho.height = alto("sapo");
    bicho(desenho.getContext("2d"), "sapo", 0, 0, 0, false);
    const tela = document.createElement("canvas");
    tela.width = tela.height = 32;
    const c = tela.getContext("2d");
    c.imageSmoothingEnabled = false;
    c.drawImage(desenho, 2, 5, desenho.width * 2, desenho.height * 2);
    return tela.toDataURL();
  }

  return {
    animacoes: { ilusao, achou, errou, megalon, mikron, meteoro, gato, sapo, corvo, visita, familiar, assombro, leitura, zangado },
    magias: ["ilusao", "megalon", "mikron", "meteoro"],
    fantasma,
    cursorSapo,
  };
};
