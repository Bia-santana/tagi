// Vagas: adicionar, listar, editar e excluir vagas

// 1. Partes da página que vamos usar
const lista = document.querySelector("#lista-vagas");
const avisoVazio = document.querySelector("#sem-vagas");
const textoVazio = document.querySelector("#texto-vazio");
const avisoErro = document.querySelector("#erro-salvar");
const botaoNova = document.querySelector("#nova-vaga");
const formulario = document.querySelector("#form-vaga");
const tituloFormulario = document.querySelector("#titulo-form");
const areaFiltro = document.querySelector(".filtro");
const filtro = document.querySelector("#filtro-etapa");
const abaAndamento = document.querySelector("#aba-andamento");
const abaNaoAvancou = document.querySelector("#aba-nao-avancou");
const sobreNaoAvancou = document.querySelector("#sobre-nao-avancou");
const areaMotivo = document.querySelector("#area-motivo");
const areaAcompanhar = document.querySelector("#area-acompanhar");
const maisDetalhes = document.querySelector("#mais-detalhes");
const avisoVagas = document.querySelector("#aviso-vagas");
const botaoMais = document.querySelector("#botao-mais");
const maisAcoes = document.querySelector("#mais-acoes");

// 2. Guarda o id da vaga que está sendo editada.
//    Quando é null, o formulário está criando uma vaga nova
let idEmEdicao = null;

// Qual aba está aberta: false é Em andamento, true é Não avançou
let vendoNaoAvancou = false;

// 3. Devolve só as vagas da etapa escolhida no filtro.
//    Em "Todas", a lista volta inteira
function filtrarPorEtapa(vagas, etapa) {
  if (etapa === "Todas") {
    return vagas;
  }

  // O filter passa por cada vaga e fica só com as que têm a etapa igual.
  // Aqui, etapa vai sem aspas porque é a variável com o que foi escolhido
  return vagas.filter(function (vaga) {
    return vaga.etapa === etapa;
  });
}

// Separa as vagas em dois grupos, um para cada aba
function separarVagas() {
  const grupos = { andamento: [], naoAvancou: [] };

  dados.candidaturas.forEach(function (vaga) {
    if (vaga.etapa === "Não avançou") {
      grupos.naoAvancou.push(vaga);
    } else {
      grupos.andamento.push(vaga);
    }
  });

  return grupos;
}

// Troca de aba. O filtro volta para "Todas" para não esconder nenhuma vaga
function abrirAba(naoAvancou) {
  vendoNaoAvancou = naoAvancou;
  filtro.value = "Todas";
  mostrarVagas();
}

// 4. Desenha a lista na tela a partir dos dados salvos
function mostrarVagas() {
  const grupos = separarVagas();
  // O filtro por etapa só vale para a aba Em andamento
  const vagas = vendoNaoAvancou
    ? grupos.naoAvancou
    : filtrarPorEtapa(grupos.andamento, filtro.value);

  abaAndamento.textContent = "Em andamento (" + grupos.andamento.length + ")";
  abaNaoAvancou.textContent = "Não avançou (" + grupos.naoAvancou.length + ")";
  abaAndamento.setAttribute("aria-pressed", !vendoNaoAvancou);
  abaNaoAvancou.setAttribute("aria-pressed", vendoNaoAvancou);
  areaFiltro.hidden = vendoNaoAvancou;
  sobreNaoAvancou.hidden = !vendoNaoAvancou;

  lista.replaceChildren(); // limpa a lista antes de desenhar de novo
  vagas.forEach(function (vaga) {
    lista.append(criarCartao(vaga));
  });

  avisoVazio.hidden = vagas.length > 0;
  if (vendoNaoAvancou) {
    textoVazio.textContent = "Nenhuma vaga por aqui.";
  } else if (grupos.andamento.length > 0) {
    textoVazio.textContent = "Nenhuma vaga nesta etapa.";
  } else {
    textoVazio.textContent = "Nenhuma vaga em andamento. Que tal adicionar uma?";
  }

  mostrarResumo(); // está no resumo.js
}

// Cria um elemento com texto. O textContent mostra o que a pessoa
// digitou como texto puro, sem executar nada como código
function criarElemento(tipo, texto, classe) {
  const elemento = document.createElement(tipo);
  elemento.textContent = texto;
  if (classe) {
    elemento.className = classe;
  }
  return elemento;
}

// Cria um ícone. Os desenhos ficam no começo do index.html
function criarIcone(nome) {
  const icone = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icone.setAttribute("class", "icone");
  icone.setAttribute("aria-hidden", "true");
  const desenho = document.createElementNS("http://www.w3.org/2000/svg", "use");
  desenho.setAttribute("href", "#icone-" + nome);
  icone.append(desenho);
  return icone;
}

function criarBotao(texto, nomeDaVaga, aoClicar) {
  const botao = criarElemento("button", texto);
  botao.type = "button";
  botao.setAttribute("aria-label", texto + ": " + nomeDaVaga);
  botao.addEventListener("click", aoClicar);
  return botao;
}

// Transforma "2027-01-10" em "10/01/2027"
function formatarData(data) {
  return data.split("-").reverse().join("/");
}

// Desenha o caminho da vaga: uma folha para cada etapa.
// O Tagi fica na etapa atual, ou na última antes do "não"
function criarCaminho(vaga) {
  const ultima = vaga.ultimaEtapa || vaga.etapa;
  const posicao = Math.max(0, ORDEM_DAS_ETAPAS.indexOf(ultima));

  const caminho = document.createElement("ol");
  caminho.className = "caminho";

  ORDEM_DAS_ETAPAS.forEach(function (etapa, indice) {
    const folha = criarElemento("li", etapa);
    if (indice <= posicao) {
      folha.className = "alcancada";
    }
    if (indice === posicao) {
      folha.setAttribute("aria-current", "step");
      const tagi = document.createElement("img");
      tagi.src = "imagens/tagi.svg";
      tagi.alt = "";
      folha.append(tagi);
    }
    caminho.append(folha);
  });

  return caminho;
}

// Um detalhe tem um nome (Bolsa) e um valor (R$ 1.200,00)
function criarDetalhe(nome, valor) {
  const detalhe = document.createElement("div");
  detalhe.append(criarElemento("dt", nome), criarElemento("dd", valor));
  return detalhe;
}

// O contato aparece como link quando a pessoa guardou um endereço
function criarContato(vaga) {
  const detalhe = criarDetalhe("Contato", vaga.contatoNome);
  if (vaga.contatoLink) {
    const link = criarElemento("a", vaga.contatoNome || "Abrir contato");
    link.href = enderecoDoContato(vaga.contatoLink);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    detalhe.lastElementChild.replaceChildren(link);
  }
  return detalhe;
}

// 5. Monta o cartão de uma vaga
function criarCartao(vaga) {
  const cartao = document.createElement("li");
  cartao.className = "vaga";
  cartao.dataset.id = vaga.id; // o etapa.js usa para achar o cartão
  if (vaga.etapa === "Aprovada") {
    cartao.classList.add("aprovada");
  }
  if (vaga.etapa === "Não avançou") {
    cartao.classList.add("parada");
  }
  cartao.append(
    criarCaminho(vaga),
    criarElemento("h2", vaga.vaga),
    criarElemento("p", vaga.empresa)
  );

  if (vaga.etapa === "Não avançou" && vaga.motivo) {
    cartao.append(criarElemento("p", "Motivo: " + vaga.motivo, "motivo"));
  }

  const parada = estaSemResposta(vaga); // está no semresposta.js
  if (parada) {
    const aviso = document.createElement("div");
    aviso.className = "sem-novidade";
    aviso.append(
      criarElemento("p", "Parada há " + diasSemNovidade(vaga) + " dias", "motivo"),
      criarBotaoRetorno(vaga)
    );
    cartao.append(aviso);
  }

  // Só mostramos os detalhes que foram preenchidos
  const detalhes = document.createElement("dl");
  detalhes.append(criarDetalhe("Enviada em", formatarData(vaga.dataEnvio)));
  if (vaga.modelo) {
    detalhes.append(criarDetalhe("Modelo", vaga.modelo));
  }
  if (vaga.bolsa) {
    detalhes.append(
      criarDetalhe(
        "Bolsa",
        vaga.bolsa.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
      )
    );
  }
  if (vaga.contatoNome || vaga.contatoLink) {
    detalhes.append(criarContato(vaga));
  }
  cartao.append(detalhes);

  if (vaga.observacoes) {
    cartao.append(criarElemento("p", vaga.observacoes, "observacoes"));
  }

  if (vaga.link) {
    const link = criarElemento("a", "Abrir anúncio");
    link.href = vaga.link;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    cartao.append(link);
  }

  const acoes = document.createElement("div");
  acoes.className = "acoes";
  acoes.append(
    criarBotao("Editar", vaga.vaga, function () {
      abrirFormulario(vaga);
    }),
    criarBotao("Excluir", vaga.vaga, function () {
      excluirVaga(vaga);
    })
  );
  // Aprovada e Não avançou são o fim do caminho
  if (vaga.etapa !== "Aprovada" && vaga.etapa !== "Não avançou") {
    const resposta = criarBotao("Recebi resposta", vaga.vaga, function () {
      perguntarResposta(vaga, resposta); // está no etapa.js
    });
    acoes.prepend(resposta);
  }
  cartao.append(acoes);

  return cartao;
}

// 6. Abre o formulário: vazio para uma vaga nova ou preenchido para editar
function abrirFormulario(vaga) {
  formulario.reset();

  if (vaga) {
    idEmEdicao = vaga.id;
    tituloFormulario.textContent = "Editar vaga";
    formulario.elements.empresa.value = vaga.empresa;
    formulario.elements.vaga.value = vaga.vaga;
    formulario.elements.link.value = vaga.link;
    formulario.elements.bolsa.value = vaga.bolsa || "";
    formulario.elements.modelo.value = vaga.modelo;
    formulario.elements.etapa.value = vaga.etapa;
    formulario.elements.motivo.value = vaga.motivo || "";
    formulario.elements.dataEnvio.value = vaga.dataEnvio;
    formulario.elements.contatoNome.value = vaga.contatoNome || "";
    formulario.elements.contatoLink.value = vaga.contatoLink || "";
    formulario.elements.observacoes.value = vaga.observacoes;
    avisoRascunho.hidden = true;
  } else {
    idEmEdicao = null;
    tituloFormulario.textContent = "Nova vaga";
    formulario.elements.dataEnvio.value = dataDeHoje();
    trazerRascunho(); // está no rascunho.js
  }

  // Já começa aberto se houver algo preenchido lá dentro
  maisDetalhes.open = Array.from(maisDetalhes.querySelectorAll("input, select, textarea")).some(function (campo) {
    return campo.value;
  });
  areaAcompanhar.hidden = Boolean(vaga); // só para vaga nova
  avisar("");
  mostrarMotivo();
  formulario.hidden = false;
  botaoNova.hidden = true;
  formulario.elements.vaga.focus();
}

// A pergunta do motivo só faz sentido para vagas que não avançaram
function mostrarMotivo() {
  areaMotivo.hidden = formulario.elements.etapa.value !== "Não avançou";
}

function fecharFormulario() {
  formulario.hidden = true;
  botaoNova.hidden = false;
  botaoNova.focus();
}

// Devolve a data daqui a alguns dias, no formato que o campo de data usa:
// "2027-01-10". O JavaScript acerta sozinho a virada do mês
function dataDaquiA(dias) {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return data.getFullYear() + "-" + mes + "-" + dia;
}

function dataDeHoje() {
  return dataDaquiA(0);
}

// 7. Salva o formulário: atualiza a vaga que já existe ou cria uma nova
async function salvarFormulario(evento) {
  evento.preventDefault(); // impede a página de recarregar
  if (comemorando) {
    return; // dois toques seguidos não salvam a vaga duas vezes
  }

  const campos = formulario.elements;
  const vagaAntiga = dados.candidaturas.find(function (item) {
    return item.id === idEmEdicao;
  });
  const vaga = {
    id: idEmEdicao || String(Date.now()),
    empresa: campos.empresa.value.trim(),
    vaga: campos.vaga.value.trim(),
    link: limparLink(campos.link.value),
    bolsa: Number(campos.bolsa.value),
    modelo: campos.modelo.value,
    etapa: campos.etapa.value,
    ultimaEtapa: descobrirUltimaEtapa(campos.etapa.value, vagaAntiga),
    motivo: campos.etapa.value === "Não avançou" ? campos.motivo.value : "",
    dataEnvio: campos.dataEnvio.value,
    contatoNome: campos.contatoNome.value.trim(),
    contatoLink: limparContato(campos.contatoLink.value),
    observacoes: campos.observacoes.value.trim(),
    ...datasDaVaga(campos.etapa.value, vagaAntiga),
  };

  if (idEmEdicao) {
    const posicao = dados.candidaturas.findIndex(function (item) {
      return item.id === idEmEdicao;
    });
    dados.candidaturas[posicao] = vaga;
  } else {
    dados.candidaturas.unshift(vaga); // a mais nova fica no topo
  }

  if (!idEmEdicao) {
    liberarCacada(0); // 0 é a missão de enviar candidaturas
  }

  // Lê a caixinha antes de fechar, porque ela só vale para vaga nova
  const querLembrete = !idEmEdicao && campos.acompanhar.checked;

  const dia = dataDaquiA(7);
  guardarEMostrar();
  if (querLembrete) {
    criarLembrete({
      titulo: "Acompanhar a candidatura",
      data: dia,
      hora: "",
      candidaturaId: vaga.id,
    });
  }

  // Tudo já está salvo. Só comemora se o navegador deixou guardar
  if (avisoErro.hidden) {
    if (!idEmEdicao) {
      apagarRascunho();
    }
    await comemorarVagaSalva();
  }
  fecharFormulario();
  abrirAba(vaga.etapa === "Não avançou"); // mostra a aba onde a vaga ficou

  if (querLembrete) {
    avisar("Vaga salva. Lembrete criado para " + formatarData(dia) + ".");
  }
}

// Mostra uma mensagem curta no topo da tela de vagas
function avisar(texto) {
  avisoVagas.textContent = texto;
}

// Quando a vaga não avança, guardamos até onde ela tinha chegado.
// Assim, uma entrevista que não deu certo continua contando no resumo
function descobrirUltimaEtapa(etapaNova, vagaAntiga) {
  if (etapaNova !== "Não avançou") {
    return etapaNova;
  }
  if (!vagaAntiga) {
    return "Enviada";
  }
  return vagaAntiga.ultimaEtapa || vagaAntiga.etapa;
}

// Guarda quando a vaga mudou de etapa e quando a pessoa pediu retorno.
// Uma etapa nova é uma novidade, então a contagem de dias recomeça
function datasDaVaga(etapaNova, vagaAntiga) {
  const etapaAntiga = vagaAntiga ? vagaAntiga.etapa : "Enviada";
  if (etapaNova !== etapaAntiga) {
    return { novidadeEm: dataDeHoje(), mensagemEm: "" };
  }
  return {
    novidadeEm: vagaAntiga?.novidadeEm || "",
    mensagemEm: vagaAntiga?.mensagemEm || "",
  };
}

// Só aceita endereços de site, que começam com http:// ou https://
function limparLink(link) {
  return /^https?:\/\//i.test(link.trim()) ? link.trim() : "";
}

// Quem copia "site.com/vaga" sem o começo não precisa digitar o https://
function completarLink(evento) {
  const texto = evento.target.value.trim();
  if (/^[\w-]+(\.[\w-]+)+([/?#]\S*)?$/.test(texto)) {
    evento.target.value = "https://" + texto;
  }
}
formulario.elements.link.addEventListener("change", completarLink);
formulario.elements.contatoLink.addEventListener("change", completarLink);

// O contato pode ser um site ou um e-mail. Qualquer outra coisa fica de fora
function limparContato(texto) {
  const contato = texto.trim();
  const eEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contato);
  return eEmail ? contato : limparLink(contato);
}

// O "mailto:" faz o aparelho abrir o aplicativo de e-mail
function enderecoDoContato(contato) {
  return limparLink(contato) || "mailto:" + encodeURIComponent(contato);
}

function guardarEMostrar() {
  avisoErro.hidden = salvarDados();
  mostrarVagas();
}

// 8. Exclui na hora e oferece desfazer por alguns segundos
function excluirVaga(vaga) {
  const posicao = dados.candidaturas.indexOf(vaga);
  dados.candidaturas.splice(posicao, 1);

  // Se a vaga excluída estava aberta no formulário, fechamos
  if (idEmEdicao === vaga.id) {
    idEmEdicao = null;
    formulario.hidden = true;
    botaoNova.hidden = false;
  }

  animarLista(lista, vaga.id, guardarEMostrar); // está no movimento.js
  mostrarLembretes(); // os lembretes desta vaga ficam sem o nome dela

  oferecerDesfazer("Vaga excluída: " + vaga.vaga + ".", function () {
    devolverItem(dados.candidaturas, vaga, posicao);
    animarLista(lista, "", guardarEMostrar);
    mostrarLembretes();
  });
}

// No celular, as ações menos usadas ficam atrás do botão "Mais"
function abrirMaisAcoes(abrir) {
  maisAcoes.classList.toggle("aberto", abrir);
  botaoMais.setAttribute("aria-expanded", abrir);
}

// 9. Liga cada botão à sua função
botaoNova.addEventListener("click", function () {
  abrirFormulario();
});
formulario.addEventListener("submit", salvarFormulario);
formulario.elements.etapa.addEventListener("change", mostrarMotivo);
document.querySelector("#cancelar-form").addEventListener("click", fecharFormulario);
botaoMais.addEventListener("click", function () {
  abrirMaisAcoes(botaoMais.getAttribute("aria-expanded") === "false");
});
maisAcoes.addEventListener("click", function () {
  abrirMaisAcoes(false); // fecha depois de escolher
});
filtro.addEventListener("change", mostrarVagas);
abaAndamento.addEventListener("click", function () {
  abrirAba(false);
});
abaNaoAvancou.addEventListener("click", function () {
  abrirAba(true);
});

mostrarVagas();
