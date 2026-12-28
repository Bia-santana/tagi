// Navegação: mostra uma tela por vez

// 1. Pegamos na página os botões do menu, o sino e o "?" do topo e todas as telas
const botoes = document.querySelectorAll(".menu button, #sino, #ajuda");
const telas = document.querySelectorAll(".tela");

// 2. Recebe o id de uma tela, mostra essa tela e esconde as outras
function mostrarTela(idDaTela) {
  pararVoz(); // o microfone nunca fica ligado em outra tela
  anotarNoHistorico(idDaTela); // está no historico.js
  let botaoDoMenu = idDaTela;
  telas.forEach(function (tela) {
    tela.hidden = tela.id !== idDaTela;
    // Buscar não tem botão no menu, então marca o de Vagas
    if (tela.id === idDaTela && tela.dataset.menu) {
      botaoDoMenu = tela.dataset.menu;
    }
  });

  // Marca no menu o botão da tela que está aberta
  botoes.forEach(function (botao) {
    if (botao.dataset.tela === botaoDoMenu) {
      botao.setAttribute("aria-current", "page");
    } else {
      botao.removeAttribute("aria-current");
    }
  });

  // As vagas podem ter mudado desde a última vez que a tela abriu
  if (idDaTela === "apresentacoes") {
    mostrarTextos();
  }
  if (idDaTela === "inicio") {
    mostrarInicio();
  }
  if (idDaTela === "metas") {
    mostrarMetas();
  }
  if (idDaTela === "treino") {
    atualizarRecrutador();
  }
  if (idDaTela === "alerta") {
    mostrarCombina(); // o perfil pode ter mudado
  }
  if (idDaTela === "curriculo") {
    mostrarCurriculo();
  }
  if (idDaTela === "tutorial") {
    mostrarAssuntos();
  }

  window.scrollTo(0, 0);
}

// 3. Todo botão com data-tela abre a tela ligada a ele, dentro ou fora do menu
document.querySelectorAll("[data-tela]").forEach(function (botao) {
  botao.addEventListener("click", function () {
    mostrarTela(botao.dataset.tela);
  });
});
