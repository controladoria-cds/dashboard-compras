// Diálogo "Configuração": de-para de filiais e apelidos de compradores. O prazo do SLA é fixo
// (30 dias corridos desde a criação, `PRAZO_SLA_DIAS` em regras.js).
// Fica salvo neste navegador (localStorage). A ordem das linhas importa: vale a primeira
// que bate, como o PROCV da planilha antiga.
import { el, substituir } from '../ui/dom.js';
import { CONFIG_PADRAO, normalizarCodigoFilial } from '../config/index.js';
import { baixar } from '../ui/tabela-exportar.js';
import { abrirDialogo } from '../ui/dialogo.js';

export const NOME_ARQUIVO_CONFIG = 'configuracao-compras.json';

const SECOES = [
  {
    id: 'filiais', titulo: 'Filiais', ajuda: 'Código como vem do ME (sem ponto). Linhas de filiais fora desta lista são descartadas na importação: incluiu filial, use “Reimportar bases”.',
    campos: [
      { id: 'codigo', rotulo: 'Código ME', largura: '8em' },
      { id: 'ajustada', rotulo: 'Filial', largura: '5em' },
      { id: 'nome', rotulo: 'Nome', largura: '10em' },
      { id: 'regional', rotulo: 'Regional', largura: '14em' },
      { id: 'descricao', rotulo: 'Descrição', largura: '22em' },
      { id: 'aprovadorGA', rotulo: 'Aprovador GA (nível 1)', largura: '12em' },
    ],
    nova: () => ({ codigo: '', ajustada: '', nome: '', regional: '', descricao: '', aprovadorGA: '' }),
  },
  {
    id: 'compradores', titulo: 'Compradores', ajuda: 'Nome completo depois de “FDS - ” no “Selecionado por”. Quem não está aqui aparece como “-”.',
    campos: [
      { id: 'nome', rotulo: 'Nome completo', largura: '20em' },
      { id: 'apelido', rotulo: 'Apelido', largura: '10em' },
    ],
    nova: () => ({ nome: '', apelido: '' }),
  },
];

const copiar = (config) => JSON.parse(JSON.stringify(config));

/**
 * Lê o arquivo exportado por "Exportar" (JSON). Só aproveita os campos conhecidos, como texto.
 * Retorna { config } ou { erros } (lista de problemas).
 */
export function lerConfigExportada(textoJson) {
  let dados;
  try { dados = JSON.parse(textoJson); } catch { return { erros: ['O arquivo não é uma configuração (JSON inválido).'] }; }
  if (!dados || !Array.isArray(dados.filiais) || !Array.isArray(dados.compradores)) {
    return { erros: ['O arquivo não é uma configuração: faltam as listas de filiais e compradores.'] };
  }
  const limpar = (item, secao) => Object.fromEntries(SECOES.find((x) => x.id === secao).campos
    .map((c) => [c.id, item && item[c.id] !== null && item[c.id] !== undefined ? String(item[c.id]) : '']));
  const config = { filiais: dados.filiais.map((f) => limpar(f, 'filiais')), compradores: dados.compradores.map((c) => limpar(c, 'compradores')) };
  const erros = validarConfig(config);
  return erros.length ? { erros } : { config };
}

/** Confere a configuração editada. Retorna lista de problemas (vazia = ok). */
export function validarConfig(config) {
  const erros = [];
  config.filiais.forEach((f, i) => {
    if (!normalizarCodigoFilial(f.codigo)) erros.push(`Filiais, linha ${i + 1}: falta o código.`);
    if (!String(f.ajustada ?? '').trim()) erros.push(`Filiais, linha ${i + 1}: falta a filial.`);
  });
  const codigos = config.filiais.map((f) => normalizarCodigoFilial(f.codigo)).filter(Boolean);
  const repetidos = [...new Set(codigos.filter((c, i) => codigos.indexOf(c) !== i))];
  if (repetidos.length) erros.push(`Filiais: código repetido (${repetidos.join(', ')}).`);
  config.compradores.forEach((c, i) => {
    if (!String(c.nome ?? '').trim() || !String(c.apelido ?? '').trim()) erros.push(`Compradores, linha ${i + 1}: preencha nome e apelido.`);
  });
  return erros;
}

function editorDeLista(secao, linhas) {
  const corpo = el('tbody');
  const desenhar = () => substituir(corpo, linhas.map((linha, i) => el('tr', {},
    secao.campos.map((c) => el('td', {}, el('input', {
      class: 'campo', type: c.numero ? 'number' : 'text', name: `${secao.id}-${i + 1}-${c.id}`, autocomplete: 'off', spellcheck: false,
      ...(c.numero ? { inputmode: 'numeric' } : {}), value: linha[c.id] ?? '', style: { width: c.largura },
      'aria-label': `${secao.titulo}, linha ${i + 1}, ${c.rotulo}`,
      oninput: (ev) => { linha[c.id] = c.numero ? (ev.target.value === '' ? NaN : Number(ev.target.value)) : ev.target.value; },
    }))),
    el('td', {}, el('button', {
      type: 'button', class: 'botao botao-link', 'aria-label': `Remover linha ${i + 1} de ${secao.titulo}`,
      onclick: () => {
        linhas.splice(i, 1);
        desenhar();
        (corpo.querySelectorAll('button')[i] ?? adicionar).focus();
      },
    }, 'Remover')))));
  const adicionar = el('button', {
    type: 'button', class: 'botao botao-sec botao-pequeno',
    onclick: () => { linhas.push(secao.nova()); desenhar(); corpo.lastElementChild?.querySelector('input')?.focus(); },
  }, `Adicionar em ${secao.titulo.split(' ')[0]}`);
  desenhar();
  return el('section', { class: 'config-secao' },
    el('h3', {}, secao.titulo),
    el('p', { class: 'texto-fraco' }, secao.ajuda),
    el('div', { class: 'tabela-rolagem' },
      el('table', { class: 'tabela tabela-edicao' },
        el('thead', {}, el('tr', {}, secao.campos.map((c) => el('th', { scope: 'col' }, c.rotulo)), el('th', {}, el('span', { class: 'so-leitor' }, 'Ações')))),
        corpo)),
    adicionar);
}

/**
 * Abre o diálogo. config: configuração atual (objeto simples).
 * aoSalvar(novaConfig) e aoRestaurar() devolvem um texto de aviso (ou null).
 * aoReimportar(aoAvancar(texto)) -> Promise<[texto]>: "Reimportar bases" (salva as edições, se houver, e lê a
 * Base e o Follow-Up de novo dos mesmos arquivos; traz as linhas de filial nova). temBase: liga o botão.
 */
export function abrirConfiguracao({ config, personalizada, aoSalvar, aoRestaurar, aoReimportar = null, temBase = false }) {
  const rascunho = copiar(config);
  // Configuração salva antes do campo "Aprovador GA": mostra (e salva) o nome do padrão, que já vale no app.
  const padrao = new Map(CONFIG_PADRAO.filiais.map((f) => [normalizarCodigoFilial(f.codigo), f.aprovadorGA ?? '']));
  for (const f of rascunho.filiais) if (!('aprovadorGA' in f)) f.aprovadorGA = padrao.get(normalizarCodigoFilial(f.codigo)) ?? '';
  let comoAbriu = JSON.stringify(rascunho);
  const avisos = el('div', { class: 'config-avisos', role: 'status' });
  const erroEm = (...filhos) => substituir(avisos, el('div', { role: 'alert' }, filhos));
  const corpo = el('div', { class: 'dialogo-corpo' });
  // Mostra os erros e marca cada campo obrigatório vazio (aria-invalid + descrição); foca o primeiro.
  const OBRIG = { filiais: ['codigo', 'ajustada'], compradores: ['nome', 'apelido'] };
  const mostrarErros = (erros) => {
    erroEm(el('ul', { id: 'config-erros' }, erros.map((e) => el('li', {}, e))));
    let primeiro = null;
    for (const campo of corpo.querySelectorAll('input[name]')) {
      const [secao, linha, id] = campo.name.split('-');
      const valor = rascunho[secao]?.[Number(linha) - 1]?.[id];
      const vazio = id === 'codigo' ? !normalizarCodigoFilial(valor) : !String(valor ?? '').trim();
      if (vazio && OBRIG[secao]?.includes(id)) {
        campo.setAttribute('aria-invalid', 'true');
        campo.setAttribute('aria-describedby', 'config-erros');
        primeiro ??= campo;
      } else { campo.removeAttribute('aria-invalid'); campo.removeAttribute('aria-describedby'); }
    }
    if (primeiro) primeiro.focus();
    else avisos.scrollIntoView({ block: 'nearest' }); // ex.: código repetido: sem campo vazio para marcar
  };
  const desenharCorpo = () => substituir(corpo, SECOES.map((s) => editorDeLista(s, rascunho[s.id])));
  desenharCorpo();
  const arquivo = el('input', {
    type: 'file', accept: '.json,application/json', hidden: true, 'aria-label': 'Arquivo de configuração',
    onchange: async (ev) => {
      const f = ev.target.files?.[0];
      ev.target.value = '';
      if (!f) return;
      const lido = lerConfigExportada(await f.text());
      if (lido.erros) { erroEm(el('p', {}, `Não importado (“${f.name}”):`), el('ul', {}, lido.erros.map((e) => el('li', {}, e)))); return; }
      rascunho.filiais = lido.config.filiais;
      rascunho.compradores = lido.config.compradores;
      desenharCorpo();
      substituir(avisos, el('p', {}, `Importado de “${f.name}”. Confira e clique em Salvar para usar.`));
    },
  });

  let fechar = () => {}; // do diálogo comum, aberto no fim
  // Fechar a aba com edições não salvas pede confirmação; o listener sai no evento 'close' do diálogo (ligado no fim).
  let dialogoAberto;
  const avisarAoSair = (ev) => {
    if (JSON.stringify(rascunho) !== comoAbriu) { ev.preventDefault(); ev.returnValue = ''; }
  };
  window.addEventListener('beforeunload', avisarAoSair);
  // Edições não salvas: pergunta dentro do próprio diálogo (Esc, ✕ e Cancelar). Sem mudança, fecha direto.
  const confirmarDescarte = () => {
    if (JSON.stringify(rascunho) === comoAbriu) return true;
    const continuar = el('button', { type: 'button', class: 'botao botao-sec botao-pequeno', onclick: () => substituir(avisos) }, 'Continuar editando');
    substituir(avisos, el('div', { role: 'alert' },
      el('p', {}, 'Há edições não salvas. Descartar?'),
      el('div', { class: 'linha' }, el('button', { type: 'button', class: 'botao botao-pequeno', onclick: () => fechar() }, 'Descartar edições'), continuar)));
    continuar.focus();
    return false;
  };
  const salvar = () => {
    const erros = validarConfig(rascunho);
    if (erros.length) {
      mostrarErros(erros);
      return;
    }
    const aviso = aoSalvar(copiar(rascunho));
    if (aviso) { // aviso no próprio diálogo (sem window.alert): fica aberto até o usuário fechar
      comoAbriu = JSON.stringify(rascunho);
      substituir(avisos, el('p', {}, aviso));
      return;
    }
    fechar();
  };

  const botaoReimportar = aoReimportar ? el('button', {
    type: 'button', class: 'botao botao-sec', disabled: !temBase,
    title: temBase ? 'Salva as edições e lê a Base e o Follow-Up de novo dos mesmos arquivos (traz as linhas de filial nova)' : 'Importe a Base primeiro',
    onclick: async () => {
      const erros = validarConfig(rascunho);
      if (erros.length) { mostrarErros(erros); return; }
      // Só salva se mudou algo (sem edição, a configuração padrão continua padrão). O aviso de filial
      // nova não precisa: a reimportação traz as linhas.
      if (JSON.stringify(rascunho) !== comoAbriu) { aoSalvar(copiar(rascunho)); comoAbriu = JSON.stringify(rascunho); }
      botaoReimportar.disabled = true;
      const textoAntes = botaoReimportar.textContent;
      botaoReimportar.textContent = 'Reimportando…';
      substituir(avisos, el('p', {}, 'Lendo os arquivos…'));
      try {
        const linhas = await aoReimportar((texto) => substituir(avisos, el('p', {}, texto)));
        substituir(avisos, el('p', {}, 'Configuração salva e bases reimportadas:'), el('ul', {}, linhas.map((t) => el('li', {}, t))));
      } finally {
        botaoReimportar.textContent = textoAntes;
        botaoReimportar.disabled = false;
      }
    },
  }, 'Reimportar bases') : null;

  ({ fechar, dialogo: dialogoAberto } = abrirDialogo({
    id: 'titulo-config', titulo: 'Configuração', classe: 'dialogo-largo', rotuloFechar: 'Fechar configuração', confirmarFechar: confirmarDescarte,
    corpo: [el('p', { class: 'texto-fraco' },
      personalizada ? 'Usando configuração editada neste navegador. ' : 'Usando a configuração padrão (copiada da planilha antiga). ',
      'Vale a primeira linha que bate, como o PROCV. Fica salva só neste navegador.'), avisos, corpo],
    rodape: [
      el('button', {
        type: 'button', class: 'botao botao-sec',
        onclick: () => {
          if (!window.confirm('Voltar para a configuração padrão? As edições deste navegador serão apagadas.')) return;
          const aviso = aoRestaurar();
          if (aviso) { // aviso no diálogo; as edições já foram descartadas
            Object.assign(rascunho, copiar(CONFIG_PADRAO));
            comoAbriu = JSON.stringify(rascunho);
            desenharCorpo();
            substituir(avisos, el('p', {}, aviso));
          } else fechar();
        },
      }, 'Restaurar padrão'),
      el('button', {
        type: 'button', class: 'botao botao-sec', title: 'Baixa a configuração da tela (com as edições ainda não salvas) para passar à equipe',
        onclick: () => baixar(NOME_ARQUIVO_CONFIG, JSON.stringify(rascunho, null, 2), 'application/json;charset=utf-8'),
      }, 'Exportar configuração'),
      el('button', { type: 'button', class: 'botao botao-sec', title: 'Carrega um arquivo exportado; confira e clique em Salvar', onclick: () => arquivo.click() }, 'Importar configuração'),
      arquivo,
      botaoReimportar,
      el('span', { class: 'espaco' }),
      el('button', { type: 'button', class: 'botao botao-sec', onclick: () => { if (confirmarDescarte()) fechar(); } }, 'Cancelar'),
      el('button', { type: 'button', class: 'botao', onclick: salvar }, 'Salvar'),
    ],
  }));
  dialogoAberto.addEventListener('close', () => window.removeEventListener('beforeunload', avisarAoSair), { once: true });
}

export { CONFIG_PADRAO };
