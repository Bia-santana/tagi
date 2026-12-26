// Navegação: mostra uma tela por vez

// 1. Pegamos na página todos os botões do menu e todas as telas
const botoes = document.querySelectorAll(".menu button");
const telas = document.querySelectorAll(".tela");

// 2. Recebe o id de uma tela, mostra essa tela e esconde as outras
function mostrarTela(idDaTela) {
  telas.forEach(function (tela) {
    tela.hidden = tela.id !== idDaTela;
  });

  // Marca no menu o botão da tela que está aberta
  botoes.forEach(function (botao) {
    if (botao.dataset.tela === idDaTela) {
      botao.setAttribute("aria-current", "page");
    } else {
      botao.removeAttribute("aria-current");
    }
  });

  window.scrollTo(0, 0);
}

// 3. Quando alguém clica em um botão, abrimos a tela ligada a ele
botoes.forEach(function (botao) {
  botao.addEventListener("click", function () {
    mostrarTela(botao.dataset.tela);
  });
});
