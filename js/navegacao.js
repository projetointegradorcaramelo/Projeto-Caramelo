(function () {
  const paginaInicial = document.body.classList.contains("pagina-inicio")
    || document.body.dataset.pagina === "inicio";
  if (paginaInicial) return;

  const cabecalho = document.querySelector("header");
  if (!cabecalho) return;

  const botaoVoltar = document.createElement("button");
  botaoVoltar.type = "button";
  botaoVoltar.className = "btn-topo botao-voltar-global";
  botaoVoltar.setAttribute("aria-label", "Voltar à página anterior");
  botaoVoltar.textContent = "←";
  botaoVoltar.addEventListener("click", function () {
    if (history.length > 1) {
      history.back();
      return;
    }
    window.location.href = "../index.html";
  });

  cabecalho.classList.add("has-global-back");
  cabecalho.prepend(botaoVoltar);
})();
