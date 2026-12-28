// Calendário e relógio: o visual do Tagi no lugar das janelas do celular.
// O campo continua na página e guarda o valor no mesmo formato de antes:
// "2026-12-28" para o dia e "14:30" para a hora

// 1. Partes da página
const janelaData = document.querySelector("#janela-data");
const tituloData = document.querySelector("#titulo-data");
const atalhosData = document.querySelector("#atalhos-data");
const nomeDoMes = document.querySelector("#nome-do-mes");
const diasDoMes = document.querySelector("#dias-do-mes");
const limparData = document.querySelector("#limpar-data");
const janelaHora = document.querySelector("#janela-hora");
const tituloHora = document.querySelector("#titulo-hora");
const horaEscolhida = document.querySelector("#hora-escolhida");
const opcoesHora = document.querySelector("#opcoes-hora");
const opcoesMinuto = document.querySelector("#opcoes-minuto");
const limparHora = document.querySelector("#limpar-hora");

let campoDeTempo = null; // o campo que abriu a janela
let diaEmFoco = null;    // o dia em que o teclado está
let hora = "09";
let minuto = "00";

// O próprio navegador sabe escrever as datas em português
const escritaDoMes = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });
const escritaDoDia = new Intl.DateTimeFormat("pt-BR", { dateStyle: "full" });

// 2. Datas: do texto para Date e de volta. Mês e dia sempre com dois números
function doisNumeros(numero) {
  return String(numero).padStart(2, "0");
}

function textoParaDia(texto) {
  const [ano, mes, dia] = texto.split("-").map(Number);
  return new Date(ano, mes - 1, dia); // no Date, janeiro é o mês 0
}

function diaParaTexto(dia) {
  const ano = String(dia.getFullYear()).padStart(4, "0");
  return ano + "-" + doisNumeros(dia.getMonth() + 1) + "-" + doisNumeros(dia.getDate());
}

// 3. Guarda o valor no campo e avisa o resto do app que ele mudou
function guardarTempo(valor) {
  const mudou = campoDeTempo.value !== valor;
  campoDeTempo.value = valor;
  janelaData.close();
  janelaHora.close();
  if (mudou) {
    campoDeTempo.dispatchEvent(new Event("input", { bubbles: true }));
    campoDeTempo.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

function abrirTempo(campo) {
  campoDeTempo = campo;
  campo.focus({ preventScroll: true }); // ao fechar, o foco volta para cá
  if (campo.type === "date") {
    abrirCalendario(campo);
  } else {
    abrirRelogio(campo);
  }
}

// 4. Calendário
function abrirCalendario(campo) {
  tituloData.textContent = campo.labels[0].textContent;
  limparData.hidden = campo.required || !campo.value;
  diaEmFoco = textoParaDia(campo.value || dataDeHoje());
  mostrarAtalhos(campo.dataset.atalhos === "passado");
  janelaData.showModal();
  mostrarMes();
  posicionarJanela(janelaData, campo);
  focarDia();
}

// Para o envio, faz sentido olhar para trás. Para um lembrete, para a frente
function mostrarAtalhos(paraTras) {
  const atalhos = paraTras
    ? [["Hoje", 0], ["Ontem", -1], ["Há 7 dias", -7]]
    : [["Hoje", 0], ["Amanhã", 1], ["Em 7 dias", 7]];
  atalhosData.replaceChildren();
  atalhos.forEach(function ([texto, dias]) {
    const botao = criarElemento("button", texto);
    botao.type = "button";
    botao.addEventListener("click", function () {
      guardarTempo(dataDaquiA(dias));
    });
    atalhosData.append(botao);
  });
}

// Desenha o mês do dia em foco, uma linha por semana
function mostrarMes() {
  const ano = diaEmFoco.getFullYear();
  const mes = diaEmFoco.getMonth();
  const vazios = new Date(ano, mes, 1).getDay(); // em que dia da semana o mês começa
  const total = new Date(ano, mes + 1, 0).getDate(); // o dia 0 do mês seguinte é o último deste

  nomeDoMes.textContent = escritaDoMes.format(diaEmFoco);
  diasDoMes.replaceChildren();

  let linha = null;
  for (let posicao = 0; posicao < vazios + total; posicao++) {
    if (posicao % 7 === 0) {
      linha = document.createElement("tr");
      diasDoMes.append(linha);
    }
    const casa = document.createElement("td");
    if (posicao >= vazios) {
      casa.append(criarDia(new Date(ano, mes, posicao - vazios + 1)));
    }
    linha.append(casa);
  }
}

function criarDia(dia) {
  const texto = diaParaTexto(dia);
  const botao = criarElemento("button", dia.getDate());
  botao.type = "button";
  botao.dataset.dia = texto;
  botao.setAttribute("aria-label", escritaDoDia.format(dia));
  botao.setAttribute("aria-pressed", texto === campoDeTempo.value);
  // O Tab para em um dia só. Entre os dias, quem anda são as setas
  botao.tabIndex = texto === diaParaTexto(diaEmFoco) ? 0 : -1;
  if (texto === dataDeHoje()) {
    botao.setAttribute("aria-current", "date");
  }
  botao.addEventListener("click", function () {
    guardarTempo(texto);
  });
  return botao;
}

function focarDia() {
  diasDoMes.querySelector('[tabindex="0"]').focus();
}

// Muda de mês. Em um mês mais curto, 31 vira o último dia
function andarMes(quantos) {
  const ultimo = new Date(diaEmFoco.getFullYear(), diaEmFoco.getMonth() + quantos + 1, 0);
  const dia = Math.min(diaEmFoco.getDate(), ultimo.getDate());
  diaEmFoco = new Date(ultimo.getFullYear(), ultimo.getMonth(), dia);
  mostrarMes();
}

document.querySelector("#mes-anterior").addEventListener("click", function () {
  andarMes(-1);
});
document.querySelector("#mes-seguinte").addEventListener("click", function () {
  andarMes(1);
});

// Setas andam pelos dias, e Page Up e Page Down, pelos meses
const PASSOS_DO_TECLADO = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

diasDoMes.addEventListener("keydown", function (evento) {
  if (evento.key === "PageUp" || evento.key === "PageDown") {
    andarMes(evento.key === "PageUp" ? -1 : 1);
  } else if (PASSOS_DO_TECLADO[evento.key]) {
    diaEmFoco.setDate(diaEmFoco.getDate() + PASSOS_DO_TECLADO[evento.key]);
    mostrarMes();
  } else {
    return;
  }
  evento.preventDefault();
  focarDia();
});

// 5. Relógio: escolhe a hora, os minutos e confirma
function abrirRelogio(campo) {
  [hora, minuto] = (campo.value || "09:00").split(":");
  tituloHora.textContent = campo.labels[0].textContent;
  limparHora.hidden = campo.required || !campo.value;

  const horas = Array.from({ length: 24 }, function (_, numero) {
    return doisNumeros(numero);
  });
  const minutos = Array.from({ length: 12 }, function (_, numero) {
    return doisNumeros(numero * 5);
  });
  if (!minutos.includes(minuto)) {
    minutos.push(minuto); // um horário como 14:12, lido de um e-mail, continua na lista
    minutos.sort();
  }

  mostrarNumeros(opcoesHora, horas, hora, function (escolhida) {
    hora = escolhida;
  });
  mostrarNumeros(opcoesMinuto, minutos, minuto, function (escolhido) {
    minuto = escolhido;
  });
  horaEscolhida.textContent = hora + ":" + minuto;

  janelaHora.showModal();
  posicionarJanela(janelaHora, campo);
  opcoesHora.querySelector('[aria-pressed="true"]').focus();
}

function mostrarNumeros(lugar, numeros, atual, aoEscolher) {
  lugar.replaceChildren();
  numeros.forEach(function (numero) {
    const botao = criarElemento("button", numero);
    botao.type = "button";
    botao.setAttribute("aria-pressed", numero === atual);
    botao.tabIndex = numero === atual ? 0 : -1;
    botao.addEventListener("click", function () {
      lugar.querySelectorAll("button").forEach(function (outro) {
        outro.setAttribute("aria-pressed", outro === botao);
        outro.tabIndex = outro === botao ? 0 : -1;
      });
      aoEscolher(numero);
      horaEscolhida.textContent = hora + ":" + minuto;
    });
    lugar.append(botao);
  });
}

// As setas andam pelos números. Cada linha tem 6
function andarNumeros(evento) {
  const passos = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -6, ArrowDown: 6 };
  if (!passos[evento.key]) {
    return;
  }
  evento.preventDefault();
  const botoesDeNumero = Array.from(evento.currentTarget.children);
  const proximo = botoesDeNumero[botoesDeNumero.indexOf(document.activeElement) + passos[evento.key]];
  if (proximo) {
    proximo.focus();
  }
}

opcoesHora.addEventListener("keydown", andarNumeros);
opcoesMinuto.addEventListener("keydown", andarNumeros);
document.querySelector("#pronto-hora").addEventListener("click", function () {
  guardarTempo(hora + ":" + minuto);
});

// 6. Limpar, para os campos opcionais
[limparData, limparHora].forEach(function (botao) {
  botao.addEventListener("click", function () {
    guardarTempo("");
  });
});

// 7. Abre com toque, clique ou teclado. No computador, também dá para digitar no campo
document.addEventListener("click", function (evento) {
  const caixa = evento.target.closest(".campo-tempo");
  if (caixa) {
    abrirTempo(caixa.querySelector("input"));
  }
});

document.addEventListener("keydown", function (evento) {
  const abre = evento.key === "Enter" || evento.key === " " || evento.key === "F4" ||
    (evento.altKey && evento.key === "ArrowDown");
  if (abre && evento.target.matches(".campo-tempo input")) {
    evento.preventDefault();
    abrirTempo(evento.target);
  }
});
