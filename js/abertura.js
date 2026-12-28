// Abertura: o sapinho sai da poça, pula e vira a letra "a" do nome.
// A animação fica no CSS. Aqui decidimos quando ela aparece e quando some

const abertura = document.querySelector("#abertura");

// Sem nada salvo, é a primeira vez: depois da abertura vem a tela de entrada (js/entrada.js)
let temDadosSalvos = true;
let mostrarEntrada = false;
try {
  temDadosSalvos = localStorage.getItem("tagi") !== null;
  mostrarEntrada = !temDadosSalvos || sessionStorage.getItem("tagi-rever") === "sim";
  sessionStorage.removeItem("tagi-rever");
} catch (erro) {
  // O navegador não deixa guardar nada, então o app abre direto no Início
}

// 1. O sessionStorage dura até a aba fechar, então a abertura não se repete a cada recarga.
//    Quem ainda não tem nada salvo vê a versão completa, e os outros veem a curta
function escolherAbertura() {
  try {
    if (sessionStorage.getItem("tagi-abriu")) {
      return "nenhuma";
    }
    sessionStorage.setItem("tagi-abriu", "sim");
    return mostrarEntrada ? "completa" : "curta";
  } catch (erro) {
    return "nenhuma"; // o navegador não deixa guardar nada
  }
}

function fecharAbertura() {
  abertura.hidden = true;
  terminarEntrada(); // se a entrada estava chegando, ela vai direto para o lugar
}

// 2. Mostra a abertura. A classe "tocando" liga a animação depois que a fonte carrega
const tipoDeAbertura = escolherAbertura();
if (tipoDeAbertura !== "nenhuma") {
  abertura.classList.add(tipoDeAbertura);
  abertura.classList.toggle("com-entrada", mostrarEntrada);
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
