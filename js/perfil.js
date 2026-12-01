/* =========================================================
   FUNÇÕES AUXILIARES
   ========================================================= */
const $ = (sel, escopo = document) => escopo.querySelector(sel);
const $$ = (sel, escopo = document) => [...escopo.querySelectorAll(sel)];
const CHAVE_NOTICIAS_PUBLICADAS = 'projetoCarameloNoticias';
const CHAVE_RASCUNHO_NOTICIA = 'projetoCarameloRascunhoNoticia';

function lerNoticiasPublicadas() {
  const dados = localStorage.getItem(CHAVE_NOTICIAS_PUBLICADAS);
  if (!dados) return [];
  const noticias = JSON.parse(dados);
  if (!Array.isArray(noticias)) throw new TypeError('O armazenamento de notícias está inválido.');
  return noticias;
}

// Mostra uma mensagem rápida no rodapé da tela
let timerToast;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('visivel');
  clearTimeout(timerToast);
  timerToast = setTimeout(() => t.classList.remove('visivel'), 3200);
}

// Marca um campo com erro e mostra a mensagem abaixo dele
function erroCampo(input, msg) {
  const campo = input.closest('.campo');
  let p = campo.querySelector('.msg-erro');
  if (!p) {
    p = document.createElement('p');
    p.className = 'msg-erro';
    p.id = (input.id || 'campo') + '-erro';
    campo.appendChild(p);
  }
  p.textContent = msg;
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', p.id);
}

// Limpa todos os erros dentro de um formulário/bloco
function limparErros(escopo) {
  $$('[aria-invalid]', escopo).forEach(i => i.removeAttribute('aria-invalid'));
  $$('.msg-erro', escopo).forEach(p => p.textContent = '');
}

/* =========================================================
   NAVEGAÇÃO ENTRE TELAS (usa o # da URL)
   ========================================================= */
const TELAS = ['login', 'cadastro', 'perfil', 'publicar'];

function mostrarTela() {
  const pedido = location.hash.replace('#', '');
  const atual = TELAS.includes(pedido) ? pedido : 'login';
  TELAS.forEach(nome => $('#tela-' + nome).hidden = nome !== atual);
  $$('.menu a').forEach(a => {
    if (a.dataset.tela === atual) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  $('#menu').classList.remove('aberto');
  $('#btn-menu').setAttribute('aria-expanded', 'false');
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', mostrarTela);
mostrarTela();

// Menu "hambúrguer" no celular
$('#btn-menu').addEventListener('click', () => {
  const aberto = $('#menu').classList.toggle('aberto');
  $('#btn-menu').setAttribute('aria-expanded', aberto);
});

/* =========================================================
   COMPONENTES GERAIS
   ========================================================= */
// Botões "Mostrar/Ocultar" senha
$$('.btn-olho').forEach(botao => {
  botao.addEventListener('click', () => {
    const input = document.getElementById(botao.dataset.alvo);
    const mostrar = input.type === 'password';
    input.type = mostrar ? 'text' : 'password';
    botao.textContent = mostrar ? 'Ocultar' : 'Mostrar';
    botao.setAttribute('aria-pressed', mostrar);
    botao.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
  });
});

// Máscaras: o "0" do padrão é trocado por um dígito digitado
const MASCARAS = { cpf: '000.000.000-00', cnpj: '00.000.000/0000-00', cep: '00000-000' };
function aplicarMascara(valor, padrao) {
  const digitos = valor.replace(/\D/g, '');
  let resultado = '', i = 0;
  for (const c of padrao) {
    if (i >= digitos.length) break;
    resultado += c === '0' ? digitos[i++] : c;
  }
  return resultado;
}
$$('[data-mascara]').forEach(input => {
  input.addEventListener('input', () => {
    const tipo = input.dataset.mascara;
    let padrao = MASCARAS[tipo];
    if (tipo === 'tel') {
      // Celular (11 dígitos) ou fixo (10 dígitos)
      const n = input.value.replace(/\D/g, '').length;
      padrao = n > 10 ? '(00) 00000-0000' : '(00) 0000-00000';
    }
    input.value = aplicarMascara(input.value, padrao);
  });
});
// Tamanho esperado de cada campo com máscara já completo
const TAMANHO_COMPLETO = { cpf: [14], cnpj: [18], cep: [9], tel: [14, 15] };

// Fechar diálogos
$$('[data-fechar]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));

/* =========================================================
   TELA 1: LOGIN
   ========================================================= */
const DEMO = { usuario: 'demo@caramelo.org', senha: 'Caramelo@123' }; // conta fictícia para teste

$('#form-login').addEventListener('submit', evento => {
  evento.preventDefault();
  const form = evento.target;
  const usuario = $('#login-usuario');
  const senha = $('#login-senha');
  limparErros(form);
  $('#login-alerta').hidden = true;

  let valido = true;
  if (!usuario.value.trim()) { erroCampo(usuario, 'Informe seu e-mail, CPF ou CNPJ.'); valido = false; }
  if (!senha.value) { erroCampo(senha, 'Informe sua senha.'); valido = false; }
  if (!valido) { form.querySelector('[aria-invalid]').focus(); return; }

  // Aqui, no projeto real, os dados seriam enviados ao servidor
  if (usuario.value.trim().toLowerCase() === DEMO.usuario && senha.value === DEMO.senha) {
    toast('Bem-vinda de volta, Mariana!');
    form.reset();
    location.hash = '#perfil';
  } else {
    $('#login-alerta').hidden = false;
    senha.value = '';
    senha.focus();
  }
});

$('#btn-esqueci').addEventListener('click', () => {
  toast('Enviamos um link de recuperação para o seu e-mail (simulação).');
});

/* =========================================================
   TELA 2: CADASTRO (formulário em etapas)
   ========================================================= */
let tipoConta = null;   // 'pf' ou 'ong'
let etapaAtual = 0;

// Lista só as etapas que valem para o tipo de conta (os dois tipos têm 5 etapas)
function etapasVisiveis(tipo = tipoConta) {
  return $$('#form-cadastro .etapa').filter(f => f.dataset.tipo === 'todos' || f.dataset.tipo === tipo);
}

function renderizarEtapas() {
  const etapas = etapasVisiveis();
  $$('#form-cadastro .etapa').forEach(f => f.hidden = true);
  etapas[etapaAtual].hidden = false;
  $('#cad-alerta').hidden = true;

  // Campo de site só para ONG
  $$('.campo-ong').forEach(c => c.hidden = tipoConta !== 'ong');

  // Endereço: junto do contato (ONG) ou em etapa própria (pessoa física)
  const destino = tipoConta === 'ong' ? $('#etapa-contato') : $('#etapa-endereco');
  destino.appendChild($('#bloco-endereco'));
  $('#legenda-contato').textContent = tipoConta === 'ong' ? 'Contato e endereço' : 'Contato';

  // Monta a barra de etapas. Antes de escolher o tipo, mostra as 5 etapas de pessoa física.
  const etapasBarra = tipoConta ? etapas : etapasVisiveis('pf');
  $('#stepper').innerHTML = etapasBarra.map((f, i) => {
    if (i < etapaAtual) // etapa concluída: dá para clicar e voltar nela
      return `<li class="feito"><span><button type="button" data-ir="${i}">${f.dataset.titulo}</button></span></li>`;
    return `<li ${i === etapaAtual ? 'aria-current="step"' : ''}><span>${f.dataset.titulo}</span></li>`;
  }).join('');
  $$('#stepper [data-ir]').forEach(b => b.addEventListener('click', () => {
    etapaAtual = Number(b.dataset.ir);
    renderizarEtapas();
  }));

  $('#btn-voltar').style.visibility = etapaAtual === 0 ? 'hidden' : 'visible';
  $('#btn-avancar').textContent = etapaAtual === etapas.length - 1 ? 'Concluir cadastro' : 'Continuar';
}

$$('input[name="tipo"]').forEach(r => r.addEventListener('change', () => {
  tipoConta = r.value;
  $('#erro-tipo').textContent = '';
  renderizarEtapas();
}));

// Força da senha: 0 a 4 pontos
function forcaSenha(s) {
  let pontos = 0;
  if (s.length >= 8) pontos++;
  if (/[a-z]/.test(s) && /[A-Z]/.test(s)) pontos++;
  if (/\d/.test(s)) pontos++;
  if (/[^A-Za-z0-9]/.test(s)) pontos++;
  return pontos;
}
const NIVEIS = [
  { texto: 'Muito fraca', cor: '#B3261E' }, { texto: 'Fraca', cor: '#C8581C' },
  { texto: 'Razoável', cor: '#B98500' }, { texto: 'Boa', cor: '#4C8C3A' }, { texto: 'Forte', cor: '#2F7A57' }
];
$('#cad-senha').addEventListener('input', e => {
  const valor = e.target.value;
  const p = forcaSenha(valor);
  $('#forca-barra').style.width = valor ? ((p + 1) * 20) + '%' : '0';
  $('#forca-barra').style.background = NIVEIS[p].cor;
  $('#forca-texto').textContent = valor ? 'Força da senha: ' + NIVEIS[p].texto : 'Use 8 ou mais caracteres, com letras maiúsculas, minúsculas, números e símbolos.';
});

// Valida apenas os campos da etapa que está aparecendo
function validarEtapa(etapa) {
  limparErros(etapa);
  let valido = true;

  if (etapa.dataset.titulo === 'Tipo de conta' && !tipoConta) {
    $('#erro-tipo').textContent = 'Escolha um tipo de conta para continuar.';
    return false;
  }

  $$('input, select, textarea', etapa).forEach(input => {
    if (input.closest('[hidden]') || input.type === 'radio') return;
    const vazio = input.type === 'file' ? input.files.length === 0
               : input.type === 'checkbox' ? !input.checked
               : !input.value.trim();

    if (input.required && vazio) {
      erroCampo(input, input.type === 'checkbox' ? 'É preciso aceitar os termos para continuar.'
                     : input.type === 'file' ? 'Envie este documento.' : 'Campo obrigatório.');
      valido = false;
    } else if (input.dataset.mascara && input.value && !TAMANHO_COMPLETO[input.dataset.mascara].includes(input.value.length)) {
      erroCampo(input, 'Preencha o número completo.');
      valido = false;
    } else if (input.type === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
      erroCampo(input, 'Digite um e-mail válido.');
      valido = false;
    }
  });

  // Regras extras da etapa de senha
  const senha = $('#cad-senha', etapa);
  if (senha && senha.value) {
    if (senha.value.length < 8 || forcaSenha(senha.value) < 3) {
      erroCampo(senha, 'Senha fraca: use pelo menos 8 caracteres misturando letras, números e símbolos.');
      valido = false;
    }
    const conf = $('#cad-senha2', etapa);
    if (conf.value && conf.value !== senha.value) {
      erroCampo(conf, 'As senhas não coincidem.');
      valido = false;
    }
  }

  const primeiroErro = $('[aria-invalid="true"]', etapa);
  if (primeiroErro) primeiroErro.focus();
  return valido;
}

$('#btn-voltar').addEventListener('click', () => {
  if (etapaAtual > 0) { etapaAtual--; renderizarEtapas(); }
});

$('#form-cadastro').addEventListener('submit', evento => {
  evento.preventDefault();
  const etapas = etapasVisiveis();
  if (!validarEtapa(etapas[etapaAtual])) {
    // Etapa 1 já tem mensagem própria; nas outras mostra o aviso geral
    $('#cad-alerta').hidden = etapaAtual === 0;
    return;
  }

  if (etapaAtual < etapas.length - 1) {
    etapaAtual++;
    renderizarEtapas();
    $('#stepper').scrollIntoView({ block: 'center' });
    return;
  }

  // Última etapa: cadastro concluído (no projeto real, enviar ao servidor)
  evento.target.hidden = true;
  $('#stepper').hidden = true;
  const sucesso = $('#sucesso-cadastro');
  if (tipoConta === 'ong') {
    $('#sucesso-titulo').textContent = 'Cadastro enviado para análise';
    $('#sucesso-texto').textContent = 'Nossa equipe vai conferir os documentos da instituição. Você receberá um e-mail quando o perfil for aprovado. Enquanto isso, o status da conta aparece como "em análise".';
  } else {
    $('#sucesso-titulo').textContent = 'Conta criada!';
    $('#sucesso-texto').textContent = 'Tudo pronto. Agora é só entrar para começar a ajudar os animais da sua região.';
  }
  sucesso.hidden = false;
  sucesso.focus();
});

// Dados de exemplo (fictícios) para testar o fluxo sem digitar tudo
const EXEMPLO = {
  'pf-nome': 'Mariana Alves Costa', 'pf-cpf': '123.456.789-09', 'pf-rg': '12.345.678-9', 'pf-nasc': '1998-04-15',
  'ong-nome': 'Instituto Patas do Leste de Proteção Animal', 'ong-fantasia': 'Patas do Leste',
  'ong-cnpj': '12.345.678/0001-90', 'ong-objetivo': 'Resgate, tratamento e adoção responsável de cães e gatos.',
  'ong-site': 'patasdoleste.org.br · @patasdoleste',
  'cad-email': 'contato@exemplo.com', 'cad-tel': '(11) 98765-4321',
  'cad-cep': '08010-000', 'cad-cidade': 'São Paulo', 'cad-uf': 'SP',
  'cad-rua': 'Rua das Acácias', 'cad-num': '120', 'cad-bairro': 'São Miguel Paulista',
  'banco': '001 - Banco do Brasil', 'agencia': '1234', 'conta': '56789-0',
  'cad-senha': 'Caramelo@123', 'cad-senha2': 'Caramelo@123'
};

$('#btn-exemplo').addEventListener('click', () => {
  // Na etapa 1, escolhe "Pessoa física" se nada foi escolhido
  if (!tipoConta) { $('input[name="tipo"][value="pf"]').click(); return; }
  const etapa = etapasVisiveis()[etapaAtual];
  $$('input, select, textarea', etapa).forEach(input => {
    if (input.type === 'radio') return;
    if (input.type === 'file') {
      // Cria um arquivo falso só para simular o envio do documento
      const dt = new DataTransfer();
      dt.items.add(new File(['exemplo'], 'documento-exemplo.pdf', { type: 'application/pdf' }));
      input.files = dt.files;
    } else if (input.type === 'checkbox') {
      input.checked = true;
    } else if (EXEMPLO[input.id] !== undefined) {
      input.value = EXEMPLO[input.id];
    }
  });
  $('#cad-senha').dispatchEvent(new Event('input')); // atualiza o medidor de força
  limparErros(etapa);
  $('#cad-alerta').hidden = true;
});

renderizarEtapas();

/* =========================================================
   TELA 3: PERFIL
   ========================================================= */
// Dados fictícios (no projeto real viriam do banco de dados)
const ANIMAIS = [
  { nome: 'Caramelo', especie: 'Cão', idade: '4 anos', porte: 'Médio', sexo: 'Macho', pelagem: 'Caramelo', olhos: 'Castanhos', rga: 'SP-2024-018273', cor: 'foto-azul-1' },
  { nome: 'Mimi', especie: 'Gato', idade: '2 anos', porte: 'Pequeno', sexo: 'Fêmea', pelagem: 'Tricolor', olhos: 'Verdes', rga: 'SP-2025-004511', cor: 'foto-azul-2' },
  { nome: 'Pipoca', especie: 'Cão', idade: '8 meses', porte: 'Pequeno', sexo: 'Fêmea', pelagem: 'Branca e preta', olhos: 'Castanhos', rga: 'Não possui', cor: 'foto-azul-3' }
];
const PUBLICACOES = [
  { tipo: 'Desaparecido', titulo: 'Caramelo sumiu perto do Terminal São Miguel', data: '12/11/2026', status: ['Encontrado', 'chip-verde'] },
  { tipo: 'Perdido', titulo: 'Gato cinza encontrado na Rua Tijuco Preto', data: '20/11/2026', status: ['Ativo', 'chip-azul'] },
  { tipo: 'Adoção', titulo: 'Pipoca procura um lar', data: '25/11/2026', status: ['Em análise', 'chip-aviso'] }
];
const NOTICIAS = [
  { titulo: 'Feira de adoção de dezembro', categoria: ['Feira de adoção', 'chip-caramelo'], data: 'Sáb., 12 dez. · 9h', local: 'Praça Padre Aleixo, São Miguel' },
  { titulo: 'Castração gratuita para cães e gatos', categoria: ['Castração', 'chip-verde'], data: 'Seg., 7 dez. · 8h', local: 'Sede da ONG, Itaim Paulista' }
];
NOTICIAS.push(...lerNoticiasPublicadas().map(noticia => ({
  titulo: noticia.titulo,
  categoria: [noticia.categoria, noticia.chip],
  data: noticia.dataFormatada,
  local: noticia.local
})));

function criarTexto(tag, classe, texto) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  elemento.textContent = texto;
  return elemento;
}

const listaAnimais = $('#lista-animais');
ANIMAIS.forEach(a => {
  const artigo = document.createElement('article');
  artigo.className = 'card-animal';
  const foto = document.createElement('div');
  foto.className = 'foto ' + a.cor;
  foto.setAttribute('aria-hidden', 'true');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('ico');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', '#pata');
  svg.append(use);
  foto.append(svg);
  const info = document.createElement('div');
  info.className = 'info';
  info.append(criarTexto('h3', 'nome-animal', a.nome));
  const detalhes = document.createElement('dl');
  [['Espécie', a.especie], ['Idade', a.idade], ['Porte', a.porte], ['Sexo', a.sexo],
    ['Pelagem', a.pelagem], ['Olhos', a.olhos], ['RGA', a.rga]].forEach(([rotulo, valor]) => {
    detalhes.append(criarTexto('dt', '', rotulo), criarTexto('dd', '', valor));
  });
  info.append(detalhes);
  artigo.append(foto, info);
  listaAnimais.append(artigo);
});

const listaPublicacoes = $('#lista-pubs');
PUBLICACOES.forEach(p => {
  const item = document.createElement('li');
  const info = document.createElement('div');
  info.append(
    criarTexto('span', 'chip chip-caramelo', p.tipo),
    criarTexto('h3', 'titulo-publicacao', p.titulo),
    criarTexto('span', 'meta', 'Publicado em ' + p.data)
  );
  item.append(info, criarTexto('span', 'chip ' + p.status[1], p.status[0]));
  listaPublicacoes.append(item);
});

const listaNoticiasPerfil = $('#lista-noticias');
function renderizarNoticiaPerfil(n, primeiro = false) {
  const artigo = document.createElement('article');
  artigo.className = 'card-noticia card-noticia-simples';
  const corpo = document.createElement('div');
  corpo.className = 'corpo';
  corpo.append(
    criarTexto('span', 'chip ' + n.categoria[1], n.categoria[0]),
    criarTexto('h3', 'titulo-noticia-perfil', n.titulo),
    criarTexto('div', 'linha', '📅 ' + n.data),
    criarTexto('div', 'linha', '📍 ' + n.local)
  );
  artigo.append(corpo);
  if (primeiro) listaNoticiasPerfil.prepend(artigo);
  else listaNoticiasPerfil.append(artigo);
}
NOTICIAS.forEach(n => renderizarNoticiaPerfil(n));

// Abas acessíveis (clique e setas do teclado)
const abas = $$('.aba');
function abrirAba(aba) {
  abas.forEach(a => {
    const ativa = a === aba;
    a.setAttribute('aria-selected', ativa);
    a.tabIndex = ativa ? 0 : -1;
    $('#' + a.getAttribute('aria-controls')).hidden = !ativa;
  });
}
abas.forEach(aba => {
  aba.addEventListener('click', () => abrirAba(aba));
  aba.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const visiveis = abas.filter(a => a.offsetParent !== null);
    let i = visiveis.indexOf(aba) + (e.key === 'ArrowRight' ? 1 : -1);
    i = (i + visiveis.length) % visiveis.length;
    visiveis[i].focus();
    abrirAba(visiveis[i]);
  });
});

// Alternar visualização PF / ONG (apenas para demonstração)
$$('.alterna-modo button').forEach(b => b.addEventListener('click', () => {
  document.body.dataset.perfil = b.dataset.modo;
  $$('.alterna-modo button').forEach(x => x.setAttribute('aria-pressed', x === b));
  // Se a aba aberta sumiu, volta para "Meus dados"
  const abertaVisivel = abas.find(a => a.getAttribute('aria-selected') === 'true' && a.offsetParent !== null);
  if (!abertaVisivel) abrirAba($('#aba-dados'));
}));

// Editar / salvar dados
let editando = false;
$('#btn-editar').addEventListener('click', () => {
  editando = !editando;
  $$('#form-dados [data-editavel]').forEach(i => i.readOnly = !editando);
  $('#btn-editar').textContent = editando ? 'Salvar alterações' : 'Editar dados';
  $('#btn-editar').className = editando ? 'btn btn-primario' : 'btn btn-secundario';
  if (editando) $('#form-dados [data-editavel]:not([readonly])').focus();
  else toast('Dados atualizados com sucesso!');
});

// Alterar senha
$('#form-senha').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  limparErros(f);
  const atual = $('#s-atual'), nova = $('#s-nova'), conf = $('#s-conf');
  if (!atual.value) erroCampo(atual, 'Informe a senha atual.');
  if (nova.value.length < 8 || forcaSenha(nova.value) < 3) erroCampo(nova, 'Use 8+ caracteres com letras, números e símbolos.');
  if (conf.value !== nova.value) erroCampo(conf, 'As senhas não coincidem.');
  if ($('[aria-invalid]', f)) { $('[aria-invalid]', f).focus(); return; }
  f.reset();
  toast('Senha alterada com sucesso!');
});

$('#btn-sair').addEventListener('click', () => { toast('Você saiu da conta.'); location.hash = '#login'; });
$('#btn-excluir').addEventListener('click', () => $('#dialogo-excluir').showModal());
$('#confirmar-exclusao').addEventListener('click', () => {
  $('#dialogo-excluir').close();
  toast('Conta excluída (simulação).');
  location.hash = '#login';
});

/* =========================================================
   TELA 4: PUBLICAR NOTÍCIA
   ========================================================= */
const CATEGORIAS = {
  feira: ['Feira de adoção', 'chip-caramelo'],
  vacinacao: ['Campanha de vacinação', 'chip-azul'],
  castracao: ['Campanha de castração', 'chip-verde'],
  outros: ['Outros', 'chip-cinza']
};
let imagemCapa = null; // endereço da imagem escolhida

function formatarData(data, hora) {
  if (!data) return 'Data a definir';
  const d = new Date(data + 'T' + (hora || '00:00'));
  let texto = d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
  if (hora) texto += ' · ' + hora.replace(':', 'h');
  return texto;
}

function desenharCapa(container) {
  container.innerHTML = '';
  if (imagemCapa) {
    const img = document.createElement('img');
    img.src = imagemCapa;
    img.alt = 'Imagem de capa da notícia';
    container.appendChild(img);
  } else {
    container.innerHTML = '<svg class="ico"><use href="#pata"/></svg>';
  }
}

// Atualiza o card de pré-visualização (usa textContent para segurança)
function atualizarPrevia() {
  const cat = CATEGORIAS[$('#n-categoria').value];
  const chip = $('#previa-categoria');
  chip.textContent = cat ? cat[0] : 'Categoria';
  chip.className = 'chip ' + (cat ? cat[1] : 'chip-cinza');
  $('#previa-titulo').textContent = $('#n-titulo').value || 'Título da notícia';
  $('#previa-data').textContent = formatarData($('#n-data').value, $('#n-hora').value);
  $('#previa-local').textContent = $('#n-local').value || 'Local a definir';
  $('#previa-resumo').textContent = $('#n-resumo').value || 'O resumo da notícia aparecerá aqui.';
  $('#cont-titulo').textContent = $('#n-titulo').value.length;
  $('#cont-resumo').textContent = $('#n-resumo').value.length;
}
$$('#form-noticia input, #form-noticia select, #form-noticia textarea').forEach(el => {
  el.addEventListener('input', atualizarPrevia);
  el.addEventListener('change', atualizarPrevia);
});

// Lê a imagem escolhida e mostra na prévia
$('#n-capa').addEventListener('change', e => {
  const arquivo = e.target.files[0];
  if (!arquivo) { imagemCapa = null; desenharCapa($('#previa-capa')); return; }
  const leitor = new FileReader();
  leitor.onload = () => { imagemCapa = leitor.result; desenharCapa($('#previa-capa')); };
  leitor.onerror = () => {
    imagemCapa = null;
    desenharCapa($('#previa-capa'));
    toast('Não foi possível carregar a imagem selecionada.');
  };
  leitor.readAsDataURL(arquivo);
});

function lerRascunhoNoticia() {
  const dados = localStorage.getItem(CHAVE_RASCUNHO_NOTICIA);
  if (!dados) return null;
  const rascunho = JSON.parse(dados);
  if (!rascunho || typeof rascunho !== 'object' || Array.isArray(rascunho)) {
    throw new TypeError('O rascunho de notícia está inválido.');
  }
  return rascunho;
}

function restaurarRascunhoNoticia() {
  const rascunho = lerRascunhoNoticia();
  if (!rascunho) return;
  ['titulo', 'categoria', 'data', 'hora', 'local', 'resumo', 'texto'].forEach(campo => {
    const entrada = $('#n-' + campo);
    if (typeof rascunho[campo] === 'string') entrada.value = rascunho[campo];
  });
  imagemCapa = typeof rascunho.imagem === 'string'
    && /^data:image\/(?:jpeg|png|gif|webp);base64,/i.test(rascunho.imagem)
    ? rascunho.imagem
    : null;
  desenharCapa($('#previa-capa'));
  atualizarPrevia();
}

$('#btn-rascunho').addEventListener('click', () => {
  const rascunho = {
    titulo: $('#n-titulo').value,
    categoria: $('#n-categoria').value,
    data: $('#n-data').value,
    hora: $('#n-hora').value,
    local: $('#n-local').value,
    resumo: $('#n-resumo').value,
    texto: $('#n-texto').value,
    imagem: typeof imagemCapa === 'string' && /^data:image\/(?:jpeg|png|gif|webp);base64,/i.test(imagemCapa)
      ? imagemCapa
      : null
  };
  try {
    localStorage.setItem(CHAVE_RASCUNHO_NOTICIA, JSON.stringify(rascunho));
  } catch (erroArmazenamento) {
    console.error('Não foi possível salvar o rascunho da notícia.', erroArmazenamento);
    toast('Não foi possível salvar o rascunho. Verifique o espaço disponível no navegador.');
    return;
  }
  toast('Rascunho salvo neste navegador.');
});

$('#btn-previa').addEventListener('click', () => {
  const cat = CATEGORIAS[$('#n-categoria').value];
  $('#dp-categoria').textContent = cat ? cat[0] : 'Sem categoria';
  $('#dp-categoria').className = 'chip ' + (cat ? cat[1] : 'chip-cinza');
  $('#dp-titulo').textContent = $('#n-titulo').value || 'Título da notícia';
  $('#dp-data').textContent = formatarData($('#n-data').value, $('#n-hora').value);
  $('#dp-local').textContent = $('#n-local').value || 'Local a definir';
  $('#dp-texto').textContent = $('#n-texto').value || 'O texto completo aparecerá aqui.';
  desenharCapa($('#dp-capa'));
  $('#dialogo-previa').showModal();
});

$('#form-noticia').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  limparErros(f);
  $$('[required]', f).forEach(campo => {
    if (!campo.value.trim()) erroCampo(campo, 'Campo obrigatório.');
  });
  const erro = $('[aria-invalid]', f);
  if (erro) { erro.focus(); toast('Preencha os campos obrigatórios.'); return; }
  const categoria = CATEGORIAS[$('#n-categoria').value];
  if (!categoria) { toast('Selecione uma categoria válida.'); return; }
  const noticia = {
    id: Date.now(),
    titulo: $('#n-titulo').value.trim(),
    descricao: $('#n-resumo').value.trim(),
    texto: $('#n-texto').value.trim(),
    categoria: categoria[0].toLocaleUpperCase('pt-BR'),
    instituicao: $('#perfil-nome .so-ong').textContent.trim(),
    data: $('#n-data').value,
    dataFormatada: formatarData($('#n-data').value, $('#n-hora').value),
    local: $('#n-local').value.trim(),
    chip: categoria[1],
    icone: '🐾',
    imagem: typeof imagemCapa === 'string' && /^data:image\/(?:jpeg|png|gif|webp);base64,/i.test(imagemCapa)
      ? imagemCapa
      : null
  };
  const noticiasSalvas = lerNoticiasPublicadas();
  try {
    localStorage.setItem(CHAVE_NOTICIAS_PUBLICADAS, JSON.stringify([noticia, ...noticiasSalvas]));
    localStorage.removeItem(CHAVE_RASCUNHO_NOTICIA);
  } catch (erroArmazenamento) {
    console.error('Não foi possível salvar a notícia publicada.', erroArmazenamento);
    toast('Não foi possível publicar a notícia. Verifique o espaço disponível no navegador.');
    return;
  }
  NOTICIAS.unshift({
    titulo: noticia.titulo,
    categoria: [categoria[0], categoria[1]],
    data: noticia.dataFormatada,
    local: noticia.local
  });
  renderizarNoticiaPerfil(NOTICIAS[0], true);
  toast('Notícia publicada! Ela já aparece na Área Informativa.');
  f.reset();
  imagemCapa = null;
  desenharCapa($('#previa-capa'));
  atualizarPrevia();
});

restaurarRascunhoNoticia();
atualizarPrevia();
