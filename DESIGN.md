# Design System: Dashboard de Compras

Documenta o sistema atual (código = autoridade). Fonte: `src/styles/tokens.css`.

## Overview
Ferramenta de trabalho: fundo cinza claro, blocos brancos com borda fina, uma fonte só (Segoe UI), topo azul-marinho. Tema escuro grafite.

## Colors
- Neutros claro: `--bg #f4f5f7`, `--surface #fff`, `--text #1f232b`, `--text-muted #5b6070`, `--line #dfe2e8`.
- Accent: azul-marinho `--accent #1d2b53`; escuro usa azul claro `#9db4f0`.
- Séries de gráfico: `--serie-1..8` categóricas validadas; barra de série única em marinho (`--serie-unica`), selecionada em laranja (`--grafico-selecionado`); `--st-bom`/`--st-critico` só para SLA.
- Planilha antiga (fixas, não trocar): `--pl-*` (selos/marcas nas tabelas) e `--graf-*` (mesma família no gráfico).

## Typography
- Segoe UI Variable/Segoe UI em tudo (sem download).
- Escala: 11/12/13/14/16/20 px; números dos cartões: 28 px (22 px nos blocos).

## Layout
Espaçamento base 4 px (`--s1..--s6`: 4–32). Topo fixo (compacto ao rolar) + faixa de filtros + conteúdo em blocos com borda; cartões de indicador em fileira, o primeiro é o principal (2x largura, número 40 px).

## Elevation & Depth
Quase plano: `--shadow-1: none`; sombra só em menus e diálogos (`--shadow-2/3`).

## Shapes
Raios pequenos: 3/4/6 px; pílula só em selos.

## Components
Abas no topo; filtros em seletores; cartões de indicador; gráficos de barra com tabela recolhível ("Ver tabela"); tabela com busca, Excel, menu ⋯, densidade, colunas, larguras; detalhe da SC em painel; diálogos de importação e configuração; botão de tema (ícone).

## Do's and Don'ts
- Do: manter cor = estado, tabela ao lado do gráfico, contraste testado nos dois temas.
- Don't: trocar cores da planilha, importar `config/` no painel, adicionar gradiente/sombra decorativa, fundo creme, serifa, dourado, réguas no lugar de blocos, legenda que repete o título.
