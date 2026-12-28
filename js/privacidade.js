// Privacidade: apaga tudo o que o Tagi guardou neste navegador

const janelaApagar = document.querySelector("#confirmar-apagar");

function apagarTudo() {
  // Só o que está na chave do Tagi é apagado. O resto do navegador não muda
  localStorage.removeItem(CHAVE);
  location.reload(); // sem nada salvo, o app começa do zero
}

document.querySelector("#apagar-tudo").addEventListener("click", function () {
  janelaApagar.showModal();
});
document.querySelector("#nao-apagar").addEventListener("click", function () {
  janelaApagar.close();
});
document.querySelector("#sim-apagar").addEventListener("click", apagarTudo);
