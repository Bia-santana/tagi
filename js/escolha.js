// Escolha: abre as opções de um <select> em uma janela com o visual do Tagi,
// no lugar do menu do celular. O <select> continua na página e guarda o valor,
// então o resto do código lê e muda a escolha do mesmo jeito.

// 1. Partes da janela
const janelaEscolha = document.querySelector("#janela-escolha");
const tituloEscolha = document.querySelector("#titulo-escolha");
const opcoesEscolha = document.querySelector("#opcoes-escolha");
const escolhaSemVaga = document.querySelector("#escolha-sem-vaga");
let campoAberto = null; // o <select> que a janela está mostrando

// 2. Abre a janela com uma opção em cada botão
function abrirEscolha(select) {
  campoAberto = select;
  tituloEscolha.textContent = select.labels[0].textContent;
  opcoesEscolha.replaceChildren();

  Array.from(select.options).forEach(function (opcao, posicao) {
    const botao = criarElemento("button", opcao.text);
    botao.type = "button";
    botao.addEventListener("click", function () {
      escolher(posicao);
    });
    if (opcao.selected) {
      botao.setAttribute("aria-current", "true");
    }
    opcoesEscolha.append(botao);
  });

  // Nas listas de vagas, explica por que ainda não há nenhuma
  const listaDeVagas = select.parentElement.hasAttribute("data-vagas");
  escolhaSemVaga.hidden = !listaDeVagas || dados.candidaturas.length > 0;

  select.focus({ preventScroll: true }); // ao fechar, o foco volta para cá
  janelaEscolha.showModal();
  posicionarJanela(janelaEscolha, select);

  const atual = opcoesEscolha.querySelector("[aria-current]") || opcoesEscolha.firstElementChild;
  if (atual) {
    atual.focus();
  }
}

// 3. No computador, a janela abre junto do campo. No celular, o CSS põe embaixo.
//    O calendário e o relógio (js/calendario.js) usam esta função também
function posicionarJanela(janela, elemento) {
  janela.removeAttribute("style");
  if (innerWidth < 900) {
    return;
  }
  const campo = elemento.getBoundingClientRect();
  janela.style.width = Math.max(campo.width, 340) + "px";
  const tamanho = janela.getBoundingClientRect();
  const topo = Math.min(campo.bottom + 6, innerHeight - tamanho.height - 16);
  const esquerda = Math.min(campo.left, innerWidth - tamanho.width - 16);
  janela.style.top = Math.max(16, topo) + "px";
  janela.style.left = Math.max(16, esquerda) + "px";
}

// 4. Guarda a opção no <select> e avisa o resto do app que ela mudou
function escolher(posicao) {
  const select = campoAberto;
  janelaEscolha.close();
  if (select.selectedIndex === posicao) {
    return;
  }
  select.selectedIndex = posicao;
  select.dispatchEvent(new Event("input", { bubbles: true }));
  select.dispatchEvent(new Event("change", { bubbles: true }));
}

// 5. Toque ou clique no campo
document.addEventListener("click", function (evento) {
  const caixa = evento.target.closest(".escolha");
  if (caixa) {
    abrirEscolha(caixa.querySelector("select"));
  }
});

// 6. Teclado: Enter, espaço ou Alt + seta abrem a janela
document.addEventListener("keydown", function (evento) {
  const abre = evento.key === "Enter" || evento.key === " " ||
    (evento.altKey && evento.key === "ArrowDown");
  if (abre && evento.target.matches(".escolha select")) {
    evento.preventDefault();
    abrirEscolha(evento.target);
  }
});

// Dentro da janela, as setas passam de uma opção para outra. Esc fecha
opcoesEscolha.addEventListener("keydown", function (evento) {
  const atual = document.activeElement;
  let proximo = null;
  if (evento.key === "ArrowDown") {
    proximo = atual.nextElementSibling;
  } else if (evento.key === "ArrowUp") {
    proximo = atual.previousElementSibling;
  } else {
    return;
  }
  evento.preventDefault();
  if (proximo) {
    proximo.focus();
  }
});

// 7. Fechar: pelo botão ou tocando fora. Vale para as três janelas
document.querySelectorAll(".janela-tagi").forEach(function (janela) {
  janela.querySelector("[data-fechar]").addEventListener("click", function () {
    janela.close();
  });
  janela.addEventListener("click", function (evento) {
    const borda = janela.getBoundingClientRect();
    const fora = evento.clientY < borda.top || evento.clientY > borda.bottom ||
      evento.clientX < borda.left || evento.clientX > borda.right;
    if (evento.target === janela && fora) {
      janela.close();
    }
  });
});

// 8. Sem nenhuma vaga cadastrada, leva direto para o cadastro
document.querySelector("#escolha-cadastrar").addEventListener("click", function () {
  janelaEscolha.close();
  mostrarTela("candidaturas");
  abrirFormulario(null);
});
