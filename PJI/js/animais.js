const CHAVE_PUBLICACAO_ANIMAL = "projetoCarameloAnimal";

const animaisDemonstracao = [
  {
    id: "caramelo-exemplo",
    nome: "Caramelo",
    tipo: "desaparecido",
    especie: "Cão",
    porte: "Médio",
    cor: "Caramelo",
    local: "São Miguel Paulista, São Paulo",
    data: "2026-11-24",
    descricao: "Desapareceu perto de casa e estava usando uma coleira azul.",
    icone: "🐕",
    origem: "Exemplo"
  },
  {
    id: "nina-exemplo",
    nome: "Nina",
    tipo: "perdido",
    especie: "Gata",
    porte: "Pequeno",
    cor: "Branca e cinza",
    local: "Itaquera, São Paulo",
    data: "2026-11-27",
    descricao: "Gata encontrada próxima à estação. A família responsável pode reconhecê-la por uma mancha na pata.",
    icone: "🐈",
    origem: "Exemplo"
  },
  {
    id: "mel-exemplo",
    nome: "Mel",
    tipo: "adocao",
    especie: "Cão",
    porte: "Pequeno",
    cor: "Dourada",
    local: "Penha, São Paulo",
    data: "2026-11-29",
    descricao: "Procura uma família responsável. É tranquila e está acostumada a passeios.",
    icone: "🐶",
    origem: "Exemplo"
  },
  {
    id: "toby-exemplo",
    nome: "Toby",
    tipo: "adocao",
    especie: "Gato",
    porte: "Pequeno",
    cor: "Preto e branco",
    local: "Vila Matilde, São Paulo",
    data: "2026-11-30",
    descricao: "Gato sociável disponível para adoção responsável.",
    icone: "🐈‍⬛",
    origem: "Exemplo"
  }
];

function lerAnimalPublicado() {
  const dados = localStorage.getItem(CHAVE_PUBLICACAO_ANIMAL);
  if (!dados) return null;

  const animal = JSON.parse(dados);
  if (!animal || typeof animal !== "object" || Array.isArray(animal)) {
    throw new TypeError("A publicação salva de animal está inválida.");
  }

  const icones = { "Cão": "🐕", "Gato": "🐈" };
  return {
    ...animal,
    id: "publicado",
    icone: icones[animal.especie] || "🐾",
    origem: "Publicado por você"
  };
}

const animalPublicado = lerAnimalPublicado();
const animaisDisponiveis = animalPublicado
  ? [animalPublicado, ...animaisDemonstracao]
  : animaisDemonstracao;

function nomeSituacaoAnimal(tipo) {
  const situacoes = {
    desaparecido: "Desaparecido",
    perdido: "Perdido/encontrado",
    adocao: "Para adoção"
  };
  return situacoes[tipo] || "Situação não informada";
}

function formatarDataAnimal(data) {
  if (typeof data !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return "Não informada";
  }
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function imagemAnimalSegura(imagem) {
  return typeof imagem === "string"
    && /^data:image\/(?:jpeg|png|gif|webp);base64,/i.test(imagem);
}

function criarImagemAnimal(animal, classe) {
  const area = document.createElement("div");
  area.className = classe;

  if (imagemAnimalSegura(animal.foto)) {
    const imagem = document.createElement("img");
    imagem.src = animal.foto;
    imagem.alt = `Foto de ${animal.nome || "animal"}`;
    area.append(imagem);
  } else {
    const icone = document.createElement("span");
    icone.className = "animal-emoji";
    icone.setAttribute("aria-hidden", "true");
    icone.textContent = animal.icone || "🐾";
    area.append(icone);
  }

  return area;
}

function criarDestaqueAnimal(animal) {
  const card = document.createElement("a");
  card.className = "publicacao animal-destaque";
  card.href = `pages/animal.html?id=${encodeURIComponent(animal.id)}`;
  card.setAttribute(
    "aria-label",
    `Abrir publicação de ${animal.nome || "animal"}: ${nomeSituacaoAnimal(animal.tipo)}`
  );

  const titulo = document.createElement("h2");
  titulo.className = "publicacao-titulo";
  titulo.textContent = `${animal.nome || "Animal"} · ${nomeSituacaoAnimal(animal.tipo)}`;

  const capa = criarImagemAnimal(animal, "animal-capa");
  const origem = document.createElement("span");
  origem.className = "animal-destaque-origem";
  origem.textContent = animal.origem || "Exemplo";
  capa.append(origem);

  card.append(titulo, capa);
  return card;
}

function iniciarDestaquesAnimais() {
  const area = document.getElementById("destaques-animais");
  if (!area) return;
  area.replaceChildren();
  animaisDisponiveis.forEach(function (animal) {
    area.append(criarDestaqueAnimal(animal));
  });
}

function criarCardAnimal(animal) {
  const card = document.createElement("article");
  card.className = "card animal-card";

  const corpo = document.createElement("div");
  corpo.className = "card-corpo";

  const etiqueta = document.createElement("span");
  etiqueta.className = `etiqueta situacao-${animal.tipo}`;
  etiqueta.textContent = nomeSituacaoAnimal(animal.tipo);

  const titulo = document.createElement("h3");
  titulo.textContent = animal.nome || "Animal";

  const descricao = document.createElement("p");
  descricao.textContent = animal.descricao || "Sem descrição informada.";

  const local = document.createElement("span");
  local.className = "animal-local";
  local.textContent = `${animal.especie || "Animal"} · ${animal.local || "Local não informado"}`;

  const origem = document.createElement("span");
  origem.className = "animal-origem";
  origem.textContent = animal.origem || "Exemplo";

  const acao = document.createElement("a");
  acao.className = "card-link";
  acao.href = `animal.html?id=${encodeURIComponent(animal.id)}`;
  acao.textContent = "Ver publicação ›";

  const denunciar = document.createElement("button");
  denunciar.className = "btn-denuncia-publicacao";
  denunciar.type = "button";
  denunciar.textContent = "Denunciar";
  denunciar.dataset.denunciarPublicacao =
    `${animal.nome || "Animal"} · ${nomeSituacaoAnimal(animal.tipo)}`;
  denunciar.setAttribute(
    "aria-label",
    `Denunciar publicação de ${animal.nome || "animal"}`
  );

  corpo.append(etiqueta, titulo, descricao, local, origem, acao, denunciar);
  card.append(criarImagemAnimal(animal, "capa"), corpo);
  return card;
}

function iniciarListaAnimais() {
  const area = document.getElementById("lista-animais");
  const busca = document.getElementById("busca-animal");
  const botoesFiltro = Array.from(document.querySelectorAll(".filtro-animal"));
  let filtroAtual = "todos";

  function renderizarLista() {
    const termo = busca.value.trim().toLocaleLowerCase("pt-BR");
    const resultado = animaisDisponiveis.filter(function (animal) {
      const texto = [
        animal.nome,
        animal.especie,
        animal.local,
        animal.descricao,
        nomeSituacaoAnimal(animal.tipo)
      ].join(" ").toLocaleLowerCase("pt-BR");
      return (filtroAtual === "todos" || animal.tipo === filtroAtual)
        && texto.includes(termo);
    });

    area.replaceChildren();
    if (resultado.length === 0) {
      const vazio = document.createElement("p");
      vazio.className = "vazio";
      vazio.textContent = "Nenhum animal encontrado para esse filtro.";
      area.append(vazio);
      return;
    }

    resultado.forEach(function (animal) {
      area.append(criarCardAnimal(animal));
    });
  }

  busca.addEventListener("input", renderizarLista);
  botoesFiltro.forEach(function (botao) {
    botao.addEventListener("click", function () {
      filtroAtual = botao.dataset.filtro;
      botoesFiltro.forEach(function (outroBotao) {
        outroBotao.setAttribute("aria-pressed", String(outroBotao === botao));
      });
      renderizarLista();
    });
  });
  renderizarLista();
}

function iniciarDetalheAnimal() {
  const idSolicitado = new URLSearchParams(location.search).get("id");
  const animal = idSolicitado
    ? animaisDisponiveis.find(function (item) { return item.id === idSolicitado; })
    : (animalPublicado || animaisDemonstracao[0]);

  if (!animal) {
    const cartao = document.querySelector(".pagina-animal .cartao");
    const titulo = document.createElement("h1");
    titulo.textContent = "Publicação não encontrada";
    const mensagem = document.createElement("p");
    mensagem.textContent = "Esse animal não está mais disponível nesta lista.";
    const voltar = document.createElement("a");
    voltar.className = "btn btn-primario";
    voltar.href = "animais.html";
    voltar.textContent = "Ver todos os animais";
    cartao.replaceChildren(titulo, mensagem, voltar);
    return;
  }

  document.title = `${animal.nome || "Animal"} · Projeto Caramelo`;
  document.getElementById("tipo-animal").textContent = nomeSituacaoAnimal(animal.tipo);
  const classesSituacao = {
    desaparecido: "chip-desaparecido",
    perdido: "chip-ativo",
    adocao: "chip-adocao"
  };
  document.getElementById("tipo-animal").className =
    `chip ${classesSituacao[animal.tipo] || "chip-ativo"}`;
  document.getElementById("nome-animal").textContent = animal.nome || "Animal";
  document.getElementById("origem-animal").textContent = animal.origem || "Exemplo";
  document.getElementById("especie-animal").textContent = animal.especie || "Não informada";
  document.getElementById("porte-animal").textContent = animal.porte || "Não informado";
  document.getElementById("cor-animal").textContent = animal.cor || "Não informada";
  document.getElementById("local-animal").textContent = animal.local || "Não informado";
  document.getElementById("data-animal").textContent = formatarDataAnimal(animal.data);
  document.getElementById("descricao-animal").textContent =
    animal.descricao || "Sem descrição informada.";

  const foto = document.querySelector(".animal .foto");
  foto.replaceChildren(criarImagemAnimal(animal, "animal-foto-conteudo"));
  foto.setAttribute("aria-label", `Imagem de ${animal.nome || "animal"}`);

  const telefone = typeof animal.contato === "string" ? animal.contato : "";
  const contato = document.getElementById("contato-animal");
  const contatoAusente = document.getElementById("contato-ausente");
  const botaoDenuncia = document.getElementById("btn-denuncia-animal");
  botaoDenuncia.dataset.denunciarPublicacao =
    `${animal.nome || "Animal"} · ${nomeSituacaoAnimal(animal.tipo)}`;
  botaoDenuncia.setAttribute(
    "aria-label",
    `Denunciar publicação de ${animal.nome || "animal"}`
  );

  if (telefone.replace(/\D/g, "").length >= 8) {
    contato.href = `tel:${telefone.replace(/\D/g, "")}`;
    contato.textContent = `Ligar: ${telefone}`;
    contato.hidden = false;
    contatoAusente.hidden = true;
  } else {
    contato.hidden = true;
    contatoAusente.hidden = false;
  }
}

const paginaAnimaisAtual = document.body.dataset.pagina;
if (paginaAnimaisAtual === "inicio") iniciarDestaquesAnimais();
if (paginaAnimaisAtual === "animais") iniciarListaAnimais();
if (paginaAnimaisAtual === "animal") iniciarDetalheAnimal();
