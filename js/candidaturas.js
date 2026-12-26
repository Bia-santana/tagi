// Candidaturas: adicionar, listar, editar e excluir vagas

// 1. Partes da página que vamos usar
const lista = document.querySelector("#lista-vagas");
const avisoVazio = document.querySelector("#sem-vagas");
const avisoErro = document.querySelector("#erro-salvar");
const botaoNova = document.querySelector("#nova-vaga");
const formulario = document.querySelector("#form-vaga");
const tituloFormulario = document.querySelector("#titulo-form");
const filtro = document.querySelector("#filtro-etapa");
const janelaExcluir = document.querySelector("#confirmar-exclusao");

// 2. Guarda o id da vaga que está sendo editada ou excluída.
//    Quando é null, o formulário está criando uma vaga nova
let idEmEdicao = null;
let idParaExcluir = null;

// 3. BEATRIZ FAZ: devolver só as vagas da etapa escolhida.
//    "vagas" é a lista completa, e "etapa" é o texto escolhido no filtro.
//    Quando a etapa for "Todas", a lista volta inteira.
//    Por enquanto, a função devolve sempre tudo.
function filtrarPorEtapa(vagas, etapa) {
  return vagas;
}

// 4. Desenha a lista na tela a partir dos dados salvos
function mostrarVagas() {
  const vagas = filtrarPorEtapa(dados.candidaturas, filtro.value);

  lista.replaceChildren(); // limpa a lista antes de desenhar de novo
  vagas.forEach(function (vaga) {
    lista.append(criarCartao(vaga));
  });

  avisoVazio.hidden = vagas.length > 0;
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

// 5. Monta o cartão de uma vaga
function criarCartao(vaga) {
  const cartao = document.createElement("li");
  cartao.className = "cartao";
  cartao.append(
    criarElemento("span", vaga.etapa, "etiqueta"),
    criarElemento("h2", vaga.vaga),
    criarElemento("p", vaga.empresa)
  );

  // Só mostramos os detalhes que foram preenchidos
  const detalhes = ["Enviada em " + formatarData(vaga.dataEnvio)];
  if (vaga.modelo) {
    detalhes.push(vaga.modelo);
  }
  if (vaga.bolsa) {
    detalhes.push(
      "Bolsa de " + vaga.bolsa.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
    );
  }
  cartao.append(criarElemento("p", detalhes.join(" · "), "detalhes"));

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
      pedirConfirmacao(vaga);
    })
  );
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
    formulario.elements.dataEnvio.value = vaga.dataEnvio;
    formulario.elements.observacoes.value = vaga.observacoes;
  } else {
    idEmEdicao = null;
    tituloFormulario.textContent = "Nova vaga";
    formulario.elements.dataEnvio.value = dataDeHoje();
  }

  formulario.hidden = false;
  botaoNova.hidden = true;
  formulario.elements.vaga.focus();
}

function fecharFormulario() {
  formulario.hidden = true;
  botaoNova.hidden = false;
  botaoNova.focus();
}

// Devolve a data de hoje no formato que o campo de data usa: "2027-01-10"
function dataDeHoje() {
  const hoje = new Date();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return hoje.getFullYear() + "-" + mes + "-" + dia;
}

// 7. Salva o formulário: atualiza a vaga que já existe ou cria uma nova
function salvarFormulario(evento) {
  evento.preventDefault(); // impede a página de recarregar

  const campos = formulario.elements;
  const vaga = {
    id: idEmEdicao || String(Date.now()),
    empresa: campos.empresa.value.trim(),
    vaga: campos.vaga.value.trim(),
    link: limparLink(campos.link.value),
    bolsa: Number(campos.bolsa.value),
    modelo: campos.modelo.value,
    etapa: campos.etapa.value,
    dataEnvio: campos.dataEnvio.value,
    observacoes: campos.observacoes.value.trim(),
  };

  if (idEmEdicao) {
    const posicao = dados.candidaturas.findIndex(function (item) {
      return item.id === idEmEdicao;
    });
    dados.candidaturas[posicao] = vaga;
  } else {
    dados.candidaturas.unshift(vaga); // a mais nova fica no topo
  }

  guardarEMostrar();
  fecharFormulario();
}

// Só aceita endereços de site, que começam com http:// ou https://
function limparLink(link) {
  return /^https?:\/\//i.test(link.trim()) ? link.trim() : "";
}

function guardarEMostrar() {
  avisoErro.hidden = salvarDados();
  mostrarVagas();
}

// 8. Excluir: primeiro pergunta, depois apaga
function pedirConfirmacao(vaga) {
  idParaExcluir = vaga.id;
  document.querySelector("#nome-excluir").textContent =
    vaga.vaga + ", " + vaga.empresa;
  janelaExcluir.showModal();
}

function excluirVaga() {
  dados.candidaturas = dados.candidaturas.filter(function (item) {
    return item.id !== idParaExcluir;
  });

  // Se a vaga excluída estava aberta no formulário, fechamos
  if (idEmEdicao === idParaExcluir) {
    idEmEdicao = null;
    formulario.hidden = true;
    botaoNova.hidden = false;
  }

  janelaExcluir.close();
  guardarEMostrar();
}

// 9. Liga cada botão à sua função
botaoNova.addEventListener("click", function () {
  abrirFormulario();
});
formulario.addEventListener("submit", salvarFormulario);
document.querySelector("#cancelar-form").addEventListener("click", fecharFormulario);
document.querySelector("#sim-excluir").addEventListener("click", excluirVaga);
document.querySelector("#nao-excluir").addEventListener("click", function () {
  janelaExcluir.close();
});
filtro.addEventListener("change", mostrarVagas);

mostrarVagas();
