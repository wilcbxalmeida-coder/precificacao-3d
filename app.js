'use strict';

const CHAVE_HISTORICO = 'precificacao3d.historico.v1';
const CHAVE_PADROES = 'precificacao3d.padroes.v1';
const CHAVE_PRODUTOS = 'precificacao3d.produtos.v1';
const VALOR_HORA_PISO = 15;

const $ = (id) => document.getElementById(id);
const campos = {
  projeto: $('projeto'),
  cliente: $('cliente'),
  peso: $('peso'),
  purga: $('purga'),
  precoFilamento: $('preco-filamento'),
  quantidade: $('quantidade'),
  horas: $('horas'),
  minutos: $('minutos'),
  valorHora: $('valor-hora'),
  consumoKw: $('consumo-kw'),
  precoKwh: $('preco-kwh'),
  outrosCustos: $('outros-custos'),
  margem: $('margem')
};

let editandoId = null;
let historico = carregarHistorico();

function numero(valor, padrao = 0) {
  const n = Number(String(valor ?? '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : padrao;
}

function dinheiro(valor) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(Number.isFinite(valor) ? valor : 0);
}

function formatarTempo(horasDecimais) {
  const totalMinutos = Math.round(horasDecimais * 60);
  const horas = Math.floor(totalMinutos / 60);
  const minutos = totalMinutos % 60;
  if (horas && minutos) return `${horas}h${String(minutos).padStart(2, '0')}`;
  if (horas) return `${horas}h`;
  return `${minutos}min`;
}

function lerFormulario() {
  const quantidade = Math.max(1, Math.round(numero(campos.quantidade.value, 1)));
  const horas = numero(campos.horas.value) + numero(campos.minutos.value) / 60;
  return {
    projeto: campos.projeto.value.trim(),
    cliente: campos.cliente.value.trim(),
    peso: numero(campos.peso.value),
    purga: numero(campos.purga.value),
    precoFilamento: numero(campos.precoFilamento.value),
    quantidade,
    horas: numero(campos.horas.value),
    minutos: numero(campos.minutos.value),
    tempoHoras: horas,
    valorHora: numero(campos.valorHora.value),
    consumoKw: numero(campos.consumoKw.value),
    precoKwh: numero(campos.precoKwh.value),
    outrosCustos: numero(campos.outrosCustos.value),
    margem: numero(campos.margem.value)
  };
}

function calcular(dados) {
  const qtd = Math.max(1, dados.quantidade || 1);
  const filamento = ((dados.peso + dados.purga) / 1000) * dados.precoFilamento * qtd;
  const tempo = dados.tempoHoras * dados.valorHora * qtd;
  const energia = dados.consumoKw * dados.tempoHoras * dados.precoKwh * qtd;
  const outros = dados.outrosCustos * qtd;
  const subtotal = filamento + tempo + energia + outros;
  const margemValor = subtotal * (dados.margem / 100);
  const preco = subtotal + margemValor;
  const piso = filamento + (dados.tempoHoras * VALOR_HORA_PISO * qtd) + energia + outros;

  return {
    filamento,
    tempo,
    energia,
    outros,
    subtotal,
    margemValor,
    custoTotal: preco,
    preco,
    precoPeca: preco / qtd,
    entrada: preco / 2,
    piso
  };
}

function atualizarResultado() {
  const dados = lerFormulario();
  const r = calcular(dados);
  $('res-filamento').textContent = dinheiro(r.filamento);
  $('res-tempo').textContent = dinheiro(r.tempo);
  $('res-energia').textContent = dinheiro(r.energia);
  $('res-outros').textContent = dinheiro(r.outros);
  $('res-margem').textContent = dinheiro(r.margemValor);
  $('res-custo-total').textContent = dinheiro(r.custoTotal);
  $('res-preco').textContent = dinheiro(r.preco);
  $('res-preco-peca').textContent = `${dinheiro(r.precoPeca)} por peça`;
  $('res-entrada').textContent = dinheiro(r.entrada);
  $('res-piso').textContent = dinheiro(r.piso);
  return { dados, resultado: r };
}

function gerarId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return `orcamento-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function mostrarMensagem(texto, erro = false) {
  const el = $('mensagem');
  el.textContent = texto;
  el.classList.toggle('erro', erro);
}

function carregarHistorico() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_HISTORICO) || '[]');
    return Array.isArray(dados) ? dados.filter(itemValido) : [];
  } catch {
    return [];
  }
}

function itemValido(item) {
  return item && typeof item === 'object' && typeof item.projeto === 'string';
}

function salvarHistorico() {
  localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(historico));
}

function carregarPadroes() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_PADROES) || '{}');
  } catch {
    return {};
  }
}

function aplicarPadroes() {
  const p = carregarPadroes();
  if (p.valorHora !== undefined) campos.valorHora.value = p.valorHora;
  if (p.precoFilamento !== undefined) campos.precoFilamento.value = p.precoFilamento;
  if (p.consumoKw !== undefined) campos.consumoKw.value = p.consumoKw;
  if (p.precoKwh !== undefined) campos.precoKwh.value = p.precoKwh;
}

function preencherFormulario(item) {
  campos.projeto.value = item.projeto || '';
  campos.cliente.value = item.cliente || '';
  campos.peso.value = item.peso ?? '';
  campos.purga.value = item.purga ?? 0;
  campos.precoFilamento.value = item.precoFilamento ?? 65;
  campos.quantidade.value = item.quantidade ?? 1;
  campos.horas.value = item.horas ?? Math.floor(item.tempoHoras || 0);
  campos.minutos.value = item.minutos ?? Math.round(((item.tempoHoras || 0) % 1) * 60);
  campos.valorHora.value = item.valorHora ?? 18;
  campos.consumoKw.value = item.consumoKw ?? 0;
  campos.precoKwh.value = item.precoKwh ?? 0;
  campos.outrosCustos.value = item.outrosCustos ?? 0;
  campos.margem.value = item.margem ?? 0;
  atualizarResultado();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function limparFormulario() {
  editandoId = null;
  $('modo-edicao').hidden = true;
  $('salvar').textContent = 'Salvar no histórico';
  campos.projeto.value = '';
  campos.cliente.value = '';
  campos.peso.value = '';
  campos.purga.value = 0;
  campos.quantidade.value = 1;
  campos.horas.value = 0;
  campos.minutos.value = 0;
  campos.outrosCustos.value = 0;
  campos.margem.value = 0;
  aplicarPadroes();
  mostrarMensagem('');
  atualizarResultado();
  campos.projeto.focus();
}

function escaparHtml(texto) {
  return String(texto ?? '').replace(/[&<>'"]/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[c]));
}

function renderizarHistorico() {
  const busca = $('busca').value.trim().toLocaleLowerCase('pt-BR');
  const filtrados = historico.filter((item) => {
    const texto = `${item.projeto} ${item.cliente || ''}`.toLocaleLowerCase('pt-BR');
    return !busca || texto.includes(busca);
  });

  $('total-historico').textContent = `${historico.length} ${historico.length === 1 ? 'orçamento' : 'orçamentos'}`;
  $('historico-vazio').hidden = filtrados.length > 0;
  $('historico-vazio').textContent = historico.length
    ? 'Nenhum orçamento encontrado nessa busca.'
    : 'Nenhum orçamento salvo ainda.';

  $('lista-historico').innerHTML = filtrados.map((item) => {
    const data = item.criadoEm
      ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(item.criadoEm))
      : 'Sem data';
    const pesoTotal = (Number(item.peso) || 0) + (Number(item.purga) || 0);
    const preco = Number(item.resultado?.preco) || calcular(normalizarItem(item)).preco;
    const detalhes = [
      data,
      item.cliente ? `Cliente: ${item.cliente}` : '',
      `${pesoTotal.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} g`,
      formatarTempo(Number(item.tempoHoras) || 0),
      `${item.quantidade || 1} peça(s)`
    ].filter(Boolean).join(' • ');

    return `
      <article class="item">
        <div class="item-topo">
          <h3>${escaparHtml(item.projeto)}</h3>
          <span class="preco">${dinheiro(preco)}</span>
        </div>
        <p>${escaparHtml(detalhes)}</p>
        <div class="acoes">
          <button class="botao pequeno" type="button" data-acao="abrir" data-id="${item.id}">Abrir / editar</button>
          <button class="botao pequeno" type="button" data-acao="duplicar" data-id="${item.id}">Duplicar</button>
          <button class="botao pequeno perigo" type="button" data-acao="excluir" data-id="${item.id}">Excluir</button>
        </div>
      </article>`;
  }).join('');
}

function normalizarItem(item) {
  return {
    projeto: String(item.projeto || ''),
    cliente: String(item.cliente || ''),
    peso: numero(item.peso),
    purga: numero(item.purga),
    precoFilamento: numero(item.precoFilamento, 65),
    quantidade: Math.max(1, Math.round(numero(item.quantidade, 1))),
    horas: numero(item.horas),
    minutos: numero(item.minutos),
    tempoHoras: numero(item.tempoHoras, numero(item.horas) + numero(item.minutos) / 60),
    valorHora: numero(item.valorHora, 18),
    consumoKw: numero(item.consumoKw),
    precoKwh: numero(item.precoKwh),
    outrosCustos: numero(item.outrosCustos),
    margem: numero(item.margem)
  };
}

function baixarArquivo(nome, conteudo, tipo) {
  const blob = new Blob([conteudo], { type: tipo });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function exportarJson() {
  baixarArquivo(
    `historico-precificacao-3d-${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify(historico, null, 2),
    'application/json;charset=utf-8'
  );
}

function celulaCsv(valor) {
  return `"${String(valor ?? '').replace(/"/g, '""')}"`;
}

function exportarCsv() {
  const cabecalho = ['Data', 'Projeto', 'Cliente', 'Peso (g)', 'Purga (g)', 'Tempo', 'Quantidade', 'Preço final (R$)', 'Entrada 50% (R$)', 'Piso (R$)'];
  const linhas = historico.map((item) => {
    const r = item.resultado || calcular(normalizarItem(item));
    return [
      item.criadoEm ? new Date(item.criadoEm).toLocaleString('pt-BR') : '',
      item.projeto,
      item.cliente || '',
      item.peso || 0,
      item.purga || 0,
      formatarTempo(Number(item.tempoHoras) || 0),
      item.quantidade || 1,
      Number(r.preco || 0).toFixed(2).replace('.', ','),
      Number(r.entrada || 0).toFixed(2).replace('.', ','),
      Number(r.piso || 0).toFixed(2).replace('.', ',')
    ].map(celulaCsv).join(';');
  });
  baixarArquivo(
    `historico-precificacao-3d-${new Date().toISOString().slice(0, 10)}.csv`,
    `\ufeff${[cabecalho.map(celulaCsv).join(';'), ...linhas].join('\n')}`,
    'text/csv;charset=utf-8'
  );
}

async function importarJson(evento) {
  const arquivo = evento.target.files[0];
  evento.target.value = '';
  if (!arquivo) return;

  try {
    const dados = JSON.parse(await arquivo.text());
    if (!Array.isArray(dados)) throw new Error('formato inválido');
    const importados = dados.filter(itemValido).map((item) => {
      const normalizado = normalizarItem(item);
      return {
        ...normalizado,
        id: item.id || gerarId(),
        criadoEm: item.criadoEm || new Date().toISOString(),
        resultado: calcular(normalizado)
      };
    });
    if (!importados.length) throw new Error('nenhum orçamento válido');

    const idsExistentes = new Set(historico.map((item) => item.id));
    const novos = importados.filter((item) => !idsExistentes.has(item.id));
    historico = [...novos, ...historico];
    salvarHistorico();
    renderizarHistorico();
    mostrarMensagem(`${novos.length} orçamento(s) importado(s).`);
  } catch {
    mostrarMensagem('Não consegui importar. Confira se é um JSON exportado pelo app.', true);
  }
}

$('form-orcamento').addEventListener('submit', (evento) => {
  evento.preventDefault();
  const { dados, resultado } = atualizarResultado();

  if (!dados.projeto) {
    mostrarMensagem('Dê um nome ao projeto antes de salvar.', true);
    campos.projeto.focus();
    return;
  }
  if (!dados.peso && !dados.tempoHoras) {
    mostrarMensagem('Informe pelo menos o peso ou o tempo de impressão.', true);
    campos.peso.focus();
    return;
  }

  if (editandoId) {
    const indice = historico.findIndex((item) => item.id === editandoId);
    if (indice >= 0) {
      historico[indice] = {
        ...historico[indice],
        ...dados,
        atualizadoEm: new Date().toISOString(),
        resultado
      };
    }
    mostrarMensagem('Orçamento atualizado no histórico.');
  } else {
    historico.unshift({
      ...dados,
      id: gerarId(),
      criadoEm: new Date().toISOString(),
      resultado
    });
    mostrarMensagem('Orçamento salvo no histórico.');
  }

  salvarHistorico();
  editandoId = null;
  $('modo-edicao').hidden = true;
  $('salvar').textContent = 'Salvar no histórico';
  renderizarHistorico();
});

$('limpar').addEventListener('click', limparFormulario);

$('salvar-padroes').addEventListener('click', () => {
  const dados = lerFormulario();
  localStorage.setItem(CHAVE_PADROES, JSON.stringify({
    valorHora: dados.valorHora,
    precoFilamento: dados.precoFilamento,
    consumoKw: dados.consumoKw,
    precoKwh: dados.precoKwh
  }));
  mostrarMensagem('Valores padrão salvos neste navegador.');
});

$('lista-historico').addEventListener('click', (evento) => {
  const botao = evento.target.closest('button[data-acao]');
  if (!botao) return;
  const item = historico.find((registro) => registro.id === botao.dataset.id);
  if (!item) return;

  if (botao.dataset.acao === 'abrir') {
    editandoId = item.id;
    $('modo-edicao').hidden = false;
    $('salvar').textContent = 'Salvar alterações';
    preencherFormulario(item);
    mostrarMensagem('Orçamento aberto. Altere o que precisar e salve.');
  }

  if (botao.dataset.acao === 'duplicar') {
    const copia = {
      ...structuredClone(item),
      id: gerarId(),
      projeto: `${item.projeto} (cópia)`,
      criadoEm: new Date().toISOString()
    };
    historico.unshift(copia);
    salvarHistorico();
    renderizarHistorico();
    mostrarMensagem('Orçamento duplicado no histórico.');
  }

  if (botao.dataset.acao === 'excluir') {
    if (!confirm(`Excluir “${item.projeto}” do histórico?`)) return;
    historico = historico.filter((registro) => registro.id !== item.id);
    if (editandoId === item.id) limparFormulario();
    salvarHistorico();
    renderizarHistorico();
    mostrarMensagem('Orçamento excluído.');
  }
});

$('busca').addEventListener('input', renderizarHistorico);
$('exportar-json').addEventListener('click', exportarJson);
$('exportar-csv').addEventListener('click', exportarCsv);
$('importar-json').addEventListener('change', importarJson);

Object.values(campos).forEach((campo) => {
  campo.addEventListener('input', atualizarResultado);
});

/* ---------- Produtos cadastrados (catálogo com foto e preço final) ---------- */

let produtos = carregarProdutos();
let produtoEditandoId = null;
let produtoFotoAtual = '';

function carregarProdutos() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_PRODUTOS) || '[]');
    return Array.isArray(dados)
      ? dados.filter((p) => p && typeof p === 'object' && typeof p.nome === 'string')
      : [];
  } catch {
    return [];
  }
}

function salvarProdutos() {
  localStorage.setItem(CHAVE_PRODUTOS, JSON.stringify(produtos));
}

function mensagemProduto(texto, erro = false) {
  const el = $('produto-mensagem');
  el.textContent = texto;
  el.classList.toggle('erro', erro);
}

function mostrarPreviewFoto(foto) {
  produtoFotoAtual = foto || '';
  $('produto-preview').hidden = !produtoFotoAtual;
  if (produtoFotoAtual) $('produto-preview-img').src = produtoFotoAtual;
}

function limparFormProduto() {
  produtoEditandoId = null;
  $('produto-nome').value = '';
  $('produto-preco').value = '';
  $('produto-foto').value = '';
  mostrarPreviewFoto('');
  mensagemProduto('');
}

function renderizarProdutos() {
  const busca = $('busca-produto').value.trim().toLocaleLowerCase('pt-BR');
  const filtrados = produtos.filter((p) =>
    !busca || p.nome.toLocaleLowerCase('pt-BR').includes(busca));

  $('total-produtos').textContent = `${produtos.length} ${produtos.length === 1 ? 'produto' : 'produtos'}`;
  $('produtos-vazio').hidden = filtrados.length > 0;
  $('produtos-vazio').textContent = produtos.length
    ? 'Nenhum produto encontrado nessa busca.'
    : 'Nenhum produto cadastrado ainda.';

  $('lista-produtos').innerHTML = filtrados.map((p) => {
    const data = p.criadoEm
      ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(new Date(p.criadoEm))
      : '';
    const foto = p.foto
      ? `<img class="produto-foto" src="${p.foto}" alt="Foto de ${escaparHtml(p.nome)}">`
      : '<div class="produto-foto sem-foto">Sem foto</div>';
    return `
      <article class="produto">
        ${foto}
        <div class="produto-info">
          <h3>${escaparHtml(p.nome)}</h3>
          <span class="preco">${dinheiro(Number(p.preco) || 0)}</span>
          ${data ? `<p>Cadastrado em ${data}</p>` : ''}
          <div class="acoes">
            <button class="botao pequeno" type="button" data-produto-acao="editar" data-id="${p.id}">Editar</button>
            <button class="botao pequeno perigo" type="button" data-produto-acao="excluir" data-id="${p.id}">Excluir</button>
          </div>
        </div>
      </article>`;
  }).join('');
}

function reduzirFoto(arquivo) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const max = 600;
      const escala = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * escala);
      canvas.height = Math.round(img.height * escala);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('foto inválida')); };
    img.src = url;
  });
}

$('produto-foto').addEventListener('change', async (evento) => {
  const arquivo = evento.target.files[0];
  if (!arquivo) return;
  try {
    mostrarPreviewFoto(await reduzirFoto(arquivo));
    mensagemProduto('Foto pronta. Agora é só salvar o produto.');
  } catch {
    mensagemProduto('Não consegui ler essa foto. Tente outra imagem.', true);
  }
});

$('form-produto').addEventListener('submit', (evento) => {
  evento.preventDefault();
  const nome = $('produto-nome').value.trim();
  const preco = numero($('produto-preco').value);
  if (!nome) {
    mensagemProduto('Dê um nome ao produto antes de salvar.', true);
    $('produto-nome').focus();
    return;
  }
  if (!preco) {
    mensagemProduto('Informe o preço final do produto.', true);
    $('produto-preco').focus();
    return;
  }

  try {
    if (produtoEditandoId) {
      const indice = produtos.findIndex((p) => p.id === produtoEditandoId);
      if (indice >= 0) {
        produtos[indice] = {
          ...produtos[indice], nome, preco, foto: produtoFotoAtual,
          atualizadoEm: new Date().toISOString()
        };
      }
      mensagemProduto('Produto atualizado.');
    } else {
      produtos.unshift({
        id: gerarId(), nome, preco, foto: produtoFotoAtual,
        criadoEm: new Date().toISOString()
      });
      mensagemProduto('Produto cadastrado.');
    }
    salvarProdutos();
  } catch {
    mensagemProduto('Sem espaço no navegador para salvar (a foto pode estar grande). Exclua produtos antigos e tente de novo.', true);
    return;
  }
  produtoEditandoId = null;
  renderizarProdutos();
  $('produto-nome').value = '';
  $('produto-preco').value = '';
  $('produto-foto').value = '';
  mostrarPreviewFoto('');
});

$('produto-limpar').addEventListener('click', limparFormProduto);
$('busca-produto').addEventListener('input', renderizarProdutos);

$('lista-produtos').addEventListener('click', (evento) => {
  const botao = evento.target.closest('button[data-produto-acao]');
  if (!botao) return;
  const produto = produtos.find((p) => p.id === botao.dataset.id);
  if (!produto) return;

  if (botao.dataset.produtoAcao === 'editar') {
    produtoEditandoId = produto.id;
    $('produto-nome').value = produto.nome;
    $('produto-preco').value = produto.preco;
    $('produto-foto').value = '';
    mostrarPreviewFoto(produto.foto || '');
    mensagemProduto('Produto aberto. Altere o que precisar e salve.');
    $('titulo-produtos').scrollIntoView({ behavior: 'smooth' });
  }

  if (botao.dataset.produtoAcao === 'excluir') {
    if (!confirm(`Excluir “${produto.nome}” dos produtos cadastrados?`)) return;
    produtos = produtos.filter((p) => p.id !== produto.id);
    if (produtoEditandoId === produto.id) limparFormProduto();
    salvarProdutos();
    renderizarProdutos();
    mensagemProduto('Produto excluído.');
  }
});

$('cadastrar-produto').addEventListener('click', () => {
  const { dados, resultado } = atualizarResultado();
  produtoEditandoId = null;
  $('produto-nome').value = dados.projeto || '';
  $('produto-preco').value = resultado.precoPeca
    ? resultado.precoPeca.toFixed(2).replace('.', ',')
    : '';
  $('produto-foto').value = '';
  mostrarPreviewFoto('');
  mensagemProduto('Nome e preço final preenchidos do orçamento. Escolha a foto e salve.');
  mostrarPagina('produtos');
});

/* ---------- Menu: Cotação | Produtos ---------- */

function mostrarPagina(pagina) {
  const produtosAtivo = pagina === 'produtos';
  $('pagina-cotacao').hidden = produtosAtivo;
  $('pagina-produtos').hidden = !produtosAtivo;
  $('menu-cotacao').classList.toggle('ativo', !produtosAtivo);
  $('menu-produtos').classList.toggle('ativo', produtosAtivo);
  history.replaceState(null, '', produtosAtivo ? '#produtos' : '#cotacao');
  window.scrollTo({ top: 0 });
}

$('menu-cotacao').addEventListener('click', () => mostrarPagina('cotacao'));
$('menu-produtos').addEventListener('click', () => mostrarPagina('produtos'));
if (location.hash === '#produtos') mostrarPagina('produtos');

aplicarPadroes();
atualizarResultado();
renderizarHistorico();
renderizarProdutos();

// Exportado apenas para teste automatizado em Node; não afeta o navegador.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { calcular };
}
