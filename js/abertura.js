// Abertura: o sapinho sai da poça, pula e vira a letra "a" do nome.
// A animação fica no CSS. Aqui decidimos quando ela aparece e quando some

const abertura = document.querySelector("#abertura");

// 1. O sessionStorage dura até a aba fechar, então a abertura não se repete a cada recarga.
//    Quem ainda não tem nada salvo vê a versão completa, e os outros veem a curta
function escolherAbertura() {
  try {
    if (sessionStorage.getItem("tagi-abriu")) {
      return "nenhuma";
    }
    sessionStorage.setItem("tagi-abriu", "sim");
    return localStorage.getItem("tagi") ? "curta" : "completa";
  } catch (erro) {
    return "nenhuma"; // o navegador não deixa guardar nada
  }
}

function fecharAbertura() {
  abertura.hidden = true;
}

// 2. Mostra a abertura. A classe "tocando" liga a animação depois que a fonte carrega
const tipoDeAbertura = escolherAbertura();
if (tipoDeAbertura !== "nenhuma") {
  abertura.classList.add(tipoDeAbertura);
  abertura.hidden = false;
  document.fonts.load("800 1em Nunito").finally(function () {
    abertura.classList.add("tocando");
  });
}

// 3. Some no fim da animação, com um toque em qualquer lugar ou com a tecla Esc
abertura.addEventListener("animationend", function (evento) {
  if (evento.target === abertura) {
    fecharAbertura();
  }
});
abertura.addEventListener("click", fecharAbertura);
document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape") {
    fecharAbertura();
  }
});
