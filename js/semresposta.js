// Sem resposta: descobre quais vagas estão paradas e ajuda a pedir um retorno

// 1. Partes da página que vamos usar
const quadroParadas = document.querySelector("#quadro-paradas");
const listaParadas = document.querySelector("#lista-paradas");
const maisParadas = document.querySelector("#mais-paradas");
const areaRetorno = document.querySelector("#area-retorno");
const fraseRetorno = document.querySelector("#frase-retorno");
const linkRetorno = document.querySelector("#link-retorno");
const avisoRetorno = document.querySelector("#aviso-retorno");

const DIAS_PARA_AVISAR = 7;
const DIAS_PARA_SEGUIR = 30; // depois disso, talvez seja melhor focar em outras vagas
const PARADAS_NO_INICIO = 3; // as outras aparecem na tela de vagas

// 2. Quantos dias existem entre duas datas, como "2027-01-10"
function contarDias(comeco, fim) {
  const umDia = 24 * 60 * 60 * 1000; // em milissegundos
  return Math.round((new Date(fim) - new Date(comeco)) / umDia);
}

// 3. Há quantos dias a vaga está sem novidade? Devolve null quando não dá para dizer.
//    Conta desde a última coisa que aconteceu: o envio, a mudança de etapa ou a sua mensagem
function diasSemNovidade(vaga) {
  const esperando = ["Enviada", "Teste", "Entrevista"].includes(vaga.etapa);
  if (!esperando) {
    return null;
  }
  // Vagas antigas não guardavam o dia em que mudaram de etapa
  if (vaga.etapa !== "Enviada" && !vaga.novidadeEm && !vaga.mensagemEm) {
    return null;
  }

  // Datas neste formato ficam em ordem como texto, então a última é a mais recente
  const datas = [vaga.dataEnvio, vaga.novidadeEm || "", vaga.mensagemEm || ""].sort();
  return contarDias(datas[2], dataDeHoje());
}

// Um teste ou uma entrevista marcada quer dizer que a vaga não está parada
function temAlgoMarcado(vaga) {
  return dados.lembretes.some(function (lembrete) {
    return lembrete.candidaturaId === vaga.id && !lembrete.concluido && lembrete.data >= dataDeHoje();
  });
}

function estaSemResposta(vaga) {
  const dias = diasSemNovidade(vaga);
  return dias !== null && dias >= DIAS_PARA_AVISAR && !temAlgoMarcado(vaga);
}

// As paradas há mais tempo aparecem primeiro
function buscarParadas() {
  return dados.candidaturas.filter(estaSemResposta).sort(function (a, b) {
    return diasSemNovidade(b) - diasSemNovidade(a);
  });
}

// 4. O quadro do Início
function mostrarParadas() {
  const paradas = buscarParadas();
  quadroParadas.hidden = paradas.length === 0;

  listaParadas.replaceChildren();
  paradas.slice(0, PARADAS_NO_INICIO).forEach(function (vaga) {
    const sobre = document.createElement("div");
    sobre.append(
      criarElemento("strong", vaga.empresa),
      criarElemento("span", vaga.vaga + ", há " + diasSemNovidade(vaga) + " dias")
    );
    const item = document.createElement("li");
    item.append(sobre, criarBotaoRetorno(vaga));
    listaParadas.append(item);
  });

  const sobraram = paradas.length - PARADAS_NO_INICIO;
  maisParadas.hidden = sobraram <= 0;
  maisParadas.textContent = "Ver mais " + sobraram;
}

function criarBotaoRetorno(vaga) {
  return criarBotao("Pedir retorno", vaga.vaga + ", " + vaga.empresa, function () {
    pedirRetorno(vaga);
  });
}

// 5. Abre os Textos com a mensagem de acompanhamento já preenchida
function pedirRetorno(vaga) {
  // Se a pessoa excluiu esse modelo, ele volta
  const temModelo = dados.apresentacoes.some(function (modelo) {
    return modelo.id === "acompanhamento";
  });
  if (!temModelo) {
    const inicial = MODELOS_INICIAIS.find(function (modelo) {
      return modelo.id === "acompanhamento";
    });
    dados.apresentacoes.push(structuredClone(inicial));
    avisoErro.hidden = salvarDados();
  }

  mostrarTela("apresentacoes");
  escolherModelo.value = "acompanhamento";
  vagaDoTexto.value = vaga.id;
  mostrarModelo();
}

// 6. Embaixo do texto, a pessoa conta que já mandou. O app não envia nada
function mostrarAreaRetorno() {
  const vaga = buscarVaga(vagaDoTexto.value);
  const mostrar = escolherModelo.value === "acompanhamento" && vaga && estaSemResposta(vaga);
  areaRetorno.hidden = !mostrar;
  avisoRetorno.textContent = "";
  if (!mostrar) {
    return;
  }

  const dias = diasSemNovidade(vaga);
  const paraQuem = vaga.contatoNome
    ? "para " + vaga.contatoNome
    : "por onde você falou com a empresa";
  let frase = "Sem novidade há " + dias + " dias. Copie e mande " + paraQuem + ".";
  if (dias >= DIAS_PARA_SEGUIR) {
    frase = frase + " Já faz bastante tempo, então vale continuar buscando outras vagas também.";
  }
  fraseRetorno.textContent = frase;

  linkRetorno.hidden = !vaga.contatoLink;
  if (vaga.contatoLink) {
    linkRetorno.href = enderecoDoContato(vaga.contatoLink);
    linkRetorno.textContent = "Abrir contato";
  }
}

function anotarMensagem() {
  const vaga = buscarVaga(vagaDoTexto.value);
  vaga.mensagemEm = dataDeHoje();
  guardarEMostrar();
  mostrarAreaRetorno();
  avisoRetorno.textContent =
    "Anotado. Se nada mudar em " + DIAS_PARA_AVISAR + " dias, eu aviso de novo.";
}

document.querySelector("#ja-mandei").addEventListener("click", anotarMensagem);
