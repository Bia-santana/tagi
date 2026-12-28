// Entrada: a primeira tela de quem ainda não usou o Tagi neste navegador.
// Não tem conta nem senha. O nome fica no perfil, junto com os outros dados

// 1. Partes da página
const entrada = document.querySelector("#entrada");
const partesDaEntrada = entrada.querySelectorAll("[data-parte]");
const formEntrada = document.querySelector("#form-entrada");
const botaoTenhoBackup = document.querySelector("#tenho-backup");
const arquivoDaEntrada = document.querySelector("#arquivo-entrada");
const erroDaEntrada = document.querySelector("#erro-entrada");

// 2. Mostra uma parte do painel: "comeco" ou "privacidade"
function mostrarParteDaEntrada(nome) {
  partesDaEntrada.forEach(function (parte) {
    parte.hidden = parte.dataset.parte !== nome;
  });
}

// Com inert, o teclado e o leitor de tela não entram no que está atrás
function travarResto(travado) {
  document.querySelectorAll("body > header, body > nav, body > main").forEach(function (parte) {
    parte.inert = travado;
  });
}

if (mostrarEntrada) {
  entrada.hidden = false;
  document.addEventListener("DOMContentLoaded", function () {
    travarResto(true);
    formEntrada.elements.nome.value = dados.perfil.nome || "";
    // Ao rever a abertura, já existem dados. O backup, então, fica só no Início, que confirma antes
    botaoTenhoBackup.hidden = temDadosSalvos;
  });
}

// 3. Começar: guarda o nome e abre o Início
formEntrada.addEventListener("submit", function (evento) {
  evento.preventDefault();
  dados.perfil.nome = formEntrada.elements.nome.value.trim();
  avisoErro.hidden = salvarDados();
  mostrarPerfil();
  entrada.hidden = true;
  travarResto(false);
  mostrarTela("inicio");
});

// 4. Já tenho um backup: lê o arquivo e recarrega com os dados dele
botaoTenhoBackup.addEventListener("click", function () {
  arquivoDaEntrada.click();
});

arquivoDaEntrada.addEventListener("change", async function () {
  const arquivo = arquivoDaEntrada.files[0];
  if (!arquivo) {
    return;
  }
  const lidos = lerBackup(await arquivo.text());
  arquivoDaEntrada.value = "";
  if (!lidos) {
    erroDaEntrada.textContent = "Este arquivo não é um backup do Tagi. Escolha outro.";
    return;
  }
  Object.assign(dados, lidos);
  if (salvarDados()) {
    location.reload();
  } else {
    erroDaEntrada.textContent = "Não consegui salvar neste navegador.";
  }
});

document.querySelector("#ver-privacidade").addEventListener("click", function () {
  mostrarParteDaEntrada("privacidade");
  document.querySelector("#entendi-privacidade").focus();
});
document.querySelector("#entendi-privacidade").addEventListener("click", function () {
  mostrarParteDaEntrada("comeco");
  document.querySelector("#ver-privacidade").focus();
});

// 5. Da abertura para a entrada, com um sapinho só: ele pula do nome para o caminho,
//    um "a" entra no lugar dele, e o sol, as colinas e o painel sobem
let animacoesDaEntrada = [];
let esperaDoPulo = null;

function animar(elemento, quadros, duracao, espera, ritmo) {
  const animacao = elemento.animate(quadros, {
    duration: duracao,
    delay: espera || 0,
    easing: ritmo || "cubic-bezier(0.45, 0.05, 0.2, 1)",
    fill: "both",
  });
  animacoesDaEntrada.push(animacao);
}

function passarParaEntrada() {
  const cena = entrada.querySelector(".cenario");
  const painel = entrada.querySelector(".painel-entrada");
  const nomeFinal = entrada.querySelector(".nome-entrada");
  const sapinho = entrada.querySelector(".caminhante");
  const nome = abertura.querySelector(".letreiro");
  const vao = abertura.querySelector(".vao");
  const salto = abertura.querySelector(".salto");
  const noComputador = innerWidth >= 900;

  // Mede tudo antes de mexer
  const de = nome.getBoundingClientRect();
  const para = nomeFinal.getBoundingClientRect();
  const letra = salto.getBoundingClientRect();
  const escala = cena.getScreenCTM(); // converte pixels da tela em medidas do desenho
  const distancia = innerHeight - cena.getBoundingClientRect().height * 0.45;
  const deBaixo = [{ transform: "translateY(" + distancia / escala.a + "px)" }, { transform: "none" }];

  const a = document.createElement("span");
  a.className = "a-de-letra";
  a.textContent = "a";
  vao.append(a);
  const tamanho = parseFloat(getComputedStyle(nomeFinal).fontSize) / parseFloat(getComputedStyle(nome).fontSize);
  const aproxima = a.offsetWidth - vao.offsetWidth; // o "a" é mais estreito que o sapinho

  abertura.classList.add("transparente");
  entrada.classList.add("chegando");
  nomeFinal.style.visibility = "hidden";
  sapinho.style.visibility = "hidden";

  // O sapinho abaixa para pegar impulso, e o cenário começa a subir
  animar(salto.firstElementChild, [{ transform: "none" }, { transform: "scale(1.16, 0.8)" }], 170);
  animar(entrada.querySelector(".sol"), deBaixo, 1050);
  animar(entrada.querySelector(".terra"), deBaixo, 950, 130);
  animar(entrada.querySelector(".nuvens"), [{ opacity: 0 }, { opacity: 1 }], 500, 650);
  animar(painel, [
    { transform: noComputador ? "translateX(100%)" : "translateY(" + distancia + "px)" },
    { transform: "none" },
  ], 950, 130);

  // O nome desliza para o lugar dele, já com o "a" de letra
  animar(nome, [
    { transform: "none" },
    { transform: "translate(" + (para.x - de.x) + "px, " + (para.y - de.y) + "px) scale(" + tamanho + ")" },
  ], 900, 200);
  animar(a, [{ transform: "scale(0)" }, { transform: "scale(1.1)", offset: 0.7 }, { transform: "none" }], 320, 260, "ease-out");
  abertura.querySelectorAll(".letra-g, .letra-i").forEach(function (outra) {
    animar(outra, [{ transform: "none" }, { transform: "translateX(" + aproxima + "px)" }], 360, 260);
  });

  // O formulário aparece por último, uma parte de cada vez
  entrada.querySelectorAll(".aos-poucos").forEach(function (parte, posicao) {
    animar(parte, [
      { opacity: 0, transform: "translateY(10px)" },
      { opacity: 1, transform: "none" },
    ], 320, 850 + posicao * 70, "ease-out");
  });

  esperaDoPulo = setTimeout(function () {
    salto.style.visibility = "hidden";
    sapinho.style.visibility = "";
    animar(sapinho, quadrosDoPulo(letra, escala, noComputador), 1100, 0, "linear");

    esperaDoPulo = setTimeout(function () {
      nomeFinal.style.visibility = "";
      abertura.hidden = true; // o nome já chegou, e o formulário pode ser usado
      esperaDoPulo = setTimeout(terminarEntrada, 420);
    }, 960);
  }, 170);
}

// O caminho do pulo: começa no lugar e no tamanho da letra e termina na cena.
// 146 e 362 são os pés do sapinho no desenho, e 108 é a altura dele
function quadrosDoPulo(letra, escala, noComputador) {
  const x = (letra.x + letra.width * 0.43 - escala.e) / escala.a - 146;
  const y = (letra.y + letra.height * 0.93 - escala.f) / escala.d - 362;
  const tamanho = (letra.height * 0.86) / escala.d / 108;
  const altura = (innerHeight * (noComputador ? 0.36 : 0.14)) / escala.d;
  const quadros = [];

  for (let passo = 0; passo <= 20; passo++) {
    const tempo = passo / 20;
    const suave = tempo * tempo * (3 - 2 * tempo); // devagar no começo e no fim
    const avanco = noComputador ? suave : (suave + tempo) / 2;
    const arco = altura * 4 * tempo * (1 - tempo); // zero nas pontas e máximo no meio
    const estica = Math.abs(1 - 2 * tempo);
    const atual = tamanho + (1 - tamanho) * avanco;
    quadros.push({
      offset: tempo * 0.8,
      transform:
        "translate(" + x * (1 - avanco) + "px, " + (y * (1 - avanco) - arco) + "px) " +
        "scale(" + atual * (1 - 0.07 * estica) + ", " + atual * (1 + 0.08 * estica) + ")",
    });
  }

  // Cai, amassa e volta
  quadros.push(
    { offset: 0.87, transform: "scale(1.14, 0.82)" },
    { offset: 0.94, transform: "scale(0.96, 1.05)" },
    { offset: 1, transform: "none" }
  );
  return quadros;
}

// Deixa tudo no lugar final. Também roda quando a pessoa pula a abertura
function terminarEntrada() {
  clearTimeout(esperaDoPulo);
  animacoesDaEntrada.forEach(function (animacao) {
    animacao.cancel();
  });
  animacoesDaEntrada = [];
  entrada.classList.remove("chegando");
  entrada.querySelector(".nome-entrada").style.visibility = "";
  entrada.querySelector(".caminhante").style.visibility = "";
}

// A última letra balança quando o sapinho cai. Quando ela para, é a hora de passar para a entrada
abertura.addEventListener("animationend", function (evento) {
  const acabou = evento.animationName === "sentir-peso" && evento.target.matches(".letra-i");
  if (mostrarEntrada && acabou && !abertura.hidden) {
    passarParaEntrada();
  }
});
