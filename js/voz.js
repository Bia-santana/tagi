// Voz: o Tagi lê a pergunta em voz alta, e a pessoa responde falando.
// Usamos duas ferramentas do próprio navegador, sem custo:
// speechSynthesis (texto vira fala) e SpeechRecognition (fala vira texto)

// 1. Partes da página que vamos usar
const vozInicio = document.querySelector("#voz-inicio");
const vozPergunta = document.querySelector("#voz-pergunta");
const vozFim = document.querySelector("#voz-fim");
const numeroVoz = document.querySelector("#numero-voz");
const textoVoz = document.querySelector("#texto-voz");
const tagiRecrutador = document.querySelector("#tagi-recrutador");
const botaoFalar = document.querySelector("#falar-resposta");
const botaoOuvir = document.querySelector("#ouvir-pergunta");
const avisoVoz = document.querySelector("#aviso-voz");
const falaParcial = document.querySelector("#fala-parcial");
const respostaVoz = document.querySelector("#resposta-voz");
const botaoProximaVoz = document.querySelector("#proxima-voz");
const tituloFimVoz = document.querySelector("#titulo-fim-voz");
const fraseFimVoz = document.querySelector("#frase-fim-voz");
const areaAvaliar = document.querySelector("#area-avaliar");
const pedidoAvaliacao = document.querySelector("#pedido-avaliacao");
const avisoAvaliacao = document.querySelector("#aviso-avaliacao");
const janelaMicrofone = document.querySelector("#aviso-microfone");

const QUANTAS_PERGUNTAS = 5;

// Alguns navegadores ainda usam o nome antigo, com webkit na frente.
// Se não existir nenhum dos dois, a pessoa responde escrevendo
const Reconhecimento = window.SpeechRecognition || window.webkitSpeechRecognition;
const temLeitura = "speechSynthesis" in window;

// O que dizer quando o microfone não funciona
const ERROS_DE_VOZ = {
  "not-allowed": "O microfone está bloqueado. Libere nas permissões do navegador ou escreva sua resposta.",
  "service-not-allowed": "O navegador não deixou usar a voz aqui. Escreva sua resposta.",
  "audio-capture": "Não encontrei um microfone. Escreva sua resposta.",
  network: "A voz precisa de internet. Confira a conexão ou escreva sua resposta.",
  "language-not-supported": "Este navegador não entende português por voz. Escreva sua resposta.",
};

// 2. A entrevista de agora. Fica só na memória e some ao fechar a página
let perguntasDaEntrevista = [];
let respostasDaEntrevista = [];

// 3. Ler em voz alta
function lerPergunta() {
  if (!temLeitura) {
    return;
  }
  speechSynthesis.cancel(); // para o que estiver sendo lido
  const fala = new SpeechSynthesisUtterance(textoVoz.textContent);
  fala.lang = "pt-BR";
  fala.addEventListener("start", function () {
    tagiRecrutador.classList.add("falando");
  });
  fala.addEventListener("end", pararAnimacaoDaFala);
  fala.addEventListener("error", pararAnimacaoDaFala);
  speechSynthesis.speak(fala);
}

function pararAnimacaoDaFala() {
  tagiRecrutador.classList.remove("falando");
}

// 4. Ouvir a resposta.
//    ouvinte é o reconhecimento ligado agora, ou null se o microfone está desligado
let ouvinte = null;
let trecho = ""; // o que foi entendido desde a última pausa
let silencios = 0; // pausas seguidas sem nenhuma palavra

function ligarMicrofone() {
  if (temLeitura) {
    speechSynthesis.cancel(); // para o microfone não ouvir o Tagi
  }
  pararAnimacaoDaFala();
  avisoVoz.textContent = "Ouvindo. Pode falar com calma.";
  botaoFalar.textContent = "Parar de ouvir";
  botaoFalar.setAttribute("aria-pressed", true);
  silencios = 0;
  ouvirTrecho();
}

// O navegador para de ouvir a cada pausa, então ouvimos um trecho por vez
function ouvirTrecho() {
  const novo = new Reconhecimento();
  ouvinte = novo;
  novo.lang = "pt-BR";
  novo.interimResults = true; // mostra o texto enquanto a pessoa fala

  novo.addEventListener("result", function (evento) {
    if (ouvinte === novo) {
      const ultimo = evento.results[evento.results.length - 1];
      trecho = ultimo[0].transcript;
      falaParcial.textContent = trecho;
    }
  });

  novo.addEventListener("error", function (evento) {
    // Ficar em silêncio não é um problema, e o "end" cuida disso
    if (ouvinte === novo && evento.error !== "no-speech") {
      desligarMicrofone(ERROS_DE_VOZ[evento.error] || "Não consegui ouvir. Tente de novo ou escreva sua resposta.");
    }
  });

  novo.addEventListener("end", function () {
    if (ouvinte !== novo) {
      return; // já foi desligado
    }
    silencios = trecho ? 0 : silencios + 1;
    guardarTrecho();

    // Em um arquivo aberto do computador, o navegador pede permissão a cada vez,
    // então lá a pessoa toca no botão para continuar
    if (silencios === 2 || location.protocol === "file:") {
      desligarMicrofone("Parei de ouvir. Toque em Responder por voz para continuar.");
    } else {
      ouvirTrecho();
    }
  });

  try {
    novo.start();
  } catch (erro) {
    desligarMicrofone("Não consegui ligar o microfone. Escreva sua resposta.");
  }
}

// Junta o trecho novo ao que já estava escrito
function guardarTrecho() {
  if (trecho) {
    respostaVoz.value = (respostaVoz.value.trim() + " " + trecho.trim()).trim();
  }
  trecho = "";
  falaParcial.textContent = "";
}

function desligarMicrofone(mensagem) {
  const antigo = ouvinte;
  ouvinte = null; // os avisos do reconhecimento antigo passam a ser ignorados
  guardarTrecho();
  if (antigo) {
    antigo.abort();
  }
  botaoFalar.textContent = "Responder por voz";
  botaoFalar.setAttribute("aria-pressed", false);
  avisoVoz.textContent = mensagem;
}

// As outras telas usam para garantir silêncio e microfone desligado
function pararVoz() {
  if (temLeitura) {
    speechSynthesis.cancel();
  }
  pararAnimacaoDaFala();
  if (ouvinte) {
    desligarMicrofone("Parei de ouvir.");
  }
}

// 5. Os passos da entrevista
function mostrarParteDaVoz(parte) {
  [vozInicio, vozPergunta, vozFim].forEach(function (item) {
    item.hidden = item !== parte;
  });
}

function comecarEntrevista() {
  // Sorteia sem repetir: cada pergunta escolhida sai da lista das que faltam
  let faltam = dados.perguntas.slice();
  perguntasDaEntrevista = [];
  respostasDaEntrevista = [];
  while (faltam.length > 0 && perguntasDaEntrevista.length < QUANTAS_PERGUNTAS) {
    const escolhida = sortearPergunta(faltam);
    perguntasDaEntrevista.push(escolhida.texto);
    faltam = faltam.filter(function (pergunta) {
      return pergunta !== escolhida;
    });
  }
  mostrarParteDaVoz(vozPergunta);
  mostrarPerguntaDaVoz();
}

// A posição da pergunta é igual a quantas já foram respondidas ou puladas
function mostrarPerguntaDaVoz() {
  const posicao = respostasDaEntrevista.length;
  const total = perguntasDaEntrevista.length;
  numeroVoz.textContent = "Pergunta " + (posicao + 1) + " de " + total;
  textoVoz.textContent = perguntasDaEntrevista[posicao];
  botaoProximaVoz.textContent = posicao === total - 1 ? "Terminar" : "Próxima pergunta";
  respostaVoz.value = "";
  avisoVoz.textContent = Reconhecimento ? "" : "Este navegador não transforma fala em texto. Escreva sua resposta.";
  textoVoz.focus();
  lerPergunta();
}

function guardarResposta(texto) {
  respostasDaEntrevista.push(texto);
  if (respostasDaEntrevista.length === perguntasDaEntrevista.length) {
    terminarEntrevista();
  } else {
    mostrarPerguntaDaVoz();
  }
}

function terminarEntrevista() {
  const respondidas = respostasDaEntrevista.filter(function (resposta) {
    return resposta;
  }).length;

  areaAvaliar.hidden = respondidas === 0;
  avisoAvaliacao.textContent = "";
  if (respondidas === 0) {
    tituloFimVoz.textContent = "Nenhuma resposta desta vez";
    fraseFimVoz.textContent = "Tudo bem. Quando quiser, tente de novo e responda só uma.";
  } else {
    chamarMosquinha(1); // 1 é a missão de treinar entrevista
    tituloFimVoz.textContent = "Entrevista concluída!";
    fraseFimVoz.textContent =
      "Você respondeu " + respondidas + " de " + perguntasDaEntrevista.length +
      " e ganhou uma mosquinha em Metas. Copie o pedido e cole na sua IA para saber o que melhorar.";
    pedidoAvaliacao.textContent = montarPedidoAvaliacao();
  }
  mostrarParteDaVoz(vozFim);
  tituloFimVoz.focus();
}

// 6. O pedido para a IA da pessoa avaliar as respostas
function montarPedidoAvaliacao() {
  const vaga = buscarVaga(vagaDoTreino.value);
  const linhas = [
    "Faça o papel de um recrutador e avalie meu treino de entrevista para " +
      (vaga ? "a vaga de " + vaga.vaga + " na " + vaga.empresa : "uma vaga de estágio") + ".",
    "",
    "Regras:",
    "- Fale em português do Brasil, de um jeito simples e educado.",
    "- Em cada resposta, diga o que foi bem e uma coisa para melhorar.",
    "- Mostre um exemplo de resposta melhor usando só o que eu contei. Não invente experiências minhas.",
    "- Posso ter respondido falando, então ignore erros de pontuação e palavras trocadas.",
    "- No fim, escolha a resposta que eu devo treinar primeiro.",
  ];
  perguntasDaEntrevista.forEach(function (pergunta, posicao) {
    const resposta = respostasDaEntrevista[posicao];
    if (resposta) {
      linhas.push("", "Pergunta: " + pergunta, "Minha resposta: " + resposta);
    }
  });
  return linhas.join("\n");
}

// 7. Liga os botões
botaoFalar.hidden = !Reconhecimento;
botaoOuvir.hidden = !temLeitura;

document.querySelector("#comecar-voz").addEventListener("click", comecarEntrevista);
document.querySelector("#outra-voz").addEventListener("click", comecarEntrevista);

botaoOuvir.addEventListener("click", function () {
  pararVoz();
  lerPergunta();
});

botaoFalar.addEventListener("click", function () {
  if (ouvinte) {
    desligarMicrofone("Confira o texto e corrija se precisar.");
  } else if (dados.avisoVoz) {
    ligarMicrofone();
  } else {
    pararVoz();
    janelaMicrofone.showModal();
  }
});

document.querySelector("#nao-microfone").addEventListener("click", function () {
  janelaMicrofone.close();
  respostaVoz.focus();
});
document.querySelector("#sim-microfone").addEventListener("click", function () {
  dados.avisoVoz = true; // já entendeu, então não perguntamos de novo
  avisoErro.hidden = salvarDados();
  janelaMicrofone.close();
  ligarMicrofone();
});

botaoProximaVoz.addEventListener("click", function () {
  pararVoz();
  const texto = respostaVoz.value.trim();
  if (!texto) {
    avisoVoz.textContent = "Responda antes de seguir, ou toque em Pular.";
    return;
  }
  guardarResposta(texto);
});

document.querySelector("#pular-voz").addEventListener("click", function () {
  pararVoz();
  guardarResposta("");
});

document.querySelector("#sair-voz").addEventListener("click", function () {
  pararVoz();
  mostrarParteDaVoz(vozInicio);
});

document.querySelector("#copiar-avaliacao").addEventListener("click", function () {
  avisarAntesDaIA(function () {
    copiar(pedidoAvaliacao, avisoAvaliacao, "Pedido copiado. Agora abra a sua IA e cole.");
  });
});

// Trocar de aba do navegador ou bloquear o celular também desliga tudo
document.addEventListener("visibilitychange", function () {
  if (document.hidden) {
    pararVoz();
  }
});
