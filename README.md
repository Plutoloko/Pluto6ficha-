# Pluto6ficha-

**PLUTO 6 — Forja de Personagens**

Criador de fichas para o sistema **PLUTO 6 (Edição Final v5)**, publicado online no **GitHub Pages** em 👉 **https://plutoloko.github.io/Pluto6ficha-/**, com impressão formatada em **PDF (A4)** e exportação **`.pluto6.json`** 100% compatível com o **CozyVTT PLUTO 6**.

## Recursos

- **Modo Guiado:** passo a passo (Patamar/PP + Portrait → Raça / Vantagem Única → Características → Vantagens → Desvantagens → Perícias → Grimório condicional → Equipamentos → História & Personalidade → Ficha Final).
- **Modo Livre (Direto na Ficha):** alterne a qualquer momento para editar qualquer aba diretamente.
- **Catálogos completos (`pluto6-data.js`):**
  - **55 Raças** (bônus automáticos de características, `Mov` base `Y`, Afinidade Mágica `R×2/3/4/5` e bloco de **Poderes Raciais**).
  - **71 Vantagens + 11 variações de Ataque Especial** (com seletores de Elemento em *Afinidade Elemental*, Escola em *Arcano*, tipo em *Armadura Extra*, terreno em *Arena* e espécie em *Familiar*).
  - **23 Desvantagens** com **seletor de variante** (ex.: *Insano: Fantasia, Paranoico, Cleptomaníaco...*) e limite de 3 livres.
  - **14 Perícias** com manobras táticas.
  - **291 Magias** do Grimório (com filtro por escola e slots diários) + **247 Itens** + **8 Familiares**.
- **Pinar (`📌`) + Card de Descrição:** consulte a regra de qualquer item antes de escolher e pine seus favoritos na lateral.
- **Cálculos Automáticos na Ficha:** PP gastos/restantes, `PV`, `PM`, **LMT** (`max(1, R × Afinidade)`), **Movimento** (`Y + H + bônus` em casas e metros), `FA Corpo (1c)`, `FA Dist (PdF + 2c)`, `FD Base`, `Esquiva`, `Iniciativa` e `Slots/Dia`.
- **Portrait + Dossiê Narrativo:** upload de imagem do personagem + campos de **Aparência Física, Personalidade, Ideais/Vínculos, História/Background e Anotações**.
- **PDF (A4) de Mesa & Exportação CozyVTT:**
  - **🖨️ Salvar em PDF (A4):** ficha mecânica compacta com medalhões de características + página dedicada para o Dossiê Narrativo (marque *Gráficos de plano de fundo* ao imprimir).
  - **🎮 Exportar `.pluto6.json`:** schema `TokenSheetBundle` compatível com o CozyVTT PLUTO 6 + **📂 Importar JSON** para retomar edições.
- **Extras no Topo:**
  - **📖 Manual PLUTO 6 (PDF):** manual completo anexado (`manual/PLUTO6-Manual-Edicao-Final-v5.pdf`).
  - **🗺️ Mapa de Arton:** atalho direto para [fichasdenimb.com.br/mapadearton](https://fichasdenimb.com.br/mapadearton).

## Assistente animado (Pluto)

O Pluto fica no canto da tela: dá dicas em cada etapa, reage às escolhas, confere a ficha, pesquisa no manual e rola 1d6.

- **Clique** abre o menu · **duplo clique** faz um truque · **botão direito** muda tamanho/dicas/efeitos/sons ou oculta · **arraste** para mover.
- `mascote/pluto-falas.js` — nome e falas (edite à vontade).
- `mascote/pluto-mascote.js` — animações e comportamento.
- `mascote/pluto-magias.js` — primeiras magias em tela cheia e trapalhadas.
- `mascote/pluto-cenas.js` — demais magias, familiares, fantasminha, grimório e sapo.
- `mascote/pluto-sons.js` — sons 8 bits gerados na hora (começam desligados).
- `mascote/pluto-sprites.webp` — quadros 32×32 do personagem, em três fases empilhadas (as estrelas da roupa cintilam).
- `mascote/pluto-final.js` — cortina final: ao **Salvar em PDF** com a ficha pronta (com nome e sem estourar o orçamento), o Pluto invoca quatro aventureiros, desaparece e eles agradecem. Clique, “Pular” ou Esc encerram.
- `mascote/pluto-elenco.webp` — quadros 32×32 dos quatro aventureiros.

## Folha de sprites do Pluto

`mascote/pluto-sprites.webp` usa quadros de 32×32, em 13 colunas × 4 linhas, repetidas em três fases para o brilho das estrelas.

| Colunas | Conteúdo |
| --- | --- |
| 0–2 | andar (linhas: frente, esquerda, direita, costas) |
| 3–5 | diagonais |
| 6–8 | sustos e tombos |
| 9–11 | magia |
| 12 | piscar e sobras de efeito |

Para desenhar quadros novos:

- use a mesma paleta em todos;
- mantenha a máscara de caveira de lobo da vista de frente em todas as direções;
- não deixe efeito passar da borda do quadro (se precisar passar, guarde o resto numa célula vazia).

## Como usar

- **Online (GitHub Pages):** acesse https://plutoloko.github.io/Pluto6ficha-/
- **Localmente:** abra `index.html` diretamente em qualquer navegador moderno (sem servidor necessário).
