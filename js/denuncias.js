(function () {
  const dialog = document.createElement("dialog");
  dialog.className = "modal";
  dialog.setAttribute("aria-labelledby", "titulo-denuncia-publicacao");

  const form = document.createElement("form");
  const titulo = document.createElement("h2");
  titulo.id = "titulo-denuncia-publicacao";
  titulo.textContent = "Denunciar publicação";

  const publicacao = document.createElement("p");
  publicacao.className = "publicacao-denunciada";

  const campoDescricao = document.createElement("div");
  campoDescricao.className = "campo";
  const labelDescricao = document.createElement("label");
  labelDescricao.htmlFor = "descricao-denuncia-publicacao";
  labelDescricao.textContent = "Descreva o motivo da denúncia";
  const descricao = document.createElement("textarea");
  descricao.id = "descricao-denuncia-publicacao";
  descricao.rows = 4;
  descricao.required = true;
  descricao.minLength = 10;
  campoDescricao.append(labelDescricao, descricao);

  const campoLocal = document.createElement("div");
  campoLocal.className = "campo";
  const labelLocal = document.createElement("label");
  labelLocal.htmlFor = "local-denuncia-publicacao";
  labelLocal.textContent = "Informação adicional (opcional)";
  const local = document.createElement("input");
  local.id = "local-denuncia-publicacao";
  local.type = "text";
  campoLocal.append(labelLocal, local);

  const botoes = document.createElement("div");
  botoes.className = "botoes";
  const cancelar = document.createElement("button");
  cancelar.className = "btn claro";
  cancelar.type = "button";
  cancelar.textContent = "Cancelar";
  const enviar = document.createElement("button");
  enviar.className = "btn";
  enviar.type = "submit";
  enviar.textContent = "Enviar denúncia";
  botoes.append(cancelar, enviar);
  form.append(titulo, publicacao, campoDescricao, campoLocal, botoes);

  const confirmacao = document.createElement("section");
  confirmacao.className = "confirmacao";
  confirmacao.hidden = true;
  const tituloConfirmacao = document.createElement("h2");
  tituloConfirmacao.id = "titulo-confirmacao-denuncia";
  tituloConfirmacao.textContent = "Denúncia simulada";
  const mensagemConfirmacao = document.createElement("p");
  mensagemConfirmacao.textContent =
    "Esta simulação não envia nem armazena informações. Nenhuma denúncia foi encaminhada.";
  const botoesConfirmacao = document.createElement("div");
  botoesConfirmacao.className = "botoes";
  const fechar = document.createElement("button");
  fechar.className = "btn";
  fechar.type = "button";
  fechar.textContent = "Fechar";
  botoesConfirmacao.append(fechar);
  confirmacao.append(tituloConfirmacao, mensagemConfirmacao, botoesConfirmacao);

  dialog.append(form, confirmacao);
  document.body.append(dialog);

  function fecharDialogo() {
    dialog.close();
    form.reset();
    form.hidden = false;
    confirmacao.hidden = true;
  }

  document.addEventListener("click", function (event) {
    const alvo = event.target instanceof Element
      ? event.target.closest("[data-denunciar-publicacao]")
      : null;
    if (!alvo) return;

    publicacao.textContent = `Publicação: ${alvo.dataset.denunciarPublicacao || "Sem título"}`;
    form.reset();
    form.hidden = false;
    confirmacao.hidden = true;
    dialog.setAttribute("aria-labelledby", titulo.id);
    dialog.showModal();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    form.hidden = true;
    confirmacao.hidden = false;
    dialog.setAttribute("aria-labelledby", tituloConfirmacao.id);
    fechar.focus();
  });

  cancelar.addEventListener("click", fecharDialogo);
  fechar.addEventListener("click", fecharDialogo);
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) fecharDialogo();
  });
})();
