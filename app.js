(() => {
  const DATA = window.PLUTO6_DATA || {
    races: [],
    advantages: [],
    extensionAdvantages: [],
    disadvantages: [],
    skills: [],
    grimoire: [],
    items: [],
    familiars: [],
    descriptions: {},
  };

  const STORAGE_KEY = "pluto6.standalone.creator.v1";

  const TIERS = [
    { id: "Novato (5 PP)", label: "Novato", pp: 5, attrCap: 3, desc: "Aventureiro recém-desperto, pronto para os primeiros desafios." },
    { id: "Lutador (7 PP)", label: "Lutador", pp: 7, attrCap: 4, desc: "Veterano de estrada com técnicas e magias consolidadas." },
    { id: "Campeao (10 PP)", label: "Campeão", pp: 10, attrCap: 5, desc: "Herói reconhecido em reinos e campanhas épicas." },
    { id: "Lenda (12 PP)", label: "Lenda", pp: 12, attrCap: 7, desc: "Figura mítica no ápice da escala mortal do PLUTO 6." },
  ];

  const SCALES = ["Ningen (x1)", "Sugoi (x10)", "Kiodai (x100)", "Kami (x1000)"];
  const ELEMENTS = ["Fogo", "Agua", "Ar", "Terra", "Espirito"];
  const SCHOOLS = ["Branca", "Elemental", "Negra"];
  const ARMOR_TYPES = ["Corte", "Perfuracao", "Contusao", "Fogo", "Agua", "Ar", "Terra", "Trevas", "Luz"];
  const ARENA_TERRAINS = ["Floresta", "Montanha", "Deserto", "Pantano", "Agua", "Subterraneo", "Urbano", "Neve"];

  const STEPS = [
    {
      id: "destino",
      label: "1. Destino & PP",
      kicker: "Capítulo I · O Chamado",
      title: "Quem é você e qual o peso do seu destino?",
      quote: "“Antes de empunhar lâmina ou conjurar o primeiro selo, diga seu nome, seu patamar de poder e o rosto que o mundo verá.”",
    },
    {
      id: "raca",
      label: "2. Raça (Vant. Única)",
      kicker: "Capítulo II · Sangue & Origem",
      title: "Qual linhagem corre em suas veias?",
      quote: "“Sua Vantagem Única molda seu movimento, sua afinidade com a mana e os poderes inatos que já nascem com você.”",
    },
    {
      id: "atributos",
      label: "3. Características",
      kicker: "Capítulo III · Corpo, Mente & Espírito",
      title: "Como você forjou suas 5 Características?",
      quote: "“Força, Habilidade, Resistência, Armadura e Poder de Fogo definem sua vida, sua mana, sua esquiva e seu ritmo em combate.”",
    },
    {
      id: "vantagens",
      label: "4. Vantagens",
      kicker: "Capítulo IV · Dons & Poderes",
      title: "Quais dons extraordinários distinguem sua lenda?",
      quote: "“Clique em qualquer vantagem para ler a regra oficial à direita e use 📌 para pinar suas favoritas na ficha.”",
    },
    {
      id: "desvantagens",
      label: "5. Desvantagens",
      kicker: "Capítulo V · Cicatrizes & Limites",
      title: "Que fardos ou fraquezas acompanham sua jornada?",
      quote: "“Até 3 Desvantagens livres concedem PP extras para investir em atributos, vantagens, perícias ou magias.”",
    },
    {
      id: "pericias",
      label: "6. Perícias",
      kicker: "Capítulo VI · Ofícios & Manobras",
      title: "Em quais artes e manobras você foi treinado?",
      quote: "“Cada Perícia libera manobras táticas reais em combate e +2 nos testes correspondentes.”",
    },
    {
      id: "magias",
      label: "7. Grimório",
      kicker: "Capítulo VII · Artes Arcanas",
      title: "Quais magias habitam seu Grimório?",
      quote: "“Você despertou uma escola de Magia ou Superpoder — escolha e pine os feitiços que levará preparados para a aventura.”",
      conditional: true,
    },
    {
      id: "itens",
      label: "8. Equipamentos",
      kicker: "Capítulo VIII · Bolsa & Arsenal",
      title: "O que você carrega na mochila e no cinto?",
      quote: "“Armas, armaduras, poções e artefatos oficiais do manual prontos para consulta e uso no VTT.”",
    },
    {
      id: "historia",
      label: "9. História & Personalidade",
      kicker: "Capítulo IX · Crônica Pessoal",
      title: "Qual história o mundo contará sobre você?",
      quote: "“Registre sua aparência, personalidade, vínculos e passado — tudo sairá formatado na ficha final e no PDF.”",
    },
    {
      id: "ficha",
      label: "10. Ficha Final & PDF",
      kicker: "Capítulo X · Registro Oficial",
      title: "Sua Ficha PLUTO 6 está pronta para a mesa",
      quote: "“Confira todos os valores, salve em PDF A4 para impressão ou exporte em .pluto6.json para importar direto no CozyVTT.”",
    },
  ];

  function defaultState() {
    return {
      mode: "guided", // "guided" | "free"
      stepId: "destino",
      name: "",
      player: "",
      archetype: "",
      tier: "Novato (5 PP)",
      powerScale: "Ningen (x1)",
      portraitDataUrl: "",
      raceId: "race-humano",
      raceChoiceAttr: "H",
      baseAttrs: { F: 1, H: 1, R: 1, A: 1, PdF: 0 },
      damageTypeF: "Corte",
      damageTypePdF: "Perfuracao",
      advantages: [], // [{ id, name, ppCost, pmCost, variation, choiceValue? }]
      disadvantages: [], // [{ id, name, ppGain, kind, description }]
      skills: [], // [skillId]
      spells: [], // [spellId]
      items: [], // [itemId]
      pinned: [], // [{ kind, id, name }]
      bio: {
        appearance: "",
        personality: "",
        bonds: "",
        backstory: "",
        notes: "",
      },
      search: "",
      onlyPinned: false,
      spellSchoolFilter: "Todas",
      inspected: null, // { kind, title, badge, tags, description }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return { ...defaultState(), ...parsed, bio: { ...defaultState().bio, ...(parsed.bio || {}) } };
    } catch {
      return defaultState();
    }
  }

  let state = loadState();
  function saveState() {
    try {
      const toSave = { ...state, inspected: null };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      /* ignore quota if portrait is huge */
    }
    avisarMudanca();
  }

  /** Avisos para o assistente animado (pasta mascote/). */
  function avisarMudanca() {
    window.dispatchEvent(new CustomEvent("pluto6:mudou"));
  }
  function avisarAssistente(nome, detalhe = {}) {
    window.dispatchEvent(new CustomEvent("pluto6:evento", { detail: { nome, ...detalhe } }));
  }

  const allAdvantages = [...DATA.advantages, ...DATA.extensionAdvantages];
  const raceById = new Map(DATA.races.map((r) => [r.id, r]));
  const advById = new Map(allAdvantages.map((a) => [a.id, a]));
  const disById = new Map(DATA.disadvantages.map((d) => [d.id, d]));
  const skillById = new Map(DATA.skills.map((s) => [s.id, s]));
  const spellById = new Map(DATA.grimoire.map((g) => [g.id, g]));
  const itemById = new Map(DATA.items.map((i) => [i.id, i]));

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getTierObj() {
    return TIERS.find((t) => t.id === state.tier) || TIERS[0];
  }

  function getRace() {
    return raceById.get(state.raceId) || DATA.races[0] || {
      id: "race-humano",
      name: "Humano",
      ppCost: 0,
      movY: 3,
      affinityMult: 3,
      racialAdvantage: "Versatilidade Humana",
      desc: "Raça padrão equilibrada.",
    };
  }

  function getRaceAttrBonuses(race) {
    const out = { F: 0, H: 0, R: 0, A: 0, PdF: 0 };
    if (race?.attrBonus?.fixed) {
      for (const [k, v] of Object.entries(race.attrBonus.fixed)) {
        if (k in out) out[k] += Number(v) || 0;
      }
    }
    if (race?.attrBonus?.choice) {
      const opts = race.attrBonus.choice.options || [];
      const chosen = opts.includes(state.raceChoiceAttr) ? state.raceChoiceAttr : opts[0];
      if (chosen && chosen in out) out[chosen] += Number(race.attrBonus.choice.amount) || 0;
    }
    return out;
  }

  function getFinalAttrs() {
    const race = getRace();
    const rb = getRaceAttrBonuses(race);
    return {
      F: (state.baseAttrs.F || 0) + rb.F,
      H: (state.baseAttrs.H || 0) + rb.H,
      R: (state.baseAttrs.R || 0) + rb.R,
      A: (state.baseAttrs.A || 0) + rb.A,
      PdF: (state.baseAttrs.PdF || 0) + rb.PdF,
    };
  }

  /** Verifica se o personagem desbloqueou magia (por Vantagem, Superpoder ou Raça). */
  function hasMagicAccess() {
    const advIds = new Set(state.advantages.map((a) => a.id));
    if (
      advIds.has("adv-magia-branca") ||
      advIds.has("adv-magia-negra") ||
      advIds.has("adv-magia-elemental") ||
      advIds.has("adv-arcano") ||
      advIds.has("adv-superpoder")
    ) {
      return true;
    }
    const rDesc = `${getRace().racialAdvantage || ""} ${getRace().desc || ""}`;
    return /magia (branca|negra|elemental)|arcano|alma magica|magia gratis/i.test(rDesc);
  }

  function getActiveSchools() {
    const advIds = new Set(state.advantages.map((a) => a.id));
    const rDesc = `${getRace().racialAdvantage || ""} ${getRace().desc || ""}`;
    const hasArcano = advIds.has("adv-arcano");
    return {
      Branca: hasArcano || advIds.has("adv-magia-branca") || /magia branca/i.test(rDesc),
      Negra: hasArcano || advIds.has("adv-magia-negra") || /magia negra/i.test(rDesc),
      Elemental: hasArcano || advIds.has("adv-magia-elemental") || /magia elemental/i.test(rDesc),
      Arcano: hasArcano,
      Livre: true,
    };
  }

  function computeTotals() {
    const tier = getTierObj();
    const race = getRace();
    const attrs = getFinalAttrs();
    const attrsPP =
      (state.baseAttrs.F || 0) +
      (state.baseAttrs.H || 0) +
      (state.baseAttrs.R || 0) +
      (state.baseAttrs.A || 0) +
      (state.baseAttrs.PdF || 0);
    const racePP = Number(race.ppCost) || 0;
    const advPP = state.advantages.reduce((s, a) => s + (Number(a.ppCost) || 0), 0);
    const skillPP = state.skills.reduce((s, id) => s + (Number(skillById.get(id)?.ppCost) || 1), 0);
    const disCredit = state.disadvantages.reduce((s, d) => s + (Number(d.ppGain) || 0), 0);
    const budget = tier.pp + disCredit;
    const spent = attrsPP + racePP + advPP + skillPP;
    const remaining = budget - spent;

    const hasPvExtra = state.advantages.some((a) => a.id === "adv-pv-extras");
    const hasPmExtra = state.advantages.some((a) => a.id === "adv-pm-extras");
    const hasAcel = state.advantages.some((a) => a.id === "adv-aceleracao");
    const hasReflexos = state.advantages.some((a) => a.id === "adv-reflexos-rapidos");

    const maxPV = Math.max(1, attrs.R * 5) + (hasPvExtra ? 10 : 0);
    const maxPM = Math.max(1, attrs.R * 5) + (hasPmExtra ? 10 : 0);
    const lmt = Math.max(1, attrs.R * (race.affinityMult || 3));
    const movC = (race.movY || 3) + attrs.H + (hasAcel ? 2 : 0);
    const faMelee = attrs.F + attrs.H;
    const faRanged = attrs.PdF + attrs.H;
    const fdBase = attrs.A + attrs.H;
    const esquivaBase = attrs.H + (hasAcel ? 1 : 0);
    const inicBase = attrs.H + (hasAcel ? 1 : 0) + (hasReflexos ? 2 : 0);
    const schools = getActiveSchools();
    const dailySlots = schools.Arcano
      ? attrs.H * 4
      : (schools.Elemental ? attrs.H * 4 : 0) +
        (schools.Branca ? attrs.H * 3 : 0) +
        (schools.Negra ? attrs.H * 3 : 0);

    return {
      tier,
      race,
      attrs,
      budget,
      spent,
      remaining,
      disCredit,
      maxPV,
      maxPM,
      lmt,
      movC,
      faMelee,
      faRanged,
      fdBase,
      esquivaBase,
      inicBase,
      dailySlots,
      schools,
    };
  }

  function affinityLabel(mult) {
    if (mult >= 5) return "Maxima (Rx5)";
    if (mult === 4) return "Alta (Rx4)";
    if (mult === 2) return "Baixa (Rx2)";
    return "Moderada (Rx3)";
  }

  function isPinned(kind, id) {
    return state.pinned.some((p) => p.kind === kind && p.id === id);
  }

  function togglePin(kind, id, name) {
    if (isPinned(kind, id)) {
      state.pinned = state.pinned.filter((p) => !(p.kind === kind && p.id === id));
    } else {
      state.pinned = [...state.pinned, { kind, id, name }];
    }
    saveState();
    renderAll();
  }

  function inspectItem(kind, item) {
    if (!item) return;
    if (kind === "race") {
      state.inspected = {
        kind: "Raça (Vantagem Única)",
        title: item.name,
        tags: [`${item.ppCost} PP`, `Mov Base Y: ${item.movY}c`, `Afinidade: R×${item.affinityMult}`],
        description: `Poder Racial: ${item.racialAdvantage}\n\n${item.desc || ""}`,
      };
    } else if (kind === "adv") {
      const fullDesc = DATA.descriptions[item.id] || item.description || item.variation || "";
      state.inspected = {
        kind: "Vantagem",
        title: item.name,
        tags: [`${item.ppCost} PP`, item.pmCost ? `${item.pmCost} PM` : "0 PM", item.category || "Geral"],
        description: fullDesc,
      };
    } else if (kind === "dis") {
      state.inspected = {
        kind: "Desvantagem",
        title: item.name,
        tags: [`+${item.ppGain} PP`, item.kind || "Livre"],
        description: item.description || "Desvantagem oficial do manual PLUTO 6.",
      };
    } else if (kind === "skill") {
      state.inspected = {
        kind: "Perícia",
        title: item.name,
        tags: [`${item.ppCost} PP`, item.actionType, item.target || "Teste"],
        description: `Manobra Tática: ${item.maneuver}\nBônus: ${item.bonusText}\n\n${item.description || ""}`,
      };
    } else if (kind === "spell") {
      state.inspected = {
        kind: "Magia",
        title: item.name,
        tags: [item.school, `${item.pmCost} PM`, item.degree, item.action, item.range, item.duration].filter(Boolean),
        description: item.description || "",
      };
    } else if (kind === "item") {
      state.inspected = {
        kind: "Equipamento / Item",
        title: item.name,
        tags: [item.category || "Item", item.costPE ? `${item.costPE} PE` : "", item.costTS ? `T$ ${item.costTS}` : ""].filter(Boolean),
        description: `${item.effect || ""}\n\n${item.description || ""}`.trim(),
      };
    }
    renderSidebar();
  }

  function getVisibleSteps() {
    const magicOn = hasMagicAccess();
    if (state.mode === "free") return STEPS;
    return STEPS.filter((s) => !s.conditional || magicOn);
  }

  function renderTopHud() {
    const t = computeTotals();
    const hud = document.getElementById("pp-hud");
    hud.innerHTML = `
      <span class="pp-pill ${t.remaining < 0 ? "over" : "ok"}">PP: ${t.spent}/${t.budget} (${t.remaining >= 0 ? `livre: ${t.remaining}` : `excedeu ${Math.abs(t.remaining)}`})</span>
      <span class="pp-pill">PV ${t.maxPV}</span>
      <span class="pp-pill">PM ${t.maxPM}</span>
      <span class="pp-pill">LMT ${t.lmt}</span>
      <span class="pp-pill">Mov ${t.movC}c</span>
    `;

    document.getElementById("mode-guided").classList.toggle("active", state.mode === "guided");
    document.getElementById("mode-free").classList.toggle("active", state.mode === "free");

    const stepper = document.getElementById("stepper");
    const visibleSteps = getVisibleSteps();
    if (!visibleSteps.some((s) => s.id === state.stepId)) {
      state.stepId = visibleSteps[0].id;
    }
    stepper.innerHTML = STEPS.map((s) => {
      const hiddenInGuided = state.mode === "guided" && s.conditional && !hasMagicAccess();
      const active = s.id === state.stepId;
      return `<button type="button" class="step-chip ${active ? "active" : ""} ${hiddenInGuided ? "hidden-step" : ""}" data-step="${s.id}" title="${hiddenInGuided ? "Desbloqueia ao escolher Magia ou Superpoder (ou mude para Modo Livre)" : s.label}">
        ${esc(s.label)}${s.conditional && !hasMagicAccess() ? " 🔒" : ""}
      </button>`;
    }).join("");
    stepper.querySelectorAll("[data-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.stepId = btn.dataset.step;
        state.search = "";
        saveState();
        renderAll();
      });
    });
  }

  function renderSidebar() {
    const insp = document.getElementById("inspector-card");
    if (state.inspected) {
      const c = state.inspected;
      insp.innerHTML = `
        <div class="inspector-head">
          <span class="inspector-badge">${esc(c.kind)}</span>
          <h3 class="inspector-title">${esc(c.title)}</h3>
        </div>
        <div class="inspector-body">
          <div class="inspector-tags">${(c.tags || []).map((t) => `<span class="tag-chip">${esc(t)}</span>`).join("")}</div>
          <div class="inspector-text">${esc(c.description)}</div>
        </div>
      `;
    } else {
      insp.innerHTML = `
        <div class="inspector-head">
          <span class="inspector-badge">Card de Descrição · PLUTO 6</span>
          <h3 class="inspector-title">Consulta Oficial do Manual</h3>
        </div>
        <div class="inspector-body">
          <div class="inspector-text">Clique em qualquer <strong>Raça, Vantagem, Desvantagem, Perícia, Magia ou Item</strong> para ver aqui a descrição completa do Manual PLUTO 6 (v5) com custos, fórmulas e efeitos mecânicos.\n\nUse o botão <strong>📌 Pinar</strong> para guardar favoritos e consultá-los a qualquer momento.</div>
        </div>
      `;
    }

    const pinBox = document.getElementById("pinned-panel");
    pinBox.innerHTML = `
      <h4><span>📌 Itens Pinados (${state.pinned.length})</span></h4>
      ${
        state.pinned.length === 0
          ? `<div style="font-size:11.5px;color:var(--ink-muted)">Nenhum item pinado ainda. Clique em 📌 em qualquer card para fixar aqui.</div>`
          : `<div class="pinned-chips">${state.pinned
              .map(
                (p, i) => `<span class="pinned-chip" data-pin-idx="${i}">
                  <span>${esc(p.name)}</span>
                  <button type="button" data-unpin="${i}" title="Remover pin">×</button>
                </span>`
              )
              .join("")}</div>`
      }
    `;
    pinBox.querySelectorAll("[data-pin-idx]").forEach((el) => {
      el.addEventListener("click", (ev) => {
        if (ev.target.dataset.unpin !== undefined) return;
        const p = state.pinned[Number(el.dataset.pinIdx)];
        if (!p) return;
        const mapByKind = { race: raceById, adv: advById, dis: disById, skill: skillById, spell: spellById, item: itemById };
        const obj = mapByKind[p.kind]?.get(p.id);
        if (obj) inspectItem(p.kind, obj);
      });
    });
    pinBox.querySelectorAll("[data-unpin]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const idx = Number(btn.dataset.unpin);
        state.pinned.splice(idx, 1);
        saveState();
        renderAll();
      });
    });
  }

  function renderStageDestino(body) {
    body.innerHTML = `
      <div class="grid-2" style="margin-bottom:14px;">
        <div class="field">
          <label for="inp-name">Nome do Personagem</label>
          <input id="inp-name" type="text" placeholder="Ex.: Aldric de Valkaria" value="${esc(state.name)}" />
        </div>
        <div class="field">
          <label for="inp-player">Jogador(a)</label>
          <input id="inp-player" type="text" placeholder="Seu nome" value="${esc(state.player)}" />
        </div>
        <div class="field">
          <label for="inp-arch">Conceito / Arquétipo</label>
          <input id="inp-arch" type="text" placeholder="Ex.: Paladino Elemental, Bardo das Sombras..." value="${esc(state.archetype)}" />
        </div>
        <div class="field">
          <label for="inp-scale">Escala de Poder</label>
          <select id="inp-scale">
            ${SCALES.map((sc) => `<option value="${esc(sc)}" ${state.powerScale === sc ? "selected" : ""}>${esc(sc)}</option>`).join("")}
          </select>
        </div>
      </div>

      <div class="field" style="margin-bottom:14px;">
        <label>Patamar &amp; Pontos de Personagem (PP)</label>
        <div class="grid-2">
          ${TIERS.map(
            (t) => `<button type="button" class="tier-card ${state.tier === t.id ? "selected" : ""}" data-tier="${esc(t.id)}">
              <h4>${esc(t.label)}</h4>
              <div class="meta">${t.pp} PP iniciais · Teto de Característica: ${t.attrCap}</div>
              <p>${esc(t.desc)}</p>
            </button>`
          ).join("")}
        </div>
      </div>

      <div class="portrait-box">
        <div class="portrait-preview">
          ${state.portraitDataUrl ? `<img src="${state.portraitDataUrl}" alt="Portrait do personagem" />` : "🧙"}
        </div>
        <div style="flex:1;">
          <div style="font-weight:700;font-size:13px;margin-bottom:4px;">Portrait do Personagem</div>
          <div style="font-size:11.5px;color:var(--ink-muted);margin-bottom:8px;">
            Adicione uma imagem do seu personagem — ela aparecerá na Ficha Final, no PDF A4 e será enviada junto na exportação para o CozyVTT.
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <label class="btn btn-light btn-sm">
              🖼️ Escolher Imagem
              <input id="portrait-file" type="file" accept="image/*" hidden />
            </label>
            ${state.portraitDataUrl ? `<button type="button" id="btn-clear-portrait" class="btn btn-light btn-sm">Remover</button>` : ""}
          </div>
        </div>
      </div>
    `;

    body.querySelector("#inp-name").addEventListener("input", (e) => { state.name = e.target.value; saveState(); });
    body.querySelector("#inp-player").addEventListener("input", (e) => { state.player = e.target.value; saveState(); });
    body.querySelector("#inp-arch").addEventListener("input", (e) => { state.archetype = e.target.value; saveState(); });
    body.querySelector("#inp-scale").addEventListener("change", (e) => { state.powerScale = e.target.value; saveState(); });
    body.querySelectorAll("[data-tier]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tier = btn.dataset.tier;
        saveState();
        renderAll();
      });
    });
    body.querySelector("#portrait-file").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.portraitDataUrl = String(reader.result || "");
        saveState();
        renderAll();
      };
      reader.readAsDataURL(file);
    });
    const clearBtn = body.querySelector("#btn-clear-portrait");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.portraitDataUrl = "";
        saveState();
        renderAll();
      });
    }
  }

  function refocusSearch(body, selector, pos) {
    const el = body.querySelector(selector);
    if (!el) return;
    el.focus();
    const p = typeof pos === "number" ? pos : el.value.length;
    try {
      el.setSelectionRange(p, p);
    } catch {
      /* ignore non-selectable inputs */
    }
  }

  function normText(s) {
    return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  /** Extrai vantagens e desvantagens raciais gratuitas (0 PP) citadas no pacote oficial da raca. */
  function syncRacialTraitsForRace(race) {
    // Remove raciais anteriores preservando tudo que o jogador comprou manualmente
    state.advantages = state.advantages.filter((a) => !a.isRacial);
    state.disadvantages = state.disadvantages.filter((d) => !d.isRacial);
    if (!race) return;

    const fullText = normText(`${race.racialAdvantage || ""} ${race.desc || ""}`);
    const disMatch = fullText.match(/desvantagens?\s*racia(?:l|is)\s*:\s*([^.]+)/i);
    const disSection = disMatch ? disMatch[1] : "";
    const advSection = disMatch ? fullText.slice(0, disMatch.index) : fullText;

    const racialAdvs = [];
    for (const cat of DATA.advantages) {
      if (state.advantages.some((a) => a.id === cat.id)) continue;
      const nm = normText(cat.name);
      if (nm.length < 3) continue;
      const rx = new RegExp(`(^|[^a-z])${nm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`, "i");
      if (rx.test(advSection)) {
        racialAdvs.push({
          ...cat,
          name: `${cat.name} (Racial)`,
          ppCost: 0,
          isRacial: true,
          choiceValue: "",
        });
      }
    }

    const racialDis = [];
    if (disSection && !/nenhuma/i.test(disSection)) {
      for (const cat of DATA.disadvantages) {
        if (state.disadvantages.some((d) => d.id === cat.id)) continue;
        const nm = normText(cat.name);
        if (nm.length < 4) continue;
        const rx = new RegExp(`(^|[^a-z])${nm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`, "i");
        if (rx.test(disSection)) {
          racialDis.push({
            ...cat,
            name: `${cat.name} (Racial)`,
            ppGain: 0,
            kind: "Racial",
            isRacial: true,
          });
        }
      }
    }

    if (racialAdvs.length > 0) state.advantages = [...racialAdvs, ...state.advantages];
    if (racialDis.length > 0) state.disadvantages = [...racialDis, ...state.disadvantages];
  }

  function renderPinFilterBtn() {
    return `<button type="button" class="pin-btn ${state.onlyPinned ? "pinned" : ""}" data-toggle-only-pinned="1" title="Filtrar apenas itens pinados">📌 ${state.onlyPinned ? "Só Pinados (ON)" : "Só Pinados"}</button>`;
  }

  function bindPinFilterBtn(body, rerender) {
    const b = body.querySelector("[data-toggle-only-pinned]");
    if (b) {
      b.addEventListener("click", () => {
        state.onlyPinned = !state.onlyPinned;
        rerender(body);
      });
    }
  }

  function renderStageRaca(body) {
    const q = (state.search || "").toLowerCase().trim();
    const list = DATA.races.filter((r) => {
      if (state.onlyPinned && !isPinned("race", r.id)) return false;
      return !q || `${r.name} ${r.category || ""} ${r.racialAdvantage || ""} ${r.desc || ""}`.toLowerCase().includes(q);
    });
    const current = getRace();
    const choiceOpts = current?.attrBonus?.choice?.options || [];

    body.innerHTML = `
      <div class="catalog-toolbar">
        <div class="field" style="flex:1;">
          <input id="race-search" type="search" placeholder="Buscar raça por nome, bônus ou poder..." value="${esc(state.search)}" />
        </div>
        ${renderPinFilterBtn()}
      </div>

      <div class="catalog-list">
        ${list
          .map((r) => {
            const picked = r.id === state.raceId;
            const pinned = isPinned("race", r.id);
            return `<div class="cat-item ${picked ? "picked" : ""}" data-race-card="${esc(r.id)}">
              <div class="cat-item-head">
                <span class="cat-item-name">${esc(r.name)}</span>
                <span class="cat-item-cost">${r.ppCost} PP</span>
              </div>
              <div class="cat-item-desc">${esc(r.racialAdvantage)} · Mov Y:${r.movY}c · R×${r.affinityMult}</div>
              <div class="cat-item-actions">
                <button type="button" class="pin-btn ${pinned ? "pinned" : ""}" data-pin-race="${esc(r.id)}">📌 ${pinned ? "Pinado" : "Pinar"}</button>
                <button type="button" class="btn btn-sm ${picked ? "btn-active" : "btn-light"}" data-pick-race="${esc(r.id)}">${picked ? "✔ Escolhida" : "Escolher"}</button>
              </div>
            </div>`;
          })
          .join("")}
      </div>

      <div class="racial-powers-box">
        <h4>🧬 Poderes Raciais &amp; Gratuidades Ativas — ${esc(current.name)} (${current.ppCost} PP)</h4>
        <p><strong>Vantagem Única:</strong> ${esc(current.racialAdvantage)}</p>
        <p>${esc(current.desc)}</p>
        <p><strong>Movimento Base (Y):</strong> ${current.movY}c &nbsp;|&nbsp; <strong>Afinidade Mágica:</strong> ${affinityLabel(current.affinityMult)}</p>
        ${
          choiceOpts.length > 0
            ? `<div class="inline-choice">
                <strong>Escolha o bônus racial (+${current.attrBonus.choice.amount}):</strong>
                ${choiceOpts
                  .map(
                    (attr) => `<button type="button" class="btn btn-sm ${state.raceChoiceAttr === attr ? "btn-active" : "btn-light"}" data-race-choice="${attr}">+${current.attrBonus.choice.amount} ${attr}</button>`
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>
    `;

    body.querySelector("#race-search").addEventListener("input", (e) => {
      const pos = e.target.selectionStart;
      state.search = e.target.value;
      renderStageRaca(body);
      refocusSearch(body, "#race-search", pos);
    });
    body.querySelectorAll("[data-race-card]").forEach((el) => {
      el.addEventListener("click", (ev) => {
        if (ev.target.closest("button")) return;
        inspectItem("race", raceById.get(el.dataset.raceCard));
      });
    });
    bindPinFilterBtn(body, renderStageRaca);
    body.querySelectorAll("[data-pick-race]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.raceId = btn.dataset.pickRace;
        const r = getRace();
        if (r?.attrBonus?.choice?.options?.length && !r.attrBonus.choice.options.includes(state.raceChoiceAttr)) {
          state.raceChoiceAttr = r.attrBonus.choice.options[0];
        }
        syncRacialTraitsForRace(r);
        inspectItem("race", r);
        saveState();
        renderAll();
      });
    });
    body.querySelectorAll("[data-pin-race]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = raceById.get(btn.dataset.pinRace);
        if (r) togglePin("race", r.id, r.name);
      });
    });
    body.querySelectorAll("[data-race-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.raceChoiceAttr = btn.dataset.raceChoice;
        saveState();
        renderAll();
      });
    });
  }

  function renderStageAtributos(body) {
    const t = computeTotals();
    const rb = getRaceAttrBonuses(t.race);
    const meta = [
      { key: "F", name: "Força (Corpo a corpo)" },
      { key: "H", name: "Habilidade (Precisão / Esq)" },
      { key: "R", name: "Resistência (PV / PM / LMT)" },
      { key: "A", name: "Armadura (Defesa)" },
      { key: "PdF", name: "Poder de Fogo (Distância)" },
    ];

    body.innerHTML = `
      <div class="notice-box">
        Patamar <strong>${esc(t.tier.label)}</strong>: teto de característica = <strong>${t.tier.attrCap}</strong>. Os bônus da sua raça (<strong>${esc(t.race.name)}</strong>) já são somados automaticamente abaixo sem gastar PP!
      </div>
      <div class="grid-5">
        ${meta
          .map((m) => {
            const base = state.baseAttrs[m.key] || 0;
            const bonus = rb[m.key] || 0;
            const total = base + bonus;
            return `<div class="attr-box">
              <div class="attr-code">${m.key}</div>
              <div class="attr-name">${esc(m.name)}</div>
              <div class="attr-stepper">
                <button type="button" class="btn btn-light btn-sm" data-attr-dec="${m.key}">−</button>
                <span class="attr-val">${total}</span>
                <button type="button" class="btn btn-light btn-sm" data-attr-inc="${m.key}">+</button>
              </div>
              <div class="attr-bonus">${bonus > 0 ? `Base ${base} + ${bonus} Raça` : `Base ${base} PP`}</div>
            </div>`;
          })
          .join("")}
      </div>

      <div class="grid-2" style="margin-top:12px;">
        <div class="field">
          <label for="dmg-f">Tipo de Dano Corpo a Corpo (F)</label>
          <select id="dmg-f">
            ${["Corte", "Perfuracao", "Contusao"].map((d) => `<option value="${d}" ${state.damageTypeF === d ? "selected" : ""}>${d}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label for="dmg-pdf">Tipo de Dano à Distância (PdF)</label>
          <select id="dmg-pdf">
            ${["Perfuracao", "Corte", "Contusao", "Fogo", "Agua", "Ar", "Terra", "Luz", "Trevas"].map((d) => `<option value="${d}" ${state.damageTypePdF === d ? "selected" : ""}>${d}</option>`).join("")}
          </select>
        </div>
      </div>

      <div class="derived-grid">
        <div class="derived-box"><div class="k">PV Máximo</div><div class="v">${t.maxPV}</div></div>
        <div class="derived-box"><div class="k">PM Máximo</div><div class="v">${t.maxPM}</div></div>
        <div class="derived-box"><div class="k">LMT (PM/Turno)</div><div class="v">${t.lmt}</div></div>
        <div class="derived-box"><div class="k">Movimento</div><div class="v">${t.movC}c (${t.movC * 2}m)</div></div>
        <div class="derived-box"><div class="k">FA Corpo (F+H)</div><div class="v">${t.faMelee}+1d6</div></div>
        <div class="derived-box"><div class="k">FA Dist (PdF+H)</div><div class="v">${t.faRanged}+1d6</div></div>
        <div class="derived-box"><div class="k">FD Base (A+H)</div><div class="v">${t.fdBase}+1d6</div></div>
        <div class="derived-box"><div class="k">Esquiva / Inic</div><div class="v">${t.esquivaBase} / ${t.inicBase}</div></div>
      </div>
    `;

    body.querySelectorAll("[data-attr-dec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.attrDec;
        state.baseAttrs[k] = Math.max(0, (state.baseAttrs[k] || 0) - 1);
        saveState();
        renderAll();
      });
    });
    body.querySelectorAll("[data-attr-inc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.attrInc;
        const curTotal = (state.baseAttrs[k] || 0) + (rb[k] || 0);
        if (curTotal < t.tier.attrCap) {
          state.baseAttrs[k] = (state.baseAttrs[k] || 0) + 1;
          saveState();
          renderAll();
        } else {
          avisarAssistente("teto-atributo", { teto: t.tier.attrCap });
        }
      });
    });
    body.querySelector("#dmg-f").addEventListener("change", (e) => { state.damageTypeF = e.target.value; saveState(); });
    body.querySelector("#dmg-pdf").addEventListener("change", (e) => { state.damageTypePdF = e.target.value; saveState(); });
  }

  function getAdvChoiceConfig(advId) {
    if (advId === "adv-afinidade-elem") return { label: "Elemento Patrono", options: ELEMENTS };
    if (advId === "adv-arcano") return { label: "Escola Principal (+2 FA)", options: SCHOOLS };
    if (advId === "adv-armadura-extra") return { label: "Tipo Protegido (1/2x)", options: ARMOR_TYPES };
    if (advId === "adv-arena") return { label: "Terreno de Arena", options: ARENA_TERRAINS };
    if (advId === "adv-familiar") return { label: "Espécie do Familiar", options: DATA.familiars.map((f) => f.name) };
    return null;
  }

  function renderStageVantagens(body) {
    const q = (state.search || "").toLowerCase().trim();
    const list = allAdvantages.filter((a) => {
      if (state.onlyPinned && !isPinned("adv", a.id)) return false;
      return !q || `${a.name} ${a.category || ""} ${a.variation || ""}`.toLowerCase().includes(q);
    });

    body.innerHTML = `
      <div class="catalog-toolbar">
        <div class="field" style="flex:1;">
          <input id="adv-search" type="search" placeholder="Buscar entre as 71 Vantagens + variações de Ataque Especial..." value="${esc(state.search)}" />
        </div>
        ${renderPinFilterBtn()}
      </div>
      ${
        state.advantages.length > 0
          ? `<div class="racial-powers-box" style="margin-top:0;margin-bottom:12px;">
              <h4>✨ Vantagens Compradas (${state.advantages.length})</h4>
              ${state.advantages
                .map((a, idx) => {
                  const cfg = getAdvChoiceConfig(a.id);
                  return `<div style="margin-top:6px;">
                    <strong>${esc(a.name)}</strong> (${a.ppCost} PP)
                    <button type="button" class="btn btn-light btn-sm" style="margin-left:6px;" data-rem-adv="${idx}">Remover</button>
                    ${
                      cfg
                        ? `<div class="inline-choice">
                            <span>${cfg.label}:</span>
                            <select data-adv-choice="${idx}">
                              <option value="">— Escolher —</option>
                              ${cfg.options.map((op) => `<option value="${esc(op)}" ${a.choiceValue === op ? "selected" : ""}>${esc(op)}</option>`).join("")}
                            </select>
                          </div>`
                        : ""
                    }
                  </div>`;
                })
                .join("")}
            </div>`
          : ""
      }
      <div class="catalog-list">
        ${list
          .map((a) => {
            const picked = state.advantages.some((x) => x.id === a.id);
            const pinned = isPinned("adv", a.id);
            return `<div class="cat-item ${picked ? "picked" : ""}" data-adv-card="${esc(a.id)}">
              <div class="cat-item-head">
                <span class="cat-item-name">${esc(a.name)}</span>
                <span class="cat-item-cost">${a.ppCost} PP${a.pmCost ? ` · ${a.pmCost} PM` : ""}</span>
              </div>
              <div class="cat-item-desc">${esc(a.variation || a.description || "")}</div>
              <div class="cat-item-actions">
                <button type="button" class="pin-btn ${pinned ? "pinned" : ""}" data-pin-adv="${esc(a.id)}">📌 ${pinned ? "Pinado" : "Pinar"}</button>
                <button type="button" class="btn btn-sm ${picked ? "btn-active" : "btn-light"}" data-pick-adv="${esc(a.id)}">${picked ? "✔ Na Ficha" : "+ Adicionar"}</button>
              </div>
            </div>`;
          })
          .join("")}
      </div>
    `;

    body.querySelector("#adv-search").addEventListener("input", (e) => {
      const pos = e.target.selectionStart;
      state.search = e.target.value;
      renderStageVantagens(body);
      refocusSearch(body, "#adv-search", pos);
    });
    bindPinFilterBtn(body, renderStageVantagens);
    body.querySelectorAll("[data-adv-card]").forEach((el) => {
      el.addEventListener("click", (ev) => {
        if (ev.target.closest("button")) return;
        inspectItem("adv", advById.get(el.dataset.advCard));
      });
    });
    body.querySelectorAll("[data-pick-adv]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.pickAdv;
        const cat = advById.get(id);
        if (!cat) return;
        const exists = state.advantages.some((x) => x.id === id);
        if (exists) {
          state.advantages = state.advantages.filter((x) => x.id !== id);
        } else {
          state.advantages = [...state.advantages, { ...cat, choiceValue: "" }];
        }
        inspectItem("adv", cat);
        saveState();
        renderAll();
      });
    });
    body.querySelectorAll("[data-rem-adv]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.advantages.splice(Number(btn.dataset.remAdv), 1);
        saveState();
        renderAll();
      });
    });
    body.querySelectorAll("[data-adv-choice]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const idx = Number(sel.dataset.advChoice);
        const entry = state.advantages[idx];
        if (!entry) return;
        entry.choiceValue = sel.value;
        const baseCat = advById.get(entry.id);
        entry.name = sel.value && baseCat ? `${baseCat.name}: ${sel.value}` : baseCat?.name || entry.name;
        saveState();
        renderAll();
      });
    });
    body.querySelectorAll("[data-pin-adv]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const a = advById.get(btn.dataset.pinAdv);
        if (a) togglePin("adv", a.id, a.name);
      });
    });
  }

  function renderStageDesvantagens(body) {
    const q = (state.search || "").toLowerCase().trim();
    const list = DATA.disadvantages.filter((d) => {
      if (state.onlyPinned && !isPinned("dis", d.id)) return false;
      return !q || `${d.name} ${d.description || ""}`.toLowerCase().includes(q);
    });
    const freeCount = state.disadvantages.filter((d) => d.kind === "Livre").length;

    body.innerHTML = `
      <div class="notice-box">
        Desvantagens livres na ficha: <strong>${freeCount}/3</strong> (limite oficial do PLUTO 6). Cada desvantagem adiciona seu crédito em PP ao seu orçamento total.
      </div>
      ${
        state.disadvantages.length > 0
          ? `<div class="racial-powers-box" style="margin-top:0;margin-bottom:12px;">
              <h4>⚠️ Desvantagens na Ficha (${state.disadvantages.length})</h4>
              ${state.disadvantages
                .map((d, idx) => {
                  const baseCat = disById.get(d.id);
                  const opts = baseCat?.options || [];
                  return `<div style="margin-top:6px;">
                    <strong>${esc(d.name)}</strong> (+${d.ppGain} PP)
                    <button type="button" class="btn btn-light btn-sm" style="margin-left:6px;" data-rem-dis="${idx}">Remover</button>
                    ${
                      opts.length > 0
                        ? `<div class="inline-choice">
                            <span>Variante:</span>
                            <select data-dis-opt="${idx}">
                              <option value="">— Escolher variante —</option>
                              ${opts.map((op) => `<option value="${esc(op.id)}" ${d.optionId === op.id ? "selected" : ""}>${esc(op.name)} (+${op.ppGain} PP)</option>`).join("")}
                            </select>
                          </div>`
                        : ""
                    }
                  </div>`;
                })
                .join("")}
            </div>`
          : ""
      }
      <div class="catalog-toolbar">
        <div class="field" style="flex:1;">
          <input id="dis-search" type="search" placeholder="Buscar Desvantagem..." value="${esc(state.search)}" />
        </div>
        ${renderPinFilterBtn()}
      </div>
      <div class="catalog-list">
        ${list
          .map((d) => {
            const picked = state.disadvantages.some((x) => x.id === d.id);
            const pinned = isPinned("dis", d.id);
            return `<div class="cat-item ${picked ? "picked" : ""}" data-dis-card="${esc(d.id)}">
              <div class="cat-item-head">
                <span class="cat-item-name">${esc(d.name)}</span>
                <span class="cat-item-cost">+${d.ppGain} PP</span>
              </div>
              <div class="cat-item-desc">${esc(d.description || "")}</div>
              <div class="cat-item-actions">
                <button type="button" class="pin-btn ${pinned ? "pinned" : ""}" data-pin-dis="${esc(d.id)}">📌 ${pinned ? "Pinado" : "Pinar"}</button>
                <button type="button" class="btn btn-sm ${picked ? "btn-active" : "btn-light"}" data-pick-dis="${esc(d.id)}">${picked ? "✔ Na Ficha" : "+ Adicionar"}</button>
              </div>
            </div>`;
          })
          .join("")}
      </div>
    `;

    body.querySelector("#dis-search").addEventListener("input", (e) => {
      const pos = e.target.selectionStart;
      state.search = e.target.value;
      renderStageDesvantagens(body);
      refocusSearch(body, "#dis-search", pos);
    });
    bindPinFilterBtn(body, renderStageDesvantagens);
    body.querySelectorAll("[data-dis-card]").forEach((el) => {
      el.addEventListener("click", (ev) => {
        if (ev.target.closest("button")) return;
        inspectItem("dis", disById.get(el.dataset.disCard));
      });
    });
    body.querySelectorAll("[data-pick-dis]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.pickDis;
        const cat = disById.get(id);
        if (!cat) return;
        const exists = state.disadvantages.some((x) => x.id === id);
        if (exists) {
          state.disadvantages = state.disadvantages.filter((x) => x.id !== id);
        } else {
          if (cat.kind === "Livre" && freeCount >= 3) {
            avisarAssistente("limite-desvantagens");
            alert("Limite oficial atingido: máximo de 3 Desvantagens livres por personagem.");
            return;
          }
          state.disadvantages = [...state.disadvantages, { ...cat }];
        }
        inspectItem("dis", cat);
        saveState();
        renderAll();
      });
    });
    body.querySelectorAll("[data-pin-dis]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = disById.get(btn.dataset.pinDis);
        if (d) togglePin("dis", d.id, d.name);
      });
    });
    body.querySelectorAll("[data-rem-dis]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.disadvantages.splice(Number(btn.dataset.remDis), 1);
        saveState();
        renderAll();
      });
    });
    body.querySelectorAll("[data-dis-opt]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const idx = Number(sel.dataset.disOpt);
        const entry = state.disadvantages[idx];
        const baseCat = entry ? disById.get(entry.id) : null;
        if (!entry || !baseCat?.options) return;
        const chosen = baseCat.options.find((op) => op.id === sel.value);
        if (chosen) {
          entry.optionId = chosen.id;
          entry.name = `${baseCat.name}: ${chosen.name}`;
          entry.ppGain = chosen.ppGain;
          entry.description = chosen.description;
        } else {
          entry.optionId = "";
          entry.name = baseCat.name;
          entry.ppGain = baseCat.ppGain;
          entry.description = baseCat.description;
        }
        saveState();
        renderAll();
      });
    });
  }

  function renderStagePericias(body) {
    const q = (state.search || "").toLowerCase().trim();
    const list = DATA.skills.filter((s) => {
      if (state.onlyPinned && !isPinned("skill", s.id)) return false;
      return !q || `${s.name} ${s.maneuver} ${s.description}`.toLowerCase().includes(q);
    });
    body.innerHTML = `
      <div class="catalog-toolbar">
        <div class="field" style="flex:1;">
          <input id="sk-search" type="search" placeholder="Buscar Perícia ou Manobra Tática..." value="${esc(state.search)}" />
        </div>
        ${renderPinFilterBtn()}
      </div>
      <div class="catalog-list">
        ${list
          .map((s) => {
            const picked = state.skills.includes(s.id);
            const pinned = isPinned("skill", s.id);
            return `<div class="cat-item ${picked ? "picked" : ""}" data-sk-card="${esc(s.id)}">
              <div class="cat-item-head">
                <span class="cat-item-name">${esc(s.name)}</span>
                <span class="cat-item-cost">${s.ppCost} PP · ${esc(s.actionType)}</span>
              </div>
              <div class="cat-item-desc"><strong>${esc(s.maneuver)}:</strong> ${esc(s.description)}</div>
              <div class="cat-item-actions">
                <button type="button" class="pin-btn ${pinned ? "pinned" : ""}" data-pin-sk="${esc(s.id)}">📌 ${pinned ? "Pinado" : "Pinar"}</button>
                <button type="button" class="btn btn-sm ${picked ? "btn-active" : "btn-light"}" data-pick-sk="${esc(s.id)}">${picked ? "✔ Treinada" : "+ Treinar"}</button>
              </div>
            </div>`;
          })
          .join("")}
      </div>
    `;
    body.querySelector("#sk-search").addEventListener("input", (e) => {
      const pos = e.target.selectionStart;
      state.search = e.target.value;
      renderStagePericias(body);
      refocusSearch(body, "#sk-search", pos);
    });
    bindPinFilterBtn(body, renderStagePericias);
    body.querySelectorAll("[data-sk-card]").forEach((el) => {
      el.addEventListener("click", (ev) => {
        if (ev.target.closest("button")) return;
        inspectItem("skill", skillById.get(el.dataset.skCard));
      });
    });
    body.querySelectorAll("[data-pick-sk]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.pickSk;
        state.skills = state.skills.includes(id) ? state.skills.filter((x) => x !== id) : [...state.skills, id];
        inspectItem("skill", skillById.get(id));
        saveState();
        renderAll();
      });
    });
    body.querySelectorAll("[data-pin-sk]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const s = skillById.get(btn.dataset.pinSk);
        if (s) togglePin("skill", s.id, s.name);
      });
    });
  }

  function renderStageMagias(body) {
    const t = computeTotals();
    const q = (state.search || "").toLowerCase().trim();
    const sf = state.spellSchoolFilter || "Todas";
    const list = DATA.grimoire.filter((g) => {
      if (state.onlyPinned && !isPinned("spell", g.id)) return false;
      if (sf !== "Todas" && g.school !== sf) return false;
      return !q || `${g.name} ${g.school} ${g.description}`.toLowerCase().includes(q);
    });

    body.innerHTML = `
      <div class="notice-box">
        Grimório: <strong>${state.spells.length}</strong> magia(s) escolhida(s) · Capacidade diária estimada: <strong>${t.dailySlots} slots</strong>.
        ${!hasMagicAccess() ? " <em>(Dica: compre Magia Branca, Negra, Elemental, Arcano ou Superpoder em Vantagens para liberar no Modo Guiado.)</em>" : ""}
      </div>
      <div class="catalog-toolbar">
        <div class="field" style="flex:1;">
          <input id="sp-search" type="search" placeholder="Buscar entre as 291 magias do Grimório PLUTO 6..." value="${esc(state.search)}" />
        </div>
        <select id="sp-school" style="padding:8px;border-radius:6px;border:1px solid var(--border);background:var(--paper);">
          ${["Todas", "Branca", "Elemental", "Negra", "Livre"].map((sc) => `<option value="${sc}" ${sf === sc ? "selected" : ""}>Escola: ${sc}</option>`).join("")}
        </select>
        ${renderPinFilterBtn()}
      </div>
      <div class="catalog-list">
        ${list
          .slice(0, 120)
          .map((g) => {
            const picked = state.spells.includes(g.id);
            const pinned = isPinned("spell", g.id);
            return `<div class="cat-item ${picked ? "picked" : ""}" data-sp-card="${esc(g.id)}">
              <div class="cat-item-head">
                <span class="cat-item-name">${esc(g.name)}</span>
                <span class="cat-item-cost">${g.pmCost} PM · ${esc(g.school)}</span>
              </div>
              <div class="cat-item-desc">${esc((g.description || "").split("\n")[1] || g.description || "")}</div>
              <div class="cat-item-actions">
                <button type="button" class="pin-btn ${pinned ? "pinned" : ""}" data-pin-sp="${esc(g.id)}">📌 ${pinned ? "Pinado" : "Pinar"}</button>
                <button type="button" class="btn btn-sm ${picked ? "btn-active" : "btn-light"}" data-pick-sp="${esc(g.id)}">${picked ? "✔ No Grimório" : "+ Preparar"}</button>
              </div>
            </div>`;
          })
          .join("")}
      </div>
      ${list.length > 120 ? `<div style="margin-top:6px;font-size:11px;color:var(--ink-muted)">Mostrando 120 de ${list.length} magias — use a busca acima para filtrar.</div>` : ""}
    `;
    body.querySelector("#sp-search").addEventListener("input", (e) => {
      const pos = e.target.selectionStart;
      state.search = e.target.value;
      renderStageMagias(body);
      refocusSearch(body, "#sp-search", pos);
    });
    body.querySelector("#sp-school").addEventListener("change", (e) => {
      state.spellSchoolFilter = e.target.value;
      renderStageMagias(body);
    });
    bindPinFilterBtn(body, renderStageMagias);
    body.querySelectorAll("[data-sp-card]").forEach((el) => {
      el.addEventListener("click", (ev) => {
        if (ev.target.closest("button")) return;
        inspectItem("spell", spellById.get(el.dataset.spCard));
      });
    });
    body.querySelectorAll("[data-pick-sp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.pickSp;
        state.spells = state.spells.includes(id) ? state.spells.filter((x) => x !== id) : [...state.spells, id];
        inspectItem("spell", spellById.get(id));
        saveState();
        renderAll();
      });
    });
    body.querySelectorAll("[data-pin-sp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const g = spellById.get(btn.dataset.pinSp);
        if (g) togglePin("spell", g.id, g.name);
      });
    });
  }

  function renderStageItens(body) {
    const q = (state.search || "").toLowerCase().trim();
    const list = DATA.items.filter((i) => {
      if (state.onlyPinned && !isPinned("item", i.id)) return false;
      return !q || `${i.name} ${i.category || ""} ${i.effect || ""}`.toLowerCase().includes(q);
    });
    body.innerHTML = `
      <div class="catalog-toolbar">
        <div class="field" style="flex:1;">
          <input id="it-search" type="search" placeholder="Buscar entre os 247 itens e equipamentos oficiais..." value="${esc(state.search)}" />
        </div>
        ${renderPinFilterBtn()}
      </div>
      <div class="catalog-list">
        ${list
          .slice(0, 120)
          .map((it) => {
            const picked = state.items.includes(it.id);
            const pinned = isPinned("item", it.id);
            return `<div class="cat-item ${picked ? "picked" : ""}" data-it-card="${esc(it.id)}">
              <div class="cat-item-head">
                <span class="cat-item-name">${esc(it.name)}</span>
                <span class="cat-item-cost">${it.costTS ? `T$ ${it.costTS}` : it.costPE ? `${it.costPE} PE` : "Item"}</span>
              </div>
              <div class="cat-item-desc">${esc(it.effect || it.description || "")}</div>
              <div class="cat-item-actions">
                <button type="button" class="pin-btn ${pinned ? "pinned" : ""}" data-pin-it="${esc(it.id)}">📌 ${pinned ? "Pinado" : "Pinar"}</button>
                <button type="button" class="btn btn-sm ${picked ? "btn-active" : "btn-light"}" data-pick-it="${esc(it.id)}">${picked ? "✔ Na Bolsa" : "+ Equipar"}</button>
              </div>
            </div>`;
          })
          .join("")}
      </div>
    `;
    body.querySelector("#it-search").addEventListener("input", (e) => {
      const pos = e.target.selectionStart;
      state.search = e.target.value;
      renderStageItens(body);
      refocusSearch(body, "#it-search", pos);
    });
    bindPinFilterBtn(body, renderStageItens);
    body.querySelectorAll("[data-it-card]").forEach((el) => {
      el.addEventListener("click", (ev) => {
        if (ev.target.closest("button")) return;
        inspectItem("item", itemById.get(el.dataset.itCard));
      });
    });
    body.querySelectorAll("[data-pick-it]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.pickIt;
        state.items = state.items.includes(id) ? state.items.filter((x) => x !== id) : [...state.items, id];
        inspectItem("item", itemById.get(id));
        saveState();
        renderAll();
      });
    });
    body.querySelectorAll("[data-pin-it]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const it = itemById.get(btn.dataset.pinIt);
        if (it) togglePin("item", it.id, it.name);
      });
    });
  }

  function renderStageHistoria(body) {
    body.innerHTML = `
      <div class="grid-2">
        <div class="field">
          <label for="bio-appearance">Aparência Física</label>
          <textarea id="bio-appearance" placeholder="Cicatrizes, vestes, porte, olhar, marcas místicas...">${esc(state.bio.appearance)}</textarea>
        </div>
        <div class="field">
          <label for="bio-personality">Traços de Personalidade</label>
          <textarea id="bio-personality" placeholder="Temperamento, virtudes, manias, modo de falar...">${esc(state.bio.personality)}</textarea>
        </div>
      </div>
      <div class="field" style="margin-top:12px;">
        <label for="bio-bonds">Ideais, Juramentos &amp; Vínculos</label>
        <textarea id="bio-bonds" placeholder="Aliados, mentores, divindade, código de honra ou objetivo principal...">${esc(state.bio.bonds)}</textarea>
      </div>
      <div class="field" style="margin-top:12px;">
        <label for="bio-backstory">História / Background do Personagem</label>
        <textarea id="bio-backstory" style="min-height:140px;" placeholder="Conte a origem do personagem, eventos marcantes e como chegou à campanha...">${esc(state.bio.backstory)}</textarea>
      </div>
      <div class="field" style="margin-top:12px;">
        <label for="bio-notes">Anotações Adicionais de Mesa</label>
        <textarea id="bio-notes" placeholder="Lembretes de regras, combos, familiar escolhido, magias favoritas...">${esc(state.bio.notes)}</textarea>
      </div>
    `;
    const bind = (id, key) => {
      body.querySelector(`#${id}`).addEventListener("input", (e) => {
        state.bio[key] = e.target.value;
        saveState();
      });
    };
    bind("bio-appearance", "appearance");
    bind("bio-personality", "personality");
    bind("bio-bonds", "bonds");
    bind("bio-backstory", "backstory");
    bind("bio-notes", "notes");
  }

  function renderStageFichaFinal(body) {
    const t = computeTotals();
    const skillsObjs = state.skills.map((id) => skillById.get(id)).filter(Boolean);
    const spellsObjs = state.spells.map((id) => spellById.get(id)).filter(Boolean);
    const itemsObjs = state.items.map((id) => itemById.get(id)).filter(Boolean);
    const famAdv = state.advantages.find((a) => a.id === "adv-familiar");
    const chosenFamiliar = famAdv?.choiceValue
      ? DATA.familiars.find((f) => f.name.toLowerCase() === famAdv.choiceValue.toLowerCase())
      : null;

    body.innerHTML = `
      <div class="no-print" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
        <button type="button" id="sheet-print-btn" class="btn btn-primary">🖨️ Imprimir / Salvar em PDF (A4)</button>
        <button type="button" id="sheet-export-btn" class="btn btn-gold">🎮 Exportar .pluto6.json (Compatível CozyVTT)</button>
        <button type="button" id="sheet-reset-btn" class="btn btn-light">🔄 Nova Ficha</button>
      </div>

      <article class="sheet-preview">
        <div class="sheet-header">
          <div class="portrait-preview" style="width:92px;height:92px;">
            ${state.portraitDataUrl ? `<img src="${state.portraitDataUrl}" alt="Portrait" />` : "🧙"}
          </div>
          <div style="flex:1;min-width:0;">
            <h2 style="margin:0;font-family:Georgia,serif;font-size:23px;color:#241911;">${esc(state.name || "Personagem Sem Nome")}</h2>
            <div class="sheet-meta-pills">
              <span class="sheet-meta-pill"><strong>Raça:</strong> ${esc(t.race.name)}</span>
              <span class="sheet-meta-pill"><strong>Patamar:</strong> ${esc(state.tier)}</span>
              <span class="sheet-meta-pill"><strong>Escala:</strong> ${esc(state.powerScale)}</span>
              <span class="sheet-meta-pill"><strong>Arquétipo:</strong> ${esc(state.archetype || "—")}</span>
              <span class="sheet-meta-pill"><strong>Jogador:</strong> ${esc(state.player || "—")}</span>
              <span class="sheet-meta-pill"><strong>PP:</strong> ${t.spent}/${t.budget}</span>
            </div>
          </div>
        </div>

        <div class="sheet-section" style="margin-top:8px;">
          <h3>Características &amp; Combate (1d6)</h3>
          <div class="sheet-attrs-strip">
            <div class="sheet-attr-medallion"><div class="k">Força (F)</div><div class="v">${t.attrs.F}</div></div>
            <div class="sheet-attr-medallion"><div class="k">Habilidade (H)</div><div class="v">${t.attrs.H}</div></div>
            <div class="sheet-attr-medallion"><div class="k">Resistência (R)</div><div class="v">${t.attrs.R}</div></div>
            <div class="sheet-attr-medallion"><div class="k">Armadura (A)</div><div class="v">${t.attrs.A}</div></div>
            <div class="sheet-attr-medallion"><div class="k">Poder de Fogo</div><div class="v">${t.attrs.PdF}</div></div>
          </div>
          <div class="sheet-combat-strip">
            <div class="sheet-combat-cell"><div class="k">PV Máximo</div><div class="v">${t.maxPV}</div></div>
            <div class="sheet-combat-cell"><div class="k">PM Máximo</div><div class="v">${t.maxPM}</div></div>
            <div class="sheet-combat-cell"><div class="k">LMT (PM/Turno)</div><div class="v">${t.lmt}</div></div>
            <div class="sheet-combat-cell"><div class="k">Movimento</div><div class="v">${t.movC}c (${t.movC * 2}m)</div></div>
            <div class="sheet-combat-cell"><div class="k">Esquiva / Inic</div><div class="v">${t.esquivaBase} / ${t.inicBase}</div></div>
            <div class="sheet-combat-cell"><div class="k">FA Corpo (1c)</div><div class="v">${t.faMelee}+1d6</div></div>
            <div class="sheet-combat-cell"><div class="k">FA Dist (${Math.max(2, t.attrs.PdF + 2)}c)</div><div class="v">${t.faRanged}+1d6</div></div>
            <div class="sheet-combat-cell"><div class="k">FD Base (A+H)</div><div class="v">${t.fdBase}+1d6</div></div>
            <div class="sheet-combat-cell"><div class="k">Dano F / PdF</div><div class="v">${esc(state.damageTypeF)} / ${esc(state.damageTypePdF)}</div></div>
            <div class="sheet-combat-cell"><div class="k">Slots Magia/Dia</div><div class="v">${t.dailySlots}</div></div>
          </div>
        </div>

        <div class="sheet-section">
          <h3>Poderes Raciais (${esc(t.race.name)})</h3>
          <div class="sheet-racial-box">
            <strong>${esc(t.race.racialAdvantage)}:</strong> ${esc(t.race.desc)}
          </div>
        </div>

        <div class="sheet-section">
          <h3>Vantagens (${state.advantages.length})</h3>
          ${
            state.advantages.length === 0
              ? `<p style="font-size:11.5px;color:var(--ink-muted);margin:2px 0;">Nenhuma vantagem comprada.</p>`
              : `<table class="sheet-table"><tbody>${state.advantages
                  .map((a) => `<tr><td style="width:28%;"><strong>${esc(a.name)}</strong> (${a.ppCost} PP)</td><td>${esc(a.variation || a.description || "")}</td></tr>`)
                  .join("")}</tbody></table>`
          }
        </div>

        <div class="sheet-section">
          <h3>Desvantagens (${state.disadvantages.length})</h3>
          ${
            state.disadvantages.length === 0
              ? `<p style="font-size:11.5px;color:var(--ink-muted);margin:2px 0;">Nenhuma desvantagem.</p>`
              : `<table class="sheet-table"><tbody>${state.disadvantages
                  .map((d) => `<tr><td style="width:28%;"><strong>${esc(d.name)}</strong> (+${d.ppGain} PP)</td><td>${esc(d.description || "")}</td></tr>`)
                  .join("")}</tbody></table>`
          }
        </div>

        ${
          skillsObjs.length > 0
            ? `<div class="sheet-section">
                <h3>Perícias &amp; Manobras (${skillsObjs.length})</h3>
                <table class="sheet-table">
                  <thead><tr><th style="width:20%;">Perícia</th><th>Manobra Tática</th><th style="width:18%;">Ação / Alvo</th></tr></thead>
                  <tbody>
                    ${skillsObjs.map((s) => `<tr><td><strong>${esc(s.name)}</strong></td><td>${esc(s.maneuver)} — ${esc(s.description)}</td><td>${esc(s.actionType)} (${esc(s.target)})</td></tr>`).join("")}
                  </tbody>
                </table>
              </div>`
            : ""
        }

        ${
          spellsObjs.length > 0
            ? `<div class="sheet-section">
                <h3>Grimório (${spellsObjs.length} magias · ${t.dailySlots} slots/dia)</h3>
                <table class="sheet-table">
                  <thead><tr><th style="width:20%;">Magia</th><th style="width:14%;">Escola / PM</th><th style="width:22%;">Ação · Alcance · Duração</th><th>Resumo</th></tr></thead>
                  <tbody>
                    ${spellsObjs
                      .map(
                        (g) => `<tr>
                          <td><strong>${esc(g.name)}</strong></td>
                          <td>${esc(g.school)} · ${g.pmCost} PM</td>
                          <td>${esc(g.action)} · ${esc(g.range)} · ${esc(g.duration)}</td>
                          <td>${esc((g.description || "").split("\n")[1] || g.description || "")}</td>
                        </tr>`
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>`
            : ""
        }

        ${
          itemsObjs.length > 0
            ? `<div class="sheet-section">
                <h3>Equipamentos &amp; Itens (${itemsObjs.length})</h3>
                <table class="sheet-table">
                  <tbody>
                    ${itemsObjs.map((it) => `<tr><td style="width:28%;"><strong>${esc(it.name)}</strong></td><td>${esc(it.effect || it.description || "")}</td></tr>`).join("")}
                  </tbody>
                </table>
              </div>`
            : ""
        }

        ${
          chosenFamiliar
            ? `<div class="sheet-section">
                <h3>Familiar Vinculado — ${esc(chosenFamiliar.emoji)} ${esc(chosenFamiliar.name)} (Ficha 5 PP)</h3>
                <div class="sheet-racial-box">
                  <div style="font-family:Consolas,monospace;font-weight:700;margin-bottom:4px;">
                    F:${chosenFamiliar.F} · H:${chosenFamiliar.H} · R:${chosenFamiliar.R} · A:${chosenFamiliar.A} · PdF:${chosenFamiliar.PdF} &nbsp;|&nbsp; PV ${chosenFamiliar.pv} · PM ${chosenFamiliar.pm} · Mov ${esc(chosenFamiliar.movLabel)}
                  </div>
                  <div><strong>Habilidade Única (${esc(chosenFamiliar.uniqueTraitName)}):</strong> ${esc(chosenFamiliar.uniqueTraitDesc)}</div>
                  <div><strong>Gratuidade &amp; Pacote 5 PP:</strong> Aparência Inofensiva (grátis) + ${esc(chosenFamiliar.packageSummary)}</div>
                </div>
              </div>`
            : ""
        }

        <div class="sheet-section sheet-page-bio">
          <h3>Dossiê do Personagem — Aparência, Personalidade &amp; História</h3>
          ${state.bio.appearance ? `<div class="bio-block"><h4>Aparência Física</h4><p>${esc(state.bio.appearance)}</p></div>` : ""}
          ${state.bio.personality ? `<div class="bio-block"><h4>Personalidade, Temperamento &amp; Manias</h4><p>${esc(state.bio.personality)}</p></div>` : ""}
          ${state.bio.bonds ? `<div class="bio-block"><h4>Ideais, Juramentos &amp; Vínculos</h4><p>${esc(state.bio.bonds)}</p></div>` : ""}
          ${state.bio.backstory ? `<div class="bio-block"><h4>História / Background</h4><p>${esc(state.bio.backstory)}</p></div>` : ""}
          ${state.bio.notes ? `<div class="bio-block"><h4>Anotações Adicionais de Mesa</h4><p>${esc(state.bio.notes)}</p></div>` : ""}
          ${!state.bio.appearance && !state.bio.personality && !state.bio.bonds && !state.bio.backstory && !state.bio.notes ? `<p style="font-size:11.5px;color:var(--ink-muted);">Nenhuma informação narrativa preenchida.</p>` : ""}
        </div>
      </article>
    `;

    body.querySelector("#sheet-print-btn").addEventListener("click", () => window.print());
    body.querySelector("#sheet-export-btn").addEventListener("click", exportCozyVttJson);
    body.querySelector("#sheet-reset-btn").addEventListener("click", () => {
      if (!confirm("Limpar esta ficha e começar um novo personagem do zero?")) return;
      state = defaultState();
      saveState();
      renderAll();
      avisarAssistente("nova-ficha");
    });
  }

  /** Exporta exatamente no schema `TokenSheetBundle` aceito pelo CozyVTT PLUTO 6! */
  function buildCozyVttBundle() {
    const t = computeTotals();
    const pad10 = (arr) => Array.from({ length: 10 }, (_, i) => arr[i] ?? null);
    return {
      format: "pluto6-sheet-v1",
      exportedAt: new Date().toISOString(),
      hero: {
        name: state.name.trim() || "Novo Personagem",
        points: t.budget,
        raceId: t.race.id,
        F: t.attrs.F,
        H: t.attrs.H,
        R: t.attrs.R,
        A: t.attrs.A,
        PdF: t.attrs.PdF,
        bonusFA: 0,
        bonusFD: 0,
        schoolLptMod: 0,
        affinity: t.race.affinityMult || 3,
        pv: t.maxPV,
        pm: t.maxPM,
      },
      sheet: {
        player: state.player,
        archetype: state.archetype,
        tier: state.tier,
        powerScale: state.powerScale,
        portraitUrl: state.portraitDataUrl || "",
        totalPP: t.budget,
        pe: 0,
        coinsTS: 0,
        racialAdvantage: `${t.race.racialAdvantage} — ${t.race.desc}`,
        damageTypeF: state.damageTypeF,
        damageTypePdF: state.damageTypePdF,
        extraPV: state.advantages.some((a) => a.id === "adv-pv-extras") ? 10 : 0,
        extraPM: state.advantages.some((a) => a.id === "adv-pm-extras") ? 10 : 0,
        bonusMovCells: 0,
        visionProfile: "Superficie",
        visionDayCells: t.attrs.H + 5,
        visionNightCells: t.attrs.H + 2,
        turnEconomy: { maior: true, movOrSecondMenor: true, plantedFeet: false, menor: true, freeWeaponSwapUsed: false },
        reactivePool: { tacticalReactionUsed: false, dodgesUsed: 0 },
        activeConditions: [],
        magicAffinity: affinityLabel(t.race.affinityMult || 3),
        concentrationSpell: "",
        schools: t.schools,
        preparedSlots: t.dailySlots,
        grimoire: state.spells.map((id) => spellById.get(id)).filter(Boolean),
        pinnedSpellIds: pad10(state.pinned.filter((p) => p.kind === "spell").map((p) => p.id)),
        advantages: state.advantages.map(({ choiceValue, ...rest }) => rest),
        pinnedAdvIds: pad10(state.pinned.filter((p) => p.kind === "adv").map((p) => p.id)),
        disadvantages: state.disadvantages,
        pinnedDisIds: pad10(state.pinned.filter((p) => p.kind === "dis").map((p) => p.id)),
        skills: state.skills.map((id) => skillById.get(id)).filter(Boolean),
        pinnedSkillIds: pad10(state.pinned.filter((p) => p.kind === "skill").map((p) => p.id)),
        pinnedRaceIds: pad10([t.race.id]),
        pinnedItemIds: pad10(state.pinned.filter((p) => p.kind === "item").map((p) => p.id)),
        pinnedCondIds: pad10([]),
        creationComplete: true,
        activeEffects: [],
      },
      macros: [],
      items: state.items.map((id) => itemById.get(id)).filter(Boolean),
      bio: { ...state.bio },
      creatorState: {
        baseAttrs: state.baseAttrs,
        raceChoiceAttr: state.raceChoiceAttr,
        pinned: state.pinned,
      },
    };
  }

  function exportCozyVttJson() {
    const bundle = buildCozyVttBundle();
    const slug = (bundle.hero.name || "personagem")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug || "personagem"}.pluto6.json`;
    a.click();
    URL.revokeObjectURL(url);
    avisarAssistente("exportou");
  }

  function importCozyVttJson(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        if (!parsed.hero || !parsed.sheet) throw new Error("Arquivo inválido");
        const next = defaultState();
        next.name = parsed.hero.name || "";
        next.player = parsed.sheet.player || "";
        next.archetype = parsed.sheet.archetype || "";
        next.tier = parsed.sheet.tier || "Novato (5 PP)";
        next.powerScale = parsed.sheet.powerScale || "Ningen (x1)";
        next.portraitDataUrl = parsed.sheet.portraitUrl || "";
        next.raceId = parsed.hero.raceId || "race-humano";
        next.damageTypeF = parsed.sheet.damageTypeF || "Corte";
        next.damageTypePdF = parsed.sheet.damageTypePdF || "Perfuracao";
        next.raceChoiceAttr = parsed.creatorState?.raceChoiceAttr || "H";
        next.baseAttrs = parsed.creatorState?.baseAttrs || {
          F: parsed.hero.F || 0,
          H: parsed.hero.H || 0,
          R: parsed.hero.R || 0,
          A: parsed.hero.A || 0,
          PdF: parsed.hero.PdF || 0,
        };
        next.advantages = Array.isArray(parsed.sheet.advantages) ? parsed.sheet.advantages : [];
        next.disadvantages = Array.isArray(parsed.sheet.disadvantages) ? parsed.sheet.disadvantages : [];
        next.skills = Array.isArray(parsed.sheet.skills) ? parsed.sheet.skills.map((s) => s.id) : [];
        next.spells = Array.isArray(parsed.sheet.grimoire) ? parsed.sheet.grimoire.map((g) => g.id) : [];
        next.items = Array.isArray(parsed.items) ? parsed.items.map((i) => i.id) : [];
        next.pinned = Array.isArray(parsed.creatorState?.pinned) ? parsed.creatorState.pinned : [];
        next.bio = { ...next.bio, ...(parsed.bio || {}) };
        next.stepId = "ficha";
        state = next;
        saveState();
        renderAll();
        avisarAssistente("importou");
      } catch (err) {
        alert("Não foi possível importar o arquivo JSON: " + err.message);
      }
    };
    reader.readAsText(file);
  }

  function renderMainStage() {
    const step = STEPS.find((s) => s.id === state.stepId) || STEPS[0];
    const banner = document.getElementById("story-banner");
    banner.innerHTML = `
      <div class="story-kicker">${esc(step.kicker)}</div>
      <h2 class="story-title">${esc(step.title)}</h2>
      <p class="story-quote">${esc(step.quote)}</p>
    `;

    const body = document.getElementById("stage-body");
    if (step.id === "destino") renderStageDestino(body);
    else if (step.id === "raca") renderStageRaca(body);
    else if (step.id === "atributos") renderStageAtributos(body);
    else if (step.id === "vantagens") renderStageVantagens(body);
    else if (step.id === "desvantagens") renderStageDesvantagens(body);
    else if (step.id === "pericias") renderStagePericias(body);
    else if (step.id === "magias") renderStageMagias(body);
    else if (step.id === "itens") renderStageItens(body);
    else if (step.id === "historia") renderStageHistoria(body);
    else renderStageFichaFinal(body);

    const visible = getVisibleSteps();
    const idx = visible.findIndex((s) => s.id === step.id);
    const prevStep = idx > 0 ? visible[idx - 1] : null;
    const nextStep = idx >= 0 && idx < visible.length - 1 ? visible[idx + 1] : null;
    const footer = document.getElementById("wizard-footer");
    footer.innerHTML = `
      <div>
        ${prevStep ? `<button type="button" id="btn-prev-step" class="btn btn-light">← ${esc(prevStep.label)}</button>` : "<span></span>"}
      </div>
      <div style="font-size:11.5px;color:var(--ink-muted);">
        Etapa ${idx + 1} de ${visible.length}
      </div>
      <div>
        ${
          nextStep
            ? `<button type="button" id="btn-next-step" class="btn btn-primary">${esc(nextStep.label)} →</button>`
            : `<button type="button" id="btn-finish-pdf" class="btn btn-primary">🖨️ Salvar em PDF</button>`
        }
      </div>
    `;
    const pBtn = footer.querySelector("#btn-prev-step");
    if (pBtn && prevStep) {
      pBtn.addEventListener("click", () => {
        state.stepId = prevStep.id;
        state.search = "";
        saveState();
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
    const nBtn = footer.querySelector("#btn-next-step");
    if (nBtn && nextStep) {
      nBtn.addEventListener("click", () => {
        state.stepId = nextStep.id;
        state.search = "";
        saveState();
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
    const fBtn = footer.querySelector("#btn-finish-pdf");
    if (fBtn) fBtn.addEventListener("click", () => window.print());
  }

  function renderAll() {
    renderTopHud();
    renderMainStage();
    renderSidebar();
    avisarMudanca();
  }

  // Ponte usada pelo assistente animado (mascote/pluto-mascote.js)
  window.PLUTO6_APP = {
    getSnapshot() {
      const t = computeTotals();
      return {
        stepId: state.stepId,
        name: String(state.name || "").trim(),
        tier: state.tier,
        tierLabel: t.tier.label,
        attrCap: t.tier.attrCap,
        raceId: state.raceId,
        raceName: t.race.name,
        racePP: Number(t.race.ppCost) || 0,
        movY: t.race.movY,
        affinity: t.race.affinityMult,
        attrs: t.attrs,
        baseAttrs: { ...state.baseAttrs },
        advantages: state.advantages.map((a) => ({
          id: a.id,
          name: a.name,
          racial: !!a.isRacial,
          choice: a.choiceValue || "",
          missingChoice: !!getAdvChoiceConfig(a.id) && !a.choiceValue,
        })),
        disadvantages: state.disadvantages.map((d) => ({
          id: d.id,
          name: d.name,
          ppGain: d.ppGain,
          kind: d.kind,
          missingOption: !d.isRacial && !!disById.get(d.id)?.options?.length && !d.optionId,
        })),
        skills: state.skills.map((id) => skillById.get(id)?.name || id),
        spells: state.spells.map((id) => spellById.get(id)?.name || id),
        items: state.items.map((id) => itemById.get(id)?.name || id),
        hasPortrait: !!state.portraitDataUrl,
        hasBio: Object.values(state.bio || {}).some((v) => String(v).trim()),
        hasMagic: hasMagicAccess(),
        totals: t,
      };
    },
    irPara(stepId) {
      if (!getVisibleSteps().some((s) => s.id === stepId)) return false;
      state.stepId = stepId;
      state.search = "";
      saveState();
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return true;
    },
    /** Abre a regra no card de descrição e filtra o catálogo da etapa. */
    mostrar(kind, id) {
      const [mapa, stepId] = {
        race: [raceById, "raca"],
        adv: [advById, "vantagens"],
        dis: [disById, "desvantagens"],
        skill: [skillById, "pericias"],
        spell: [spellById, "magias"],
        item: [itemById, "itens"],
      }[kind] || [];
      const obj = mapa?.get(id);
      if (!obj) return null;
      const navegou = getVisibleSteps().some((s) => s.id === stepId);
      if (navegou) {
        state.stepId = stepId;
        state.search = obj.name;
        state.onlyPinned = false;
        state.spellSchoolFilter = "Todas";
      }
      inspectItem(kind, obj);
      saveState();
      renderAll();
      return { nome: obj.name, navegou };
    },
  };

  // Global bindings
  document.getElementById("mode-guided").addEventListener("click", () => {
    state.mode = "guided";
    saveState();
    renderAll();
  });
  document.getElementById("mode-free").addEventListener("click", () => {
    state.mode = "free";
    saveState();
    renderAll();
  });
  document.getElementById("btn-export-json").addEventListener("click", exportCozyVttJson);
  document.getElementById("btn-print-pdf").addEventListener("click", () => {
    state.stepId = "ficha";
    renderAll();
    setTimeout(() => window.print(), 60);
  });
  document.getElementById("import-json-input").addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (f) importCozyVttJson(f);
    e.target.value = "";
  });

  renderAll();
})();
