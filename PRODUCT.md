# Product

## Platform
web (Vite, JS puro, sem framework). Painel publicado = HTML único offline na Intranet; app também em https://controladoria-cds.github.io/dashboard-compras/.

## Users
Equipe de Suprimentos/Compras e Controladoria (compradores, coordenação). Uso diário, desktop Windows, Edge/Chrome; leitura rápida de filas e prazos; alguns abrem no celular.

## Product Purpose
Substituir o `DASHBOARD COMPRAS 2026.xlsm`: lê `base.xlsx` e `Follow-Up.xlsx` do ME, aplica as regras de Compras e mostra SCs abertas, entregas, spend, saving, atendimento ao SLA (30 dias úteis).

## Positioning
Ferramenta de trabalho de relatório (Operate): número certo, igual à planilha antiga, achado em 2 cliques. Não é produto de marketing.

## Operating Context
Dados corporativos sem rede: painel offline, sem fontes baixadas (Segoe/Sitka do Windows). Impressão em papel (sempre tema claro). Tema claro e escuro.

## Capabilities and Constraints
- Cores de status, prioridade e % saving vêm da planilha antiga (`src/ui/cores-planilha.js`), pedido da equipe: não trocar.
- Contraste conferido em `tests/contraste.test.js` (texto 4,5:1, borda de campo 3:1, dois temas); tokens compartilhados com `../giro-estoque`.
- `src/painel/` não importa `config/`. Todo texto em pt-BR. Cada pasta mantém README.md.
- Todo gráfico tem tabela com os mesmos números.

## Brand Commitments
Logo da Controladoria Administrativa (Seara CDs) no topo; azul-marinho e latão.

## Evidence on Hand
Planilha antiga, PROJETO.md, capturas do app com bases fictícias (e2e/ajuda).

## Product Principles
1. Fidelidade à planilha antiga antes de estética.
2. Tabela é o centro; gráfico só resume.
3. Cor significa estado, nunca enfeite.
4. Funciona sem rede e imprime.

## Accessibility & Inclusion
WCAG AA, foco visível, teclado nas abas e tabelas, movimento reduzido respeitado, daltonismo nas séries (paleta validada).
