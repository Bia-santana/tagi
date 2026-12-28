// Privacidade: apaga tudo o que o Tagi guardou neste navegador e, para quem entrou, na conta

const janelaApagar = document.querySelector("#confirmar-apagar");
const avisoApagar = document.querySelector("#aviso-apagar");

async function apagarTudo() {
  if (conta) {
    try {
      await apagarConta();
    } catch (erro) {
      // Se a conta não foi apagada, nada muda neste aparelho, para a pessoa poder tentar de novo
      avisoApagar.textContent = explicarErro(erro);
      return;
    }
  }
  // Só o que é do Tagi é apagado. O resto do navegador não muda
  localStorage.removeItem(CHAVE);
  apagarRascunho();
  location.reload(); // sem nada salvo, o app começa do zero
}

document.querySelector("#apagar-tudo").addEventListener("click", function () {
  avisoApagar.textContent = "";
  janelaApagar.showModal();
});
document.querySelector("#nao-apagar").addEventListener("click", function () {
  janelaApagar.close();
});
document.querySelector("#sim-apagar").addEventListener("click", apagarTudo);
