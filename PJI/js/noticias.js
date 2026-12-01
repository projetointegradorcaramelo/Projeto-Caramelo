/* Lógica das páginas de notícias do Projeto Caramelo */

/* ============================================================
   DADOS: categorias e notícias fictícias
   ============================================================ */

const categorias = [
  "PESQUISA", "CONTRATAÇÃO", "ANÚNCIO", "COMUNICADO", "AVISO",
  "FEIRA DE ADOÇÃO", "CAMPANHA DE VACINAÇÃO", "CAMPANHA DE CASTRAÇÃO", "OUTROS"
];

/* Cada notícia: id, titulo, descricao (resumo), texto (parágrafos separados por linha em branco),
   categoria, instituicao, data (AAAA-MM-DD) e icone (emoji exibido como imagem) */
const noticias = [
  {id:1,titulo:"Campanha de conscientização incentiva a adoção responsável de animais",
   descricao:"Feira de adoção reúne dezenas de cães e gatos em busca de um lar.",
   categoria:"ANÚNCIO",instituicao:"ONG Patas Amigas",data:"2026-11-10",icone:"🐶",
   texto:"Uma campanha realizada neste mês reuniu voluntários, veterinários e famílias para falar sobre adoção responsável. Adotar um animal é um compromisso que pode durar mais de quinze anos.\n\nOs organizadores reforçam cuidados básicos: vacinação, alimentação adequada, castração e visitas regulares ao veterinário. Também é importante preparar a casa e a rotina da família antes da chegada do novo integrante.\n\nO abandono ainda é um grande problema nas cidades. A sociedade tem papel fundamental na prevenção: denunciar maus-tratos, apoiar ONGs e divulgar animais que precisam de um lar."},
  {id:2,titulo:"Projeto resgata animais abandonados em áreas de periferia",
   descricao:"Voluntários acolhem e tratam animais encontrados nas ruas.",
   categoria:"COMUNICADO",instituicao:"Instituto Vida Animal",data:"2026-11-05",icone:"🐱",
   texto:"O projeto percorre bairros da periferia para resgatar animais em situação de rua, oferecendo atendimento veterinário gratuito e encaminhamento para adoção.\n\nSegundo a equipe, muitos animais são encontrados desnutridos ou feridos. Após o tratamento, eles ficam em lares temporários até serem adotados.\n\nQuem quiser ajudar pode doar ração, medicamentos ou oferecer tempo como voluntário."},
  {id:3,titulo:"Combate aos maus-tratos: saiba como identificar e denunciar",
   descricao:"Cartilha orienta a população sobre sinais de maus-tratos.",
   categoria:"AVISO",instituicao:"Secretaria do Meio Ambiente",data:"2026-10-28",icone:"🚨",
   texto:"Uma cartilha educativa explica quais situações caracterizam maus-tratos: falta de água e alimento, abrigo inadequado, agressões e abandono.\n\nAo presenciar um caso, a orientação é registrar informações como local, data e descrição, sem se expor a riscos.\n\nA denúncia deve ser feita pelos canais oficiais do município ou da polícia ambiental."},
  {id:4,titulo:"Preservação de áreas verdes ganha novo mutirão de plantio",
   descricao:"Moradores plantam mudas nativas em parque da zona leste.",
   categoria:"COMUNICADO",instituicao:"Coletivo Verde Leste",data:"2026-10-20",icone:"🌳",
   texto:"Mais de 200 mudas de espécies nativas foram plantadas em um mutirão aberto à comunidade. A ação busca recuperar áreas degradadas e criar abrigo para a fauna local.\n\nAs árvores ajudam a reduzir a temperatura, melhorar a qualidade do ar e proteger nascentes.\n\nOs próximos mutirões serão divulgados nas redes do coletivo."},
  {id:5,titulo:"Projeto de reciclagem transforma resíduos em renda e educação",
   descricao:"Escola e cooperativa unem forças para ampliar a coleta seletiva.",
   categoria:"PESQUISA",instituicao:"Cooperativa Recicla Mais",data:"2026-10-12",icone:"♻️",
   texto:"Alunos e cooperados participam de oficinas sobre separação correta de resíduos. O material coletado é vendido e a renda é dividida entre os participantes.\n\nUma pesquisa feita com as famílias mostrou aumento no descarte correto após o início das oficinas.\n\nO projeto pretende chegar a outras escolas no próximo ano."},
  {id:6,titulo:"Vagas abertas para voluntários em abrigo de animais",
   descricao:"Abrigo busca pessoas para ajudar no cuidado diário dos animais.",
   categoria:"CONTRATAÇÃO",instituicao:"Abrigo Patinhas Felizes",data:"2026-09-30",icone:"🐕",
   texto:"O abrigo abriu inscrições para voluntários que desejam ajudar na limpeza, no passeio e na socialização dos animais.\n\nNão é necessária experiência prévia; haverá uma capacitação inicial sobre manejo e segurança.\n\nOs interessados devem comparecer ao abrigo aos sábados, pela manhã."},
  {id:7,titulo:"Cadastro e identificação por microchip ajudam a evitar abandono",
   descricao:"Campanha oferece microchipagem gratuita para cães e gatos.",
   categoria:"COMUNICADO",instituicao:"Prefeitura – Proteção Animal",data:"2026-09-15",icone:"🪪",
   texto:"A prefeitura iniciou uma campanha de identificação por microchip. O dispositivo guarda dados do tutor e facilita a devolução de animais perdidos.\n\nO procedimento é rápido, seguro e gratuito durante a campanha.\n\nTutores devem levar documento com foto e a carteira de vacinação do animal."},
  {id:8,titulo:"Palestra sobre educação ambiental reúne estudantes do ensino técnico",
   descricao:"Evento discute consumo consciente e proteção da fauna.",
   categoria:"ANÚNCIO",instituicao:"Instituto Federal – SMP",data:"2026-09-02",icone:"🎓",
   texto:"Estudantes participaram de uma palestra sobre consumo consciente, descarte de resíduos e proteção da fauna urbana.\n\nOs participantes sugeriram ações para o campus, como compostagem e coleta de pilhas.\n\nO evento faz parte das atividades de conscientização ambiental do semestre."}
];
const CHAVE_NOTICIAS_PUBLICADAS = "projetoCarameloNoticias";
const noticiasPublicadas = JSON.parse(localStorage.getItem(CHAVE_NOTICIAS_PUBLICADAS) || "[]");
if (!Array.isArray(noticiasPublicadas)) {
  throw new TypeError("O armazenamento de notícias está inválido.");
}
noticias.unshift(...noticiasPublicadas);

/* ============================================================
   NOTÍCIAS: listagem, pesquisa, filtros e notícia individual
   ============================================================ */

/* ---------- Utilidades ---------- */

/* Cria um elemento com classe e texto (textContent evita injeção de HTML) */
function criarElemento(tag, classe, texto) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto) elemento.textContent = texto;
  return elemento;
}

function ehImagemSegura(imagem) {
  return typeof imagem === "string"
    && /^data:image\/(?:jpeg|png|gif|webp);base64,/i.test(imagem);
}

function iconeNoticia(noticia) {
  return noticia.icone === "📰" ? "🐾" : noticia.icone || "🐾";
}

function preencherImagemNoticia(area, noticia) {
  area.replaceChildren();
  if (ehImagemSegura(noticia.imagem)) {
    const imagem = document.createElement("img");
    imagem.src = noticia.imagem;
    imagem.alt = `Imagem de capa: ${noticia.titulo}`;
    area.append(imagem);
  } else {
    const icone = criarElemento("span", "noticia-icone", iconeNoticia(noticia));
    icone.setAttribute("aria-hidden", "true");
    area.append(icone);
  }
}

/* "2026-11-10" -> "10/11/2026" */
function formatarData(dataIso) {
  const [ano, mes, dia] = dataIso.split("-");
  return `${dia}/${mes}/${ano}`;
}

/* ---------- Filtros ---------- */

function preencherCategorias() {
  const seletor = document.getElementById("filtro-categoria");
  categorias.forEach(function (nome) {
    seletor.add(new Option(nome, nome));
  });
}

function alternarFiltros() {
  const aberto = document.getElementById("filtros").classList.toggle("aberto");
  const botao = document.getElementById("btn-filtros");
  botao.textContent = aberto ? "Filtros ▲" : "Filtros ▼";
  botao.setAttribute("aria-expanded", aberto);
}

/* Lê os campos de pesquisa e mostra só as notícias que combinam com todos eles */
function consultar() {
  const busca = document.getElementById("campo-busca").value.toLowerCase().trim();
  const categoria = document.getElementById("filtro-categoria").value;
  const data = document.getElementById("filtro-data").value;
  const instituicao = document.getElementById("filtro-instituicao").value.toLowerCase().trim();

  const resultado = noticias.filter(function (n) {
    return n.titulo.toLowerCase().includes(busca)
      && (!categoria || n.categoria === categoria)
      && (!data || n.data === data)
      && n.instituicao.toLowerCase().includes(instituicao);
  });

  mostrarNoticias(resultado);
}

/* ---------- Listagem ---------- */

function criarCard(noticia) {
  const card = criarElemento("article", "card");

  const corpo = criarElemento("div", "card-corpo");
  corpo.append(
    criarElemento("span", "etiqueta", noticia.categoria),
    criarElemento("h3", "", noticia.titulo),
    criarElemento("p", "", noticia.descricao)
  );

  const capa = criarElemento("div", "capa");
  preencherImagemNoticia(capa, noticia);
  const abrir = criarElemento("a", "card-link", "Ler notícia ›");
  abrir.href = `noticia.html?id=${encodeURIComponent(noticia.id)}`;
  const denunciar = criarElemento("button", "btn-denuncia-publicacao", "Denunciar");
  denunciar.type = "button";
  denunciar.dataset.denunciarPublicacao = noticia.titulo;
  denunciar.setAttribute("aria-label", `Denunciar publicação: ${noticia.titulo}`);
  corpo.append(abrir, denunciar);

  card.append(capa, corpo);
  return card;
}

function mostrarNoticias(lista) {
  const area = document.getElementById("lista-noticias");
  area.replaceChildren();

  if (lista.length === 0) {
    area.append(criarElemento("p", "vazio", "Nenhuma notícia encontrada. Tente mudar os filtros."));
    return;
  }
  lista.forEach(function (noticia) { area.append(criarCard(noticia)); });
}

/* ---------- Notícia individual (noticia.html?id=N) ---------- */

/* Mostra a notícia escolhida na URL. Retorna false se ela não existir. */
function carregarNoticia() {
  const id = Number(new URLSearchParams(location.search).get("id"));
  const noticia = noticias.find(function (n) { return n.id === id; });

  if (!noticia) {
    const aviso = criarElemento("p", "vazio", "Notícia não encontrada.");
    const voltar = criarElemento("a", "btn", "Ver todas as notícias");
    voltar.href = "noticias.html";
    document.querySelector(".artigo").replaceChildren(aviso, voltar);
    return false;
  }

  document.title = `${noticia.titulo} – Projeto Caramelo`;
  document.getElementById("noticia-titulo").textContent = noticia.titulo;
  const areaImagem = document.getElementById("noticia-imagem");
  preencherImagemNoticia(areaImagem, noticia);
  const botaoDenuncia = document.getElementById("btn-denuncia");
  botaoDenuncia.dataset.denunciarPublicacao = noticia.titulo;
  botaoDenuncia.setAttribute("aria-label", `Denunciar publicação: ${noticia.titulo}`);
  document.getElementById("noticia-instituicao").textContent = noticia.instituicao;
  document.getElementById("noticia-meta").textContent =
    `${noticia.categoria} • ${formatarData(noticia.data)}`;

  const paragrafos = (noticia.texto || noticia.descricao || "").split("\n\n").map(function (texto) {
    return criarElemento("p", "", texto);
  });
  document.getElementById("noticia-texto").replaceChildren(...paragrafos);
  return true;
}

/* ============================================================
   INÍCIO: cada página chama apenas o que ela usa (veja data-pagina no <body>)
   ============================================================ */

function iniciarPaginaNoticias() {
  document.getElementById("btn-adicionar").addEventListener("click", function () {
    location.href = "perfil.html#publicar";
  });
  document.getElementById("btn-pesquisar").addEventListener("click", consultar);
  document.getElementById("btn-consultar").addEventListener("click", consultar);
  document.getElementById("btn-filtros").addEventListener("click", alternarFiltros);

  preencherCategorias();
  consultar();
}

function iniciarPaginaNoticia() {
  carregarNoticia();
}

function criarDestaqueInicio(noticia) {
  const card = criarElemento("a", "publicacao");
  card.href = `pages/noticia.html?id=${encodeURIComponent(noticia.id)}`;
  card.setAttribute("aria-label", `Abrir notícia: ${noticia.titulo}`);
  card.append(criarElemento("h2", "publicacao-titulo", noticia.titulo));

  const capa = criarElemento("div", "noticia-destaque-capa");
  preencherImagemNoticia(capa, noticia);
  card.append(capa);
  return card;
}

function iniciarPaginaInicio() {
  const area = document.getElementById("destaques-noticias");
  if (!area) return;
  area.replaceChildren();
  noticias.forEach(function (noticia) {
    area.append(criarDestaqueInicio(noticia));
  });
}

const paginaAtual = document.body.dataset.pagina;
if (paginaAtual === "inicio") iniciarPaginaInicio();
if (paginaAtual === "noticias") iniciarPaginaNoticias();
if (paginaAtual === "noticia") iniciarPaginaNoticia();
