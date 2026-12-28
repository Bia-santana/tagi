// Treino: pergunta de entrevista, cronômetro, anotações e histórias

// 1. Partes da página que vamos usar
const abasTreino = [
  { botao: document.querySelector("#aba-perguntas"), area: document.querySelector("#area-perguntas") },
  { botao: document.querySelector("#aba-historias"), area: document.querySelector("#area-historias") },
  { botao: document.querySelector("#aba-recrutador"), area: document.querySelector("#area-recrutador") },
];
const textoPergunta = document.querySelector("#texto-pergunta");
const tempo = document.querySelector("#tempo");
const barraTempo = document.querySelector("#barra-tempo");
const botaoTempo = document.querySelector("#botao-tempo");
const avisoTempo = document.querySelector("#aviso-tempo");
const campoResposta = document.querySelector("#resposta");
const areaHistoriaDaPergunta = document.querySelector("#area-historia-da-pergunta");
const historiaDaPergunta = document.querySelector("#historia-da-pergunta");
const historiaEscolhida = document.querySelector("#historia-escolhida");
const botoesNota = document.querySelectorAll("#notas button");
const avisoNota = document.querySelector("#aviso-nota");
const listaPerguntas = document.querySelector("#lista-perguntas");
const formPergunta = document.querySelector("#form-pergunta");
const formHistoria = document.querySelector("#form-historia");
const tituloFormHistoria = document.querySelector("#titulo-form-historia");
const botaoNovaHistoria = document.querySelector("#nova-historia");
const listaHistorias = document.querySelector("#lista-historias");
const semHistorias = document.querySelector("#sem-historias");
const vagaDoTreino = document.querySelector("#vaga-do-treino");
const pedidoEntrevista = document.querySelector("#pedido-entrevista");
const avisoEntrevista = document.querySelector("#aviso-entrevista");
const janelaExcluirTreino = document.querySelector("#confirmar-treino");

// 2. As perguntas que já vêm no app
const PERGUNTAS_INICIAIS = [
  "Me fale um pouco sobre você.",
  "Por que você se interessou por esta vaga?",
  "Conte um problema técnico que você resolveu.",
  "Como você organiza vários chamados ao mesmo tempo?",
  "Como explicaria algo técnico para quem não entende de tecnologia?",
  "Fale de uma vez em que você errou. O que aprendeu?",
  "Você já programou? Conte um projeto.",
  "O que você faz quando não sabe resolver algo?",
  "Como concilia estudo e estágio?",
  "Que perguntas você tem para a gente?",
];

// O recado que aparece depois de marcar como foi
const RECADOS = {
  Travei: "Tudo bem, treino é para isso. Esta pergunta volta ainda nesta rodada.",
  "Foi ok": "Boa! Na próxima, tente dar um exemplo seu.",
  "Mandei bem": "Muito bem! Guarde esse jeito de responder.",
};

const DOIS_MINUTOS = 120; // em segundos

// Na primeira vez, a lista começa com as perguntas do app
if (dados.perguntas.length === 0) {
  dados.perguntas = PERGUNTAS_INICIAIS.map(function (texto) {
    return criarPergunta(texto, false);
  });
}

function criarPergunta(texto, propria) {
  return { id: crypto.randomUUID(), texto: texto, propria: propria, resposta: "", nota: "", historiaId: "" };
}

// 3. Escolhe qual pergunta aparece agora.
//    perguntas é a lista das que ainda faltam nesta rodada
function sortearPergunta(perguntas) {
  // Math.random() dá um número de 0 até quase 1. Multiplicar pelo tamanho da
  // lista espalha esse número por ela, e Math.floor() tira a parte quebrada.
  // Com 10 perguntas, o resultado vai de 0 a 9
  const posicao = Math.floor(Math.random() * perguntas.length);
  return perguntas[posicao];
}

// 4. A rodada guarda as perguntas que ainda não apareceram.
//    Assim, nenhuma se repete antes de todas aparecerem
let rodada = [];
let perguntaAtual = null;
let jaContou = false; // cada pergunta mostrada vale uma mosquinha só

function mostrarProximaPergunta() {
  let faltam = rodada.filter(function (pergunta) {
    return pergunta !== perguntaAtual;
  });

  // Acabou a rodada: começa outra, sem repetir a pergunta que está na tela
  if (faltam.length === 0) {
    rodada = dados.perguntas.slice();
    faltam = rodada.filter(function (pergunta) {
      return pergunta !== perguntaAtual;
    });
  }

  perguntaAtual = sortearPergunta(faltam);
  rodada = rodada.filter(function (pergunta) {
    return pergunta !== perguntaAtual;
  });

  textoPergunta.textContent = perguntaAtual.texto;
  campoResposta.value = perguntaAtual.resposta;
  avisoNota.textContent = "";
  jaContou = false;
  zerarTempo();
  mostrarNota();
  mostrarHistoriaDaPergunta();
}

// 5. Cronômetro. Guardamos a hora em que ele termina, e não só uma contagem,
//    porque o navegador atrasa os intervalos quando a aba fica escondida
let segundosQueFaltam = DOIS_MINUTOS;
let horaDoFim = null;
let intervalo = null;

function mostrarTempo() {
  const minutos = Math.floor(segundosQueFaltam / 60);
  const segundos = segundosQueFaltam % 60;
  // padStart coloca um zero na frente: 5 vira "05"
  tempo.textContent = minutos + ":" + String(segundos).padStart(2, "0");
  barraTempo.style.width = (segundosQueFaltam / DOIS_MINUTOS) * 100 + "%";
}

function comecarTempo() {
  if (segundosQueFaltam === 0) {
    segundosQueFaltam = DOIS_MINUTOS;
  }
  horaDoFim = Date.now() + segundosQueFaltam * 1000;
  intervalo = setInterval(atualizarTempo, 250);
  botaoTempo.textContent = "Pausar";
  avisoTempo.textContent = "";
  mostrarTempo();
}

function atualizarTempo() {
  segundosQueFaltam = Math.max(0, Math.ceil((horaDoFim - Date.now()) / 1000));
  mostrarTempo();
  if (segundosQueFaltam === 0) {
    pararTempo("Começar de novo");
    avisoTempo.textContent = "Deu 2 minutos. Termine a frase e marque como foi.";
  }
}

function pararTempo(textoDoBotao) {
  clearInterval(intervalo);
  intervalo = null;
  botaoTempo.textContent = textoDoBotao;
}

function pausarTempo() {
  atualizarTempo();
  if (segundosQueFaltam > 0) {
    pararTempo("Continuar");
  }
}

function zerarTempo() {
  pararTempo("Começar");
  segundosQueFaltam = DOIS_MINUTOS;
  avisoTempo.textContent = "";
  mostrarTempo();
}

// 6. Marca como foi a resposta
function mostrarNota() {
  botoesNota.forEach(function (botao) {
    botao.setAttribute("aria-pressed", botao.textContent === perguntaAtual.nota);
  });
}

function marcarNota(nota) {
  if (intervalo) {
    pausarTempo();
  }
  perguntaAtual.nota = nota;

  // Quem travou treina de novo: a pergunta volta para a rodada.
  // Tiramos antes de colocar, para ela não entrar duas vezes
  rodada = rodada.filter(function (pergunta) {
    return pergunta !== perguntaAtual;
  });
  if (nota === "Travei") {
    rodada.push(perguntaAtual);
  }

  avisoNota.textContent = RECADOS[nota];
  if (!jaContou) {
    liberarCacada(1); // 1 é a missão de treinar
    jaContou = true;
    avisoNota.textContent += " Chegou uma mosquinha em Metas.";
  }
  mostrarNota();
  guardarPerguntas();
}

// 7. Lista de perguntas. Só as que a pessoa criou podem ser excluídas
function mostrarPerguntas() {
  listaPerguntas.replaceChildren();
  dados.perguntas.forEach(function (pergunta) {
    const item = document.createElement("li");
    item.append(criarElemento("span", pergunta.texto));
    if (pergunta.nota) {
      item.append(criarElemento("small", pergunta.nota));
    }
    if (pergunta.propria) {
      item.append(
        criarBotao("Excluir", pergunta.texto, function () {
          confirmarExclusao("Excluir esta pergunta?", pergunta.texto, function () {
            excluirPergunta(pergunta);
          });
        })
      );
    }
    listaPerguntas.append(item);
  });
}

function guardarPerguntas() {
  avisoErro.hidden = salvarDados();
  mostrarPerguntas();
}

function salvarPergunta(evento) {
  evento.preventDefault();
  const pergunta = criarPergunta(formPergunta.elements.texto.value.trim(), true);
  dados.perguntas.push(pergunta);
  rodada.push(pergunta); // já entra na rodada de agora
  formPergunta.reset();
  guardarPerguntas();
}

function excluirPergunta(pergunta) {
  function eOutra(item) {
    return item !== pergunta;
  }
  dados.perguntas = dados.perguntas.filter(eOutra);
  rodada = rodada.filter(eOutra);
  guardarPerguntas();
  if (perguntaAtual === pergunta) {
    mostrarProximaPergunta();
  }
}

// 8. Histórias: situações reais que ajudam a responder
let historiaEmEdicao = null;

function mostrarHistorias() {
  listaHistorias.replaceChildren();
  dados.historias.forEach(function (historia) {
    listaHistorias.append(criarCartaoHistoria(historia));
  });
  semHistorias.hidden = dados.historias.length > 0;
  mostrarHistoriaDaPergunta();
}

// As três partes de uma história, na ordem de contar
function criarPartes(historia) {
  const partes = document.createElement("dl");
  partes.append(
    criarElemento("dt", "O que aconteceu"),
    criarElemento("dd", historia.aconteceu),
    criarElemento("dt", "O que eu fiz"),
    criarElemento("dd", historia.fiz),
    criarElemento("dt", "Como terminou"),
    criarElemento("dd", historia.terminou)
  );
  return partes;
}

function criarCartaoHistoria(historia) {
  const acoes = document.createElement("div");
  acoes.className = "acoes";
  acoes.append(
    criarBotao("Editar", historia.titulo, function () {
      abrirFormHistoria(historia);
    }),
    criarBotao("Excluir", historia.titulo, function () {
      confirmarExclusao("Excluir esta história?", historia.titulo, function () {
        excluirHistoria(historia);
      });
    })
  );

  // Fechada, a história mostra só o nome e o começo
  const nome = document.createElement("span");
  nome.append(criarElemento("strong", historia.titulo), criarElemento("small", historia.aconteceu));
  const cabecalho = document.createElement("summary");
  cabecalho.append(criarIcone("balao"), nome);

  const conteudo = document.createElement("div");
  conteudo.append(criarPartes(historia), acoes);
  const parte = document.createElement("details");
  parte.append(cabecalho, conteudo);

  const cartao = document.createElement("li");
  cartao.append(parte);
  return cartao;
}

function abrirFormHistoria(historia) {
  const campos = formHistoria.elements;
  formHistoria.reset();
  historiaEmEdicao = historia || null;
  tituloFormHistoria.textContent = historia ? "Editar história" : "Nova história";
  if (historia) {
    campos.titulo.value = historia.titulo;
    campos.aconteceu.value = historia.aconteceu;
    campos.fiz.value = historia.fiz;
    campos.terminou.value = historia.terminou;
  }
  formHistoria.hidden = false;
  botaoNovaHistoria.hidden = true;
  campos.titulo.focus();
}

function fecharFormHistoria() {
  historiaEmEdicao = null;
  formHistoria.hidden = true;
  botaoNovaHistoria.hidden = false;
}

function salvarHistoria(evento) {
  evento.preventDefault();
  const campos = formHistoria.elements;
  const respostas = {
    titulo: campos.titulo.value.trim(),
    aconteceu: campos.aconteceu.value.trim(),
    fiz: campos.fiz.value.trim(),
    terminou: campos.terminou.value.trim(),
  };

  if (historiaEmEdicao) {
    Object.assign(historiaEmEdicao, respostas);
  } else {
    dados.historias.push({ id: crypto.randomUUID(), ...respostas });
  }

  fecharFormHistoria();
  guardarHistorias();
  botaoNovaHistoria.focus();
}

function excluirHistoria(historia) {
  dados.historias = dados.historias.filter(function (item) {
    return item !== historia;
  });
  if (historiaEmEdicao === historia) {
    fecharFormHistoria();
  }
  guardarHistorias();
}

function guardarHistorias() {
  avisoErro.hidden = salvarDados();
  mostrarHistorias();
}

// Na pergunta, a pessoa escolhe uma história e vê as três partes para se guiar
function mostrarHistoriaDaPergunta() {
  const escolhida = dados.historias.find(function (historia) {
    return historia.id === perguntaAtual.historiaId;
  });

  historiaDaPergunta.replaceChildren(new Option("Nenhuma", ""));
  dados.historias.forEach(function (historia) {
    historiaDaPergunta.append(new Option(historia.titulo, historia.id));
  });
  historiaDaPergunta.value = escolhida ? escolhida.id : "";
  areaHistoriaDaPergunta.hidden = dados.historias.length === 0;

  historiaEscolhida.replaceChildren();
  if (escolhida) {
    historiaEscolhida.append(criarPartes(escolhida));
  }
}

// 9. Uma janela só para confirmar as duas exclusões.
//    aoConfirmar é a função que roda se a pessoa disser que sim
let aoConfirmarExclusao = null;

function confirmarExclusao(titulo, nome, aoConfirmar) {
  document.querySelector("#titulo-excluir-treino").textContent = titulo;
  document.querySelector("#nome-treino").textContent = nome;
  aoConfirmarExclusao = aoConfirmar;
  janelaExcluirTreino.showModal();
}

// 10. Pedido para a IA da pessoa fazer o papel de recrutador
function montarPedidoEntrevista() {
  const vaga = buscarVaga(vagaDoTreino.value);
  const linhas = [
    "Faça o papel de um recrutador e me entreviste para " +
      (vaga ? "a vaga de " + vaga.vaga + " na " + vaga.empresa : "uma vaga de estágio") + ".",
    "",
    "Regras:",
    "- Fale em português do Brasil, de um jeito simples e educado.",
    "- Faça 5 perguntas, uma por vez, e espere a minha resposta antes da próxima.",
    "- Se eu não responder à pergunta, peça de novo antes de seguir.",
    "- Não responda por mim e não invente experiências minhas.",
    "- Depois da quinta resposta, diga o que foi bem, o que melhorar e dê um exemplo usando só o que eu contei.",
  ];

  // Só entra o que a pessoa preencheu no perfil
  const sobreMim = [
    ["Curso", dados.perfil.curso],
    ["Habilidades", dados.perfil.habilidades],
    ["Projeto ou experiência", dados.perfil.projeto],
  ].filter(function ([, valor]) {
    return valor;
  });
  if (sobreMim.length > 0) {
    linhas.push("", "Sobre mim:");
    sobreMim.forEach(function ([nome, valor]) {
      linhas.push("- " + nome + ": " + valor);
    });
  }

  linhas.push("", "Comece pela primeira pergunta.");
  return linhas.join("\n");
}

function mostrarPedidoEntrevista() {
  pedidoEntrevista.textContent = montarPedidoEntrevista();
  avisoEntrevista.textContent = "";
}

// As vagas e o perfil podem ter mudado, então refazemos ao abrir a tela
function atualizarRecrutador() {
  const escolhida = vagaDoTreino.value;
  preencherVagas(vagaDoTreino, "Qualquer estágio");
  vagaDoTreino.value = buscarVaga(escolhida) ? escolhida : "";
  mostrarPedidoEntrevista();
}

// 11. Mostra a área da aba escolhida e esconde as outras
function abrirAbaTreino(escolhida) {
  pararVoz();
  abasTreino.forEach(function (aba) {
    aba.area.hidden = aba !== escolhida;
    aba.botao.setAttribute("aria-pressed", aba === escolhida);
  });
}

// 12. Liga cada botão à sua função
abasTreino.forEach(function (aba) {
  aba.botao.addEventListener("click", function () {
    abrirAbaTreino(aba);
  });
});
vagaDoTreino.addEventListener("change", mostrarPedidoEntrevista);
document.querySelector("#copiar-entrevista").addEventListener("click", function () {
  avisarAntesDaIA(function () {
    copiar(pedidoEntrevista, avisoEntrevista, "Pedido copiado! Agora abra a sua IA e cole.");
  });
});
botaoTempo.addEventListener("click", function () {
  if (intervalo) {
    pausarTempo();
  } else {
    comecarTempo();
  }
});
document.querySelector("#zerar-tempo").addEventListener("click", zerarTempo);
document.querySelector("#outra-pergunta").addEventListener("click", mostrarProximaPergunta);
campoResposta.addEventListener("input", function () {
  perguntaAtual.resposta = campoResposta.value;
  avisoErro.hidden = salvarDados();
});
historiaDaPergunta.addEventListener("change", function () {
  perguntaAtual.historiaId = historiaDaPergunta.value;
  avisoErro.hidden = salvarDados();
  mostrarHistoriaDaPergunta();
});
botoesNota.forEach(function (botao) {
  botao.addEventListener("click", function () {
    marcarNota(botao.textContent);
  });
});
formPergunta.addEventListener("submit", salvarPergunta);
botaoNovaHistoria.addEventListener("click", function () {
  abrirFormHistoria();
});
formHistoria.addEventListener("submit", salvarHistoria);
document.querySelector("#cancelar-historia").addEventListener("click", fecharFormHistoria);
document.querySelector("#nao-excluir-treino").addEventListener("click", function () {
  janelaExcluirTreino.close();
});
document.querySelector("#sim-excluir-treino").addEventListener("click", function () {
  janelaExcluirTreino.close();
  aoConfirmarExclusao();
});

mostrarProximaPergunta();
mostrarPerguntas();
mostrarHistorias();
atualizarRecrutador();
