/* ==========================================================================
   SONS 8 BITS DO PLUTO
   Não há arquivos de áudio: cada som é montado na hora com a Web Audio API
   (ondas simples e ruído), como nos videogames antigos. Começam desligados.
   ========================================================================== */
window.PLUTO_SONS = () => {
  "use strict";

  let ctx = null;
  let saida = null;
  let chiado = null;

  /** O navegador só libera áudio depois de um clique; chamamos dentro dele. */
  function preparar() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    if (!ctx) {
      ctx = new Audio();
      saida = ctx.createGain();
      saida.gain.value = 0.1; // volume geral baixo
      saida.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return true;
  }

  function envelope(ini, dur, volume) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(volume, ini);
    g.gain.exponentialRampToValueAtTime(0.001, ini + dur);
    g.connect(saida);
    return g;
  }

  function nota(freq, atraso, dur, tipo = "square", volume = 1, ate) {
    const ini = ctx.currentTime + atraso;
    const osc = ctx.createOscillator();
    osc.type = tipo;
    osc.frequency.setValueAtTime(freq, ini);
    if (ate) osc.frequency.exponentialRampToValueAtTime(ate, ini + dur);
    osc.connect(envelope(ini, dur, volume));
    osc.start(ini);
    osc.stop(ini + dur);
  }

  function ruido(atraso, dur, volume, de, ate) {
    if (!chiado) {
      chiado = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = chiado.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const ini = ctx.currentTime + atraso;
    const fonte = ctx.createBufferSource();
    const filtro = ctx.createBiquadFilter();
    fonte.buffer = chiado;
    filtro.type = "lowpass";
    filtro.frequency.setValueAtTime(de, ini);
    filtro.frequency.exponentialRampToValueAtTime(ate, ini + dur);
    fonte.connect(filtro);
    filtro.connect(envelope(ini, dur, volume));
    fonte.start(ini);
    fonte.stop(ini + dur);
  }

  const seq = (freqs, passo, dur, tipo, volume) => freqs.forEach((f, i) => nota(f, i * passo, dur, tipo, volume));

  const SONS = {
    magia: () => seq([523, 659, 784, 1047], 0.06, 0.1, "square", 0.6),
    vitoria: () => seq([523, 659, 784, 1047, 784, 1047], 0.09, 0.11, "square", 0.7),
    erro: () => { nota(220, 0, 0.15); nota(165, 0.17, 0.3); },
    fogo: () => ruido(0, 0.5, 1.5, 700, 3200),
    explosao: () => { ruido(0, 0.6, 1, 1800, 90); nota(90, 0, 0.45, "triangle", 1, 40); },
    raio: () => { ruido(0, 0.22, 1, 8000, 900); ruido(0.08, 0.7, 0.9, 700, 60); },
    gelo: () => seq([1568, 2093, 1760, 2349], 0.07, 0.12, "triangle", 0.9),
    quebra: () => { ruido(0, 0.25, 0.8, 9000, 2000); seq([2400, 1900, 1500], 0.04, 0.05, "square", 0.3); },
    sumir: () => nota(900, 0, 0.45, "square", 0.6, 150),
    subir: () => nota(220, 0, 0.5, "square", 0.6, 880),
    boing: () => { nota(180, 0, 0.18, "square", 0.8, 520); nota(520, 0.18, 0.22, "square", 0.6, 200); },
    risada: () => seq([700, 600, 720, 580, 700], 0.07, 0.05, "square", 0.6),
    baque: () => { nota(120, 0, 0.25, "triangle", 1.2, 45); ruido(0, 0.18, 0.6, 700, 100); },
    miau: () => { nota(620, 0, 0.18, "sawtooth", 0.5, 880); nota(880, 0.17, 0.25, "sawtooth", 0.5, 500); },
    coaxar: () => { nota(160, 0, 0.09, "square", 0.8, 120); nota(170, 0.13, 0.14, "square", 0.8, 110); },
    crau: () => { nota(520, 0, 0.14, "sawtooth", 0.6, 330); nota(500, 0.2, 0.17, "sawtooth", 0.6, 300); },
    fantasma: () => { nota(300, 0, 0.32, "sine", 1.2, 520); nota(520, 0.3, 0.45, "sine", 1.2, 240); },
    gigante: () => nota(60, 0, 0.7, "sawtooth", 1, 150),
    cortina: () => ruido(0, 0.8, 2.4, 450, 2400),
    brilho: () => seq([1319, 1760, 2093, 2637], 0.05, 0.14, "triangle", 0.6),
    alaude: () => [392, 494, 587, 784, 659, 587, 494, 587].forEach((f, i) => {
      nota(f, i * 0.2, 0.42, "triangle", 1.3);
      nota(f * 2, i * 0.2, 0.12, "square", 0.15);
    }),
    fanfarra: () => {
      [[392, 0], [523, 0.14], [659, 0.28], [784, 0.42]].forEach(([f, a]) => nota(f, a, 0.16, "square", 0.6));
      [523, 659, 784, 1047].forEach((f) => nota(f, 0.6, 0.9, "triangle", 0.7));
    },
    aplauso: () => {
      for (let i = 0; i < 48; i++) ruido(i * 0.022 + Math.random() * 0.03, 0.035, 0.4 + Math.random() * 0.8, 5200, 1400);
    },
    dado: () => [0, 1, 2, 3, 4].forEach((i) => ruido(i * 0.08, 0.04, 0.6, 3500, 1800)),
  };

  return {
    preparar,
    tocar(nome) {
      if (SONS[nome] && preparar()) SONS[nome]();
    },
    nomes: Object.keys(SONS),
  };
};
