// Etapa: muda a etapa da vaga direto no cartão, sem abrir o formulário

const janelaResposta = document.querySelector("#janela-resposta");
const tituloResposta = document.querySelector("#titulo-resposta");
const opcoesResposta = document.querySelector("#opcoes-resposta");

// 1. O que pode ter acontecido e para qual etapa a vaga vai
const RESPOSTAS = [
  { texto: "Tenho um teste para fazer", etapa: "Teste" },
  { texto: "Fui para a entrevista", etapa: "Entrevista" },
  { texto: "Passei na vaga", etapa: "Aprovada" },
  { texto: "Não avancei", etapa: "Não avançou" },
];

const MOTIVOS = ["Recusada", "Não passei", "Não encaixou no perfil"];

// 2. Troca a etapa e tudo o que depende dela. O retorno.js também usa
function mudarEtapa(vaga, etapa, motivo) {
  vaga.ultimaEtapa = descobrirUltimaEtapa(etapa, vaga);
  vaga.etapa = etapa;
  vaga.motivo = etapa === "Não avançou" ? motivo : "";
  vaga.novidadeEm = dataDeHoje(); // a empresa respondeu, mesmo que a etapa seja a mesma
  vaga.mensagemEm = "";
}

// 3. Cada opção da janela é um botão
function mostrarRespostas(titulo, opcoes) {
  tituloResposta.textContent = titulo;
  opcoesResposta.replaceChildren();
  opcoes.forEach(function ({ texto, aoEscolher }) {
    const botao = criarElemento("button", texto);
    botao.type = "button";
    botao.addEventListener("click", aoEscolher);
    opcoesResposta.append(botao);
  });
}

// Só mostra o que vem depois da etapa atual
function perguntarResposta(vaga, botao) {
  const posicao = ORDEM_DAS_ETAPAS.indexOf(vaga.etapa);
  const possiveis = RESPOSTAS.filter(function (resposta) {
    return resposta.etapa === "Não avançou" || ORDEM_DAS_ETAPAS.indexOf(resposta.etapa) > posicao;
  });

  mostrarRespostas("O que aconteceu?", possiveis.map(function (resposta) {
    return {
      texto: resposta.texto,
      aoEscolher: function () {
        if (resposta.etapa === "Não avançou") {
          perguntarMotivo(vaga);
        } else {
          responder(vaga, resposta.etapa, "");
        }
      },
    };
  }));
  janelaResposta.showModal();
  posicionarJanela(janelaResposta, botao); // está no escolha.js
}

function perguntarMotivo(vaga) {
  const opcoes = MOTIVOS.map(function (motivo) {
    return {
      texto: motivo,
      aoEscolher: function () {
        responder(vaga, "Não avançou", motivo);
      },
    };
  });
  opcoes.push({
    texto: "Prefiro não informar",
    aoEscolher: function () {
      responder(vaga, "Não avançou", "");
    },
  });
  mostrarRespostas("Qual foi o motivo?", opcoes);
  opcoesResposta.firstElementChild.focus();
}

// 4. Guarda a resposta, mostra o Tagi pulando e oferece desfazer
function responder(vaga, etapa, motivo) {
  const { etapa: etapaAntiga, ultimaEtapa, motivo: motivoAntigo, novidadeEm, mensagemEm } = vaga;
  janelaResposta.close();
  mudarEtapa(vaga, etapa, motivo);
  filtro.value = "Todas"; // senão a vaga poderia sumir por causa do filtro
  guardarEMostrar();
  pularParaFolha(vaga, etapaAntiga);

  oferecerDesfazer(vaga.vaga + " agora está em " + etapa + ".", function () {
    // A vaga pode ter sido editada, então procura de novo e troca só a etapa
    const atual = buscarVaga(vaga.id);
    if (atual) {
      Object.assign(atual, {
        etapa: etapaAntiga, ultimaEtapa, motivo: motivoAntigo, novidadeEm, mensagemEm,
      });
      guardarEMostrar();
    }
  });
}

// 5. O Tagi sai da folha antiga e pula até a nova
function pularParaFolha(vaga, etapaAntiga) {
  const cartao = Array.from(lista.children).find(function (item) {
    return item.dataset.id === vaga.id;
  });
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!cartao || semMovimento) {
    return; // sem movimento, ele já aparece na folha nova
  }

  const folhas = ORDEM_DAS_ETAPAS.indexOf(vaga.etapa) - ORDEM_DAS_ETAPAS.indexOf(etapaAntiga);
  const distancia = folhas * cartao.querySelector(".caminho li").offsetWidth;
  // O -50% mantém o desenho no centro da folha, como no CSS
  cartao.querySelector(".caminho img").animate(
    [
      { transform: `translate(calc(-50% - ${distancia}px), 0)` },
      { transform: `translate(calc(-50% - ${distancia / 2}px), -14px)` },
      { transform: "translate(-50%, 0)" },
    ],
    { duration: 550, easing: "ease-in-out" }
  );
}
