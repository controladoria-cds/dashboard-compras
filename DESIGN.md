# Design System: Dashboard de Compras

Documenta o sistema atual (código = autoridade). Fonte: `src/styles/tokens.css`.

## Overview
Relatório em papel: fundo creme, blocos sem caixa separados por régua fina, títulos em serifa, topo azul-marinho com latão. Tema escuro "noite azul-tinta" da mesma família.

## Colors
- Neutros claro: `--bg #f3f0e8`, `--surface #fbf9f4`, `--text #23211c`, `--text-muted #635e54`, `--line #e0d9cb`.
- Accent: azul-marinho `--accent #1d2b53`; escuro usa latão `#d9c08a` (`--ring`).
- Séries de gráfico: `--serie-1..8` categóricas validadas; barra de série única em marinho (`--serie-unica`), selecionada em latão (`--grafico-selecionado`); `--st-bom`/`--st-critico` só para SLA.
- Planilha antiga (fixas, não trocar): `--pl-*` (selos/marcas nas tabelas) e `--graf-*` (mesma família no gráfico).

## Typography
- Corpo: Segoe UI Variable/Segoe UI. Títulos, abas, números dos cartões: Sitka/Cambria/Georgia (sem download).
- Escala: 11/12/13/14/16/20 px; números dos cartões: 44 px o primeiro, 30 px os demais (26 px nos blocos).

## Layout
Espaçamento base 4 px (`--s1..--s6`: 4–32). Topo fixo (compacto ao rolar) + faixa de filtros + conteúdo em blocos de régua; cartões de indicador em fileira com divisórias.

## Elevation & Depth
Quase plano: `--shadow-1: none`; sombra só em menus e diálogos (`--shadow-2/3`).

## Shapes
Raios pequenos: 3/4/6 px; pílula só em selos.

## Components
Abas no topo; filtros em seletores; cartões de indicador; gráficos de barra com tabela recolhível ("Ver tabela"); tabela com busca, Excel, menu ⋯, densidade, colunas, larguras; detalhe da SC em painel; diálogos de importação e configuração; botão de tema (ícone).

## Do's and Don'ts
- Do: manter cor = estado, tabela ao lado do gráfico, contraste testado nos dois temas.
- Don't: trocar cores da planilha, importar `config/` no painel, adicionar gradiente/sombra decorativa.
