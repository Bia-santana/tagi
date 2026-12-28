// Textos: preenche os modelos com os dados do perfil e da vaga

// 1. Partes da página que vamos usar
const tiposDeTexto = document.querySelector("#tipos-de-texto");
const vagaDoTexto = document.querySelector("#vaga-do-texto");
const textoPronto = document.querySelector("#texto-pronto");
const contador = document.querySelector("#contador");
const faltaPreencher = document.querySelector("#falta-preencher");
const campoLimite = document.querySelector("#limite");
const botaoCopiar = document.querySelector("#copiar-texto");
const avisoCopia = document.querySelector("#aviso-copia");
const destaque = document.querySelector("#destaque");
const pedidoIA = document.querySelector("#pedido-ia");
const botaoCopiarPedido = document.querySelector("#copiar-pedido");
const avisoPedido = document.querySelector("#aviso-pedido");
const formModelo = document.querySelector("#form-modelo");
const botaoExcluirModelo = document.querySelector("#excluir-modelo");
const formPerfil = document.querySelector("#form-perfil");
const areaPerfil = document.querySelector("#area-perfil");

// 2. Os modelos que já vêm no app. O que está entre colchetes é trocado depois
const MODELOS_INICIAIS = [
  {
    id: "apresentacao",
    titulo: "Apresentação",
    texto:
      "Oi, tudo bem? Meu nome é [nome], sou de [cidade] e estudo [curso].\n\nQuero me candidatar à vaga de [vaga] na [empresa]. Tenho conhecimentos em [habilidades], e um projeto que me ensinou bastante foi [projeto].\n\nBusco um lugar para aprender e contribuir com o time. Fico à disposição para conversar.\n\n[nome]\n[link]",
  },
  {
    id: "recrutador",
    titulo: "Mensagem ao recrutador",
    texto:
      "Oi! Meu nome é [nome] e estudo [curso]. Vi a vaga de [vaga] na [empresa] e tenho conhecimentos em [habilidades]. Podemos conversar sobre a oportunidade?",
  },
  {
    id: "acompanhamento",
    titulo: "Acompanhamento",
    texto:
      "Olá! Eu me candidatei à vaga de [vaga] na [empresa] e gostaria de saber se há alguma novidade. Continuo com muito interesse.\n\nAgradeço desde já,\n[nome]",
  },
  {
    id: "agradecimento",
    titulo: "Agradecimento",
    texto:
      "Olá! Agradeço pela conversa sobre a vaga de [vaga]. Gostei de conhecer melhor a [empresa] e fiquei com ainda mais vontade de fazer parte do time.\n\nUm abraço,\n[nome]",
  },
];

let idDoModelo = ""; // qual tipo de texto está escolhido agora

// Na primeira vez, copiamos os modelos para a pessoa poder mudar cada um
if (dados.apresentacoes.length === 0) {
  dados.apresentacoes = structuredClone(MODELOS_INICIAIS);
}

// 3. Conta quantos caracteres o texto tem, com espaços e quebras de linha
function contarCaracteres(texto) {
  return texto.length;
}

// 4. Troca cada [campo] pelo dado certo. Sem o dado, o [campo] continua
//    no texto, para a pessoa ver o que falta
function preencherTexto(texto, vaga) {
  const valores = { ...dados.perfil };
  if (vaga) {
    valores.vaga = vaga.vaga;
    valores.empresa = vaga.empresa;
  }

  return texto.replace(/\[([a-z]+)\]/g, function (campo, nome) {
    return valores[nome] || campo;
  });
}

function modeloEscolhido() {
  return dados.apresentacoes.find(function (modelo) {
    return modelo.id === idDoModelo;
  });
}

// Troca o tipo de texto e marca o botão certo
function escolherModelo(id) {
  idDoModelo = id;
  mostrarTipos();
  mostrarModelo();
}

// Um botão para cada tipo. O escolhido fica verde
function mostrarTipos() {
  tiposDeTexto.replaceChildren();
  dados.apresentacoes.forEach(function (modelo) {
    const botao = criarElemento("button", modelo.titulo);
    botao.type = "button";
    botao.setAttribute("aria-pressed", modelo.id === idDoModelo);
    botao.addEventListener("click", function () {
      escolherModelo(modelo.id);
      // Os botões foram refeitos, então o foco volta para o que foi tocado
      const escolhido = tiposDeTexto.querySelector('[aria-pressed="true"]');
      escolhido.focus({ preventScroll: true });
    });
    tiposDeTexto.append(botao);
  });

  // No celular os botões rolam de lado: deixa o escolhido à vista
  const escolhido = tiposDeTexto.querySelector('[aria-pressed="true"]');
  tiposDeTexto.scrollLeft = escolhido.offsetLeft - tiposDeTexto.offsetLeft - 48;
}

// 5. Atualiza a tela inteira: as listas e o texto pronto
function mostrarTextos() {
  const vagaAntes = vagaDoTexto.value;

  if (!modeloEscolhido()) {
    idDoModelo = dados.apresentacoes[0].id;
  }
  mostrarTipos();

  preencherVagas(vagaDoTexto, "Nenhuma"); // está no lembretes.js
  vagaDoTexto.value = buscarVaga(vagaAntes) ? vagaAntes : "";

  mostrarModelo();
}

// Coloca o modelo escolhido no formulário de edição
function mostrarModelo() {
  const modelo = modeloEscolhido();
  formModelo.elements.titulo.value = modelo.titulo;
  formModelo.elements.texto.value = modelo.texto;
  botaoExcluirModelo.disabled = dados.apresentacoes.length === 1;
  botaoExcluirModelo.textContent = "Excluir modelo";
  mostrarTextoPronto();
}

function mostrarTextoPronto() {
  const texto = preencherTexto(modeloEscolhido().texto, buscarVaga(vagaDoTexto.value));
  textoPronto.textContent = texto;
  mostrarContador(contarCaracteres(texto));

  // Junta os campos que sobraram, sem repetir nenhum
  const sobraram = [...new Set(texto.match(/\[[a-z]+\]/g))];
  mostrarFalta(sobraram);
  avisoCopia.textContent = "";
  mostrarPedido();
  mostrarAreaRetorno(); // está no semresposta.js
}

// Alguns sites têm limite. Se a pessoa disser qual é, avisamos quando passar
function mostrarContador(total) {
  const limite = Number(campoLimite.value);
  const passou = limite > 0 && total > limite;

  contador.classList.toggle("passou", passou);
  if (passou) {
    contador.textContent = total + " de " + limite + " caracteres. Tire " + (total - limite) + ".";
  } else if (limite > 0) {
    contador.textContent = total + " de " + limite + " caracteres";
  } else {
    contador.textContent = total + " caracteres";
  }
}

// 6. Copia o texto. Alguns navegadores não deixam, então temos um plano B
//    Serve para o texto pronto e para o pedido da IA
async function copiar(elemento, aviso, mensagem) {
  try {
    await navigator.clipboard.writeText(elemento.textContent);
    aviso.textContent = mensagem;
  } catch (erro) {
    // O texto pode estar em uma parte fechada, então abrimos antes de selecionar
    const parte = elemento.closest("details");
    if (parte) {
      parte.open = true;
    }
    getSelection().selectAllChildren(elemento);
    aviso.textContent = "Deixei o texto selecionado. Copie pelo menu do aparelho.";
  }
}

// Monta o pedido para a pessoa colar em uma IA. O app não envia nada sozinho
function montarPedido() {
  const limite = Number(campoLimite.value) || 700;
  const linhas = [
    "Melhore a mensagem abaixo, que vou enviar para uma vaga de estágio.",
    "",
    "Regras:",
    "- Escreva em português do Brasil, em primeira pessoa, de um jeito simples e profissional.",
    "- Use só o que está na mensagem. Não invente experiências nem dados sobre mim ou sobre a empresa.",
    "- Se houver algo entre colchetes, como [curso], mantenha para eu preencher.",
    "- Use no máximo " + limite + " caracteres.",
    "- Responda só com a mensagem.",
  ];

  if (destaque.value.trim()) {
    linhas.push("- Destaque isto: " + destaque.value.trim());
  }

  linhas.push("", "Mensagem:", textoPronto.textContent);
  return linhas.join("\n");
}

// Cada campo que falta vira um botão que leva até o lugar de preencher
function mostrarFalta(campos) {
  faltaPreencher.replaceChildren();
  if (campos.length === 0) {
    return;
  }
  faltaPreencher.append(criarElemento("span", "Falta preencher:"));
  campos.forEach(function (campo) {
    const nome = campo.slice(1, -1); // tira os colchetes de "[cidade]"
    const eDaVaga = nome === "vaga" || nome === "empresa";
    if (!eDaVaga && !formPerfil.elements[nome]) {
      faltaPreencher.append(criarElemento("span", campo)); // a pessoa criou este campo
      return;
    }
    faltaPreencher.append(
      criarBotao(nome, "preencher", function () {
        if (eDaVaga) {
          abrirEscolha(vagaDoTexto); // está no escolha.js
        } else {
          abrirCampoDoPerfil(nome);
        }
      })
    );
  });
}

function abrirCampoDoPerfil(nome) {
  // A parte abre com uma animação de 0,25 s, e o campo só aceita o foco depois dela
  const espera = areaPerfil.open ? 0 : 300;
  areaPerfil.open = true;
  setTimeout(function () {
    const campo = formPerfil.elements[nome];
    campo.focus({ preventScroll: true });
    campo.scrollIntoView({ block: "center" });
  }, espera);
}

function mostrarPedido() {
  pedidoIA.textContent = montarPedido();
  avisoPedido.textContent = "";
}

// 7. Perfil: guarda enquanto a pessoa digita
function mostrarPerfil() {
  Object.entries(dados.perfil).forEach(function ([nome, valor]) {
    if (formPerfil.elements[nome]) {
      formPerfil.elements[nome].value = valor;
    }
  });
  areaPerfil.open = !dados.perfil.nome; // já começa aberto se faltar o nome
}

function guardarPerfil() {
  dados.perfil = Object.fromEntries(new FormData(formPerfil));
  avisoErro.hidden = salvarDados();
  mostrarTextoPronto();
}

// 8. Modelos: mudar, criar e excluir
function salvarModelo(evento) {
  evento.preventDefault();
  const respostas = {
    titulo: formModelo.elements.titulo.value.trim(),
    texto: formModelo.elements.texto.value,
  };

  // O formulário tem dois botões de salvar. O submitter diz qual foi clicado
  if (evento.submitter && evento.submitter.id === "salvar-novo-modelo") {
    const novo = { id: crypto.randomUUID(), ...respostas };
    dados.apresentacoes.push(novo);
    idDoModelo = novo.id;
  } else {
    Object.assign(modeloEscolhido(), respostas);
  }

  avisoErro.hidden = salvarDados();
  mostrarTextos();
  avisoCopia.textContent = "Modelo salvo.";
}

// O primeiro toque pergunta, e o segundo exclui
function excluirModelo() {
  if (botaoExcluirModelo.textContent === "Excluir modelo") {
    botaoExcluirModelo.textContent = "Excluir mesmo?";
    return;
  }

  dados.apresentacoes = dados.apresentacoes.filter(function (modelo) {
    return modelo.id !== idDoModelo;
  });
  avisoErro.hidden = salvarDados();
  mostrarTextos();
}

// 9. Liga cada campo e botão à sua função
vagaDoTexto.addEventListener("change", mostrarTextoPronto);
campoLimite.addEventListener("input", mostrarTextoPronto);
destaque.addEventListener("input", mostrarPedido);
botaoCopiar.addEventListener("click", function () {
  copiar(textoPronto, avisoCopia, "Texto copiado! Agora é só colar.");
});
botaoCopiarPedido.addEventListener("click", function () {
  avisarAntesDaIA(function () {
    copiar(pedidoIA, avisoPedido, "Pedido copiado! Agora abra a sua IA e cole.");
  });
});
formPerfil.addEventListener("input", guardarPerfil);
formPerfil.addEventListener("submit", function (evento) {
  evento.preventDefault(); // já está salvo
});
formModelo.addEventListener("submit", salvarModelo);
botaoExcluirModelo.addEventListener("click", excluirModelo);

mostrarPerfil();
mostrarTextos();
