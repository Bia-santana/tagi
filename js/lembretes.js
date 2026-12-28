// Lembretes: criar, listar, concluir, editar e excluir

// 1. Partes da página que vamos usar
const formLembrete = document.querySelector("#form-lembrete");
const tituloFormLembrete = document.querySelector("#titulo-form-lembrete");
const botaoNovoLembrete = document.querySelector("#novo-lembrete");
const gruposLembretes = document.querySelector("#grupos-lembretes");
const semLembretes = document.querySelector("#sem-lembretes");

// 2. Guarda o id do lembrete que está sendo editado ou excluído
let lembreteEmEdicao = null;

// 3. Descobre se um lembrete está atrasado.
//    lembrete.data e hoje são textos no formato "2027-01-10"
function estaAtrasado(lembrete, hoje) {
  // O "<" quer dizer "menor que". Nesse formato, a data menor vem antes
  // no calendário, então o dia do lembrete já passou
  return lembrete.data < hoje;
}

// 4. Coloca em ordem: o que vence primeiro fica no topo.
//    Juntamos data e hora em um texto só. Sem hora, vale o começo do dia
function ordenarPorData(lembretes) {
  return lembretes.slice().sort(function (a, b) {
    const quandoA = a.data + " " + (a.hora || "00:00");
    const quandoB = b.data + " " + (b.hora || "00:00");
    return quandoA.localeCompare(quandoB);
  });
}

// Escreve a data do jeito que a gente fala: "Hoje", "Amanhã" ou "Quinta, 31/12"
function dizerData(data) {
  const umDia = 24 * 60 * 60 * 1000;
  const dias = Math.round((new Date(data + "T12:00") - new Date(dataDeHoje() + "T12:00")) / umDia);
  const nomes = { "-1": "Ontem", 0: "Hoje", 1: "Amanhã" };
  if (nomes[dias]) {
    return nomes[dias];
  }

  const [ano, mes, dia] = data.split("-");
  const curta = dia + "/" + mes + (ano === dataDeHoje().slice(0, 4) ? "" : "/" + ano);
  if (dias > 1 && dias < 7) {
    const semana = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
    return semana[new Date(data + "T12:00").getDay()] + ", " + curta;
  }
  return curta;
}

// 5. Coloca cada lembrete em um grupo
function separarLembretes(hoje) {
  const grupos = { atrasados: [], hoje: [], proximos: [], concluidos: [] };

  ordenarPorData(dados.lembretes).forEach(function (lembrete) {
    if (lembrete.concluido) {
      grupos.concluidos.push(lembrete);
    } else if (estaAtrasado(lembrete, hoje)) {
      grupos.atrasados.push(lembrete);
    } else if (lembrete.data === hoje) {
      grupos.hoje.push(lembrete);
    } else {
      grupos.proximos.push(lembrete);
    }
  });

  return grupos;
}

// 6. Desenha os grupos na tela. Grupo vazio não aparece
function mostrarLembretes() {
  const grupos = separarLembretes(dataDeHoje());

  gruposLembretes.replaceChildren();
  mostrarGrupo("Atrasados", grupos.atrasados, "atrasados");
  mostrarGrupo("Hoje", grupos.hoje, "hoje");
  mostrarGrupo("Próximos", grupos.proximos, "proximos");
  mostrarGrupo("Concluídos", grupos.concluidos, "concluidos");

  semLembretes.hidden = dados.lembretes.length > 0;
  mostrarNumeroNoSino(grupos.hoje.length + grupos.atrasados.length);
}

// O número no sino conta os lembretes de hoje e os atrasados
function mostrarNumeroNoSino(quantos) {
  document.querySelectorAll(".numero-lembretes").forEach(function (numero) {
    numero.textContent = quantos > 9 ? "9+" : quantos;
    numero.hidden = quantos === 0;
  });
  const aviso = quantos > 0 ? "Lembretes, " + quantos + " para hoje ou atrasados" : "Lembretes";
  document.querySelectorAll("#sino, .menu [data-tela='lembretes']").forEach(function (botao) {
    botao.setAttribute("aria-label", aviso);
  });
}

function mostrarGrupo(titulo, lembretes, classe) {
  if (lembretes.length === 0) {
    return;
  }

  const itens = document.createElement("ul");
  lembretes.forEach(function (lembrete) {
    itens.append(criarItemLembrete(lembrete));
  });

  const grupo = document.createElement("section");
  grupo.className = "grupo " + classe;
  grupo.append(criarElemento("h2", titulo), itens);
  gruposLembretes.append(grupo);
}

// 7. Monta a linha de um lembrete
function criarItemLembrete(lembrete) {
  const caixinha = document.createElement("input");
  caixinha.type = "checkbox";
  caixinha.checked = lembrete.concluido;
  caixinha.addEventListener("change", function () {
    lembrete.concluido = caixinha.checked;
    caixinha.classList.toggle("recem-marcada", lembrete.concluido); // o CSS desenha o certinho
    avisoErro.hidden = salvarDados(); // guarda na hora

    // Espera o certinho se desenhar antes de mudar o lembrete de grupo
    const espera = lembrete.concluido && !querMenosMovimento() ? 380 : 0;
    setTimeout(function () {
      const comFoco = document.activeElement === caixinha;
      animarLista(gruposLembretes, "", mostrarLembretes);
      const item = acharItemLembrete(lembrete.id);
      if (comFoco && item) {
        item.querySelector("input").focus({ preventScroll: true });
      }
    }, espera);
  });

  // Dentro da label, tocar no texto também marca a caixinha
  const quando = dizerData(lembrete.data) + (lembrete.hora ? ", às " + lembrete.hora : "");
  const texto = document.createElement("span");
  texto.append(criarElemento("strong", lembrete.titulo), criarElemento("span", quando));

  const vaga = buscarVaga(lembrete.candidaturaId);
  if (vaga) {
    texto.append(criarElemento("span", vaga.vaga + ", " + vaga.empresa));
  }

  const marcar = document.createElement("label");
  marcar.append(caixinha, texto);

  const acoes = document.createElement("div");
  acoes.className = "acoes";
  acoes.hidden = true; // aparece ao tocar nos três pontinhos
  if (!lembrete.concluido) {
    acoes.append(
      criarBotao("Agenda", lembrete.titulo, function () {
        abrirAgenda(lembrete);
      })
    );
  }
  acoes.append(
    criarBotao("Editar", lembrete.titulo, function () {
      abrirFormLembrete(lembrete);
    }),
    criarBotao("Excluir", lembrete.titulo, function () {
      excluirLembrete(lembrete);
    })
  );

  const item = document.createElement("li");
  item.dataset.id = lembrete.id;
  item.append(marcar, criarBotaoOpcoes(lembrete.titulo, acoes), acoes);
  return item;
}

// Os três pontinhos mostram e escondem os botões do lembrete
function criarBotaoOpcoes(titulo, acoes) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "pontinhos";
  botao.setAttribute("aria-label", "Opções de " + titulo);
  botao.setAttribute("aria-expanded", "false");
  botao.append(criarIcone("pontinhos")); // está no candidaturas.js
  botao.addEventListener("click", function () {
    acoes.hidden = !acoes.hidden;
    botao.setAttribute("aria-expanded", String(!acoes.hidden));
  });
  return botao;
}

// Acha na tela o item de um lembrete
function acharItemLembrete(id) {
  return Array.from(gruposLembretes.querySelectorAll("li")).find(function (item) {
    return item.dataset.id === id;
  });
}

// Devolve a vaga com esse id, ou undefined se ela não existe mais
function buscarVaga(id) {
  return dados.candidaturas.find(function (vaga) {
    return vaga.id === id;
  });
}

// Coloca as vagas salvas como opções de um select
function preencherVagas(select, textoSemVaga) {
  select.replaceChildren(new Option(textoSemVaga, ""));
  dados.candidaturas.forEach(function (vaga) {
    select.append(new Option(vaga.vaga + ", " + vaga.empresa, vaga.id));
  });
}

// 8. Abre o formulário: vazio para um lembrete novo ou preenchido para editar
function abrirFormLembrete(lembrete) {
  const campos = formLembrete.elements;
  formLembrete.reset();
  preencherVagas(campos.candidaturaId, "Nenhuma");

  if (lembrete) {
    lembreteEmEdicao = lembrete.id;
    tituloFormLembrete.textContent = "Editar lembrete";
    campos.titulo.value = lembrete.titulo;
    campos.data.value = lembrete.data;
    campos.hora.value = lembrete.hora;
    // Se a vaga foi excluída, o lembrete fica sem vaga
    campos.candidaturaId.value = buscarVaga(lembrete.candidaturaId) ? lembrete.candidaturaId : "";
  } else {
    lembreteEmEdicao = null;
    tituloFormLembrete.textContent = "Novo lembrete";
    campos.data.value = dataDeHoje();
  }

  formLembrete.hidden = false;
  botaoNovoLembrete.hidden = true;
  campos.titulo.focus();
}

function fecharFormLembrete() {
  lembreteEmEdicao = null;
  formLembrete.hidden = true;
  botaoNovoLembrete.hidden = false;
}

// 9. Salva o formulário: atualiza o lembrete que já existe ou cria um novo
function salvarFormLembrete(evento) {
  evento.preventDefault();

  const campos = formLembrete.elements;
  const respostas = {
    titulo: campos.titulo.value.trim(),
    data: campos.data.value,
    hora: campos.hora.value,
    candidaturaId: campos.candidaturaId.value,
  };
  const existente = dados.lembretes.find(function (item) {
    return item.id === lembreteEmEdicao;
  });

  if (existente) {
    Object.assign(existente, respostas); // troca só os campos do formulário
    guardarLembretes();
  } else {
    criarLembrete(respostas);
  }

  fecharFormLembrete();
  botaoNovoLembrete.focus();
}

// As outras telas também usam esta função para criar lembretes
function criarLembrete(respostas) {
  dados.lembretes.push({ id: crypto.randomUUID(), concluido: false, ...respostas });
  guardarLembretes();
}

function guardarLembretes() {
  avisoErro.hidden = salvarDados();
  mostrarLembretes();
}

// Exclui na hora e oferece desfazer por alguns segundos
function excluirLembrete(lembrete) {
  const posicao = dados.lembretes.indexOf(lembrete);
  dados.lembretes.splice(posicao, 1);
  if (lembreteEmEdicao === lembrete.id) {
    fecharFormLembrete();
  }
  animarLista(gruposLembretes, lembrete.id, guardarLembretes); // está no movimento.js

  oferecerDesfazer("Lembrete excluído: " + lembrete.titulo + ".", function () {
    devolverItem(dados.lembretes, lembrete, posicao);
    animarLista(gruposLembretes, "", guardarLembretes);
  });
}

// 10. Liga cada botão à sua função
botaoNovoLembrete.addEventListener("click", function () {
  abrirFormLembrete();
});
formLembrete.addEventListener("submit", salvarFormLembrete);
document.querySelector("#cancelar-lembrete").addEventListener("click", fecharFormLembrete);

// Quando a pessoa volta para o app em outro dia, "Hoje" precisa mudar
document.addEventListener("visibilitychange", function () {
  if (!document.hidden) {
    mostrarLembretes();
  }
});

mostrarLembretes();
