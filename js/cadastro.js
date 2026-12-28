// Cadastro: o sapinho acompanha o formulário da vaga e comemora quando ela é salva

const formDaVaga = document.querySelector("#form-vaga");
const ajudante = document.querySelector("#ajudante");
const botaoSalvarVaga = document.querySelector("#salvar-vaga");

// Fica true enquanto o botão mostra "Vaga salva"
let comemorando = false;

// 1. Move os olhos na direção do campo. O CSS lê --olho-x e --olho-y
function olharPara(campo) {
  const rosto = ajudante.getBoundingClientRect();
  const lugar = campo.getBoundingClientRect();
  const x = lugar.left + lugar.width / 2 - (rosto.left + rosto.width / 2);
  const y = lugar.top + lugar.height / 2 - (rosto.top + rosto.height / 2);
  const distancia = Math.hypot(x, y) || 1; // Math.hypot dá a distância em linha reta

  // Dividir pela distância deixa só a direção. O 7 é o quanto a pupila anda
  ajudante.style.setProperty("--olho-x", (x / distancia) * 7 + "px");
  ajudante.style.setProperty("--olho-y", (y / distancia) * 7 + "px");
}

formDaVaga.addEventListener("focusin", function (evento) {
  if (evento.target.matches("input, select, textarea")) {
    olharPara(evento.target);
  }
});

formDaVaga.addEventListener("focusout", function () {
  ajudante.style.removeProperty("--olho-x");
  ajudante.style.removeProperty("--olho-y");
});

// 2. O botão vira "Vaga salva" e o sapinho pula.
//    A Promise termina depois de 750 milissegundos, e aí o formulário pode fechar
function comemorarVagaSalva() {
  comemorando = true;
  formDaVaga.classList.add("salva");
  botaoSalvarVaga.textContent = "Vaga salva";

  return new Promise(function (terminar) {
    setTimeout(function () {
      comemorando = false;
      formDaVaga.classList.remove("salva");
      botaoSalvarVaga.textContent = "Salvar vaga";
      terminar();
    }, 750);
  });
}
