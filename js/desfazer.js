// Desfazer: depois de excluir ou mudar algo, dá alguns segundos para voltar atrás

const barraDesfazer = document.querySelector("#barra-desfazer");
const textoDesfazer = document.querySelector("#texto-desfazer");
const botaoVoltarAtras = document.querySelector("#botao-desfazer");

const TEMPO_PARA_DESFAZER = 10000; // 10 segundos, em milissegundos
let voltarAtras = null; // a função que devolve tudo como estava
let relogioDesfazer = null;

// Recebe o texto do aviso e uma função que sabe voltar atrás
function oferecerDesfazer(texto, funcao) {
  voltarAtras = funcao;
  textoDesfazer.textContent = texto;
  barraDesfazer.hidden = false;
  document.body.classList.add("com-desfazer"); // abre espaço embaixo da tela
  botaoVoltarAtras.focus({ preventScroll: true });

  clearTimeout(relogioDesfazer); // um aviso novo começa a contar do zero
  relogioDesfazer = setTimeout(fecharDesfazer, TEMPO_PARA_DESFAZER);
}

function fecharDesfazer() {
  clearTimeout(relogioDesfazer);
  voltarAtras = null;
  barraDesfazer.hidden = true;
  document.body.classList.remove("com-desfazer");
}

botaoVoltarAtras.addEventListener("click", function () {
  const funcao = voltarAtras;
  fecharDesfazer();
  funcao();
});

// Devolve um item para o lugar em que ele estava na lista
function devolverItem(itens, item, posicao) {
  itens.splice(Math.min(posicao, itens.length), 0, item);
}
