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
    botaoTenhoBackup.hidden = temDadosSalvos || CONFIG_FIREBASE !== null;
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

// 4. Trazer dados de outro aparelho: lê o arquivo e recarrega com os dados dele
botaoTenhoBackup.addEventListener("click", function () {
  arquivoDaEntrada.click();
});

arquivoDaEntrada.addEventListener("change", async function () {
  const arquivo = arquivoDaEntrada.files[0];
  if (!arquivo) {
    return;
  }
  if (arquivoGrande(arquivo)) {
    arquivoDaEntrada.value = "";
    erroDaEntrada.textContent = AVISO_ARQUIVO_GRANDE;
    return;
  }
  const lidos = lerBackup(await arquivo.text());
  arquivoDaEntrada.value = "";
  if (!lidos) {
    erroDaEntrada.textContent = "Este arquivo não é uma cópia do Tagi. Procure o que começa com tagi-copia.";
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

// 5. Da abertura para a entrada, com o mesmo sapinho o tempo todo: ele sai do nome,
//    pula em duas colinas e cai de volta no nome, que já foi para o lugar final
let animacoesDaEntrada = [];
let esperasDaEntrada = [];

const TEMPO_AGACHADO = 130; // em milissegundos, antes de cada pulo

function animar(elemento, quadros, duracao, espera, ritmo) {
  const animacao = elemento.animate(quadros, {
    duration: duracao,
    delay: espera || 0,
    easing: ritmo || "cubic-bezier(0.45, 0.05, 0.2, 1)",
    fill: "both",
  });
  animacoesDaEntrada.push(animacao);
}

function depoisDe(tempo, acao) {
  esperasDaEntrada.push(setTimeout(acao, tempo));
}

// Onde estão os pés do sapinho em uma caixa da tela, e a largura dele
function medirSapinho(caixa) {
  return { x: caixa.x + caixa.width * 0.45, y: caixa.y + caixa.height * 0.92, largura: caixa.width };
}

function passarParaEntrada() {
  const cena = entrada.querySelector(".cenario");
  const painel = entrada.querySelector(".painel-entrada");
  const nomeFinal = entrada.querySelector(".nome-entrada");
  const nome = abertura.querySelector(".letreiro");
  const sapinho = abertura.querySelector(".salto svg");
  const noComputador = innerWidth >= 900;

  // Mede tudo antes de mexer
  const de = nome.getBoundingClientRect();
  const para = nomeFinal.getBoundingClientRect();
  const caixaDoPainel = painel.getBoundingClientRect();
  const caixaDoSapinho = sapinho.getBoundingClientRect();
  const escala = cena.getScreenCTM(); // converte medidas do desenho em pixels da tela
  const tamanho = parseFloat(getComputedStyle(nomeFinal).fontSize) / parseFloat(getComputedStyle(nome).fontSize);
  const inicio = medirSapinho(caixaDoSapinho);
  const vaoFinal = nomeFinal.querySelector(".vao").getBoundingClientRect();
  const vaoInicial = abertura.querySelector(".vao").getBoundingClientRect();
  const fim = {
    x: vaoFinal.x + (inicio.x - vaoInicial.x) * tamanho,
    y: vaoFinal.y + (inicio.y - vaoInicial.y) * tamanho,
    largura: inicio.largura * tamanho,
  };

  function colina(x, y, largura) {
    return { x: x * escala.a + escala.e, y: y * escala.d + escala.f, largura: largura * escala.a };
  }

  abertura.classList.add("transparente");
  entrada.classList.add("chegando");
  nomeFinal.style.visibility = "hidden";

  // O cenário e o painel chegam antes do primeiro pouso
  const distancia = innerHeight - cena.getBoundingClientRect().height * 0.45;
  const deBaixo = [{ transform: "translateY(" + distancia / escala.a + "px)" }, { transform: "none" }];
  const descida = innerHeight - Math.min(caixaDoPainel.top, innerHeight * 0.55);
  animar(entrada.querySelector(".sol"), deBaixo, 900);
  animar(entrada.querySelector(".terra"), deBaixo, 680, 40);
  animar(entrada.querySelector(".nuvens"), [{ opacity: 0 }, { opacity: 1 }], 500, 500);
  animar(painel, [
    { transform: noComputador ? "translateX(100%)" : "translateY(" + descida + "px)" },
    { transform: "none" },
  ], 760, 60);
  entrada.querySelectorAll(".aos-poucos").forEach(function (parte, posicao) {
    animar(parte, [
      { opacity: 0, transform: "translateY(10px)" },
      { opacity: 1, transform: "none" },
    ], 320, 560 + posicao * 50, "ease-out");
  });

  // O nome desliza para o lugar dele, com o espaço do sapinho aberto
  animar(nome, [
    { transform: "none" },
    { transform: "translate(" + (para.x - de.x) + "px, " + (para.y - de.y) + "px) scale(" + tamanho + ")" },
  ], 800, 180);

  // O sapinho sai de dentro do nome para poder andar pela tela inteira
  sapinho.classList.add("viajante");
  sapinho.style.width = caixaDoSapinho.width + "px";
  abertura.append(sapinho);

  // No celular, ele vem do fundo para a frente. No computador, vai da frente para o fundo
  const pulos = noComputador
    ? [
        { ate: colina(108, 303, 78), altura: 0.26, tempo: 560 },
        { ate: colina(212, 263, 54), altura: 0.12, tempo: 480 },
        { ate: fim, altura: 0.24, tempo: 560 },
      ]
    : [
        { ate: colina(214, 264, 82), altura: 0.16, tempo: 560 },
        { ate: colina(88, 308, 106), altura: 0.13, tempo: 520 },
        { ate: fim, altura: 0.17, tempo: 640 },
      ];
  const total = fazerPulos(sapinho, inicio, pulos, noComputador);

  // Caiu no lugar do "a": as letras sentem o peso, e a entrada assume
  depoisDe(total - TEMPO_AGACHADO, function () {
    abertura.querySelectorAll(".letra-t, .letra-g, .letra-i").forEach(function (letra) {
      const lado = letra.matches(".letra-t") ? -1 : 1;
      animar(letra, [
        { transform: "none" },
        { transform: "translate(" + lado * 0.035 + "em, -0.1em) rotate(" + lado * 3 + "deg)", offset: 0.4 },
        { transform: "none" },
      ], 320, 0, "ease-out");
    });
  });
  depoisDe(total + 280, fecharAbertura);
}

// Junta os três pulos em uma animação só e troca a pose das pernas na hora certa
function fazerPulos(sapinho, inicio, pulos, noComputador) {
  const base = medirSapinho(sapinho.getBoundingClientRect());
  const quadros = [];
  let agora = 0;
  let de = inicio;

  // Um quadro: onde estão os pés, o tamanho, o quanto ele estica e a inclinação
  function quadro(tempo, x, y, largura, esticaX, esticaY, giro) {
    const escala = largura / base.largura;
    quadros.push({
      tempo: tempo,
      transform:
        "translate(" + (x - base.x) + "px, " + (y - base.y) + "px) rotate(" + giro + "deg) " +
        "scale(" + escala * esticaX + ", " + escala * esticaY + ")",
    });
  }

  quadro(0, de.x, de.y, de.largura, 1, 1, 0);
  pulos.forEach(function (pulo, numero) {
    const ate = pulo.ate;
    const origem = de;
    const lado = Math.sign(ate.x - origem.x) || 1;
    // A cabeça não pode sair pelo alto da tela
    const espaco = (origem.y + ate.y) / 2 - Math.max(origem.largura, ate.largura) - 6;
    const altura = Math.max(24, Math.min(innerHeight * pulo.altura, espaco));

    // Olha para onde vai, agacha, pula e pousa
    depoisDe(agora, function () {
      moverOlhos(sapinho, ate.x - origem.x, ate.y - origem.y);
    });
    agora += TEMPO_AGACHADO;
    quadro(agora, origem.x, origem.y, origem.largura, 1.16, 0.8, 0);
    depoisDe(agora, function () {
      sapinho.classList.add("no-ar");
    });
    for (let passo = 1; passo <= 14; passo++) {
      const parte = passo / 14;
      const avanco = andarDeLado(parte, numero, noComputador);
      const arco = altura * 4 * parte * (1 - parte); // zero nas pontas e máximo no meio
      const estica = Math.abs(1 - 2 * parte);
      quadro(
        agora + pulo.tempo * parte,
        origem.x + (ate.x - origem.x) * avanco,
        origem.y + (ate.y - origem.y) * parte * (parte + 1) / 2 - arco,
        origem.largura + (ate.largura - origem.largura) * parte,
        1 - 0.09 * estica,
        1 + 0.11 * estica,
        lado * 7 * Math.sin(Math.PI * parte)
      );
    }
    agora += pulo.tempo;
    depoisDe(agora, function () {
      sapinho.classList.remove("no-ar");
    });
    de = ate;
  });

  // Amassa no último pouso e volta ao normal
  depoisDe(agora, function () {
    moverOlhos(sapinho, 0, 0);
  });
  quadro(agora + TEMPO_AGACHADO * 0.35, de.x, de.y, de.largura, 1.18, 0.78, 0);
  agora += TEMPO_AGACHADO;
  quadro(agora, de.x, de.y, de.largura, 1, 1, 0);

  // offset é a posição do quadro na animação, de 0 a 1
  animar(sapinho, quadros.map(function (cada) {
    return { offset: Math.min(1, cada.tempo / agora), transform: cada.transform };
  }), agora, 0, "linear");
  return agora;
}

// No computador, ele sobe antes de ir para o lado e desce reto no fim, para não cobrir o "T"
function andarDeLado(parte, numero, noComputador) {
  if (!noComputador || numero === 1) {
    return parte;
  }
  return numero === 0 ? parte * parte : 1 - (1 - parte) * (1 - parte);
}

function moverOlhos(sapinho, x, y) {
  const distancia = Math.hypot(x, y) || 1;
  sapinho.style.setProperty("--olho-x", (x / distancia) * 8 + "px");
  sapinho.style.setProperty("--olho-y", (y / distancia) * 6 + "px");
}

// Deixa tudo no lugar final. Também roda quando a pessoa pula a abertura
function terminarEntrada() {
  esperasDaEntrada.forEach(clearTimeout);
  animacoesDaEntrada.forEach(function (animacao) {
    animacao.cancel();
  });
  esperasDaEntrada = [];
  animacoesDaEntrada = [];
  entrada.classList.remove("chegando");
  entrada.querySelector(".nome-entrada").style.visibility = "";
}

// A última letra balança quando o sapinho cai. Quando ela para, é a hora de passar para a entrada
abertura.addEventListener("animationend", function (evento) {
  const acabou = evento.animationName === "sentir-peso" && evento.target.matches(".letra-i");
  if (mostrarEntrada && acabou && !abertura.hidden) {
    passarParaEntrada();
  }
});
