// Tagi: o sapinho da tela inicial pula quando alguém toca nele.
// Respirar e piscar ficam só no CSS, porque acontecem sozinhos

const tagi = document.querySelector("#tagi");

// Colocar a classe "pulando" liga a animação do pulo no CSS
tagi.addEventListener("click", function () {
  tagi.classList.add("pulando");
});

// Quando o pulo acaba, tiramos a classe para ele poder pular de novo
tagi.addEventListener("animationend", function (evento) {
  if (evento.animationName === "pular" || evento.animationName === "brilhar") {
    tagi.classList.remove("pulando");
  }
});
