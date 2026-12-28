// Início: mostra um pouco de cada parte do app em um lugar só

// 1. Partes da página que vamos usar
const saudacao = document.querySelector("#saudacao");
const quadroEnviadas = document.querySelector("#quadro-enviadas");
const semEnviadas = document.querySelector("#sem-enviadas");
const totalEnviadas = document.querySelector("#total-enviadas");
const fraseSemana = document.querySelector("#frase-semana");
const semanas = document.querySelector("#semanas");
const quadroEtapas = document.querySelector("#quadro-etapas");
const listaEtapas = document.querySelector("#lista-etapas");
const quadroProximo = document.querySelector("#quadro-proximo");
const tituloProximo = document.querySelector("#titulo-proximo");
const quandoProximo = document.querySelector("#quando-proximo");
const fraseTreino = document.querySelector("#frase-treino");

const QUANTAS_SEMANAS = 6;

// 2. Conta quantas vagas estão em uma etapa agora.
//    etapa é um texto, como "Teste"
function contarNaEtapa(etapa) {
  // O filter separa as vagas dessa etapa, e o length diz quantas são
  return dados.candidaturas.filter(function (vaga) {
    return vaga.etapa === etapa;
  }).length;
}

// 3. Em que dia começou a semana? A conta vai de segunda a domingo.
//    semanasAtras: 0 é esta semana, 1 é a passada
function comecoDaSemana(semanasAtras) {
  const diaDaSemana = new Date().getDay(); // 0 é domingo e 1 é segunda
  const diasDesdeSegunda = (diaDaSemana + 6) % 7;
  return dataDaquiA(-diasDesdeSegunda - semanasAtras * 7);
}

// Devolve uma lista com o começo e o total de cada semana, da mais antiga à atual
function contarPorSemana() {
  const lista = [];
  for (let atras = QUANTAS_SEMANAS - 1; atras >= 0; atras = atras - 1) {
    const comeco = comecoDaSemana(atras);
    const proxima = comecoDaSemana(atras - 1);
    const enviadas = dados.candidaturas.filter(function (vaga) {
      return vaga.dataEnvio >= comeco && vaga.dataEnvio < proxima;
    });
    lista.push({ comeco: comeco, total: enviadas.length });
  }
  return lista;
}

// 4. Vagas enviadas: o número grande e uma barra para cada semana
function mostrarEnviadas() {
  const total = dados.candidaturas.length;
  quadroEnviadas.hidden = total === 0;
  semEnviadas.hidden = total > 0;

  const porSemana = contarPorSemana();
  const nestaSemana = porSemana[porSemana.length - 1].total;
  // A semana com mais vagas ocupa a altura toda, e as outras se comparam a ela
  const maior = Math.max(...porSemana.map(function (semana) {
    return semana.total;
  }));

  girarNumero(totalEnviadas, total); // está no movimento.js
  fraseSemana.textContent =
    (total === 1 ? "vaga enviada" : "vagas enviadas") + ", " + nestaSemana + " nesta semana";

  semanas.replaceChildren();
  porSemana.forEach(function (semana, posicao) {
    const cheia = document.createElement("span");
    cheia.style.height = calcularPorcentagem(semana.total, maior) + "%";
    const coluna = document.createElement("span");
    coluna.className = "coluna";
    coluna.append(cheia);

    const ultima = posicao === porSemana.length - 1;
    const nome = ultima ? "Agora" : formatarData(semana.comeco).slice(0, 5); // só dia e mês
    const item = document.createElement("li");
    item.append(criarElemento("strong", semana.total), coluna, criarElemento("span", nome));
    semanas.append(item);
  });
}

// 5. Quantas vagas estão em cada etapa
function mostrarEtapas() {
  listaEtapas.replaceChildren();
  ORDEM_DAS_ETAPAS.forEach(function (etapa) {
    const item = document.createElement("li");
    item.append(criarElemento("span", etapa), criarElemento("strong", contarNaEtapa(etapa)));
    listaEtapas.append(item);
  });
  quadroEtapas.hidden = dados.candidaturas.length === 0;
}

// 6. O próximo lembrete é o primeiro da ordem que ainda não foi concluído
function mostrarProximoLembrete() {
  const hoje = dataDeHoje();
  const proximo = ordenarPorData(dados.lembretes).find(function (lembrete) {
    return !lembrete.concluido;
  });

  quadroProximo.classList.toggle("sem-lembrete", !proximo); // no celular, o CSS esconde
  if (!proximo) {
    tituloProximo.textContent = "Nada marcado";
    quandoProximo.textContent = "Anote testes, entrevistas e retornos para não esquecer.";
    return;
  }

  let dia = formatarData(proximo.data);
  if (proximo.data === hoje) {
    dia = "Hoje";
  } else if (estaAtrasado(proximo, hoje)) {
    dia = "Atrasado, era " + dia;
  }
  const vaga = buscarVaga(proximo.candidaturaId);

  tituloProximo.textContent = proximo.titulo;
  quandoProximo.textContent =
    dia + (proximo.hora ? ", às " + proximo.hora : "") + (vaga ? ". " + vaga.empresa : "");
}

// 7. O treino mostra em quantas perguntas a pessoa já foi bem
function mostrarAtalhoTreino() {
  const boas = dados.perguntas.filter(function (pergunta) {
    return pergunta.nota === "Mandei bem";
  });
  fraseTreino.textContent =
    boas.length === 0
      ? "Responda uma pergunta em até 2 minutos."
      : "Você já foi bem em " + boas.length + " de " + dados.perguntas.length + " perguntas.";
}

function mostrarInicio() {
  const nome = (dados.perfil.nome || "").trim().split(" ")[0]; // só o primeiro nome
  saudacao.textContent = nome ? "Oi, " + nome + "!" : "Sua busca por estágio, num lugar só";
  mostrarEnviadas();
  mostrarEtapas();
  mostrarParadas(); // está no semresposta.js
  mostrarProximoLembrete();
  mostrarAtalhoTreino();
  mostrarAtalhoMetas();
}

// 8. Atalho para cadastrar a primeira vaga
document.querySelector("#primeira-vaga").addEventListener("click", function () {
  mostrarTela("candidaturas");
  abrirFormulario();
});

// Quando a pessoa volta para o app em outro dia, "Hoje" precisa mudar
document.addEventListener("visibilitychange", function () {
  if (!document.hidden) {
    mostrarInicio();
  }
});

mostrarInicio();
